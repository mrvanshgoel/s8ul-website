import { useEffect, useState } from 'react';

export const API_BASE_URL = (import.meta.env.VITE_S8UL_LIVE_API_URL || 'http://127.0.0.1:8081').replace(/\/+$/, '');
export type LiveChannel = {
  channelId?: string; name: string; avatar?: string | null; platform: 'youtube' | 'kick';
  isLive?: boolean; status?: 'live' | 'offline' | 'unavailable';
  title?: string | null; thumbnail?: string | null; viewers?: number | null; streamUrl?: string | null;
};
export type Jersey = { name: string; image?: string | null; price?: number | null; purchaseUrl?: string | null };
export function safeUrl(value?: string | null) {
  try {
    const url = new URL(value || '');
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}
async function request<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(API_BASE_URL + path, { signal });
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
        if (active) setState('error');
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
