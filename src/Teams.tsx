import { siteCopy } from './siteCopy';
import { useEffect, useState } from 'react';
import { ArrowUpRight, ImagePlus, X } from 'lucide-react';
import archive from './data/archive.json';
import pictureFallbacks from './data/roster-picture-fallbacks.json';
import './teams.css';

type Player = { name: string; role?: string; tag?: string; isCoach?: boolean; image?: string; achievement?: string; achievementImage?: string; note?: string };
type Result = { year?: string; place?: number; text: string; image?: string };
type Team = { game: string; status?: string; roster?: Player[]; achievements?: Result[]; hasDetailView?: boolean; teamJourney?: { tagline?: string } };
const teams: Team[] = archive.teams;
type Pictures = Record<string, string>;
const fallbacks: Pictures = pictureFallbacks;
function assetPath(path?: string) {
  return path ? (/^https?:\/\//i.test(path) || path.startsWith('/') ? path : '/' + path.replace(/^(public\/|assets\/)/, '')) : '';
}
async function preparePicture(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > 20 * 1024 * 1024) throw new Error('Choose an image smaller than 20 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to process the image.');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', .82);
  } finally { bitmap.close(); }
}
function Picture({ src, name, kind }: { src: string; name: string; kind: 'player' | 'result' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return <div className={'team-picture team-picture-' + kind}>
    {src && !failed ? <>
      {kind === 'result' && <img className="award-backdrop" src={src} alt="" aria-hidden="true" />}
      <img className="picture-foreground" src={src} alt={name} onError={() => setFailed(true)} />
    </> :
      kind === 'player' ? <span aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span> :
        <div className="award-art-fallback" aria-label={'Achievement artwork unavailable for ' + name}>
          <img src="/img/team-soul-logo.png" alt="" />
          <span>Artwork unavailable</span>
        </div>}
  </div>;
}
export default function Teams({ admin = false }: { admin?: boolean }) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(teams.findIndex(t => t.hasDetailView));
  const [exploring, setExploring] = useState<number | null>(null);
  const [tab, setTab] = useState<'roster' | 'results'>('roster');
  const [adminTeam, setAdminTeam] = useState(0);
  const [pictures, setPictures] = useState<Pictures>({});
  const [connected, setConnected] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    fetch('/api/admin-session').then(r => r.json()).then((s: { authenticated: boolean }) => setAuthenticated(s.authenticated)).catch(() => {});
  }, []);
  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const response = await fetch('/api/admin-session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      if (!response.ok) throw new Error('Sign-in failed. Check the password or try again later.');
      setAuthenticated(true); setPassword(''); setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Sign-in failed.'); }
  };
  const signOut = async () => {
    await fetch('/api/admin-session', { method: 'DELETE' });
    setAuthenticated(false);
  };
  useEffect(() => {
    let active = true;
    const sync = async () => {
      try {
        const response = await fetch('/api/team-pictures');
        if (!response.ok) throw new Error('Picture storage is unavailable.');
        if (active) { setPictures(await response.json() as Pictures); setConnected(true); }
      } catch {
        if (active) { setConnected(false); setError('MongoDB picture storage is unavailable.'); }
      }
    };
    void sync();
    return () => { active = false; };
  }, [authenticated]);
  const close = () => { setExploring(null); setError(''); };
  useEffect(() => {
    if (exploring === null) return;
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { setExploring(null); setError(''); } };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [exploring]);
  const upload = async (key: string, file?: File) => {
    if (!file) return;
    setError('');
    try {
      const image = await preparePicture(file);
      const response = await fetch('/api/team-pictures', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, image }) });
      if (!response.ok) throw new Error('Unable to save the picture to MongoDB.');
      const refreshed = await fetch('/api/team-pictures');
      if (!refreshed.ok) throw new Error('Unable to refresh pictures.');
      setPictures(await refreshed.json() as Pictures);
    }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to read this image.'); }
  };
  const controls = (key: string, existing?: string) => !admin || !authenticated || pictures[key] || existing ? null : <div className="picture-controls">
    <label><ImagePlus size={15} /> Add picture
      <input type="file" accept="image/*" disabled={!connected} onChange={e => { void upload(key, e.target.files?.[0]); e.target.value = ''; }} />
    </label>
  </div>;
  const filtered = teams.map((team, index) => ({ team, index })).filter(({ team }) =>
    [team.game, team.status, ...(team.roster || []).map(p => p.name)].join(' ').toLowerCase().includes(query.toLowerCase()));
  const current = exploring === null ? undefined : teams[exploring];
  const firstPlaces = (current?.achievements || []).map((result, index) => ({ result, index })).filter(({ result }) =>
    result.place === 1 || (result.place == null && /\bchampions?\b|\b1st\b|#1\b/i.test(result.text)));
  if (admin) return <div className="inner-page admin-pictures">
    <section className="page-intro"><p className="eyebrow"><span />ADMIN</p><h1>Picture <span>manager.</span></h1><p>Manage player and achievement pictures in new_s8ul.</p></section>
    {!authenticated ? <form className="admin-login" onSubmit={signIn}>
      <label>Admin password <input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button type="submit">Sign in</button>
    </form> : <>
      <button className="admin-signout" onClick={() => void signOut()}>Sign out</button>
      <label className="admin-team-select">Select team <select value={adminTeam} onChange={e => setAdminTeam(Number(e.target.value))}>
        {teams.map((t, i) => <option value={i} key={t.game}>{t.game}</option>)}
      </select></label>
      <h2>Players</h2><div className="explorer-grid">
        {teams[adminTeam].roster?.map((p, i) => {
          const key = `p-${adminTeam}-${i}`;
          return <article className="explorer-card" key={key}>
            <Picture kind="player" name={p.name} src={assetPath(p.image) || pictures[key] || fallbacks[key]} /><h3>{p.name}</h3>
            {controls(key, p.image)}
            <div className="player-award-picture"><p>Achievement picture</p>
              <Picture kind="result" name={p.name + ' achievement'} src={assetPath(p.achievementImage) || pictures['award-' + key]} />
              {controls('award-' + key, p.achievementImage)}
            </div>
          </article>;
        })}
      </div>
      <h2>Team achievements</h2><div className="explorer-grid">
        {teams[adminTeam].achievements?.map((a, i) => {
          const key = `a-${adminTeam}-${i}`;
          return <article className="explorer-card" key={key}><Picture kind="result" name={a.text} src={assetPath(a.image) || pictures[key] || fallbacks[key]} />
            <h3>{a.text}</h3>{controls(key, a.image)}</article>;
        })}
      </div>
    </>}
    {error && <p role="alert">{error}</p>}
  </div>;
  return <div className="inner-page">
    <section className="page-intro"><p className="eyebrow"><span />COMPETITIVE DIVISIONS</p><h1>Teams behind<br /><span>S8UL.</span></h1><p>{siteCopy.teams.introduction}</p></section>
    <div className="directory-tools"><span>{filtered.length} divisions</span><label className="search-box"><span className="sr-only">Search teams or players</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a game or player" /><span>⌕</span></label></div>
    <div className="team-list">{filtered.map(({ team, index }) => {
      const open = expanded === index;
      return <article className={'team-entry ' + (open ? 'team-open' : '')} key={team.game}>
        <button className="team-summary" aria-expanded={open} onClick={() => setExpanded(open ? -1 : index)}>
          <span className="team-index">{String(index + 1).padStart(2, '0')}</span>
          <span className="team-title"><strong>{team.game}</strong><small>{team.roster?.length || 0} listed players</small></span>
          <span className="team-status">{team.status || 'Active'}</span><span className="team-awards">{team.achievements?.length || 0} results</span><span className="team-expand">{open ? '−' : '+'}</span>
        </button>
        {open && <div className="team-detail">
          <div className="roster-list"><span className="detail-label">ROSTER</span>
            {(team.roster || []).map((player, i) => <div className="roster-person team-player-row" key={i}>
              <Picture kind="player" name={player.name} src={assetPath(player.image) || pictures[`p-${index}-${i}`] || fallbacks[`p-${index}-${i}`]} />
              <strong>{player.name}</strong><small>{player.role || (player.isCoach ? 'Coach' : player.tag || '')}</small>
            </div>)}
          </div>
          <div className="team-results">
            <button className="explore-team" onClick={() => { setTab('roster'); setError(''); setExploring(index); }}>Explore roster <ArrowUpRight size={16} /></button>
          </div>
          {team.teamJourney?.tagline && <p className="team-note">{team.teamJourney.tagline}</p>}
        </div>}
      </article>;
    })}</div>
    {!filtered.length && <p>No teams or players found.</p>}
    {current && <div className="profile-overlay team-overlay" onClick={close}>
      <section className="team-explorer" role="dialog" aria-modal="true" aria-labelledby="explorer-title" onClick={e => e.stopPropagation()}>
        <button className="profile-close" aria-label="Close roster explorer" onClick={close} autoFocus><X /></button>
        <p className="eyebrow"><span />TEAM DIRECTORY</p><h2 id="explorer-title">{current.game}</h2>
        <div className="explorer-tabs" role="group" aria-label="Explore team">
          <button aria-pressed={tab === 'roster'} onClick={() => setTab('roster')}>Players</button>
          {!!firstPlaces.length && <button aria-pressed={tab === 'results'} onClick={() => setTab('results')}>Achievements</button>}
        </div>
        {error && <p role="alert">{error}</p>}
        <div className={'explorer-grid' + (tab === 'results' ? ' achievement-grid' : '')}>
          {tab === 'roster' ? (current.roster || []).map((player, i) => {
            const key = `p-${exploring}-${i}`;
            return <article className="explorer-card" key={key}>
              <Picture kind="player" name={player.name} src={assetPath(player.image) || pictures[key] || fallbacks[key]} />
              <h3>{player.name}</h3><p>{player.role || (player.isCoach ? 'Coach' : player.tag || 'Player')}</p>
              {player.note && <p>{player.note}</p>}
              {controls(key, player.image)}
            </article>;
          }) : firstPlaces.map(({ result, index: i }) => {
            const key = `a-${exploring}-${i}`;
            return <article className="explorer-card" key={key}>
              <Picture kind="result" name={result.text} src={assetPath(result.image) || pictures[key] || fallbacks[key]} />
              <h3>{result.text}</h3><p>{[result.year, result.place ? 'Place ' + result.place : ''].filter(Boolean).join(' · ') || 'Recorded result'}</p>
              {controls(key, result.image)}
            </article>;
          })}
        </div>
        {tab === 'results' && !current.achievements?.length && <p>No achievements are listed for this division yet.</p>}
      </section>
    </div>}
  </div>;
}
