import archive from './data/archive.json';
import { chapters } from './story/content';
import { scenes, moments } from './story/photos';
import { signatureAwards } from './signatureAwards';
import { siteCopy } from './siteCopy';

export const sections: Record<string, unknown> = {
  ...archive, siteCopy, liveChannels: [], storyChapters: chapters, storyScenes: scenes, storyMoments: moments, signatureAwards,
};
export function applyContent(overrides: Record<string, unknown>) {
  for (const [key, value] of Object.entries(overrides)) {
    if (!(key in sections)) continue;
    const original = sections[key];
    if (Array.isArray(original) && Array.isArray(value)) {
      original.splice(0, original.length, ...value);
    } else if (original && typeof original === 'object' && value && typeof value === 'object') {
      Object.assign(original, value);
    } else {
      sections[key] = value;
      (archive as unknown as Record<string, unknown>)[key] = value;
    }
  }
}
export async function loadContent() {
  try {
    const response = await fetch('/api/site-content', { signal: AbortSignal.timeout(5000) });
    if (response.ok) applyContent(await response.json() as Record<string, unknown>);
  } catch { /* Keep the bundled content available when storage is offline. */ }
}
