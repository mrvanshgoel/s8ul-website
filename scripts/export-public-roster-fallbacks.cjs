// Export only pictures already served by the public roster endpoint.
const fs = require('node:fs');
const path = require('node:path');
async function main() {
  const response = await fetch('http://127.0.0.1:8080/api/team-pictures');
  if (!response.ok) throw Error('Local picture endpoint unavailable');
  const pictures = await response.json();
  const { teams } = require('../src/data/archive.json');
  const allowed = new Set();
  teams.forEach((team, ti) => {
    (team.roster || []).forEach((_, pi) => allowed.add('p-' + ti + '-' + pi));
    (team.achievements || []).forEach((a, ai) => {
      if (a.place === 1 || (a.place == null && /\bchampions?\b|\b1st\b|#1\b/i.test(a.text))) allowed.add('a-' + ti + '-' + ai);
    });
  });
  const dir = path.join('public', 'img', 'roster-fallbacks');
  fs.mkdirSync(dir, { recursive: true });
  const manifest = {};
  for (const key of allowed) {
    const match = typeof pictures[key] === 'string' && pictures[key].match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) continue;
    const filename = key + '.' + (match[1] === 'jpeg' ? 'jpg' : match[1]);
    fs.writeFileSync(path.join(dir, filename), Buffer.from(match[2], 'base64'));
    manifest[key] = '/img/roster-fallbacks/' + filename;
  }
  fs.writeFileSync('src/data/roster-picture-fallbacks.json', JSON.stringify(manifest, null, 2) + '\n');
  console.log('Exported ' + Object.keys(manifest).length + ' public roster pictures.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
