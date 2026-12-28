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
async function loadVideos(baseUrl: string): Promise<Video[]> {
  const response = await fetch(baseUrl.replace(/\/+$/, '') + '/api/s8ul-videos', { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('Video API unavailable');
  const data = await response.json() as { videos?: Upload[] };
  if (!Array.isArray(data.videos)) throw new Error('Invalid video feed');
  return data.videos.map(normalizeVideo).filter((v): v is Video => !!v).slice(0, 6);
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
