import { MongoClient } from 'mongodb';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import archive from '../src/data/archive.json';
import { serveChannelVideos } from './channelVideos';

let connection: Promise<MongoClient> | undefined;
export function pictureApi(uri: string, dbName: string, adminPassword: string, liveConfig?: { baseUrl: string; token: string }) {
  const sessions = new Map<string, number>();
  const digest = (value: string) => createHash('sha256').update(value).digest();
  const authenticated = (req: IncomingMessage) => {
    const token = req.headers.cookie?.split(';').map(s => s.trim()).find(s => s.startsWith('s8ul_session='))?.slice(13);
    return !!token && (sessions.get(token) || 0) > Date.now();
  };
  const attempts = new Map<string, { count: number; until: number }>();
  async function collection() {
    if (!uri) throw new Error('MongoDB is not configured');
    connection ||= new MongoClient(uri).connect().catch(error => { connection = undefined; throw error; });
    return (await connection).db(dbName).collection<{ _id: string; image?: string; original?: { key?: string; dataUrl?: string; image?: string }; sourceCollection?: string }>('new_s8ul');
  }
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = req.url?.split('?')[0];
    if (path === '/api/s8ul-videos') {
      if (req.method !== 'GET') { res.statusCode = 405; res.end('{}'); return; }
      await serveChannelVideos(res, liveConfig?.baseUrl || 'http://127.0.0.1:8081');
      return;
    }
    if (path === '/api/live' || path === '/api/jerseys') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      if (req.method !== 'GET') { res.statusCode = 405; res.end('{}'); return; }
      try {
        const base = (liveConfig?.baseUrl || 'http://127.0.0.1:8081').replace(/\/+$/, '');
        const response = await fetch(base + path, { signal: AbortSignal.timeout(25000) });
        if (!response.ok) throw new Error('Upstream unavailable');
        res.end(JSON.stringify(await response.json()));
      } catch {
        res.statusCode = 502;
        res.end(JSON.stringify({ error: 'S8UL Live API is unavailable.' }));
      }
      return;
    }
    if (path !== '/api/team-pictures' && path !== '/api/admin-session' && path !== '/api/site-content' && path !== '/api/live-channel') return next();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (req.method === 'POST' && req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) {
        res.statusCode = 403; res.end('{}'); return;
      }
      if (path === '/api/live-channel') {
        if (req.method !== 'POST') { res.statusCode = 405; res.end('{}'); return; }
        if (!authenticated(req)) { res.statusCode = 401; res.end('{}'); return; }
        if (!liveConfig?.token || !liveConfig.baseUrl) { res.statusCode = 503; res.end(JSON.stringify({ error: 'Live API is not configured.' })); return; }
        let body = '';
        for await (const chunk of req) {
          body += chunk.toString();
          if (body.length > 2048) { res.statusCode = 413; res.end('{}'); return; }
        }
        let input: { platform?: string; channelId?: string };
        try { input = JSON.parse(body); } catch { res.statusCode = 400; res.end('{}'); return; }
        if (!['youtube','kick'].includes(input.platform || '') || !/^[a-zA-Z0-9_-]{1,100}$/.test(input.channelId || '')) {
          res.statusCode = 400; res.end('{}'); return;
        }
        const base = liveConfig.baseUrl.replace(/\/+$/, '') + '/api/admin/creators';
        const headers = { Authorization: 'Bearer ' + liveConfig.token };
        const listResponse = await fetch(base, { headers, signal: AbortSignal.timeout(10000) });
        if (!listResponse.ok) { res.statusCode = 502; res.end(JSON.stringify({ error: 'Live API unavailable.' })); return; }
        const records = await listResponse.json() as { _id: string; platform: string; channelId: string }[];
        const record = records.find(r => r.platform === input.platform && r.channelId === input.channelId);
        if (!record) { res.statusCode = 404; res.end(JSON.stringify({ error: 'Channel not found.' })); return; }
        const deleted = await fetch(base + '/' + encodeURIComponent(record._id), { method: 'DELETE', headers, signal: AbortSignal.timeout(10000) });
        if (!deleted.ok) { res.statusCode = 502; res.end(JSON.stringify({ error: 'Could not delete channel.' })); return; }
        res.end(JSON.stringify({ deleted: true })); return;
      }
      if (path === '/api/site-content') {
        const allowed = ['liveChannels', 'siteCopy', 'tagline', 'highlights', 'pillars', 'story', 'timeline', 'owners', 'creators', 'teams', 'storyChapters', 'storyScenes', 'storyMoments', 'signatureAwards'];
        await collection();
        const db = (await connection!).db(dbName);
        const content = db.collection<{ _id: string; value: unknown }>('new_s8ul');
        if (req.method === 'GET') {
          const docs = await content.find({ _id: { $in: allowed.map(k => 'content:' + k) } }).toArray();
          res.end(JSON.stringify(Object.fromEntries(docs.map(d => [d._id.slice(8), d.value])))); return;
        }
        if (req.method !== 'POST') { res.statusCode = 405; res.end('{}'); return; }
        if (!authenticated(req)) { res.statusCode = 401; res.end('{}'); return; }
        let body = '';
        for await (const chunk of req) {
          body += chunk.toString();
          if (body.length > 8_000_000) { res.statusCode = 413; res.end('{}'); return; }
        }
        const { key, value } = JSON.parse(body) as { key: string; value: unknown };
        if (!allowed.includes(key) || value === undefined || value === null) { res.statusCode = 400; res.end('{}'); return; }
        await content.updateOne({ _id: 'content:' + key }, { $set: { value } }, { upsert: true });
        res.end('{"saved":true}'); return;
      }
      if (path === '/api/admin-session') {
        if (req.method === 'GET') { res.end(JSON.stringify({ authenticated: authenticated(req) })); return; }
        if (req.method === 'DELETE') {
          const token = req.headers.cookie?.split(';').map(s => s.trim()).find(s => s.startsWith('s8ul_session='))?.slice(13);
          if (token) sessions.delete(token);
          res.setHeader('Set-Cookie', 's8ul_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
          res.end('{}'); return;
        }
        if (req.method !== 'POST') { res.statusCode = 405; res.end('{}'); return; }
        const ip = req.socket.remoteAddress || 'local';
        const previous = attempts.get(ip);
        const attempt = previous && previous.until > Date.now() ? previous : { count: 0, until: Date.now() + 600000 };
        if (attempt.count >= 10) { res.statusCode = 429; res.end(JSON.stringify({ error: 'Try again later.' })); return; }
        let body = '';
        for await (const chunk of req) {
          body += chunk.toString();
          if (body.length > 2048) { res.statusCode = 413; res.end('{}'); return; }
        }
        const password = JSON.parse(body).password;
        if (!adminPassword || typeof password !== 'string' || !timingSafeEqual(digest(password), digest(adminPassword))) {
          attempt.count++; attempts.set(ip, attempt);
          res.statusCode = 401; res.end(JSON.stringify({ error: 'Invalid password.' })); return;
        }
        attempts.delete(ip);
        const token = randomBytes(32).toString('hex');
        sessions.set(token, Date.now() + 8 * 3600000);
        res.setHeader('Set-Cookie', `s8ul_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`);
        res.end(JSON.stringify({ authenticated: true })); return;
      }
      if (req.method === 'GET') {
        const docs = await (await collection()).find(
          { $or: [{ image: { $exists: true } }, { sourceCollection: 'photos' }] },
          { projection: { image: 1, original: 1 } }
        ).toArray();
        const result: Record<string, string> = {};
        const originals = new Map<string, string>();
        for (const doc of docs) {
          if (doc.image) result[doc._id] = doc.image;
          if (doc.original?.key && doc.original.dataUrl) originals.set(doc.original.key.toLowerCase(), doc.original.dataUrl);
        }
        archive.teams.forEach((team, ti) => {
          team.roster?.forEach((p, pi) => {
            const games = team.game === 'Fighting Games' ? ['Tekken 8 (T8)', 'Street Fighter 6 (SF6)', 'Fatal Fury'] : [team.game];
            const image = games.map(g => originals.get((g + '::' + p.name).toLowerCase())).find(Boolean);
            if (image && !result[`p-${ti}-${pi}`]) result[`p-${ti}-${pi}`] = image;
          });
          team.achievements?.forEach((a, ai) => {
            const prefix = team.game.toLowerCase() + '::majortitle::';
            const title = a.text.toLowerCase().trim();
            const entry = [...originals].find(([key]) => key.startsWith(prefix) && (key.slice(prefix.length) === title || key.endsWith('-' + title) || key.endsWith(title + ' — champions')));
            if (entry && !result[`a-${ti}-${ai}`]) result[`a-${ti}-${ai}`] = entry[1];
          });
        });
        res.end(JSON.stringify(result));
      } else if (req.method === 'POST') {
        if (!authenticated(req)) { res.statusCode = 401; res.end(JSON.stringify({ error: 'Sign in required.' })); return; }
        let body = '';
        for await (const chunk of req) {
          body += chunk.toString();
          if (body.length > 2_000_000) { res.statusCode = 413; res.end('{}'); return; }
        }
        const { key, image } = JSON.parse(body) as { key: string; image: string };
        if (!/^(p-\d+-\d+|award-p-\d+-\d+|a-\d+-\d+)$/.test(key) ||
            !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image)) {
          res.statusCode = 400; res.end(JSON.stringify({ error: 'Invalid picture' })); return;
        }
        const result = await (await collection()).updateOne({ _id: key }, { $setOnInsert: { image } }, { upsert: true });
        res.end(JSON.stringify({ added: result.upsertedCount === 1 }));
      } else { res.statusCode = 405; res.end('{}'); }
    } catch {
      res.statusCode = 503;
      res.end(JSON.stringify({ error: 'Picture storage is unavailable.' }));
    }
  };
}
