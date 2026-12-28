import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sections } from './contentStore';
import logo from '../img/s8ul-mascot-logo.webp';
import { safeUrl, usePublicApi } from './liveApi';
import type { LiveChannel } from './liveApi';
import './admin.css';

const groups: [string, string][] = [
  ['liveChannels', 'S8UL Live'],
  ['siteCopy', 'Page introductions'], ['tagline', 'Home tagline'], ['highlights', 'Home highlights'], ['pillars', 'Home pillars'],
  ['story', 'Organisation story'], ['timeline', 'Timeline'], ['storyChapters', 'Story chapters'],
  ['storyScenes', 'Story scenes'], ['storyMoments', 'Story moments'], ['signatureAwards', 'Trophy room'],
  ['teams', 'Teams and rosters'], ['creators', 'Creators'], ['owners', 'Founders'],
];
type Path = (string | number)[];
type ManagedChannel = { name: string; platform: 'youtube' | 'kick'; url: string; hidden?: boolean };
function LiveChannelEditor({ value, change }: { value: ManagedChannel[]; change: (value: ManagedChannel[]) => void }) {
  const api = usePublicApi<{ creators: LiveChannel[] }>('/api/live', 60000);
  const [removed, setRemoved] = useState<string[]>([]);
  const [deleting, setDeleting] = useState('');
  const [deleteMessage, setDeleteMessage] = useState('');
  const channelKey = (c: LiveChannel) => c.platform + ':' + (c.channelId || '');
  const channels = (Array.isArray(api.data?.creators) ? api.data.creators : []).filter(c => !removed.includes(channelKey(c)));
  const deleteChannel = async (c: LiveChannel) => {
    if (!c.channelId || !window.confirm('Permanently remove ' + c.name + ' from the Live API?')) return;
    const key = channelKey(c); setDeleting(key); setDeleteMessage('');
    try {
      const response = await fetch('/api/live-channel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ platform: c.platform, channelId: c.channelId }) });
      if (!response.ok) throw Error('Delete failed. Check admin session and Live API configuration.');
      setRemoved(v => [...v, key]); setDeleteMessage(c.name + ' removed from the Live API.');
    } catch (e) { setDeleteMessage(e instanceof Error ? e.message : 'Delete failed.'); }
    finally { setDeleting(''); }
  };
  const [platform, setPlatform] = useState<'all' | 'youtube' | 'kick'>('all');
  const [query, setQuery] = useState('');
  const update = (index: number, patch: Partial<ManagedChannel>) => change(value.map((c, i) => i === index ? { ...c, ...patch } : c));
  return <div className="admin-fields">
    <p>Remove API channels permanently here. Website-only channel edits can be published separately.</p>
    {deleteMessage && <p role="status">{deleteMessage}</p>}
    {value.map((channel, i) => !channel.hidden && <div className="admin-item admin-fields" key={i}>
      <label>Creator name<input value={channel.name} onChange={e => update(i, { name: e.target.value })} /></label>
      <label>Platform<select value={channel.platform} onChange={e => update(i, { platform: e.target.value as ManagedChannel['platform'] })}>
        <option value="youtube">YouTube</option><option value="kick">Kick</option>
      </select></label>
      <label>Channel URL<input type="url" value={channel.url} placeholder="https://" onChange={e => update(i, { url: e.target.value })} /></label>
      <button type="button" className="admin-danger" onClick={() => change(value.filter((_, j) => i !== j))}>Remove channel</button>
    </div>)}
    <button type="button" onClick={() => change([...value, { name: '', platform: 'youtube', url: '' }])}>+ Add channel</button>
    <h3>Live API channels <small>({channels.length})</small></h3>
    {api.state === 'loading' && <p>Loading channels…</p>}
    {api.state === 'error' && <p role="status">Live API unavailable. Retrying automatically.</p>}
    {api.state === 'ready' && !channels.length && <p>No channels returned by the API.</p>}
    <div className="admin-actions">{(['all', 'youtube', 'kick'] as const).map(p =>
      <button type="button" key={p} aria-pressed={platform === p} onClick={() => setPlatform(p)}>{p === 'all' ? 'All' : p === 'youtube' ? 'YouTube' : 'Kick'}</button>)}</div>
    <input aria-label="Search channels" placeholder="Search creator name…" value={query} onChange={e => setQuery(e.target.value)} />
    <div className="admin-api-channels">{channels.filter(c => (platform === 'all' || c.platform === platform) && c.name.toLowerCase().includes(query.toLowerCase())).map((channel, i) => <div key={channel.name + channel.platform + i}>
      <strong>{channel.name}</strong><span>{channel.platform === 'youtube' ? 'YouTube' : 'Kick'}</span>
      <span>{channel.status || (channel.isLive ? 'Live' : 'Offline')}</span>
      {safeUrl(channel.streamUrl) && <a href={safeUrl(channel.streamUrl)} target="_blank" rel="noopener noreferrer">Open stream ↗</a>}
      <button type="button" className="admin-danger" disabled={!channel.channelId || !!deleting} onClick={() => void deleteChannel(channel)}>{deleting === channelKey(channel) ? 'Removing…' : 'Remove from API'}</button>
    </div>)}</div>
  </div>;
}
function ChannelEditor({ value, path, change }: {
  value: { label: string; url: string }[]; path: Path;
  change: (path: Path, value: unknown) => void;
}) {
  const update = (index: number, url: string) => change(path, value.map((link, i) => i === index ? { ...link, url } : link));
  return <div className="admin-channel-editor">
    <strong>Creator channels</strong>
    {value.map((link, i) => <div className="admin-channel-row" key={i}>
      <label>{link.label || 'Channel'} URL
        <input type="url" value={link.url || ''} placeholder="https://…" onChange={e => update(i, e.target.value)} />
      </label>
      <button type="button" className="admin-danger" onClick={() => change(path, value.filter((_, j) => i !== j))}>Remove</button>
    </div>)}
    <div className="admin-actions">{['YouTube', 'Kick', 'Instagram'].map(platform =>
      <button type="button" key={platform} onClick={() => change(path, [...value, { label: platform, url: '' }])}>+ {platform}</button>)}</div>
  </div>;
}
function updateAt(value: unknown, path: Path, replacement: unknown): unknown {
  if (!path.length) return replacement;
  const [head, ...tail] = path;
  if (Array.isArray(value)) {
    const copy = [...value]; copy[Number(head)] = updateAt(copy[Number(head)], tail, replacement); return copy;
  }
  const copy = { ...(value as Record<string, unknown>) };
  copy[String(head)] = updateAt(copy[String(head)], tail, replacement); return copy;
}
function blankLike(value: unknown): unknown {
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, blankLike(v)]));
  if (typeof value === 'number') return 0;
  if (typeof value === 'boolean') return false;
  return '';
}
function Field({ value, path, name, change }: { value: unknown; path: Path; name: string; change: (path: Path, value: unknown) => void }) {
  const [error, setError] = useState('');
  const [fieldName, setFieldName] = useState('');
  if (name === 'links' && path[0] === 'creators' && Array.isArray(value)) {
    return <ChannelEditor value={value} path={path} change={change} />;
  }
  if (Array.isArray(value)) return <div className="admin-array">
    {value.map((item, i) => <details className="admin-item" key={i} open={value.length === 1 ? true : undefined}>
      <summary>{typeof item === 'object' && item ? String(item.name || item.game || item.title || item.label || item.year || name + ' ' + (i + 1)) : name + ' ' + (i + 1)}</summary>
      <Field value={item} path={[...path, i]} name={name} change={change} />
      <button type="button" className="admin-danger" onClick={() => change(path, value.filter((_, j) => i !== j))}>Remove item</button>
    </details>)}
    <button type="button" onClick={() => change(path, [...value, value.length ? blankLike(value[0]) :
      name === 'roster' ? { name: '', role: '', image: '' } :
      name === 'achievements' ? { text: '', year: '', place: 1, image: '' } : ''])}>Add item</button>
  </div>;
  if (value && typeof value === 'object') return <div className="admin-fields">
    {Object.entries(value).map(([key, item]) => <Field key={key} value={item} path={[...path, key]} name={key} change={change} />)}
    {path[0] === 'creators' && path.length === 2 && !('links' in value) &&
      <ChannelEditor value={[]} path={[...path, 'links']} change={change} />}
    <div className="admin-add-field">
      <input aria-label="New field name" placeholder="Field name, e.g. image" value={fieldName} onChange={e => setFieldName(e.target.value)} />
      <button type="button" disabled={!/^[a-zA-Z][a-zA-Z0-9]*$/.test(fieldName) || fieldName in value} onClick={() => {
        change(path, { ...value, [fieldName]: '' }); setFieldName('');
      }}>Add field</button>
    </div>
  </div>;
  if (typeof value === 'boolean') return <label className="admin-field"><span>{name}</span><input type="checkbox" checked={value} onChange={e => change(path, e.target.checked)} /></label>;
  const image = /image|photo|picture|avatar/i.test(name);
  return <div className="admin-field">
    <label><span>{name.replace(/([A-Z])/g, ' $1')}</span>
      {typeof value === 'number' ? <input type="number" value={value} onChange={e => change(path, Number(e.target.value))} /> :
        <textarea rows={String(value || '').length > 90 ? 4 : 1} value={String(value ?? '')} onChange={e => change(path, e.target.value)} />}
    </label>
    {image && <>
      {typeof value === 'string' && /^(data:image\/|\/|https?:)/.test(value) && <img className="admin-preview" src={value} alt="Preview" />}
      <label className="admin-upload">Upload image <input type="file" accept="image/*" onChange={e => {
        const file = e.target.files?.[0]; if (!file) return;
        if (file.size > 4 * 1024 * 1024) { setError('Choose an image under 4 MB.'); return; }
        const reader = new FileReader();
        reader.onload = () => { change(path, reader.result); setError(''); };
        reader.onerror = () => setError('Unable to read file.');
        reader.readAsDataURL(file);
      }} /></label>
    </>}
    {error && <small role="alert">{error}</small>}
  </div>;
}
export default function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [selected, setSelected] = useState('liveChannels');
  const [drafts, setDrafts] = useState<Record<string, unknown>>(() => structuredClone(sections));
  const [dirty, setDirty] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [saved, setSaved] = useState<Record<string, unknown>>(() => structuredClone(sections));
  useEffect(() => {
    fetch('/api/admin-session').then(r => r.json()).then(s => setAuthenticated(!!s.authenticated)).catch(() => {});
    fetch('/api/site-content').then(r => r.json()).then((s: Record<string, unknown>) => {
      setDrafts(d => ({ ...d, ...s })); setSaved(d => ({ ...d, ...s }));
    }).catch(() => {});
  }, []);
  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await fetch('/api/admin-session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      if (!r.ok) throw Error('Sign-in failed.');
      setAuthenticated(true); setPassword(''); setMessage('');
    } catch { setMessage('Sign-in failed. Check your password.'); }
  };
  const save = async () => {
    setSaving(true); setMessage('');
    try {
      const r = await fetch('/api/site-content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: selected, value: drafts[selected] }) });
      if (!r.ok) throw Error('Save failed. Check your session or image size.');
      setSaved(d => ({ ...d, [selected]: structuredClone(drafts[selected]) }));
      setDirty(d => d.filter(k => k !== selected)); setMessage('Changes published.');
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Save failed.'); }
    finally { setSaving(false); }
  };
  const change = (path: Path, value: unknown) => {
    setDrafts(d => ({ ...d, [selected]: updateAt(d[selected], path, value) }));
    setDirty(d => d.includes(selected) ? d : [...d, selected]); setMessage('');
  };
  if (!authenticated) return <div className="admin-login-page">
    <form className="admin-auth" onSubmit={login}>
      <img src={logo} alt="S8UL" />
      <small>CONTENT MANAGEMENT</small><h1>Admin sign in</h1>
      <p>Sign in to manage website content.</p>
      <label>Password <input type="password" placeholder="Enter admin password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button type="submit">Sign in</button>
      {message && <p role="alert">{message}</p>}
      <Link to="/">← Back to website</Link>
    </form>
  </div>;
  return <div className="admin-dashboard">
    <header className="admin-heading"><div><small>S8UL · CONTENT MANAGEMENT</small><h1>Site dashboard</h1></div><Link to="/">View website ↗</Link></header>
    {!authenticated ? <form className="admin-auth" onSubmit={login}><h2>Admin sign in</h2>
      <label>Password <input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button type="submit">Sign in</button>{message && <p role="alert">{message}</p>}
    </form> : <div className="admin-layout">
      <aside><h2>Website content</h2><input aria-label="Search content sections" placeholder="Find a section…" value={search} onChange={e => setSearch(e.target.value)} />{groups.filter(([, label]) => label.toLowerCase().includes(search.toLowerCase())).map(([key, label]) => <button key={key} className={selected === key ? 'selected' : ''} onClick={() => { setSelected(key); setMessage(''); }}>{label}{dirty.includes(key) ? ' •' : ''}</button>)}
        <Link to="/admin/pictures">Picture manager</Link>
        <button onClick={() => { void fetch('/api/admin-session', { method: 'DELETE' }); setAuthenticated(false); }}>Sign out</button>
      </aside>
      <section className="admin-editor"><div className="admin-editor-head"><div><small>CONTENT EDITOR</small><h2>{groups.find(([k]) => k === selected)?.[1]}</h2></div>
        <div className="admin-actions"><button className="admin-discard" disabled={!dirty.includes(selected)} onClick={() => {
          setDrafts(d => ({ ...d, [selected]: structuredClone(saved[selected]) }));
          setDirty(d => d.filter(k => k !== selected)); setMessage('Draft discarded.');
        }}>Discard</button><button disabled={saving || !dirty.includes(selected)} onClick={() => void save()}>{saving ? 'Publishing…' : 'Publish changes'}</button></div></div>
        {selected === 'liveChannels' ? <LiveChannelEditor value={Array.isArray(drafts.liveChannels) ? drafts.liveChannels : []} change={value => change([], value)} /> :
          <Field key={selected} value={drafts[selected]} path={[]} name={selected} change={change} />}
        {message && <p role="status">{message}</p>}
      </section>
    </div>}
  </div>;
}
