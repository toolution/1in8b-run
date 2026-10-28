import { events } from './events.mjs';
import { talents, backgrounds, yearlyEvents, achievements } from './restart-data.mjs';
import { restartEvents } from './restart-events.mjs';
import { CHAPTERS, validSeed, restoreLife, derive, choose } from './engine.mjs';
export const PROFILE_KEY = '1in8b-restart-profile-v1';
export const POINTS = 20;
const allMajor = [...events, ...restartEvents];
const trait = id => talents.find(t => t.id === id);
export function hash(value) {
 let n = 2166136261;
 for (const c of String(value)) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
 n += n << 13; n ^= n >>> 7; n += n << 3; n ^= n >>> 17; n += n << 5;
 return n >>> 0;
}
const random = key => hash(key) / 4294967296;
function pick(list, key, weight = () => 1) {
 const total = list.reduce((sum, item) => sum + weight(item), 0);
 let target = random(key) * total;
 for (const item of list) { target -= weight(item); if (target < 0) return item; }
 return list.at(-1);
}
export function compatible(ids) {
 return new Set(ids).size === ids.length && ids.every(id => trait(id) && !trait(id).excludes.some(other => ids.includes(other)));
}
export function draftTalents(seed, reroll = 0, carried = null) {
 if (!validSeed(seed) || !Number.isInteger(reroll) || reroll < 0 || reroll > 2 || (carried && !trait(carried))) throw new Error('Invalid draft');
 const result = carried ? [trait(carried)] : [];
 while (result.length < 8) {
  const pool = talents.filter(t => !result.some(r => r.id === t.id));
  result.push(pick(pool, seed + ':draft:' + reroll + ':' + result.length, t => [6, 3, 1][t.grade]));
 }
 return result;
}
export function backgroundFor(seed) { return backgrounds[hash(seed + ':background') % backgrounds.length]; }
export function validAllocation(values) { return Array.isArray(values) && values.length === 4 && values.every(n => Number.isInteger(n) && n >= 0 && n <= 10) && values.reduce((sum, n) => sum + n, 0) === POINTS; }
function sanitize(raw) {
 if (!raw || raw.v !== 2 || !validSeed(raw.seed) || !Array.isArray(raw.choices) || raw.choices.length > CHAPTERS || !raw.choices.every(n => Number.isInteger(n) && n >= 0 && n <= 2)) return null;
 const config = raw.config;
 if (!config || !validAllocation(config.allocation) || !Array.isArray(config.talents) || config.talents.length !== 3 || !compatible(config.talents)) return null;
 if (!Number.isInteger(config.reroll) || config.reroll < 0 || config.reroll > 2 || (config.carried != null && !trait(config.carried))) return null;
 const offered = draftTalents(raw.seed, config.reroll, config.carried ?? null).map(t => t.id);
 if (!config.talents.every(id => offered.includes(id))) return null;
 return { v: 2, seed: raw.seed, config: { allocation: [...config.allocation], talents: [...config.talents], reroll: config.reroll, carried: config.carried ?? null }, choices: [...raw.choices] };
}
export function newRun(seed, config) {
 const run = sanitize({ v: 2, seed, config, choices: [] });
 if (!run) throw new Error('Invalid character build');
 return run;
}
export function eligible(rule, context) {
 const { stats, flags, talentIds, age } = context;
 return (!rule.age || age >= rule.age[0] && age <= rule.age[1])
  && (!rule.min || rule.min.every((min, i) => stats[i] >= min))
  && (!rule.max || rule.max.every((max, i) => stats[i] <= max))
  && (!rule.requires || rule.requires.every(flag => flags.has(flag)))
  && (!rule.forbids || rule.forbids.every(flag => !flags.has(flag)))
  && (!rule.talents || rule.talents.some(id => talentIds.has(id)));
}
export function optionAvailable(option, state) { return eligible(option, { stats: state.stats, flags: new Set(state.flags || []), talentIds: new Set(state.talents || []), age: state.age }); }
export function startingStatsFor(seed, config) {
 const background = backgroundFor(seed);
 return [25,25,20,35].map((n,i) => n + config.allocation[i] * 4 + background.delta[i] + config.talents.reduce((sum,id) => sum + trait(id).start[i],0));
}
export function deriveRun(raw) {
 if (raw?.v === 1) return { ...derive(raw), legacy: true, yearly: [], flags: [], talents: [], achieved: [], startingStats: [50, 40, 30, 70] };
 const life = sanitize(raw);
 if (!life) throw new Error('Invalid life');
 const chosenTalents = life.config.talents.map(trait);
 const background = backgroundFor(life.seed);
 const stats = startingStatsFor(life.seed, life.config);
 const startingStats = [...stats];
 const flags = new Set(), seen = new Set(), triggered = new Set();
 const history = [], yearly = [];
 let minWellbeing = stats[0], currentEvent = null;
 const apply = deltas => {
  const before = [...stats];
  deltas.forEach((n, i) => { stats[i] = Math.min(100, Math.max(0, stats[i] + n)); });
  minWellbeing = Math.min(minWellbeing, stats[0]);
  return stats.map((n, i) => n - before[i]);
 };
 const context = age => ({ stats, flags, talentIds: new Set(life.config.talents), age });
 for (let stage = 0; stage <= life.choices.length && stage < CHAPTERS; stage++) {
  const age = 18 + stage * 5;
  const candidates = allMajor.filter(event => event.stage === stage && eligible(event, context(age)));
  currentEvent = pick(candidates, life.seed + ':chapter:' + stage, event => event.weight || 1);
  if (stage === life.choices.length) break;
  const selected = currentEvent.options[life.choices[stage]];
  if (!eligible(selected, context(age))) throw new Error('Choice requirements not met');
  const delta = apply(selected.delta);
  const maxIndex = selected.delta.indexOf(Math.max(...selected.delta));
  flags.add(['rest-priority', 'people-priority', 'craft-priority', 'reserve-priority'][maxIndex]);
  seen.add(currentEvent.id);
  const years = [], chapterTriggers = new Set();
  for (let offset = 1; offset <= 4; offset++) {
   const yearAge = age + offset;
   const pool = yearlyEvents.filter(event => eligible(event, context(yearAge)));
   const recent = new Set(yearly.slice(-8).map(item => item.event.id));
   const fresh = pool.filter(event => !recent.has(event.id));
   const annual = pick(fresh.length ? fresh : pool, life.seed + ':year:' + yearAge + ':' + life.choices.slice(0, stage + 1).join(''), event => (seen.has(event.id) ? 1 : 4) * (event.talents || event.requires ? 3 : 1));
   const boost = annual.delta.map((n,i) => n + [-1,-1,-1,1][i]), activated = [];
   for (const t of chosenTalents) {
    if (!chapterTriggers.has(t.id) && t.tags.some(tag => annual.tags.includes(tag)) && random(life.seed + ':talent:' + yearAge + ':' + t.id) < 0.65) {
     boost[t.boost] += 2; activated.push(t.id); chapterTriggers.add(t.id); triggered.add(t.id);
    }
   }
   const actual = apply(boost);
   (annual.flags || []).forEach(flag => flags.add(flag));
   seen.add(annual.id);
   const entry = { age: yearAge, event: annual, delta: actual, triggered: activated };
   yearly.push(entry); years.push(entry);
  }
  history.push({ event: currentEvent, selected, delta, years, age });
 }
 const complete = life.choices.length === CHAPTERS;
 const achieved = complete ? achievements.filter(a => {
  switch (a.id) {
   case 'first-life': return true;
   case 'room-to-breathe': return stats[0] >= 75;
   case 'people-person': return stats[1] >= 75;
   case 'well-made': return stats[2] >= 75;
   case 'tomorrow-ready': return stats[3] >= 75;
   case 'balanced': return stats.every(n => n >= 50);
   case 'project-shared': return flags.has('project-shared');
   case 'mentor': return flags.has('mentor');
   case 'good-fit': return triggered.size === 3;
   case 'many-roads': return [0,1,2].every(n => life.choices.filter(c => c === n).length >= 2);
   case 'found-footing': return minWellbeing < 35 && stats[0] >= 60;
   case 'curious-life': return seen.size >= 30;
  }
 }) : [];
 return { stats, startingStats, history, yearly, flags: [...flags], talents: life.config.talents, triggered: [...triggered], seen: [...seen], achieved: achieved.map(a => a.id), background, complete, legacy: false, age: 18 + life.choices.length * 5, event: complete ? null : currentEvent };
}
export function restoreRun(raw) {
 if (raw?.v === 1) return restoreLife(raw);
 const run = sanitize(raw);
 if (!run) return null;
 try { deriveRun(run); return run; } catch { return null; }
}
export function chooseRun(life, option) {
 if (life?.v === 1) return choose(life, option);
 const safe = sanitize(life), state = deriveRun(life);
 if (!safe || state.complete || !Number.isInteger(option) || option < 0 || option > 2 || !optionAvailable(state.event.options[option], state)) throw new Error('Invalid choice');
 return { ...safe, choices: [...safe.choices, option] };
}
export function emptyProfile() { return { v: 1, runs: [], achievements: [], seen: [], talents: [], carry: null }; }
export function restoreProfile(raw) {
 if (!raw || raw.v !== 1) return emptyProfile();
 const clean = (values, allowed) => Array.isArray(values) ? [...new Set(values.filter(v => typeof v === 'string' && allowed(v)))] : [];
 const allEventIds = new Set([...allMajor, ...yearlyEvents].map(e => e.id));
 const profile = { v: 1, runs: clean(raw.runs, s => /^[a-z0-9:]{1,70}$/.test(s)).slice(-1000), achievements: clean(raw.achievements, id => achievements.some(a => a.id === id)), seen: clean(raw.seen, id => allEventIds.has(id)), talents: clean(raw.talents, id => !!trait(id)), carry: null };
 if (profile.talents.includes(raw.carry)) profile.carry = raw.carry;
 return profile;
}
export function recordRun(rawProfile, life) {
 const profile = restoreProfile(rawProfile);
 if (life?.v !== 2) return profile;
 const state = deriveRun(life);
 if (!state.complete) return profile;
 const id = life.seed + ':' + hash(JSON.stringify(life.config)).toString(36) + ':' + hash(life.choices.join('')).toString(36);
 if (profile.runs.includes(id)) return profile;
 return restoreProfile({ ...profile, runs: [...profile.runs, id], achievements: [...profile.achievements, ...state.achieved], seen: [...profile.seen, ...state.seen], talents: [...profile.talents, ...state.talents] });
}
export const eventCount = allMajor.length + yearlyEvents.length;
