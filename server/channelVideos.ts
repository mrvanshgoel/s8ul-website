import type { ServerResponse } from 'node:http';

const channelId = 'UCrK1EhsLO4LtXoTaYGgiWVA';
type Video = { videoId: string; title: string; publishedAt: string; thumbnail: string };
type Upload = Partial<Video> & { channelId?: string; isShort?: boolean; durationSeconds?: number };
let cache: { until: number; videos: Video[] } | undefined;
let pending: Promise<Video[]> | undefined;

function normalizeVideo(value: Upload): Video | undefined {
  if (!value || !/^[\w-]{11}$/.test(value.videoId || '') || typeof value.title !== 'string') return;
  if (value.channelId && value.channelId !== channelId) return;
  // YouTube Shorts can be up to 3 minutes. Unknown durations are excluded
  // unless the upstream explicitly identifies the upload as a non-Short.
  if (value.isShort === true || /#shorts?\b/i.test(value.title)) return;
  if (typeof value.durationSeconds === 'number' && value.durationSeconds <= 180 && value.isShort !== false) return;
  if (value.isShort !== false && !(typeof value.durationSeconds === 'number' && value.durationSeconds > 180)) return;
  return {
    videoId: value.videoId!, title: value.title.slice(0, 300),
    publishedAt: typeof value.publishedAt === 'string' ? value.publishedAt : '',
    thumbnail: 'https://i.ytimg.com/vi/' + value.videoId + '/hqdefault.jpg',
  };
}
function textOf(value: { simpleText?: string; runs?: { text?: string }[] } | undefined) {
  return value?.simpleText || value?.runs?.map(r => r.text || '').join('') || '';
}
export function parseVideosPage(html: string): Video[] {
  // The public Videos tab may embed JSON as a JavaScript string literal.
  const encoded = html.match(/ytInitialData\s*=\s*'((?:\\[\s\S]|[^'\\])*)'/)?.[1];
  let json: unknown;
  if (encoded) {
    const decoded = encoded.replace(/\\(x[\da-f]{2}|u[\da-f]{4}|[\s\S])/gi, (_, escape: string) => {
      if (/^[xu][\da-f]+$/i.test(escape)) return String.fromCharCode(parseInt(escape.slice(1), 16));
      return ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' } as Record<string, string>)[escape] ?? escape;
    });
    json = JSON.parse(decoded);
  } else {
    const start = html.search(/ytInitialData\s*=\s*\{/);
    if (start < 0) return [];
    const begin = html.indexOf('{', start);
    let depth = 0, quoted = false, escaped = false, end = begin;
    for (; end < html.length; end++) {
      const c = html[end];
      if (quoted) { if (escaped) escaped = false; else if (c === '\\') escaped = true; else if (c === '"') quoted = false; }
      else if (c === '"') quoted = true;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) break;
    }
    json = JSON.parse(html.slice(begin, end + 1));
  }
  const videos: Video[] = [];
  const seen = new Set<string>();
  function visit(node: unknown) {
    if (!node || typeof node !== 'object' || videos.length >= 6) return;
    for (const [key, value] of Object.entries(node)) {
      if (['videoRenderer', 'compactVideoRenderer', 'gridVideoRenderer'].includes(key) && value && typeof value === 'object') {
        const renderer = value as { videoId?: string; title?: Parameters<typeof textOf>[0]; lengthText?: Parameters<typeof textOf>[0] };
        const parts = textOf(renderer.lengthText).split(':').map(Number);
        const duration = parts.length >= 2 && parts.every(Number.isFinite) ? parts.reduce((n, p) => n * 60 + p, 0) : 0;
        const video = duration > 180 && normalizeVideo({ videoId: renderer.videoId, title: textOf(renderer.title), channelId, durationSeconds: duration });
        if (video && !seen.has(video.videoId)) { videos.push(video); seen.add(video.videoId); }
      } else if (key !== 'reelItemRenderer' && key !== 'shortsLockupViewModel') visit(value);
    }
  }
  visit(json);
  return videos;
}
async function loadVideos(baseUrl: string): Promise<Video[]> {
  try {
    const response = await fetch(baseUrl.replace(/\/+$/, '') + '/api/s8ul-videos', { signal: AbortSignal.timeout(8000) });
    if (response.ok) {
      const data = await response.json() as { videos?: Upload[] };
      if (Array.isArray(data.videos)) {
        const videos = data.videos.map(normalizeVideo).filter((v): v is Video => !!v).slice(0, 6);
        if (videos.length) return videos;
      }
    }
  } catch { /* Fall back to the channel's public Videos tab. */ }
  const response = await fetch('https://www.youtube.com/@S8ULGG/videos', { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('Videos tab unavailable');
  const videos = parseVideosPage(await response.text());
  if (!videos.length) throw new Error('No qualifying videos');
  return videos;
}
export async function serveChannelVideos(res: ServerResponse, baseUrl: string) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!cache || cache.until < Date.now()) {
      pending ||= loadVideos(baseUrl).finally(() => { pending = undefined; });
      const videos = await pending;
      cache = { videos, until: Date.now() + 300000 };
    }
    res.end(JSON.stringify({ videos: cache.videos }));
  } catch {
    if (cache) { res.end(JSON.stringify({ videos: cache.videos })); return; }
    res.statusCode = 502;
    res.end(JSON.stringify({ error: 'Video feed unavailable.' }));
  }
}
