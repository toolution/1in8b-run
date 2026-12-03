import { deriveRun, restoreRun, getAspirationProgress } from './journey-engine.mjs';

const initialPosition = () => ({ resolution: false, year: 0 });
const annualCount = run => run.v === 1 ? 0 : 4;

function position(raw, run) {
 const requested = typeof raw === 'boolean' ? { resolution: raw, year: 0 } : raw;
 if (!requested || requested.resolution !== true || !run.choices.length) return initialPosition();
 const year = requested.year ?? 0;
 if (!Number.isInteger(year) || year < 0 || year > annualCount(run)) return initialPosition();
 return { resolution: true, year };
}

function canonical(value) {
 if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
 if (value && typeof value === 'object') return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonical(value[key])).join(',') + '}';
 return JSON.stringify(value);
}

// The full, canonical run is the identity. No truncated hash can make a reading
// position from another build or choice sequence appear to belong to this run.
export function createReadingRecord(rawRun, reading) {
 const run = restoreRun(rawRun);
 if (!run) throw new Error('Invalid life');
 return { version: 2, fingerprint: canonical(run), ...position(reading, run) };
}

export function getReadingPosition(raw, rawRun) {
 const run = restoreRun(rawRun);
 if (!run) return initialPosition();
 // Version 1 backups stored just a boolean alongside their validated run.
 if (typeof raw === 'boolean') return position(raw, run);
 if (!raw || typeof raw !== 'object') return initialPosition();
 if (raw.version === 2) return raw.fingerprint === canonical(run) ? position(raw, run) : initialPosition();
 // Old local reading records did not have a year cursor. They resume at the
// choice outcome so that none of the newly separated annual events are skipped.
 if (raw.version === undefined && raw.year === undefined && raw.seed === run.seed && raw.v === run.v && raw.count === run.choices.length && typeof raw.resolution === 'boolean') {
  return position({ resolution: raw.resolution, year: 0 }, run);
 }
 return initialPosition();
}

function applyFlags(flags, rule, remove = true) {
 if (remove) for (const flag of rule.removeFlags || []) flags.delete(flag);
 for (const flag of rule.flags || []) flags.add(flag);
}

/**
 * Project an immutable run onto its reading cursor. The underlying rules still
 * resolve a five-year chapter together, but no future year enters this state.
 * year 0 is the major choice outcome; years 1–4 reveal one annual event each.
 */
export function getPlaybackFrame(run, reading = initialPosition()) {
 const full = deriveRun(run);
 const cursor = position(reading, run);
 if (!cursor.resolution) {
  return { state: full, phase: full.complete ? 'summary' : 'decision', entry: null, year: 0, nextAge: null, finalYear: false, complete: full.complete };
 }

 const before = deriveRun({ ...run, choices: run.choices.slice(0, -1) });
 const last = full.history.at(-1);
 const years = (last.years || []).slice(0, cursor.year);
 const stats = before.stats.map((value, index) => value + last.delta[index]);
 const choiceStats = [...stats];
 const flags = new Set(before.flags || []);
 const seen = new Set(before.seen || []);
 const triggered = new Set(before.triggered || []);

 if (run.v === 3) applyFlags(flags, last.selected);
 if (run.v === 2) {
  const priority = last.selected.delta.indexOf(Math.max(...last.selected.delta));
  flags.add(['rest-priority', 'people-priority', 'craft-priority', 'reserve-priority'][priority]);
 }
 if (run.v !== 1) seen.add(last.event.id);
 for (const entry of years) {
  entry.delta.forEach((delta, index) => { stats[index] += delta; });
  applyFlags(flags, entry.event, run.v === 3);
  seen.add(entry.event.id);
  for (const id of entry.triggered || []) triggered.add(id);
 }

 const revealed = { ...last, years, choiceStats, statsAfter: [...stats] };
 const entry = cursor.year ? years.at(-1) : revealed;
 const state = {
  ...before,
  stats,
  history: [...before.history, revealed],
  yearly: [...(before.yearly || []), ...years],
  flags: [...flags],
  seen: [...seen],
  triggered: [...triggered],
  age: entry.age,
  event: null,
  achieved: [],
  ending: null,
  complete: false
 };
 if (run.v === 3) state.aspirationProgress = getAspirationProgress(state);
 const finalYear = cursor.year === annualCount(run);
 return {
  state, phase: cursor.year ? 'year' : 'outcome', entry, year: cursor.year,
  nextAge: finalYear ? full.age : entry.age + 1,
  finalYear, complete: false
 };
}

// Timeline entries retain their localized text maps; the UI chooses a language.
export function getTimeline(state) {
 return state.history.flatMap(chapter => [
  {
   age: chapter.age, kind: 'choice', event: chapter.event, selected: chapter.selected,
   text: chapter.selected.outcome || chapter.selected.text,
   delta: [...chapter.delta], triggered: []
  },
  ...(chapter.years || []).map(year => ({
   age: year.age, kind: 'year', event: year.event, text: year.event.text,
   delta: [...year.delta], triggered: [...(year.triggered || [])]
  }))
 ]).sort((a, b) => a.age - b.age);
}
