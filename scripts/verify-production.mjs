import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url);
const base = 'https://1in8b.run';
const version = process.argv[2] || null;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const targets = [];
async function walk(dir, path = '') {
 for (const entry of await readdir(dir, { withFileTypes: true })) {
  const relative = path + entry.name;
  if (entry.isDirectory()) await walk(new URL(entry.name + '/', dir), relative + '/');
  else {
   const body = await readFile(new URL(entry.name, dir));
   targets.push({ path: '/' + relative.replace(/index\.html$/, ''), expected: 200, digest: hash(body) });
  }
 }
}
await walk(new URL('dist/', root));
const retired = JSON.parse(await readFile(new URL('tests/retired-scripts.json', root), 'utf8'));
for (const path of [...retired, '/styles/reference.css', '/ja/', '/fr/', '/en/c/', '/en/buy/', '/zh/terms/', '/%61/en.8b7b880596.js']) targets.push({ path, expected: 410 });
const results = [];
let next = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
 while (next < targets.length) {
  const item = targets[next++];
  try {
   const result = await fetch(base + item.path, { headers: { 'User-Agent': '1in8b-release-verification/1.0' }, signal: AbortSignal.timeout(40000) });
   const bytes = new Uint8Array(await result.arrayBuffer());
   const matches = item.digest ? hash(bytes) === item.digest : null;
   results.push({ path: item.path, status: result.status, expected: item.expected, matches_new_build: matches, ok: result.status === item.expected && (matches ?? true), cache_control: result.headers.get('Cache-Control') });
  } catch (error) { results.push({ path: item.path, ok: false, error: error.message }); }
 }
}));
for (const [language, location] of [['en', '/en/'], ['zh-CN', '/zh-hans/'], ['ko', '/ko/']]) {
 const result = await fetch(base + '/', { redirect: 'manual', headers: { 'Accept-Language': language, 'User-Agent': '1in8b-release-verification/1.0' } });
 results.push({ path: '/ (' + language + ')', status: result.status, location: result.headers.get('Location'), ok: result.status === 302 && result.headers.get('Location') === location });
}
results.sort((a, b) => a.path.localeCompare(b.path));
const report = { checked_at: new Date().toISOString(), domain: base, version, total: results.length, passed: results.filter(r => r.ok).length, retired_javascript_files: retired.length, results };
await writeFile(new URL('../../production-verification.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ ...report, results: results.filter(r => !r.ok) }, null, 2));
if (report.passed !== report.total) process.exitCode = 1;
