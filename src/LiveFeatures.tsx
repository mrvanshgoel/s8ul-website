import { useRef, useState } from 'react';
import { Play, X, ZoomIn } from 'lucide-react';
import front from './kit-0.png';
import rear from './kit-1.png';
import './merch.css';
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
const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

function Kit({ jersey, play }: { jersey: Jersey; play: () => void }) {
  const [back, setBack] = useState(false);
  const [missing, setMissing] = useState(false);
  const zoom = useRef<HTMLDialogElement>(null);
  const shop = safeUrl(jersey.purchaseUrl);
  const campaign = shop.split('?')[0] === 'https://s8ul.club/products/soul-new-jersey'
    && jersey.image?.includes('S8UL_JERSEY_FRONT_1.png');
  const photo = campaign ? (back ? rear : front) : safeUrl(jersey.image);
  const [model, ...title] = jersey.name.split('|');
  const label = title.join('|').trim() || model;
  return <article className="kit">
    <div className="kit-gallery">
      {photo && !missing ? <>
        <button className="kit-photo" aria-label={'Enlarge ' + jersey.name} onClick={() => zoom.current?.showModal()}>
          <img src={photo} alt={jersey.name + (back ? ' back' : ' front')} onError={() => setMissing(true)}/>
          <ZoomIn aria-hidden="true"/>
        </button>
        <dialog ref={zoom} aria-label={jersey.name} onClick={() => zoom.current?.close()}>
          <button aria-label="Close enlarged view"><X/></button>
          <img src={photo} alt={jersey.name}/>
        </dialog>
      </> : <p>Photo unavailable</p>}
      {campaign && <div className="kit-views" role="group" aria-label="Jersey view">
        {['Front','Back'].map((side,i) => <button key={side} aria-pressed={back === Boolean(i)}
          onClick={() => { setBack(Boolean(i)); setMissing(false); }}>{side}</button>)}
      </div>}
    </div>
    <div className="kit-info">
      <small>{title.length ? model : 'S8UL Merchandise'}</small>
      <h2>{campaign && label.toLowerCase() === 'the ones who stayed' ? <>The ones<br/>who <em>stayed</em></> : label}</h2>
      {typeof jersey.price === 'number' && Number.isFinite(jersey.price) && <strong>{currency.format(jersey.price)}</strong>}
      {shop && <><a className="kit-buy" href={shop} target="_blank" rel="noopener noreferrer">Shop the jersey <ArrowUpRight/></a>
        <p>Select your size and check availability at the official store.</p></>}
      <button className="kit-watch" onClick={play}><Play size={16}/> Watch the launch film</button>
    </div>
  </article>;
}

export function JerseyShop() {
  const [playing, setPlaying] = useState(false);
  const film = useRef<HTMLElement>(null);
  function closeFilm() {
    setPlaying(false);
    requestAnimationFrame(() => film.current?.querySelector<HTMLButtonElement>('.kit-poster')?.focus());
  }
  function play() {
    setPlaying(true);
    requestAnimationFrame(() => {
      film.current?.querySelector('iframe')?.focus({ preventScroll: true });
      film.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  }
  const { data, state } = usePublicApi<{ jerseys: Jersey[] }>('/api/jerseys');
  const jerseys = Array.isArray(data?.jerseys) ? data.jerseys.filter(j => j && typeof j.name === 'string') : [];
  return <div className="merch">
    <h1 className="sr-only">S8UL Merchandise</h1>
    {state === 'loading' && <p role="status">Loading jerseys…</p>}
    {state === 'error' && <p role="status">The jersey shop is temporarily unavailable. Please try again later.</p>}
    {state === 'ready' && !jerseys.length && <p>No jerseys are listed right now.</p>}
    {jerseys.map((jersey,i) => <Kit key={jersey.name + i} jersey={jersey} play={play}/>)}
    <section id="kit-film" ref={film} aria-label="Official launch film">
      {playing ? <div className="kit-player">
        <button type="button" className="kit-close" onClick={closeFilm} aria-label="Close launch film">
          <X size={22} aria-hidden="true"/>
        </button>
        <iframe title="S8UL — The Ones Who Stayed"
        src="https://www.youtube-nocookie.com/embed/EpkaP4wHKKg?autoplay=1&playsinline=1&rel=0"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>
      </div>
        : <button className="kit-poster" onClick={play}>
          <span>Official launch film</span>
          <b>The ones<br/>who stayed</b>
          <span><Play size={18} fill="currentColor"/> Play film</span>
        </button>}
    </section>
    <div className="kit-links">
      <a href="https://www.instagram.com/p/DfemWYrkQbi/" target="_blank" rel="noopener noreferrer"><Instagram size={18}/> View the Instagram post</a>
      <Link to="/partners">Partner with us <ArrowUpRight size={17}/></Link>
    </div>
  </div>;
}
