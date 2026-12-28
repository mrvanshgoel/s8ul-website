import { useEffect, useState } from 'react';

export const API_BASE_URL = (import.meta.env.VITE_S8UL_LIVE_API_URL ||
  'https://s8ul-website-backend.vercel.app').replace(/\/+$/, '');
// Some deployments omit CORS headers. The website server forwards these public
// endpoints through the same origin when the browser cannot reach them directly.
let useSameOrigin = false;

export type LiveChannel = {
  channelId?: string; name: string; avatar?: string | null; platform: 'youtube' | 'kick';
  isLive?: boolean; status?: 'live' | 'offline' | 'unavailable';
  title?: string | null; thumbnail?: string | null; viewers?: number | null; streamUrl?: string | null;
};
export type Jersey = { name: string; image?: string | null; price?: number | null; purchaseUrl?: string | null };
export type S8ulVideo = {
  videoId: string; channelId: string; title: string; publishedAt?: string;
  durationSeconds: number; isShort?: boolean; thumbnail?: string;
  isLive?: boolean; isUpcoming?: boolean; liveBroadcastContent?: string;
};
export const S8UL_CHANNEL_ID = 'UCrK1EhsLO4LtXoTaYGgiWVA';
export function safeUrl(value?: string | null) {
  try {
    const url = new URL(value || '');
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}
async function request<T>(path: string, signal: AbortSignal): Promise<T> {
  let response: Response;
  const direct = !useSameOrigin;
  try {
    response = await fetch((direct ? API_BASE_URL : '') + path, { signal });
  } catch (error) {
    if (signal.aborted || !direct) throw error;
    useSameOrigin = true;
    response = await fetch(path, { signal });
  }
  if (!response.ok) throw new Error('API unavailable');
  return response.json() as Promise<T>;
}
export function usePublicApi<T>(path: string, refresh = 0) {
  const [data, setData] = useState<T | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    const run = async () => {
      controller = new AbortController();
      const timeout = setTimeout(() => controller?.abort(), 30000);
      try {
        const result = await request<T>(path, controller.signal);
        if (active) { setData(result); setState('ready'); }
      } catch {
        if (active) setState('error'); // Retain the last successful response.
      } finally {
        clearTimeout(timeout);
        if (active && refresh) timer = setTimeout(run, refresh);
      }
    };
    void run();
    return () => { active = false; clearTimeout(timer); controller?.abort(); };
  }, [path, refresh]);
  return { data, state };
}
const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
export const isExcludedChannel = (channel: LiveChannel) =>
  normalize(channel.name) === 'simarpsy' && channel.platform === 'kick';
type Profile = { name: string; links?: { label: string; url: string }[] };
export function groupChannels(profiles: Profile[], channels: LiveChannel[]) {
  const groups = new Map<string, LiveChannel[]>();
  const aliases = new Map<string, string>();
  for (const profile of profiles) {
    const key = normalize(profile.name);
    aliases.set(key, key);
    const nickname = profile.name.match(/"([^"]+)"/)?.[1];
    if (nickname) {
      aliases.set(normalize(nickname), key);
      aliases.set(normalize('8bit ' + nickname), key);
    }
    if (key === 'pahadi') aliases.set('pahadigamer', key);
    for (const link of profile.links || []) {
      try {
        const handle = new URL(link.url).pathname.match(/^\/@([^/]+)/)?.[1];
        if (handle) aliases.set(normalize(handle), key);
      } catch { /* Ignore invalid profile links. */ }
    }
  }
  for (const channel of channels) {
    if (!channel || typeof channel.name !== 'string' || !['youtube', 'kick'].includes(channel.platform) || isExcludedChannel(channel)) continue;
    const key = aliases.get(normalize(channel.name));
    if (key) groups.set(key, [...(groups.get(key) || []), channel]);
  }
  return (name: string) => groups.get(normalize(name)) || [];
}
export const isLive = (channel: LiveChannel) => channel.status === 'live' || (channel.status !== 'unavailable' && channel.status !== 'offline' && channel.isLive === true);

export function groupLiveStreams(channels: LiveChannel[]): LiveChannel[][] {
  const groups = new Map<string, LiveChannel[]>();
  const seen = new Set<string>();
  for (const channel of channels) {
    if (!channel || typeof channel.name !== 'string' || !isLive(channel) ||
        !['youtube', 'kick'].includes(channel.platform)) continue;
    const name = normalize(channel.name);
    const key = channel.platform + ':' + (channel.channelId || safeUrl(channel.streamUrl) || name);
    if (!name || seen.has(key)) continue;
    seen.add(key);
    groups.set(name, [...(groups.get(name) || []), channel]);
  }
  return [...groups.values()];
}

export function videoDate(value?: string): string {
  if (!value) return '';
  const legacy = value.match(/^(\d{2})-(\d{2})-(\d{4})(?:\s|$)/);
  const date = legacy ? new Date(Date.UTC(+legacy[3], +legacy[2] - 1, +legacy[1])) : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
}
export function videoDuration(seconds: number): string {
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const remainder = String(total % 60).padStart(2, '0');
  return (hours ? hours + ':' + String(minutes).padStart(2, '0') : minutes) + ':' + remainder;
}
export function fullLengthVideos(videos: S8ulVideo[]): S8ulVideo[] {
  const seen = new Set<string>();
  return videos.filter(v => {
    if (!v || !/^[\w-]{11}$/.test(v.videoId) || v.channelId !== S8UL_CHANNEL_ID ||
        typeof v.title !== 'string' || !Number.isFinite(v.durationSeconds) || v.durationSeconds <= 180 ||
        v.isShort === true || v.isLive || v.isUpcoming ||
        (v.liveBroadcastContent && v.liveBroadcastContent !== 'none') || seen.has(v.videoId)) return false;
    seen.add(v.videoId);
    return true;
  }).sort((a, b) => {
    const stamp = (v: S8ulVideo) => {
      const match = v.publishedAt?.match(/^(\d{2})-(\d{2})-(\d{4})(?:\s|$)/);
      return match ? Date.UTC(+match[3], +match[2] - 1, +match[1]) : Date.parse(v.publishedAt || '') || 0;
    };
    return stamp(b) - stamp(a);
  }).slice(0, 6);
}
