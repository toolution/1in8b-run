import { CHAPTERS, validSeed } from './engine.mjs';
import { events } from './events.mjs';
import { restartEvents } from './restart-events.mjs';
import { talents, yearlyEvents, achievements } from './restart-data.mjs';
import { journeyEvents, journeyYears, aspirations, endings } from './journey-data.mjs';
import * as previous from './restart-engine.mjs';

// Earlier rules remain immutable: their saves replay through their original engine.
export const { PROFILE_KEY, POINTS, draftTalents, backgroundFor, compatible, validAllocation, optionAvailable } = previous;
export const RULES_VERSION = 3;
const clamp = n => Math.max(0, Math.min(100, n));
const trait = id => talents.find(t => t.id === id);
const random = key => previous.hash(key) / 4294967296;
const MAX_ARCHIVE = 20;
const MAX_RUNS = 1000;
const MAX_COLLECTION_INPUT = 2000;
const isChoice = n => Number.isInteger(n) && n >= 0 && n <= 2;

// Old random project milestones must not bypass the new choice-driven storylines.
const oldYears = yearlyEvents.filter(y => !['first-project', 'project-feedback', 'mentoring-year'].includes(y.id)).map(y => ({
 ...y,
 delta: y.delta.map(n => Math.sign(n) * Math.ceil(Math.abs(n) / 2))
}));
const annualPool = [...oldYears, ...journeyYears];
const allEventIds = new Set([...events, ...restartEvents, ...yearlyEvents, ...journeyEvents, ...journeyYears].map(e => e.id));
export const eventCount = allEventIds.size;

export function dailySeed(date = new Date()) {
 const instant = date instanceof Date ? date : new Date(date);
 if (!Number.isFinite(instant.getTime())) throw new Error('Invalid daily date');
 return 'daily' + instant.toISOString().slice(0, 10).replaceAll('-', '');
}

export function dailyDate(seed) {
 if (typeof seed !== 'string' || !/^daily\d{8}$/.test(seed)) return null;
 const day = `${seed.slice(5, 9)}-${seed.slice(9, 11)}-${seed.slice(11, 13)}`;
 const instant = new Date(day + 'T00:00:00Z');
 return Number.isFinite(instant.getTime()) && dailySeed(instant) === seed ? day : null;
}

function sanitize(raw) {
 if (!raw || raw.v !== RULES_VERSION || !validSeed(raw.seed) || !Array.isArray(raw.choices) || raw.choices.length > CHAPTERS || !raw.choices.every(isChoice)) return null;
 const config = raw.config;
 if (!config || !validAllocation(config.allocation) || !Array.isArray(config.talents) || config.talents.length !== 3 || !compatible(config.talents)) return null;
 if (!Number.isInteger(config.reroll) || config.reroll < 0 || config.reroll > 2 || (config.carried != null && !trait(config.carried))) return null;
 const aspiration = config.aspiration ?? aspirations[0].id;
 const mode = config.mode ?? 'classic';
 if (!aspirations.some(a => a.id === aspiration) || !['classic', 'daily'].includes(mode)) return null;
 if (mode === 'daily' && (!dailyDate(raw.seed) || config.reroll !== 0 || config.carried != null)) return null;
 const carried = config.carried ?? null;
 const offered = draftTalents(raw.seed, config.reroll, carried).map(t => t.id);
 if (!config.talents.every(id => offered.includes(id))) return null;
 return { v: RULES_VERSION, seed: raw.seed, config: {
  talents: [...config.talents], allocation: [...config.allocation], reroll: config.reroll, carried, aspiration, mode
 }, choices: [...raw.choices] };
}

export function newRun(seed, config) {
 const run = sanitize({ v: RULES_VERSION, seed, config, choices: [] });
 if (!run) throw new Error('Invalid character build');
 return run;
}

export function recommendedBuild(seed, { carried = null, aspiration = aspirations[0].id, mode = 'classic' } = {}) {
 if (!validSeed(seed) || !aspirations.some(a => a.id === aspiration) || !['classic', 'daily'].includes(mode)) throw new Error('Invalid character build');
 if (mode === 'daily') carried = null;
 const goal = aspirations.find(a => a.id === aspiration);
 const focus = goal.stats?.[0]?.index ?? 0;
 const offered = draftTalents(seed, 0, carried);
 // Give the target a modest head start without sacrificing every other priority.
 const affinity = t => t.start[focus] + (t.boost === focus ? 2 : 0);
 const ordered = [...offered].sort((a, b) => affinity(b) - affinity(a));
 let selected = [];
 for (const t of ordered) if (selected.length < 3 && compatible([...selected, t.id])) selected.push(t.id);
 const allocation = aspiration === 'balance' ? [5, 5, 5, 5] : [4, 4, 4, 4].map((n, i) => i === focus ? 8 : n);
 if (aspiration === 'balance') {
  let best = Infinity;
  for (let a = 0; a < offered.length - 2; a++) for (let b = a + 1; b < offered.length - 1; b++) for (let c = b + 1; c < offered.length; c++) {
   const ids = [offered[a].id, offered[b].id, offered[c].id];
   if (!compatible(ids)) continue;
   const values = startingStatsFor(seed, { talents: ids, allocation });
   const imbalance = (Math.max(...values) - Math.min(...values)) * 100 - Math.min(...values);
   if (imbalance < best) { best = imbalance; selected = ids; }
  }
 }
 return newRun(seed, { talents: selected, allocation, reroll: 0, carried, aspiration, mode }).config;
}

export function startingStatsFor(seed, config) {
 return previous.startingStatsFor(seed, config).map(clamp);
}

function pick(list, key, weight = () => 1) {
 if (!list.length) throw new Error('No eligible story');
 let n = random(key) * list.reduce((sum, item) => sum + weight(item), 0);
 for (const item of list) { n -= weight(item); if (n < 0) return item; }
 return list.at(-1);
}

export function getAspirationProgress(state, aspirationId = state.aspiration?.id) {
 const aspiration = aspirations.find(a => a.id === aspirationId);
 if (!aspiration) return { items: [], complete: false };
 const flags = new Set(state.flags || []);
 const items = [
  ...(aspiration.stats || []).map(({ index, min }) => ({ index, current: state.stats[index], target: min, complete: state.stats[index] >= min })),
  ...(aspiration.flags || []).map(flag => ({ flag, current: flags.has(flag) ? 1 : 0, target: 1, complete: flags.has(flag) }))
 ];
 return { items, complete: items.every(item => item.complete) };
}

export function deriveRun(raw) {
 if (raw?.v === 1 || raw?.v === 2) return previous.deriveRun(raw);
 const run = sanitize(raw);
 if (!run) throw new Error('Invalid life');
 const stats = startingStatsFor(run.seed, run.config);
 const startingStats = [...stats];
 const chosen = run.config.talents.map(trait);
 const flags = new Set(), seen = new Set(), triggered = new Set();
 const yearly = [], history = [];
 let minWellbeing = stats[0], currentEvent = null;
 const context = age => ({ stats, flags, talentIds: new Set(run.config.talents), age });
 const apply = deltas => {
  const before = [...stats];
  deltas.forEach((n, i) => { stats[i] = clamp(stats[i] + n); });
  minWellbeing = Math.min(minWellbeing, stats[0]);
  return stats.map((n, i) => n - before[i]);
 };
 const applyFlags = rule => {
  (rule.removeFlags || []).forEach(flag => flags.delete(flag));
  (rule.flags || []).forEach(flag => flags.add(flag));
 };
 for (let stage = 0; stage <= run.choices.length && stage < CHAPTERS; stage++) {
  const age = 18 + stage * 5;
  const candidates = journeyEvents.filter(event => event.stage === stage && previous.eligible(event, context(age)));
  const priority = Math.max(...candidates.map(event => event.priority || 0));
  currentEvent = pick(candidates.filter(event => (event.priority || 0) === priority), run.seed + ':v3:chapter:' + stage);
  if (stage === run.choices.length) break;
  const selected = currentEvent.options[run.choices[stage]];
  if (!previous.eligible(selected, context(age))) throw new Error('Choice requirements not met');
  const delta = apply(selected.delta);
  applyFlags(selected);
  seen.add(currentEvent.id);
  const choiceStats = [...stats];
  const years = [], chapterTriggers = new Set();
  for (let offset = 1; offset <= 4; offset++) {
   const yearAge = age + offset;
   const pool = annualPool.filter(event => previous.eligible(event, context(yearAge)));
   const unseen = pool.filter(event => !seen.has(event.id));
   const recent = new Set(yearly.slice(-12).map(y => y.event.id));
   const notRecent = pool.filter(event => !recent.has(event.id));
   const annual = pick(unseen.length ? unseen : notRecent.length ? notRecent : pool,
    run.seed + ':v3:year:' + yearAge + ':' + run.choices.slice(0, stage + 1).join(''), event => event.requires || event.talents ? 2 : 1);
   const boost = annual.delta.map((n, i) => n + (i < 3 ? -1 : 0));
   const activated = [];
   for (const t of chosen) {
    if (!chapterTriggers.has(t.id) && t.tags.some(tag => annual.tags.includes(tag)) && random(run.seed + ':v3:talent:' + yearAge + ':' + t.id) < 0.35) {
     boost[t.boost] += 2; activated.push(t.id); chapterTriggers.add(t.id); triggered.add(t.id);
    }
   }
   const actual = apply(boost);
   applyFlags(annual);
   seen.add(annual.id);
   const entry = { age: yearAge, event: annual, delta: actual, triggered: activated };
   yearly.push(entry); years.push(entry);
  }
  history.push({ event: currentEvent, selected, delta, years, age, choiceStats, statsAfter: [...stats] });
 }
 const complete = run.choices.length === CHAPTERS;
 const state = {
  stats, startingStats, history, yearly, flags: [...flags], talents: [...run.config.talents],
  triggered: [...triggered], seen: [...seen], achieved: [], background: backgroundFor(run.seed),
  complete, legacy: false, rules: RULES_VERSION, mode: run.config.mode,
  age: 18 + run.choices.length * 5, event: complete ? null : currentEvent,
  aspiration: aspirations.find(a => a.id === run.config.aspiration), ending: null
 };
 state.aspirationProgress = getAspirationProgress(state);
 if (complete) {
  state.ending = [...endings].sort((a, b) => b.priority - a.priority).find(ending => previous.eligible(ending, context(state.age)));
  state.achieved = achievements.filter(a => {
   switch (a.id) {
    case 'first-life': return true;
    case 'room-to-breathe': return stats[0] >= 75;
    case 'people-person': return stats[1] >= 75;
    case 'well-made': return stats[2] >= 75;
    case 'tomorrow-ready': return stats[3] >= 75;
    case 'balanced': return stats.every(n => n >= 50);
    case 'project-shared': return flags.has('project-shared');
    case 'mentor': return yearly.some(y => y.event.id === 'v3-mentoring-year');
    case 'good-fit': return triggered.size === 3;
    case 'many-roads': return [0, 1, 2].every(n => run.choices.filter(c => c === n).length >= 2);
    case 'found-footing': return minWellbeing < 35 && stats[0] >= 60;
    case 'curious-life': return seen.size >= 30;
    default: return false;
   }
  }).map(a => a.id);
 }
 return state;
}

export function restoreRun(raw) {
 if (raw?.v === 1 || raw?.v === 2) return previous.restoreRun(raw);
 const run = sanitize(raw);
 if (!run) return null;
 try { deriveRun(run); return run; } catch { return null; }
}

export function chooseRun(raw, option) {
 if (raw?.v === 1 || raw?.v === 2) return previous.chooseRun(raw, option);
 const run = sanitize(raw);
 if (!run || !isChoice(option)) throw new Error('Invalid choice');
 const state = deriveRun(run);
 if (state.complete || !optionAvailable(state.event.options[option], state)) throw new Error('Invalid choice');
 return { ...run, choices: [...run.choices, option] };
}

export function emptyProfile() {
 return { ...previous.emptyProfile(), endings: [], goals: [], archive: [] };
}

function identity(run) {
 const suffix = run.seed + ':' + previous.hash(JSON.stringify(run.config)).toString(36) + ':' + previous.hash(run.choices.join('')).toString(36);
 return run.v === RULES_VERSION ? 'v3:' + suffix : suffix;
}

export function restoreProfile(raw) {
 if (!raw || raw.v !== 1) return emptyProfile();
 const clean = (values, allowed) => Array.isArray(values) ? [...new Set(values.slice(-MAX_COLLECTION_INPUT).filter(value => typeof value === 'string' && allowed(value)))] : [];
 const profile = {
  v: 1,
  runs: clean(raw.runs, id => /^[a-z0-9:]{1,70}$/.test(id)).slice(-MAX_RUNS),
  achievements: clean(raw.achievements, id => achievements.some(a => a.id === id)),
  seen: clean(raw.seen, id => allEventIds.has(id)),
  talents: clean(raw.talents, id => !!trait(id)),
  carry: null,
  endings: clean(raw.endings, id => endings.some(e => e.id === id)),
  goals: clean(raw.goals, id => aspirations.some(a => a.id === id)),
  archive: []
 };
 if (profile.talents.includes(raw.carry)) profile.carry = raw.carry;
 if (Array.isArray(raw.archive)) {
  for (const item of raw.archive.slice(-MAX_ARCHIVE)) {
   const run = restoreRun(item?.run);
   if (!run || run.v === 1 || run.choices.length !== CHAPTERS) continue;
   const id = identity(run);
   if (profile.archive.some(saved => saved.id === id)) continue;
   const state = deriveRun(run);
   profile.archive.push({ id, run, endingId: state.ending?.id ?? null, stats: [...state.stats] });
  }
 }
 profile.runs = [...new Set([...profile.runs, ...profile.archive.map(item => item.id)])].slice(-MAX_RUNS);
 return profile;
}

export function recordRun(rawProfile, rawRun) {
 const profile = restoreProfile(rawProfile);
 const run = restoreRun(rawRun);
 if (!run || run.v === 1 || run.choices.length !== CHAPTERS) return profile;
 const state = deriveRun(run), id = identity(run);
 // An archive can outlive the rolling run-id list; either source prevents duplicates.
 const recorded = profile.runs.includes(id) || profile.archive.some(item => item.id === id);
 const union = (a, b) => [...new Set([...a, ...b])];
 return {
  ...profile,
  runs: recorded ? profile.runs : [...profile.runs, id].slice(-MAX_RUNS),
  achievements: union(profile.achievements, state.achieved),
  seen: union(profile.seen, state.seen),
  talents: union(profile.talents, state.talents),
  endings: union(profile.endings, state.ending ? [state.ending.id] : []),
  goals: union(profile.goals, state.aspirationProgress?.complete ? [state.aspiration.id] : []),
  archive: profile.archive.some(item => item.id === id) ? profile.archive : [...profile.archive, { id, run, endingId: state.ending?.id ?? null, stats: [...state.stats] }].slice(-MAX_ARCHIVE)
 };
}
