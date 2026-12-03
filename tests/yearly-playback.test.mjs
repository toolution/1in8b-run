import test from 'node:test';
import assert from 'node:assert/strict';
import { newLife, choose } from '../src/engine.mjs';
import * as old from '../src/restart-engine.mjs';
import { newRun, recommendedBuild, deriveRun, chooseRun, optionAvailable } from '../src/journey-engine.mjs';
import { createReadingRecord, getReadingPosition, getPlaybackFrame, getTimeline } from '../src/yearly-playback.mjs';

const make = seed => newRun(seed, recommendedBuild(seed));
const frame = (run, year) => getPlaybackFrame(run, { resolution: true, year });
const safePosition = { resolution: false, year: 0 };
function advance(run, preferred = 0) {
 const state = deriveRun(run);
 const available = state.event.options.map((option, index) => ({ option, index })).filter(({ option }) => optionAvailable(option, state));
 return chooseRun(run, (available.find(({ index }) => index === preferred) || available[0]).index);
}
function finish(run) {
 while (run.choices.length < 12) run = advance(run, run.choices.length % 3);
 return run;
}

test('one chapter displays the choice at 18, every annual age, then the next choice at 23', () => {
 let run = make('visibleyears');
 const opening = getPlaybackFrame(run);
 assert.equal(opening.phase, 'decision');
 assert.equal(opening.state.age, 18);
 run = advance(run);
 for (let year = 0; year <= 4; year++) {
  const current = frame(run, year);
  assert.equal(current.phase, year ? 'year' : 'outcome');
  assert.equal(current.state.age, 18 + year);
  assert.equal(current.entry.age, 18 + year);
  assert.equal(current.nextAge, 19 + year);
  assert.equal(current.state.yearly.length, year);
  assert.equal(current.finalYear, year === 4);
  assert.equal(current.state.event, null);
  assert.equal(current.state.complete, false);
 }
 const next = getPlaybackFrame(run, safePosition);
 assert.equal(next.phase, 'decision');
 assert.equal(next.state.age, 23);
 assert(next.state.event);
});

test('a complete life reveals 60 consecutive ages before its age-78 summary', () => {
 let run = make('sixtyyears');
 const ages = [];
 while (run.choices.length < 12) {
  run = advance(run, run.choices.length % 3);
  for (let year = 0; year <= 4; year++) {
   const current = frame(run, year);
   ages.push(current.state.age);
   assert.equal(getTimeline(current.state).length, ages.length);
  }
 }
 assert.deepEqual(ages, Array.from({ length: 60 }, (_, index) => index + 18));
 const summary = getPlaybackFrame(run);
 assert.equal(summary.phase, 'summary');
 assert.equal(summary.state.age, 78);
 assert.equal(summary.complete, true);
 assert.equal(getTimeline(summary.state).length, 60);
});

test('annual scores reconcile to the original rules, including values clamped at 0 and 100', () => {
 let capped = false;
 for (let sample = 0; sample < 8; sample++) {
  let run = make('scoreyears' + sample);
  for (let stage = 0; stage < 12; stage++) {
   run = advance(run, sample % 3);
   const full = deriveRun(run);
   const chapter = full.history.at(-1);
   let previous = frame(run, 0).state;
   assert.deepEqual(previous.stats, chapter.choiceStats);
   for (let year = 1; year <= 4; year++) {
    const current = frame(run, year).state;
    assert.deepEqual(current.stats.map((value, index) => value - previous.stats[index]), chapter.years[year - 1].delta);
    assert(current.stats.every(value => Number.isInteger(value) && value >= 0 && value <= 100));
    capped ||= current.stats.some(value => value === 0 || value === 100);
    previous = current;
   }
   for (const key of ['stats', 'flags', 'seen', 'triggered', 'yearly']) assert.deepEqual(previous[key], full[key], key);
   assert.deepEqual(previous.aspirationProgress, full.aspirationProgress);
  }
 }
 assert(capped, 'the cohort must exercise a score boundary');
});

test('future annual text, flags, talent activations and goal progress stay hidden', () => {
 let checkedActivation = false;
 let checkedFlag = false;
 for (let sample = 0; sample < 12; sample++) {
  let run = make('hiddenyears' + sample);
  for (let stage = 0; stage < 12; stage++) {
   const before = deriveRun(run);
   run = advance(run, sample % 3);
   const full = deriveRun(run);
   const last = full.history.at(-1);
   const outcome = frame(run, 0).state;
   assert.deepEqual(outcome.stats, last.choiceStats);
   assert.deepEqual(outcome.yearly, before.yearly);
   assert.deepEqual(outcome.triggered, before.triggered);
   assert.equal(outcome.history.at(-1).years.length, 0);
   assert.deepEqual(outcome.history.at(-1).statsAfter, last.choiceStats);
   const expectedFlags = new Set(before.flags.filter(flag => !(last.selected.removeFlags || []).includes(flag)));
   for (const flag of last.selected.flags || []) expectedFlags.add(flag);
   assert.deepEqual(outcome.flags, [...expectedFlags]);
   for (const item of outcome.aspirationProgress.items) {
    assert.equal(item.current, item.flag ? Number(expectedFlags.has(item.flag)) : last.choiceStats[item.index]);
   }
   const seen = new Set([...before.seen, last.event.id]);
   const triggered = new Set(before.triggered);
   for (let year = 1; year <= 4; year++) {
    const annual = last.years[year - 1];
    const preceding = frame(run, year - 1).state;
    if (!seen.has(annual.event.id)) {
     assert(!preceding.seen.includes(annual.event.id));
     assert(!getTimeline(preceding).some(entry => entry.age === annual.age));
    }
    for (const id of annual.triggered.filter(id => !triggered.has(id))) {
     assert(!preceding.triggered.includes(id));
     assert(frame(run, year).state.triggered.includes(id));
     checkedActivation = true;
    }
    for (const flag of (annual.event.flags || []).filter(flag => !preceding.flags.includes(flag))) {
     assert(frame(run, year).state.flags.includes(flag));
     checkedFlag = true;
    }
    seen.add(annual.event.id);
    annual.triggered.forEach(id => triggered.add(id));
   }
  }
 }
 assert(checkedActivation, 'the cohort must include a newly activated talent');
 assert(checkedFlag, 'the cohort must include an annual flag');
});

test('the final chapter cannot expose ending or achievements before the summary', () => {
 const run = finish(make('endingyears'));
 assert(deriveRun(run).ending);
 assert(deriveRun(run).achieved.length);
 for (let year = 0; year <= 4; year++) {
  const current = frame(run, year);
  assert.equal(current.complete, false);
  assert.equal(current.state.complete, false);
  assert.equal(current.state.ending, null);
  assert.deepEqual(current.state.achieved, []);
  assert.equal(current.state.age, 73 + year);
 }
 assert.equal(frame(run, 4).nextAge, 78);
 assert.deepEqual(getPlaybackFrame(run).state, deriveRun(run));
});

test('v2 keeps its original priority flags and annual effects while revealing years separately', () => {
 const seed = 'secondedition';
 let run = old.newRun(seed, recommendedBuild(seed));
 for (let stage = 0; stage < 12; stage++) {
  const before = old.deriveRun(run);
  run = advance(run, stage % 3);
  const full = old.deriveRun(run);
  const last = full.history.at(-1);
  const major = frame(run, 0).state;
  const priority = ['rest-priority', 'people-priority', 'craft-priority', 'reserve-priority'][last.selected.delta.indexOf(Math.max(...last.selected.delta))];
  assert.deepEqual(major.flags, [...new Set([...before.flags, priority])]);
  assert.deepEqual(major.yearly, before.yearly);
  assert.deepEqual(major.stats, before.stats.map((value, index) => value + last.delta[index]));
  const final = frame(run, 4).state;
  for (const key of ['stats', 'flags', 'yearly', 'seen', 'triggered']) assert.deepEqual(final[key], full[key], key);
 }
});

test('v1 keeps five-year chapter progression without fabricating annual events', () => {
 const run = choose(newLife('firstedition'), 1);
 const outcome = frame(run, 0);
 assert.equal(outcome.phase, 'outcome');
 assert.equal(outcome.state.age, 18);
 assert.equal(outcome.finalYear, true);
 assert.equal(outcome.nextAge, 23);
 assert.deepEqual(outcome.state.stats, deriveRun(run).stats);
 assert.deepEqual(outcome.state.yearly, []);
 assert.equal(getTimeline(outcome.state).length, 1);
 assert.equal(frame(run, 1).phase, 'decision');
 assert.equal(getPlaybackFrame(run).state.age, 23);
});

test('reading records bind the full run and survive canonical config reordering', () => {
 const run = advance(make('boundreading'));
 const cursor = { resolution: true, year: 3 };
 const record = createReadingRecord(run, cursor);
 assert.deepEqual(getReadingPosition(JSON.parse(JSON.stringify(record)), run), cursor);
 const reordered = { choices: [...run.choices], config: Object.fromEntries(Object.entries(run.config).reverse()), seed: run.seed, v: run.v };
 assert.deepEqual(getReadingPosition(record, reordered), cursor);
 assert.equal(createReadingRecord(reordered, cursor).fingerprint, record.fingerprint);
 const alternate = chooseRun(make('boundreading'), 1);
 assert.deepEqual(getReadingPosition(record, alternate), safePosition);
 const changedBuild = { ...run, config: { ...run.config, aspiration: 'belonging' } };
 assert.deepEqual(getReadingPosition(record, changedBuild), safePosition);
 assert.deepEqual(getReadingPosition(record, advance(run)), safePosition);
 assert.deepEqual(getReadingPosition({ ...record, fingerprint: record.fingerprint.slice(0, -1) }, run), safePosition);
 assert.deepEqual(getReadingPosition(cursor, run), safePosition);
});

test('old local records and backup booleans migrate without skipping the outcome', () => {
 const run = advance(make('migrationyears'));
 const legacy = { seed: run.seed, v: run.v, count: run.choices.length, resolution: true };
 assert.deepEqual(getReadingPosition(legacy, run), { resolution: true, year: 0 });
 assert.deepEqual(getReadingPosition({ ...legacy, resolution: false }, run), safePosition);
 assert.deepEqual(getReadingPosition({ ...legacy, seed: 'otherlife' }, run), safePosition);
 assert.deepEqual(getReadingPosition({ ...legacy, count: 2 }, run), safePosition);
 assert.deepEqual(getReadingPosition({ ...legacy, year: 2 }, run), safePosition);
 assert.deepEqual(getReadingPosition(true, run), { resolution: true, year: 0 });
 assert.deepEqual(getReadingPosition(false, run), safePosition);
 assert.deepEqual(getReadingPosition(true, make('emptyreading')), safePosition);
});

test('malformed cursors fall back safely and playback never mutates a run', () => {
 const run = advance(make('safeplayback'));
 const saved = JSON.stringify(run);
 for (const year of [-1, 5, 0.5, '2', Infinity, NaN]) {
  const record = { ...createReadingRecord(run, safePosition), resolution: true, year };
  assert.deepEqual(getReadingPosition(record, run), safePosition);
  assert.equal(frame(run, year).phase, 'decision');
 }
 for (let year = 0; year <= 4; year++) {
  const current = frame(run, year);
  const timeline = getTimeline(current.state);
  assert.deepEqual(timeline.map(entry => entry.age), Array.from({ length: year + 1 }, (_, index) => 18 + index));
  assert.equal(timeline[0].kind, 'choice');
  assert(timeline.slice(1).every(entry => entry.kind === 'year'));
 }
 assert.equal(JSON.stringify(run), saved);
 assert.deepEqual(getReadingPosition(null, null), safePosition);
 assert.throws(() => createReadingRecord(null, safePosition), /Invalid life/);
});
