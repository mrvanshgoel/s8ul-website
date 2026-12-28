import { ArrowUpRight, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { isLive, safeUrl, usePublicApi } from './liveApi';
import type { Jersey, LiveChannel } from './liveApi';
import './live-features.css';

function PlatformIcon({ platform }: { platform: 'youtube' | 'kick' | 'instagram' }) {
  if (platform === 'instagram') return <span className="platform-icon instagram-icon" aria-hidden="true"><Instagram size={12} /></span>;
  return <svg className="platform-icon" viewBox="0 0 24 24" aria-hidden="true">
    {platform === 'youtube' ? <>
      <rect x="1" y="4" width="22" height="16" rx="5" fill="#e32323" />
      <path d="M10 8l7 4-7 4z" fill="white" />
    </> : <path d="M3 2h7v5h3V5h3V2h6v7h-4v3h-3v1h3v3h4v6h-6v-3h-3v-3h-3v6H3z" fill="#39c900" />}
  </svg>;
}

export function ChannelBadges({ channels, links = [], interactive = false }: { channels: LiveChannel[]; unavailable: boolean; links?: { label: string; url: string }[]; interactive?: boolean }) {
  const platforms = [...new Set([...channels.map(c => c.platform),
    ...links.filter(l => /youtube|youtu\.be/i.test(l.label + ' ' + l.url)).map(() => 'youtube' as const),
    ...links.filter(l => /kick\.com/i.test(l.url)).map(() => 'kick' as const)])];
  const instagram = links.some(l => /instagram/i.test(l.label) || /instagram\.com/i.test(l.url));
  const live = channels.some(isLive);
  return <div className="channel-badges">
    {platforms.map(p => {
      const matchingLinks = links.filter(l => p === 'youtube' ? /youtube|youtu\.be/i.test(l.label + ' ' + l.url) : /kick\.com/i.test(l.url));
      if (interactive && matchingLinks.length > 1) return matchingLinks.map((link, i) =>
        /^https?:\/\//i.test(link.url) && <a key={p + i} className={'platform-badge ' + p} href={link.url} target="_blank" rel="noopener noreferrer">
          <PlatformIcon platform={p} />{p === 'youtube' ? 'YouTube' : 'Kick'} {i + 1}
        </a>);
      const url = links.find(l => p === 'youtube' ? /youtube|youtu\.be/i.test(l.label + ' ' + l.url) : /kick\.com/i.test(l.url))?.url;
      const badge = <><PlatformIcon platform={p} />{p === 'youtube' ? 'YouTube' : 'Kick'}</>;
      return interactive && url && /^https?:\/\//i.test(url)
        ? <a key={p} className={'platform-badge ' + p} href={url} target="_blank" rel="noopener noreferrer">{badge}</a>
        : <span key={p} className={'platform-badge ' + p}>{badge}</span>;
    })}
    {instagram && (interactive && links.find(l => /instagram\.com/i.test(l.url))?.url
      ? <a className="platform-badge instagram" href={links.find(l => /instagram\.com/i.test(l.url))!.url} target="_blank" rel="noopener noreferrer"><PlatformIcon platform="instagram" /> Instagram</a>
      : <span className="platform-badge instagram"><PlatformIcon platform="instagram" /> Instagram</span>)}
    {live && <span className="live-badge">● LIVE</span>}
  </div>;
}
export function StreamDetails({ channels }: { channels: LiveChannel[]; unavailable: boolean }) {
  return <section className="stream-details">
    {channels.filter(isLive).map((channel, i) => <article key={i} className="stream-detail">
      {safeUrl(channel.thumbnail) && <img src={safeUrl(channel.thumbnail)} alt="" loading="lazy" />}
      <div><strong>{channel.title || 'Live stream'}</strong>
        {typeof channel.viewers === 'number' && Number.isFinite(channel.viewers) && <p>{channel.viewers.toLocaleString('en-IN')} viewers</p>}
        {safeUrl(channel.streamUrl) && <a href={safeUrl(channel.streamUrl)} target="_blank" rel="noopener noreferrer">Watch Live <ArrowUpRight size={14} /></a>}
      </div>
    </article>)}
  </section>;
}
export function JerseyShop() {
  const { data, state } = usePublicApi<{ jerseys: Jersey[] }>('/api/jerseys');
  const jerseys = Array.isArray(data?.jerseys) ? data.jerseys.filter(j => j && typeof j.name === 'string') : [];
  const price = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  return <div className="inner-page jersey-shop">
    <section className="page-intro"><p className="eyebrow"><span />S8UL MERCH</p><h1>Jersey <span>shop.</span></h1><p>Explore S8UL &amp; iQOO SouL jerseys and visit the official store to buy.</p></section>
    {state === 'loading' && <p role="status">Loading jerseys…</p>}
    {state === 'error' && <p role="status">The jersey shop is temporarily unavailable. Please try again later.</p>}
    {state === 'ready' && !jerseys.length && <p>No jerseys are listed right now.</p>}
    <div className="jersey-grid">{jerseys.map((jersey, i) => <article key={jersey.name + i} className="jersey-card">
      {safeUrl(jersey.image) ? <img src={safeUrl(jersey.image)} alt={jersey.name} loading="lazy" /> : <div className="jersey-placeholder">S8UL</div>}
      <h2>{jersey.name}</h2>
      {typeof jersey.price === 'number' && Number.isFinite(jersey.price) && <p>{price.format(jersey.price)}</p>}
      {safeUrl(jersey.purchaseUrl) && <a href={safeUrl(jersey.purchaseUrl)} target="_blank" rel="noopener noreferrer">Buy Jersey <ArrowUpRight size={15} /></a>}
    </article>)}</div>
    <Link className="text-link" to="/partners">Partner with us <ArrowUpRight size={15} /></Link>
  </div>;
}
