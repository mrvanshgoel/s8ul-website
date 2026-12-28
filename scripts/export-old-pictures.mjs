import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
dotenv.config({ path: '.env.local', quiet: true });
const client = await new MongoClient(process.env.MONGODB_URI).connect();
const root = process.argv[2];
if (!root) throw new Error('Export directory required');
try {
  const db = client.db(process.env.MONGODB_DB || 's8ul_archive');
  let count = 0;
  for (const name of ['photos', 'assets', 'pictures']) {
    const dir = path.join(root, name);
    await mkdir(dir, { recursive: true });
    for await (const doc of db.collection(name).find()) {
      const value = doc.dataUrl || doc.image || doc.data;
      let bytes, ext = 'jpg';
      if (typeof value === 'string') {
        const match = /^data:image\/([\w+.-]+);base64,(.+)$/s.exec(value);
        if (!match) continue;
        ext = match[1] === 'jpeg' ? 'jpg' : match[1].split('+')[0];
        bytes = Buffer.from(match[2], 'base64');
      } else if (value?._bsontype === 'Binary') {
        bytes = Buffer.from(value.buffer);
        ext = ({ 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg' })[doc.contentType] || 'jpg';
      } else continue;
      const label = String(doc.key || doc.filename || doc._id).replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 130);
      await writeFile(path.join(dir, String(++count).padStart(3, '0') + '_' + label + '.' + ext), bytes);
    }
  }
  console.log('Exported', count, 'pictures');
} finally { await client.close(); }
