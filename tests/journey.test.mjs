import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { talents } from '../src/restart-data.mjs';
import { journeyEvents, journeyYears, aspirations, endings } from '../src/journey-data.mjs';
import * as old from '../src/restart-engine.mjs';
import { newLife, choose } from '../src/engine.mjs';
import {
 newRun, deriveRun, chooseRun, restoreRun, dailySeed, dailyDate, recommendedBuild,
 draftTalents, compatible, optionAvailable, getAspirationProgress,
 emptyProfile, restoreProfile, recordRun, startingStatsFor
} from '../src/journey-engine.mjs';

const build = (seed, extra = {}) => ({ ...recommendedBuild(seed), ...extra });
function finish(seed, strategy = 0, config = build(seed)) {
 let run = newRun(seed, config);
 for (let i = 0; i < 12; i++) {
  const state = deriveRun(run);
  const options = state.event.options.map((o, index) => ({ o, index })).filter(({ o }) => optionAvailable(o, state));
  assert(options.length > 0, `${state.event.id} has an available option`);
  const pick = typeof strategy === 'function' ? strategy(state, options, i) : options.find(({ index }) => index === (strategy + i) % 3) || options[0];
  run = chooseRun(run, pick.index);
 }
 return run;
}

test('v3 run replay is deterministic, bounded and does not mutate its input', () => {
 const run = finish('newwholelife');
 const original = JSON.stringify(run);
 const state = deriveRun(run);
 assert.equal(run.v, 3);
 assert.equal(state.complete, true);
 assert.equal(state.age, 78);
 assert.equal(state.history.length, 12);
 assert.equal(state.yearly.length, 48);
 assert.equal(state.yearly[0].age, 19);
 assert.equal(state.yearly.at(-1).age, 77);
 assert.equal(new Set(state.yearly.map(y => y.age)).size, 48);
 assert(state.ending && endings.some(e => e.id === state.ending.id));
 assert(state.stats.every(n => Number.isInteger(n) && n >= 0 && n <= 100));
 assert.deepEqual(deriveRun(restoreRun(JSON.parse(original))), state);
 assert.equal(JSON.stringify(run), original);
 assert.throws(() => chooseRun(run, 0));
 for (const h of state.history) {
  assert.equal(h.statsAfter.length, 4);
  const activations = h.years.flatMap(y => y.triggered);
  assert.equal(new Set(activations).size, activations.length);
 }
});

test('v1 and v2 saved games retain their exact rules, histories, scores and next choices', () => {
 let v1 = newLife('backwardv1');
 for (let i = 0; i < 6; i++) v1 = choose(v1, i % 3);
 assert.deepEqual(deriveRun(v1), old.deriveRun(v1));
 assert.deepEqual(chooseRun(v1, 2), old.chooseRun(v1, 2));
 const seed = 'backwardv2';
 let v2 = old.newRun(seed, build(seed));
 for (let i = 0; i < 12; i++) {
  assert.deepEqual(deriveRun(v2), old.deriveRun(v2));
  assert.deepEqual(restoreRun(v2), old.restoreRun(v2));
  const state = deriveRun(v2);
  const index = state.event.options.findIndex(o => old.optionAvailable(o, state));
  assert.deepEqual(chooseRun(v2, index), old.chooseRun(v2, index));
  v2 = chooseRun(v2, index);
 }
 assert.deepEqual(deriveRun(v2), old.deriveRun(v2));
 const legacyProfile = old.recordRun(old.emptyProfile(), v2);
 const migrated = recordRun(legacyProfile, v2);
 assert.equal(migrated.runs.length, legacyProfile.runs.length);
 for (const key of ['runs', 'seen', 'talents', 'achievements']) assert.deepEqual(migrated[key], legacyProfile[key]);
 assert.equal(migrated.archive.length, 1);
});

test('pre-upgrade v1 and v2 complete story fingerprints stay frozen', () => {
 const fixtures = [
  {
   run: { v: 1, seed: 'v1frozen20261028', choices: [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2] },
   digest: 'f0d58ad23893ff68cf89f704fff2fa050eb54a336c5364b608df1a95b2b37600'
  },
  {
   run: { v: 2, seed: 'v2frozen20261028', config: { allocation: [5, 5, 5, 5], talents: ['learner', 'resourceful', 'maker'], reroll: 0, carried: null }, choices: Array(12).fill(0) },
   digest: '26d478b849061949e563697be2960cae5e862eb97dde577e64bbbf91eb2f6b5f'
  }
 ];
 for (const fixture of fixtures) {
  const digest = createHash('sha256').update(JSON.stringify(deriveRun(fixture.run))).digest('hex');
  assert.equal(digest, fixture.digest, 'rules v' + fixture.run.v + ' must not change existing stories');
 }
});

test('the daily opening changes at UTC midnight and cannot use carry or redraw advantages', () => {
 assert.equal(dailySeed(new Date('2026-10-29T23:59:59Z')), 'daily20261029');
 assert.equal(dailySeed(new Date('2026-10-30T00:00:00Z')), 'daily20261030');
 assert.equal(dailySeed(new Date('2026-10-30T07:59:59+08:00')), 'daily20261029');
 assert.equal(dailyDate('daily20261029'), '2026-10-29');
 assert.equal(dailyDate('daily20260231'), null);
 assert.equal(dailyDate('randomseed'), null);
 assert.throws(() => dailySeed(new Date('invalid')));
 const seed = dailySeed(new Date('2026-10-29T12:00:00Z'));
 const first = recommendedBuild(seed, { mode: 'daily', carried: 'inventor', aspiration: 'maker' });
 assert.equal(first.carried, null);
 assert.equal(first.reroll, 0);
 assert.deepEqual(first, recommendedBuild(seed, { mode: 'daily', aspiration: 'maker' }));
 assert.throws(() => newRun(seed, { ...first, carried: 'inventor' }));
 assert.throws(() => newRun(seed, { ...first, reroll: 1 }));
 assert.throws(() => newRun('nondailyseed', { ...first }));
 assert.equal(newRun(seed, first).config.mode, 'daily');
});

test('recommended builds are playable and deliberately favor the requested stat', () => {
 for (const aspiration of aspirations) {
  for (let i = 0; i < 8; i++) {
   const seed = 'recommend' + i;
   const config = recommendedBuild(seed, { aspiration: aspiration.id });
   assert(compatible(config.talents));
   assert.equal(config.talents.length, 3);
   assert.equal(config.allocation.reduce((a, b) => a + b), 20);
   const focus = aspiration.stats?.[0]?.index ?? 0;
   const offered = draftTalents(seed);
   const affinity = t => t.start[focus] + (t.boost === focus ? 2 : 0);
   const bestAffinity = Math.max(...offered.map(affinity));
   if (aspiration.id !== 'balance') assert.equal(affinity(talents.find(t => t.id === config.talents[0])), bestAffinity);
   const scores = startingStatsFor(seed, config);
   assert(scores.every(n => n >= 0 && n <= 100));
   if (aspiration.id === 'balance') assert(Math.max(...scores) - Math.min(...scores) <= 18, 'balanced start avoids a concentrated stat build');
   assert(newRun(seed, config));
  }
 }
});

test('choices unlock their own callbacks and stepping away stops that chain', () => {
 const seed = 'causality';
 const chains = [
  { first: 'project-started', second: 'project-practiced' },
  { first: 'table-started', second: 'table-returned' },
  { first: 'journey-started', second: 'journey-routed' }
 ];
 chains.forEach((chain, branch) => {
  const opening = newRun(seed, build(seed));
  const continued = chooseRun(opening, branch);
  const next = deriveRun(continued);
  assert(next.flags.includes(chain.first));
  assert(next.event.requires.includes(chain.first));
  assert(next.event.priority > 0);
  const committed = chooseRun(continued, 0);
  const abandoned = chooseRun(continued, 2);
  assert(deriveRun(committed).flags.includes(chain.second));
  assert(!deriveRun(abandoned).flags.includes(chain.second));
  const commitmentState = deriveRun(committed);
  const nextOption = commitmentState.event.options.findIndex(o => optionAvailable(o, commitmentState));
  const nextChapter = deriveRun(chooseRun(committed, nextOption));
  assert(nextChapter.event.requires.includes(chain.second));
 });
});

test('locked commitments cannot be bypassed through a forged saved choice', () => {
 let checked = false;
 for (let trial = 0; trial < 12 && !checked; trial++) {
  const seed = 'v3locked' + trial;
  let run = newRun(seed, build(seed, { allocation: [10, 10, 0, 0] }));
  for (let stage = 0; stage < 12; stage++) {
   const state = deriveRun(run);
   const locked = state.event.options.findIndex(option => !optionAvailable(option, state));
   if (locked >= 0) {
    assert.throws(() => chooseRun(run, locked));
    assert.equal(restoreRun({ ...run, choices: [...run.choices, locked] }), null);
    checked = true;
    break;
   }
   run = chooseRun(run, 0);
  }
 }
 assert(checked, 'low-resource project commitments encounter a real requirement');
});

test('annual callbacks respect chronology and stop after an activity is paused or closed', () => {
 const paths = [
  { branch: 0, stop: 7, flag: 'project-closed', callback: 'v3-workshop-callback' },
  { branch: 1, stop: 7, flag: 'table-retired', callback: 'v3-table-callback' },
  { branch: 2, stop: 3, flag: 'journey-paused', callback: 'v3-route-callback' }
 ];
 for (const path of paths) {
  const callback = journeyYears.find(y => y.id === path.callback);
  assert(callback.forbids.includes(path.flag));
  for (let trial = 0; trial < 6; trial++) {
   const seed = 'closedroute' + trial;
   let run = newRun(seed, build(seed));
   for (let stage = 0; stage < 12; stage++) {
    const state = deriveRun(run);
    let index = stage === 0 ? path.branch : stage === path.stop ? 2 : 0;
    if (!optionAvailable(state.event.options[index], state)) index = state.event.options.findIndex(o => optionAvailable(o, state));
    run = chooseRun(run, index);
   }
   const state = deriveRun(run);
   assert(state.flags.includes(path.flag));
   const flags = new Set();
   let scores = [...state.startingStats];
   const applyFlags = item => { (item.removeFlags || []).forEach(f => flags.delete(f)); (item.flags || []).forEach(f => flags.add(f)); };
   for (const h of state.history) {
    applyFlags(h.selected);
    scores = [...h.choiceStats];
    for (const y of h.years) {
     assert(old.eligible(y.event, { stats: scores, flags, talentIds: new Set(run.config.talents), age: y.age }), 'annual prerequisites hold before ' + y.event.id);
     if (flags.has(path.flag)) assert.notEqual(y.event.id, path.callback);
     scores = scores.map((n, i) => n + y.delta[i]);
     applyFlags(y.event);
    }
   }
  }
 }
});

test('invalid and forged saves are rejected without granting progress', () => {
 const run = newRun('validsave', build('validsave'));
 const invalid = [
  null, {}, { ...run, v: 4 }, { ...run, seed: '<script>' },
  { ...run, choices: Array(13).fill(0) }, { ...run, choices: [3] },
  { ...run, choices: [0.5] }, { ...run, config: { ...run.config, aspiration: 'fake' } },
  { ...run, config: { ...run.config, mode: 'ranked' } },
  { ...run, config: { ...run.config, allocation: [10, 10, 1, 0] } },
  { ...run, config: { ...run.config, talents: ['maker', 'maker', 'maker'] } }
 ];
 for (const bad of invalid) {
  assert.equal(restoreRun(bad), null);
  assert.deepEqual(recordRun(emptyProfile(), bad), emptyProfile());
 }
 assert.throws(() => chooseRun(run, -1));
 assert.throws(() => chooseRun(run, '0'));
 assert.deepEqual(recordRun(emptyProfile(), run), emptyProfile());
});

test('aspiration progress requires every stat and story milestone, including final values', () => {
 const goal = aspirations.find(a => a.id === 'maker');
 assert(goal.flags.length && goal.stats.length);
 const state = { stats: [100, 100, 100, 100], flags: [] };
 assert.equal(getAspirationProgress(state, goal.id).complete, false);
 state.flags = [...goal.flags];
 assert.equal(getAspirationProgress(state, goal.id).complete, true);
 state.stats[goal.stats[0].index] = goal.stats[0].min - 1;
 assert.equal(getAspirationProgress(state, goal.id).complete, false);
 assert.deepEqual(getAspirationProgress(state, 'unknown'), { items: [], complete: false });
});

test('completed stories are archived once and invalid archived data is sanitized', () => {
 const run = finish('archiveone');
 const first = recordRun(emptyProfile(), run);
 const again = recordRun(first, JSON.parse(JSON.stringify(run)));
 assert.deepEqual(again, first);
 assert.equal(first.runs.length, 1);
 assert.equal(first.archive.length, 1);
 assert.equal(first.endings.length, 1);
 assert.deepEqual(first.archive[0].run, run);
 const dirty = { ...first, carry: run.config.talents[0], endings: [...first.endings, 'fake'], goals: ['fake'], archive: [
  { ...first.archive[0], id: 'forged', stats: [999, 999, 999, 999], endingId: 'fake' },
  { run: { ...run, choices: [7] } }, first.archive[0]
 ] };
 const cleaned = restoreProfile(dirty);
 assert.equal(cleaned.archive.length, 1);
 assert.deepEqual(cleaned.archive, first.archive);
 assert.equal(cleaned.carry, run.config.talents[0]);
 assert.deepEqual(cleaned.endings, first.endings);
 assert.deepEqual(cleaned.goals, []);
 assert.equal(restoreProfile({ ...first, carry: 'fake' }).carry, null);
 const recovered = restoreProfile({ ...first, runs: undefined });
 assert.equal(recovered.runs.length, 1, 'validated archived lives restore missing run identifiers');
 assert.equal(recordRun(recovered, run).runs.length, 1);
});

test('the local archive is capped to twenty complete stories', () => {
 const runs = Array.from({ length: 23 }, (_, i) => finish('archivecap' + i));
 let profile = emptyProfile();
 for (const run of runs) profile = recordRun(profile, run);
 assert.equal(profile.runs.length, 23);
 assert.equal(profile.archive.length, 20);
 assert.equal(profile.archive[0].run.seed, 'archivecap3');
 assert.equal(profile.archive.at(-1).run.seed, 'archivecap22');
 assert.equal(restoreProfile(profile).archive.length, 20);
});

test('the v3 cohort stays varied instead of automatically filling every score', () => {
 const cohort = [];
 for (let i = 0; i < 72; i++) {
  const seed = 'balancedcohort' + i;
  const aspiration = aspirations[i % aspirations.length].id;
  const state = deriveRun(finish(seed, i % 3, recommendedBuild(seed, { aspiration })));
  cohort.push(state);
  assert(state.stats.every(n => Number.isInteger(n) && n >= 0 && n <= 100));
  for (let j = 1; j < state.yearly.length; j++) assert.notEqual(state.yearly[j].event.id, state.yearly[j - 1].event.id);
 }
 const mean = [0, 1, 2, 3].map(index => cohort.reduce((sum, s) => sum + s.stats[index], 0) / cohort.length);
 assert(mean.every(n => n > 15 && n < 85), 'cohort means preserve room for tradeoffs: ' + mean);
 assert(cohort.filter(s => s.stats.filter(n => n === 100).length >= 2).length < cohort.length / 5);
 assert(new Set(cohort.map(s => s.stats.join(','))).size > 60);
 assert(cohort.every(s => s.ending), 'every completed life has a valid ending');
});

test('new narratives, goals and endings are localized and every stage has a safe fallback', () => {
 assert.equal(aspirations.length, 6);
 assert(endings.length >= 10);
 assert(journeyEvents.length >= 24);
 assert(journeyYears.length >= 16);
 const localizations = [];
 const ids = [];
 for (const event of journeyEvents) {
  ids.push(event.id);
  assert.equal(event.options.length, 3);
  localizations.push(event.title, event.body);
  for (const option of event.options) {
   localizations.push(option.text, option.outcome);
   assert.equal(option.delta.length, 4);
   assert(option.delta.every(Number.isInteger));
  }
 }
 for (const year of journeyYears) { ids.push(year.id); localizations.push(year.text); assert.equal(year.delta.length, 4); }
 for (const goal of aspirations) localizations.push(goal.name, goal.description);
 for (const ending of endings) localizations.push(ending.name, ending.description, ending.hint);
 assert.equal(new Set(ids).size, ids.length);
 for (const text of localizations) for (const lang of ['en', 'zh-hans', 'ko']) assert.equal(typeof text[lang], 'string');
 for (let stage = 0; stage < 12; stage++) {
  assert(journeyEvents.some(e => e.stage === stage && !e.requires && !e.forbids && !e.min && !e.max), 'stage ' + stage);
 }
 assert(endings.some(e => !e.requires && !e.forbids && !e.min && !e.max));
});

// Verified reachable stories from the 2026-10-29 release simulation.
// These are complete valid saves; replaying them guards against unreachable goals
// and accidental priority changes that erase an ending.
const endingWitnesses = [
 ["quiet-maker","releasecohort0","maker",["improv","boundaries","wayfarer"],[5,5,5,5],[0,1,2,0,1,2,0,1,2,0,1,2]],
 ["workshop-alive","releasecohort0","maker",["improv","boundaries","wayfarer"],[5,5,5,5],[1,2,1,0,1,0,2,0,2,1,2,0]],
 ["good-enough","releasecohort0","balance",["bridge","homebody","learner"],[5,5,5,5],[0,2,1,0,2,2,1,2,1,2,2,0]],
 ["held-together","releasecohort1","belonging",["host","saver","listener"],[5,5,5,5],[1,2,0,1,2,0,1,2,0,1,2,0]],
 ["second-spring","releasecohort2","explorer",["wayfarer","learner","secondwind"],[5,5,5,5],[2,0,1,2,0,1,2,0,1,2,0,1]],
 ["atlas","releasecohort2","explorer",["wayfarer","learner","secondwind"],[5,5,5,5],[2,0,2,1,1,0,2,0,1,2,1,1]],
 ["unwritten-road","releasecohort2","explorer",["secondwind","boundaries","patient"],[8,4,4,4],[2,0,1,0,2,2,2,2,1,2,2,0]],
 ["long-table","releasecohort5","balance",["improv","maker","boundaries"],[5,5,5,5],[1,1,2,1,2,1,2,0,1,0,2,0]],
 ["listeners","releasecohort12","maker",["saver","improv","host"],[5,5,5,5],[0,2,0,2,1,2,1,2,1,0,0,0]],
 ["shelter","releasecohort15","cushion",["saver","resourceful","learner"],[4,4,4,8],[1,2,0,0,2,2,1,2,0,0,2,0]],
 ["unfinished","releasecohort35","second-act",["patient","resourceful","wayfarer"],[5,5,5,5],[0,2,2,2,1,0,1,0,1,1,1,2]],
 ["slow-mornings","releasecohort48","maker",["planner","homebody","saver"],[5,5,5,5],[2,2,1,2,2,0,1,1,2,0,0,0]]
];
const aspirationWitnesses = [
 ["maker","releasecohort0","maker",["improv","boundaries","wayfarer"],[5,5,5,5],[0,1,2,0,1,2,0,1,2,0,1,2]],
 ["balance","releasecohort0","balance",["bridge","homebody","learner"],[5,5,5,5],[0,2,1,0,2,2,1,2,1,2,2,0]],
 ["belonging","releasecohort1","belonging",["host","saver","listener"],[5,5,5,5],[1,2,0,1,2,0,1,2,0,1,2,0]],
 ["explorer","releasecohort2","explorer",["wayfarer","learner","secondwind"],[5,5,5,5],[2,0,2,1,1,0,2,0,1,2,1,1]],
 ["second-act","releasecohort5","second-act",["improv","resourceful","maker"],[5,5,5,5],[2,0,1,2,0,1,2,0,1,2,0,1]],
 ["cushion","releasecohort9","cushion",["planner","boundaries","saver"],[5,5,5,5],[0,1,2,0,1,2,0,1,2,0,1,2]]
];
function replayWitness([expected, seed, aspiration, selectedTalents, allocation, choices]) {
 let run = newRun(seed, { talents: selectedTalents, allocation, aspiration, reroll: 0, carried: null, mode: 'classic' });
 for (const choice of choices) run = chooseRun(run, choice);
 return { expected, run, state: deriveRun(run) };
}
test('all twelve endings are reachable through valid playable choices', () => {
 assert.deepEqual(new Set(endingWitnesses.map(row => row[0])), new Set(endings.map(e => e.id)));
 for (const fixture of endingWitnesses) {
  const { expected, state } = replayWitness(fixture);
  assert.equal(state.complete, true);
  assert.equal(state.ending.id, expected);
 }
});
test('all six wishes can be fulfilled and recorded in the collection', () => {
 assert.deepEqual(new Set(aspirationWitnesses.map(row => row[0])), new Set(aspirations.map(a => a.id)));
 let profile = emptyProfile();
 for (const fixture of aspirationWitnesses) {
  const { expected, run, state } = replayWitness(fixture);
  assert.equal(state.aspiration.id, expected);
  assert.equal(state.aspirationProgress.complete, true);
  profile = recordRun(profile, run);
 }
 assert.deepEqual(new Set(profile.goals), new Set(aspirations.map(a => a.id)));
});
