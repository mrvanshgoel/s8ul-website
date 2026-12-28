import 'dotenv/config';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

dotenv.config({ path: '.env.local', quiet: true });
const client = new MongoClient(process.env.MONGODB_URI);
const types = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif' };
async function* files(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* files(name);
    else if (entry.isFile() && types[path.extname(name).toLowerCase()]) yield name;
  }
}
await client.connect();
try {
  const db = client.db(process.env.MONGODB_DB || 's8ul_archive');
  const target = db.collection('new_s8ul');
  let added = 0, preserved = 0;
  async function save(id, document) {
    const result = await target.updateOne({ _id: id }, { $setOnInsert: document }, { upsert: true });
    if (result.upsertedCount) added++; else preserved++;
  }
  for (const dir of ['img', 'public', 'src/data/public']) {
    for await (const file of files(dir)) {
      const name = file.replaceAll('\\', '/');
      const data = await readFile(file);
      if (data.length > 15_000_000) { console.warn('Skipped oversized file', name); continue; }
      await save('file:' + name, { filename: path.basename(file), path: name, contentType: types[path.extname(file).toLowerCase()], data, size: data.length });
    }
  }
  for (const name of ['assets', 'photos', 'pictures']) {
    for await (const doc of db.collection(name).find()) {
      await save(name + ':' + String(doc._id), { sourceCollection: name, original: doc });
    }
  }
  console.log({ added, preserved, total: await target.countDocuments() });
} finally { await client.close(); }
