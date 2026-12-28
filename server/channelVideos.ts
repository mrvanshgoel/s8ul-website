import type { ServerResponse } from 'node:http';

const channelId = 'UCrK1EhsLO4LtXoTaYGgiWVA';
type Video = { videoId: string; title: string; publishedAt: string; thumbnail: string };
let cache: { until: number; videos: Video[] } | undefined;
let pending: Promise<Video[]> | undefined;

function decodeXml(value: string) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, entity: string) => {
    if (entity.startsWith('#x')) return String.fromCodePoint(parseInt(entity.slice(2), 16));
    if (entity.startsWith('#')) return String.fromCodePoint(Number(entity.slice(1)));
    return ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" } as Record<string, string>)[entity] || '';
  });
}
function normalizeVideo(value: Partial<Video>): Video | undefined {
  if (!value || !/^[\w-]{11}$/.test(value.videoId || '') || typeof value.title !== 'string') return;
  return {
    videoId: value.videoId!, title: value.title.slice(0, 300),
    publishedAt: typeof value.publishedAt === 'string' ? value.publishedAt : '',
    thumbnail: 'https://i.ytimg.com/vi/' + value.videoId + '/hqdefault.jpg',
  };
}
async function loadVideos(baseUrl: string): Promise<Video[]> {
  try {
    const response = await fetch(baseUrl.replace(/\/+$/, '') + '/api/s8ul-videos', { signal: AbortSignal.timeout(8000) });
    if (response.ok) {
      const data = await response.json() as { videos?: Partial<Video>[] };
      if (Array.isArray(data.videos) && data.videos.length)
        return data.videos.map(normalizeVideo).filter((v): v is Video => !!v).slice(0, 6);
    }
  } catch { /* Try the public uploads feed. */ }
  const response = await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + channelId, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('YouTube feed unavailable');
  const xml = await response.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, entry]) => {
    const videoId = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    const publishedAt = entry.match(/<published>([^<]+)<\/published>/)?.[1] || '';
    return normalizeVideo({ videoId, title: title ? decodeXml(title) : undefined, publishedAt });
  }).filter((v): v is Video => !!v).slice(0, 6);
}
export async function serveChannelVideos(res: ServerResponse, baseUrl: string) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!cache || cache.until < Date.now()) {
      pending ||= loadVideos(baseUrl).finally(() => { pending = undefined; });
      const videos = await pending;
      if (!videos.length) throw new Error('Empty feed');
      cache = { videos, until: Date.now() + 300000 };
    }
    res.end(JSON.stringify({ videos: cache.videos }));
  } catch {
    if (cache) { res.end(JSON.stringify({ videos: cache.videos })); return; }
    res.statusCode = 502;
    res.end(JSON.stringify({ error: 'Video feed unavailable.' }));
  }
}
