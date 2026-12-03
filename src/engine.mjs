import { events } from './events.mjs';

export const CHAPTERS = 12;
export const SAVE_KEY = '1in8b-original-choices-v1';
export const validSeed = seed => typeof seed === 'string' && /^[a-z0-9]{1,24}$/.test(seed);

function hash(seed) {
  let value = 2166136261;
  for (const char of seed) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return value >>> 0;
}

export function storyFor(seed) {
  if (!validSeed(seed)) throw new Error('Invalid scenario code');
  return Array.from({ length: CHAPTERS }, (_, stage) => {
    const pool = events.filter(event => event.stage === stage);
    return pool[hash(seed + ':' + stage) % pool.length];
  });
}

export function newLife(seed) {
  if (!validSeed(seed)) throw new Error('Invalid scenario code');
  return { v: 1, seed, choices: [] };
}

export function restoreLife(raw) {
  if (!raw || raw.v !== 1 || !validSeed(raw.seed) || !Array.isArray(raw.choices) || raw.choices.length > CHAPTERS) return null;
  if (!raw.choices.every(choice => Number.isInteger(choice) && choice >= 0 && choice <= 2)) return null;
  return { v: 1, seed: raw.seed, choices: [...raw.choices] };
}

export function derive(life) {
  const safe = restoreLife(life);
  if (!safe) throw new Error('Invalid life');
  const story = storyFor(safe.seed);
  const stats = [50, 40, 30, 70];
  const history = safe.choices.map((choice, i) => {
    const event = story[i];
    const selected = event.options[choice];
    const before = [...stats];
    selected.delta.forEach((delta, j) => { stats[j] = Math.max(0, Math.min(100, stats[j] + delta)); });
    return { event, selected, delta: stats.map((value, j) => value - before[j]), age: 18 + i * 5 };
  });
  const complete = safe.choices.length === CHAPTERS;
  return { stats, history, complete, age: 18 + safe.choices.length * 5, event: complete ? null : story[safe.choices.length] };
}

export function choose(life, option) {
  if (!Number.isInteger(option) || option < 0 || option > 2) throw new Error('Invalid choice');
  const safe = restoreLife(life);
  if (!safe || safe.choices.length >= CHAPTERS) throw new Error('Life already complete or invalid');
  return { ...safe, choices: [...safe.choices, option] };
}
