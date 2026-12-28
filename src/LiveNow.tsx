import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Eye, Play, Radio, RefreshCw } from 'lucide-react';
import { groupLiveStreams, isExcludedChannel, safeUrl, usePublicApi } from './liveApi';
import type { LiveChannel } from './liveApi';
import mascot from '../img/s8ul-mascot-logo.webp';
import { sections } from './contentStore';

const filters = { all: 'All streams', youtube: 'YouTube', kick: 'Kick' };

function StreamCard({ streams }: { streams: LiveChannel[] }) {
  const channel = streams[0];
  const [failed, setFailed] = useState('');
  const thumbnail = safeUrl(channel.thumbnail);
  const avatar = safeUrl(channel.avatar);
  const platform = filters[channel.platform];
  const viewers = channel.viewers;
  return <article className="broadcast-card">
    <div className="broadcast-preview">
      {thumbnail && failed !== thumbnail
        ? <img src={thumbnail} alt="" onError={() => setFailed(thumbnail)} />
        : <img className="broadcast-mark" src={mascot} alt="" />}
      <div className="broadcast-stats">
        <span><i /> LIVE</span>
        {typeof viewers === 'number' && Number.isFinite(viewers) &&
          <span><Eye size={15} />{viewers.toLocaleString('en-IN')} watching</span>}
      </div>
    </div>
    <div className="broadcast-info">
      <div className="broadcast-channel">
        <img src={avatar || mascot} alt="" onError={e => { e.currentTarget.src = mascot; }} />
        <div><strong>{channel.name}</strong><small className={'stream-platform ' + channel.platform}>{platform}</small></div>
      </div>
      <h2>{channel.title || channel.name + ' on ' + platform}</h2>
      <div className="stream-actions">{streams.map(stream => {
        const link = safeUrl(stream.streamUrl);
        const label = filters[stream.platform];
        return <div key={stream.platform + (stream.channelId || link || stream.name)}>
          {streams.length > 1 && <p>{label} · {stream.title || 'Live stream'}</p>}
          {link && <a href={link} target="_blank" rel="noopener noreferrer">
            <Play size={15} fill="currentColor" /> Watch on {label} <ArrowUpRight size={17} />
          </a>}
        </div>;
      })}</div>
    </div>
  </article>;
}

export function S8ulLivePage() {
  const { data, state } = usePublicApi<{ creators: LiveChannel[] }>('/api/live', 60000);
  const [filter, setFilter] = useState<keyof typeof filters>('all');
  const managed = Array.isArray(sections.liveChannels) ? sections.liveChannels as { name: string; platform: 'youtube' | 'kick'; url: string; hidden?: boolean }[] : [];
  const channels = Array.isArray(data?.creators) ? data.creators.filter(c => c && !isExcludedChannel(c) && (c.platform === 'youtube' || c.platform === 'kick') &&
    !managed.some(m => m.hidden && m.name === c.name && m.platform === c.platform)) : [];
  const live = channels.filter(c => filter === 'all' || c.platform === filter);
  const groups = groupLiveStreams(live).map(group => group.sort((a,b) => (b.viewers ?? 0) - (a.viewers ?? 0)))
    .sort((a,b) => (b[0].viewers ?? 0) - (a[0].viewers ?? 0));
  const allLive = groupLiveStreams(channels).length;
  const partial = channels.some(c => c.status === 'unavailable');
  const loading = state === 'loading';
  const error = state === 'error';
  return <div className="inner-page broadcast-page">
    <div className="broadcast-heading">
      <div>
        <p className="broadcast-eyebrow"><i /> CREATOR BROADCASTS</p>
        <h1>S8UL <span>Live</span><Radio aria-hidden="true" /></h1>
        <p>Watch S8UL creators on YouTube and Kick.</p>
      </div>
      <div className="broadcast-tabs" role="group" aria-label="Filter streams by platform">
        {(Object.keys(filters) as (keyof typeof filters)[]).map(key =>
          <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {filters[key]}
          </button>)}
      </div>
    </div>
    <div className="broadcast-section-heading"><div><span>STREAM DIRECTORY</span><h2>On air now</h2></div><div className="broadcast-count"><i /> {groups.length} live</div></div>
    {error && !!groups.length && <p role="status">Live status could not refresh. Showing the last checked streams.</p>}
    <section aria-label="Live streams" className={"broadcast-grid" + (groups.length === 1 ? " broadcast-single" : "")}>
      {groups.length ? groups.map(group =>
        <StreamCard key={group[0].name} streams={group} />
      ) : <div className="broadcast-empty" role="status">
        <img src={mascot} alt="" />
        <div>
          <h2>{loading ? 'Checking streams…' : error ? 'Live status unavailable' :
            filter === 'all' ? 'No live streams right now' : 'No live streams on ' + filters[filter]}</h2>
          {error && <p>We’ll retry automatically in a minute.</p>}
          {!loading && (allLive > 0 && filter !== 'all' ? <button onClick={() => setFilter('all')}>Show all streams</button> :
            <Link to="/creators">Explore creators <ArrowUpRight size={16} /></Link>)}
        </div>
      </div>}
    </section>
    <div className="broadcast-footer">
      <span><RefreshCw size={13} /> Updates every minute{partial && !error ? ' · Some channels unavailable' : ''}</span>
      {!!groups.length && <Link to="/creators">All creators <ArrowUpRight size={16} /></Link>}
    </div>
    {managed.some(c => !c.hidden && safeUrl(c.url)) && <section className="broadcast-unavailable">
      <h2>Creator channels</h2>
      <div>{managed.filter(c => !c.hidden && safeUrl(c.url)).map((c, i) =>
        <a key={c.url + i} href={safeUrl(c.url)} target="_blank" rel="noopener noreferrer">
          {c.name} · {filters[c.platform]} <ArrowUpRight size={13} />
        </a>)}</div>
    </section>}
    {state === 'ready' && partial && <details className="broadcast-unavailable">
      <summary>Channels awaiting status verification</summary>
      <p>These channels could not be checked. Visit the platform to confirm whether they are live.</p>
      <div>{channels.filter(c => c.status === 'unavailable').map((c, i) =>
        <a key={c.name + c.platform + i} target="_blank" rel="noopener noreferrer"
          href={safeUrl(c.streamUrl) || (c.platform === 'youtube'
            ? 'https://www.youtube.com/results?search_query=' + encodeURIComponent(c.name)
            : 'https://kick.com/search?query=' + encodeURIComponent(c.name))}>
          {c.name} · {filters[c.platform]} <ArrowUpRight size={13} />
        </a>)}</div>
    </details>}
  </div>;
}
