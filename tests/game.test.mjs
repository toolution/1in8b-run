import test from 'node:test';
import assert from 'node:assert/strict';
import { events } from '../src/events.mjs';
import { copy } from '../src/locales.mjs';
import { newLife, choose, derive, restoreLife, storyFor } from '../src/engine.mjs';
import worker, { preferredLanguage } from '../worker.mjs';

test('three distinct priorities produce different complete stories with bounded scores', () => {
 const outcomes = [];
 for (let strategy = 0; strategy < 3; strategy++) {
  let life = newLife('fullstory');
  for (let stage = 0; stage < 12; stage++) {
   assert.equal(derive(life).age, 18 + stage * 5);
   life = choose(life, strategy);
   assert(derive(life).stats.every(value => value >= 0 && value <= 100));
  }
  const final = derive(life);
  assert.equal(final.complete, true);
  assert.equal(final.age, 78);
  assert.equal(final.history.length, 12);
  assert.throws(() => choose(life, 0));
  outcomes.push(final.stats.join(','));
 }
 assert.equal(new Set(outcomes).size, 3);
});
test('scenario links reproduce situations, and local save restores choices without trusting scores', () => {
 const life = choose(choose(newLife('sharedcode'), 2), 0);
 const restored = restoreLife(JSON.parse(JSON.stringify({ ...life, stats: [999, 999, 999, 999] })));
 assert.deepEqual(derive(restored), derive(life));
 assert.deepEqual(storyFor(life.seed), storyFor('sharedcode'));
 assert(new Set(Array.from({ length: 30 }, (_, i) => storyFor('seed' + i)[0].id)).size > 1);
});
test('corrupt saves and invalid inputs cannot inject a different game state', () => {
 for (const raw of [null, {}, { v: 1, seed: 'x', choices: Array(13).fill(0) }, { v: 1, seed: '<script>', choices: [] }, { v: 1, seed: 'x', choices: [3] }, { v: 1, seed: 'x', choices: ['1'] }]) assert.equal(restoreLife(raw), null);
 assert.throws(() => newLife('invalid seed'));
 assert.throws(() => choose(newLife('x'), -1));
});
test('every playable chapter is fully authored in all supported languages', () => {
 for (let stage = 0; stage < 12; stage++) assert(events.some(event => event.stage === stage));
 for (const event of events) {
  assert.equal(event.options.length, 3);
  for (const lang of Object.keys(copy)) {
   assert(event.title[lang]); assert(event.body[lang]);
   for (const option of event.options) { assert(option.text[lang]); assert.equal(option.delta.length, 4); }
  }
 }
});
test('withdrawn bundles, scripts, locales, and deep links never reach static asset storage', async () => {
 const env = { ASSETS: { fetch: () => { throw new Error('Legacy request must not reach assets'); } } };
 for (const path of ['/a/en.8b7b880596.js', '/a/ko.b3a15960c5.js', '/local-api.js', '/labw.en.9b426db735.js', '/styles/reference.css', '/ja/', '/fr/terms/', '/zh/tokusho/', '/en/c/', '/en/buy/', '/icon-512.png', '/%61/en.8b7b880596.js']) {
  const result = await worker.fetch(new Request('https://1in8b.run' + path), env);
  assert([410, 404].includes(result.status), path);
  assert(result.headers.get('X-Robots-Tag').includes('noindex'));
  assert.equal(result.headers.get('Cache-Control'), 'no-store');
 }
});
test('current pages are accessible while previews stay out of search results', async () => {
 const env = { ASSETS: { fetch: async () => new Response('new content', { headers: { 'Content-Type': 'text/html' } }) } };
 for (const lang of ['en', 'zh-hans', 'ko']) {
  for (const page of ['', 'terms/', 'privacy/', 'about/', 'help/']) {
   const result = await worker.fetch(new Request(`https://1in8b.run/${lang}/${page}`), env);
   assert.equal(result.status, 200);
   assert.equal(result.headers.has('X-Robots-Tag'), false);
  }
 }
 const preview = await worker.fetch(new Request('https://preview.workers.dev/en/'), env);
 assert.equal(preview.headers.get('X-Robots-Tag'), 'noindex, nofollow');
});
test('root routing honors language preferences and carries only the existing query', async () => {
 assert.equal(preferredLanguage('en;q=0,ko;q=0.8,zh;q=0.2'), 'ko');
 assert.equal(preferredLanguage(null), 'en');
 assert.equal(preferredLanguage('zh-CN, en;q=0.9'), 'zh-hans');
 const result = await worker.fetch(new Request('https://1in8b.run/?seed=hello', { headers: { 'Accept-Language': 'ko' } }), {});
 assert.equal(result.status, 302);
 assert.equal(result.headers.get('Location'), '/ko/?seed=hello');
});
