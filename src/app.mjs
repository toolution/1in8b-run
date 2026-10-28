import { copy } from './locales.mjs';
import { CHAPTERS, SAVE_KEY, validSeed, newLife, restoreLife, derive, choose } from './engine.mjs';
const lang = document.body.dataset.lang;
const c = copy[lang];
const main = document.getElementById('main');
const announce = document.getElementById('announcer');
const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const text = value => value[lang];
let life = null;
let storageOK = true;
let resolution = false;
const code = new URL(location.href).searchParams.get('seed');
const incomingSeed = validSeed(code) ? code : null;
try {
 const raw = localStorage.getItem(SAVE_KEY);
 if (raw) life = restoreLife(JSON.parse(raw));
} catch { storageOK = false; }
function persist() {
 try { localStorage.setItem(SAVE_KEY, JSON.stringify(life)); storageOK = true; }
 catch { storageOK = false; }
}
function randomSeed() {
 const values = crypto.getRandomValues(new Uint32Array(2));
 return values[0].toString(36) + values[1].toString(36);
}
function say(message) { announce.textContent = message; }
function focusMain() {
 main.focus({ preventScroll: true });
 window.scrollTo({ top: 0, behavior: 'instant' });
}
function effects(delta) {
 return `<span class="effects">${delta.map((value, i) => value ? `<span class="effect ${value > 0 ? 'positive' : 'negative'}">${c.stats[i]} ${value > 0 ? '+' : '−'}${Math.abs(value)}</span>` : '').join('')}</span>`;
}
function stats(values) {
 return `<section class="stats-grid" aria-label="${c.impacts}">${values.map((value, i) => `<div class="stat"><div><span title="${c.statNotes[i]}">${c.stats[i]}</span><strong>${value}<small>/100</small></strong></div><meter min="0" max="100" value="${value}" aria-label="${c.stats[i]}">${value}</meter></div>`).join('')}</section>`;
}
function saveNote() { return `<p class="save-status ${storageOK ? '' : 'storage-warning'}" role="status">${storageOK ? c.saved : c.saveFailed}</p>`; }
function trail(history) {
 return `<aside class="journey"><h2>${c.journey}</h2>${history.length ? `<ol>${history.map(h => `<li><span class="trail-age">${h.age}</span><details><summary>${esc(text(h.event.title))}</summary><p>${esc(text(h.selected.text))}</p></details></li>`).join('')}</ol>` : `<p class="journey-empty">${c.emptyJourney}</p>`}<div class="trail-next"><span>${18 + history.length * 5}</span><i aria-hidden="true"></i></div></aside>`;
}
function renderGame() {
 const state = derive(life);
 if (state.complete && !resolution) { renderSummary(state); return; }
 const count = life.choices.length;
 const chapter = resolution ? count : count + 1;
 const age = resolution ? state.age - 5 : state.age;
 const last = state.history.at(-1);
 const content = resolution
 ? `<section class="decision-result"><span class="result-symbol" aria-hidden="true">⌁</span><h1>${c.chosen}</h1><h2>${esc(text(last.selected.text))}</h2><p>${c.choiceNote}</p>${effects(last.delta)}<button class="button primary" data-action="next">${state.complete ? c.finish : c.next}<span aria-hidden="true">↗</span></button></section>`
 : `<section class="chapter-story"><h1>${esc(text(state.event.title))}</h1><p class="story-body">${esc(text(state.event.body))}</p><h2 class="choice-question">${c.choose}</h2><div class="choices">${state.event.options.map((option, i) => `<button class="choice" data-choice="${i}"><span class="choice-letter" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span class="choice-content"><span class="choice-text">${esc(text(option.text))}</span><span class="sr-only">${c.impacts}:</span>${effects(option.delta)}</span><span class="choice-arrow" aria-hidden="true">↗</span></button>`).join('')}</div></section>`;
 main.innerHTML = `<div class="play-shell"><div class="play-topline"><span>${c.chapter} ${chapter} / ${CHAPTERS}</span><span>${c.age} ${age}</span><button class="text-button" data-action="restart">${c.newLife}</button></div><progress class="chapter-progress" max="${CHAPTERS}" value="${count}" aria-label="${c.chapter}">${count}/${CHAPTERS}</progress>${stats(state.stats)}<div class="game-layout">${content}${trail(state.history)}</div><div class="play-bottom">${saveNote()}<p>${c.fiction}</p></div></div>`;
}
function renderSummary(state) {
 const highest = state.stats.indexOf(Math.max(...state.stats));
 main.innerHTML = `<section class="summary-shell"><p class="edition"><span></span>${c.age} 78</p><h1>${c.summaryTitle}</h1><p class="summary-intro">${c.summaryIntro}</p><div class="ending"><span aria-hidden="true">⌁</span><h2>${c.endings[highest]}</h2><p>${c.endingNote}</p></div>${stats(state.stats)}<div class="summary-actions"><button class="button primary" data-action="export">${c.export}<span aria-hidden="true">↓</span></button><button class="button secondary" data-action="share">${c.share}</button><button class="text-button" data-action="restart">${c.newLife}</button></div><p class="share-note">${c.sharingNote}</p><div id="share-status" role="status"></div><h2 class="journal-title">${c.journal}</h2><ol class="journal">${state.history.map(h => `<li><span class="journal-age">${h.age}</span><div><h3>${esc(text(h.event.title))}</h3><p>${esc(text(h.selected.text))}</p>${effects(h.delta)}</div></li>`).join('')}</ol>${saveNote()}<p class="fiction-note">${c.fiction}</p></section>`;
}
let pendingSeed = null;
function begin(seed) {
 life = newLife(seed || randomSeed());
 resolution = false;
 persist();
 // A shared scenario is an input, not a new selection on every later restart.
 const url = new URL(location.href);
 url.searchParams.delete('seed');
 history.replaceState(null, '', url.pathname + url.search + url.hash);
 renderGame(); focusMain();
}
function requestRestart(seed = null) {
 if (!life) { begin(seed); return; }
 pendingSeed = seed;
 document.getElementById('restart-dialog').showModal();
}
document.getElementById('restart-dialog').addEventListener('close', event => {
 if (event.target.returnValue === 'confirm') begin(pendingSeed);
 pendingSeed = null;
});
function exportStory() {
 const state = derive(life);
 const body = ['1 in 8 Billion', c.summaryTitle, '', `${c.age}: ${state.age}`, `Scenario: ${life.seed}`, '', ...state.history.flatMap(h => [`${h.age} — ${text(h.event.title)}`, text(h.selected.text), '']), ...state.stats.map((value, i) => `${c.stats[i]}: ${value}/100`), '', c.fiction, '', 'https://1in8b.run/'].join('\n');
 const url = URL.createObjectURL(new Blob(['\ufeff' + body], { type: 'text/plain;charset=utf-8' }));
 const a = document.createElement('a');
 a.href = url; a.download = `1in8b-story-${life.seed}.txt`; a.click();
 setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function shareScenario() {
 const url = new URL(`/${lang}/`, location.origin);
 url.searchParams.set('seed', life.seed);
 const status = document.getElementById('share-status');
 try {
  await navigator.clipboard.writeText(url.href);
  status.textContent = c.shared;
 } catch {
  status.innerHTML = `<label>${c.shareFallback}<input class="share-input" readonly value="${esc(url.href)}"></label>`;
  const input = status.querySelector('input'); input.focus(); input.select();
 }
}
main.addEventListener('click', async event => {
 const choiceButton = event.target.closest('[data-choice]');
 if (choiceButton && life && !resolution && !derive(life).complete) {
  life = choose(life, Number(choiceButton.dataset.choice));
  persist(); resolution = true; renderGame(); focusMain(); say(c.chosen); return;
 }
 const action = event.target.closest('[data-action]')?.dataset.action;
 if (action === 'begin') {
  if (life && (!incomingSeed || life.seed === incomingSeed)) { resolution = false; renderGame(); focusMain(); }
  else requestRestart(incomingSeed);
 } else if (action === 'restart') requestRestart();
 else if (action === 'next') { resolution = false; renderGame(); focusMain(); }
 else if (action === 'export') exportStory();
 else if (action === 'share') await shareScenario();
});
if (document.body.dataset.page === 'game' && life && (!incomingSeed || incomingSeed === life.seed)) {
 const button = main.querySelector('[data-action="begin"]');
 button.firstChild.textContent = c.resume;
 main.querySelector('[data-action="restart"]').hidden = false;
 main.querySelector('#save-note').textContent = storageOK ? c.saved : c.saveFailed;
}
if (!storageOK && document.body.dataset.page === 'game') main.querySelector('#save-note').textContent = c.saveFailed;
