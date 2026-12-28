const fs = require('node:fs');
const file = 'src/data/archive.json';
const archive = JSON.parse(fs.readFileSync(file, 'utf8'));
// Saved S8UL Live channel records supplied by the user.
const records = [
  ['8bit Beg4Mercy','UCOjgTuou4IgCyupXtFhB0eQ','8bitmercy'],
  ['8bit Binks69','UCSQ7hHnWkDMyDBEp-h1Pqbg','binks69'],
  ['Goldy','UCYRY748zxmc_WNrnB6UzJpg','8bit_goldy'],
  ['8bit HeadFlicker','UC9DsaOmKvy1TJ4jE4DZrj2Q','8bitheadflicker'],
  ['8bit Mafia','UC90jA5f1LD7sUdI-3WPCurw','8bit_mafia'],
  ['8bit MAMBA','UCPzIOAKAvphrnIfa9wFj69w','8bitmamba'],
  ['8bit PitajiPlayz','UC4rnJFlsO1TC9FJMTWMPNdw','8bitpitajiplayzz'],
  ['8bit RusherwOw','UC0qZIIZZTbwjkk9MFLc0JWA','8bit_rusherwow'],
  ['Thug','UCV01cEjT9EGakHXILA_uZOQ','8bit_thug'],
  ['8bit_rebel','UC8FdNWpVMjBrHxv4FTse5rw','8bitrebel'],
  ['Amya Bhagat','UCpThfYzX13SYyK1znEI3bWg','amyaplays'],
  ['Ankkita C','UCH4YXG1SMJQsbG8T8gK42Lg','ankkitac'],
  ['Dattarx','UCJD5R47XWLmJ7nn18T2ZW4w','dattraxgg'],
  ['Gigi','UCHrnXw9FSuW5ysGGy77FvRQ','gigigonemad'],
  ['JokerKiHaveli','UCXFWPJ2dnOryABAOSoMzbxA','jokerkihaveli'],
  ['JONTY',['UCc4QoaR4OBA_tQB6qLih4HA','UCzSF7iW2aWojscqWmKvIg4A','UC3HeZV-b8vJSUEnTYwaP2lg'],'jontygamings8ul'],
  ['K18','UCa53p7RNvfUhA2NSXo2J0rg','ketan_k18'],
  ['Krutika Plays','UC6GIR5W1Bm5Moc3kzKV-nhw','krutikaplays'],
  ['Mavi','UCNawD-EOzpfjDs5CBs5mBiQ','mavi'],
  ['Mili Kya Mili','UCcz2rzroRCKuR0pi6Oj-SbQ','milikyamili'],
  ['Mortal','UC7Q7pl0z0MrdayvmAnchlJQ','mortal'],
  ['Motacore','UCBkGU9m2COinDZVSU7zoa9A','motaacores8ul'],
  ['Mr. Jay','UCt4BTs2uosxom2bEhj7_wMg','mr_jay'],
  ['Pahadi','UC27cAjoHJBraU2uOd8e5SOA','pahadigamer'],
  ['Payal Gaming','UCwA3yPBSbZpwse6Q0aA2LPg','payalgaming'],
  ['pot HEAD','UCLc9DIvJ7qDuBs95HeeWJ1A','pothead'],
  ['Prateek','UC_qwc3gxud_vmh9UFMWKywQ','prateekyt'],
  ['Rocky & RDX','UCXuEDdY_5dB_ar0pp7dZIxA','s8ulrockyrdx'],
  ['Sherlock','UCapZuwxUYowSOfLDfVA82vg','sherlock'],
  ['SID','UC5DKK8zzpG7dt8FLEzT_mnw','s8ul_sid'],
  ['Simarpsy','UC6G2k8Zf90laHyHKl1l8W3g',null],
  ['Snax Gaming','UCQfBN7Ut5TiZJAhMo_Rgfyw','snaxgaming'],
  ['SOUL VipeR','UCQ-aRbnit-y0TlR7CpNSJWA','soulviper'],
  ['SouL Zeref','UC0kGLKFjnuCqndpovCaREGA','soulzeref'],
  ['Soul Aman','UC8WflNvMem7FJKbeFuw5jFQ','soulaman'],
  ['Willy','UCKvROO5I2AUtFA4pjtxJz-w','willygaming'],
];
const profiles = [...archive.creators, ...archive.owners];
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
for (const [name, ids, kick] of records) {
  const profile = profiles.find(p => norm(p.name) === norm(name) ||
    norm(p.name.match(/"([^"]+)"/)?.[1] || '') === norm(name));
  if (!profile) throw Error('Unmatched profile: ' + name);
  const links = (profile.links || []).filter(l => !/^youtube(?: \d+)?$|^kick$/i.test(l.label));
  for (const [i, id] of [ids].flat().entries()) {
    links.push({ label: Array.isArray(ids) ? 'YouTube ' + (i + 1) : 'YouTube', url: 'https://www.youtube.com/channel/' + id });
  }
  if (kick) links.push({ label: 'Kick', url: 'https://kick.com/' + kick });
  profile.links = links;
}
fs.writeFileSync(file, JSON.stringify(archive, null, 2) + '\n');
console.log('Updated ' + records.length + ' profiles.');
