import { copy } from './locales.mjs';
import { CHAPTERS, SAVE_KEY, validSeed, newLife } from './engine.mjs';
import { talents, yearlyEvents, achievements } from './restart-data.mjs';
import { PROFILE_KEY, POINTS, draftTalents, backgroundFor, validAllocation, compatible, newRun, deriveRun, chooseRun, restoreRun, emptyProfile, restoreProfile, recordRun, optionAvailable, startingStatsFor, eventCount } from './restart-engine.mjs';
const lang = document.body.dataset.lang, c = copy[lang];
const main = document.getElementById('main'), announce = document.getElementById('announcer');
const originalLanding = main.innerHTML;
const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const text = value => value[lang];
const trait = id => talents.find(t => t.id === id);
let life = null, profile = emptyProfile(), storageOK = true, profileOK = true, resolution = false, draft = null;
const incomingURL = new URL(location.href), code = incomingURL.searchParams.get('seed');
let incomingSeed = validSeed(code) ? code : null;
const incomingLegacy = incomingSeed && incomingURL.searchParams.get('rules') !== '2';
try { const raw = localStorage.getItem(SAVE_KEY); if (raw) life = restoreRun(JSON.parse(raw)); } catch { storageOK = false; }
try { const raw = localStorage.getItem(PROFILE_KEY); if (raw) profile = restoreProfile(JSON.parse(raw)); } catch { profileOK = false; }
function persist() {
 try { localStorage.setItem(SAVE_KEY, JSON.stringify(life)); storageOK = true; } catch { storageOK = false; }
}
function persistProfile() {
 try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); profileOK = true; } catch { profileOK = false; }
}
function randomSeed() { return [...crypto.getRandomValues(new Uint32Array(2))].map(n => n.toString(36)).join(''); }
function say(message) { announce.textContent = message; }
function focusMain() { main.focus({ preventScroll:true }); window.scrollTo({ top:0, behavior:'instant' }); }
function effects(delta) { return `<span class="effects">${delta.map((n,i) => n ? `<span class="effect ${n > 0 ? 'positive' : 'negative'}">${c.stats[i]} ${n > 0 ? '+' : '−'}${Math.abs(n)}</span>` : '').join('')}</span>`; }
function stats(values) { return `<section class="stats-grid" aria-label="${c.impacts}">${values.map((n,i) => `<div class="stat"><div><span title="${c.statNotes[i]}">${c.stats[i]}</span><strong>${n}<small>/100</small></strong></div><meter min="0" max="100" value="${n}" aria-label="${c.stats[i]}">${n}</meter></div>`).join('')}</section>`; }
function saveNote() { return `<p class="save-status ${storageOK ? '' : 'storage-warning'}" role="status">${storageOK ? c.saved : c.saveFailed}</p>${profileOK ? '' : `<p class="save-status storage-warning">${c.profileFailed}</p>`}`; }
function pills(ids) { return `<div class="talent-pills">${ids.map(id => `<span class="talent-pill grade-${trait(id).grade}">${esc(text(trait(id).name))}</span>`).join('')}</div>`; }
function canResumeIncoming() { return !incomingSeed || life?.seed === incomingSeed && (incomingLegacy ? life.v === 1 : life.v === 2); }
function showHome() {
 draft = null; resolution = false; main.innerHTML = originalLanding;
 const button = main.querySelector('[data-action="begin"]');
 if (button && life && canResumeIncoming()) {
  button.firstChild.textContent = c.resume;
  main.querySelector('[data-action="restart"]').hidden = false;
  main.querySelector('#save-note').textContent = storageOK ? c.saved : c.saveFailed;
 } else if (button && !storageOK) main.querySelector('#save-note').textContent = c.saveFailed;
}
function startSetup(seed = null) {
 draft = { seed:seed || randomSeed(), reroll:0, talents:[], allocation:[5,5,5,5], carried:profile.carry, step:'talents' };
 resolution = false; renderSetup(); focusMain();
}
function renderSetup() {
 const offered = draftTalents(draft.seed, draft.reroll, draft.carried), stage = draft.step === 'talents' ? 0 : 1;
 const background = backgroundFor(draft.seed);
 const left = POINTS - draft.allocation.reduce((sum,n) => sum + n,0);
 const content = stage === 0
 ? `<h1>${c.setupTitle}</h1><p class="setup-intro">${c.setupIntro}</p><div class="draft-heading"><h2>${c.talentsLabel}<span>${draft.talents.length} / 3 ${c.selected}</span></h2><button class="button secondary small-button" data-action="redraw" ${draft.reroll === 2 ? 'disabled' : ''}>${c.redraw} <span>(${2-draft.reroll})</span></button></div><p class="setup-note">${c.talentNote}</p><div class="talent-grid">${offered.map(t => {
   const selected = draft.talents.includes(t.id), conflict = !selected && !compatible([...draft.talents,t.id]);
   const disabled = !selected && (conflict || draft.talents.length === 3);
   return `<button class="talent-card grade-${t.grade} ${selected ? 'is-selected' : ''}" data-talent="${t.id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}><span class="talent-grade">${c.grades[t.grade]} ${draft.carried === t.id ? ' · '+c.carried : ''}</span><h3>${esc(text(t.name))}</h3><p>${esc(text(t.description))}</p><span class="talent-state">${selected ? '✓ '+c.selected : conflict ? c.conflict : '+'}</span></button>`;
 }).join('')}</div><p class="setup-note">${c.redrawNote}</p><div class="setup-controls"><span role="status">${draft.talents.length === 3 ? c.fullSelection : `${draft.talents.length} / 3 ${c.selected}`}</span><button class="button primary" data-action="allocate" ${draft.talents.length === 3 ? '' : 'disabled'}>${c.nextSetup}<span aria-hidden="true">↗</span></button></div>`
 : `<h1>${c.allocationTitle}</h1><p class="setup-intro">${c.allocationNote}</p>${pills(draft.talents)}<div class="allocation-layout"><section class="allocation-panel"><div class="allocation-heading"><h2>${c.remaining}</h2><strong class="points-left" role="status">${left}</strong></div>${draft.allocation.map((n,i) => `<div class="allocation-row"><label for="priority-${i}">${c.stats[i]}<small>${c.statNotes[i]}</small></label><div class="allocation-input"><button data-adjust="${i}" data-direction="-1" aria-label="${c.stats[i]} −1" ${n === 0 ? 'disabled' : ''}>−</button><input id="priority-${i}" data-allocation="${i}" type="number" inputmode="numeric" min="0" max="10" step="1" value="${n}" aria-label="${c.stats[i]}"><button data-adjust="${i}" data-direction="1" aria-label="${c.stats[i]} +1" ${n === 10 || left === 0 ? 'disabled' : ''}>+</button></div></div>`).join('')}<button class="text-button" data-action="balance">${c.resetAllocation}</button></section><aside class="setting-panel"><span class="setting-icon" aria-hidden="true">⌂</span><p class="setting-label">${c.setting}</p><h2>${esc(text(background.name))}</h2><p>${esc(text(background.description))}</p><p class="setup-note">${c.settingNote}</p><h3>${c.startingScores}</h3>${stats(startingStatsFor(draft.seed,draft))}</aside></div><div class="setup-controls"><button class="text-button" data-action="back-talents">${c.backTalents}</button><button class="button primary" data-action="start-run" ${validAllocation(draft.allocation) ? '' : 'disabled'}>${c.startRun}<span aria-hidden="true">↗</span></button></div>`;
 main.innerHTML = `<section class="setup-shell"><button class="back-link text-button" data-action="home">‹ ${c.setupBack}</button><ol class="setup-steps">${c.setupSteps.map((name,i) => `<li ${i === stage ? 'aria-current="step"' : ''}><span>${i+1}</span>${name}</li>`).join('')}</ol>${content}<p class="fiction-note">${c.fiction}</p></section>`;
}
function years(entries, expanded = false) {
 if (!entries?.length) return '';
 const list = `<ol class="year-list">${entries.map(y => `<li><span class="year-age">${y.age}</span><div><p>${esc(text(y.event.text))}</p>${effects(y.delta)}${y.triggered.length ? `<p class="talent-activation">${c.talentTriggered}: ${y.triggered.map(id => esc(text(trait(id).name))).join(', ')}</p>` : ''}</div></li>`).join('')}</ol>`;
 return expanded ? `<section class="year-section"><h2>${c.yearsTitle}</h2><p class="setup-note">${c.yearNote}</p>${list}</section>` : `<details class="year-details"><summary>${c.expandedYears} (${entries.length})</summary>${list}</details>`;
}
function trail(history) {
 return `<aside class="journey"><h2>${c.journey}</h2>${history.length ? `<ol>${history.map(h => `<li><span class="trail-age">${h.age}</span><details><summary>${esc(text(h.event.title))}</summary><p>${esc(text(h.selected.text))}</p></details></li>`).join('')}</ol>` : `<p class="journey-empty">${c.emptyJourney}</p>`}<div class="trail-next"><span>${18+history.length*5}</span><i aria-hidden="true"></i></div></aside>`;
}
function requirements(option) {
 return option.min ? `${c.requirements}: ${option.min.map((n,i) => n ? `${c.stats[i]} ≥ ${n}` : '').filter(Boolean).join(', ')}` : c.requirementNote;
}
function renderGame() {
 const state = deriveRun(life);
 if (state.complete && !resolution) { renderSummary(state); return; }
 const count = life.choices.length, chapter = resolution ? count : count+1, age = resolution ? state.age-5 : state.age, last = state.history.at(-1);
 const content = resolution
 ? `<section class="decision-result"><span class="result-symbol" aria-hidden="true">⌁</span><h1>${c.chosen}</h1><h2>${esc(text(last.selected.text))}</h2><p>${state.legacy ? c.legacyNote : c.choiceNote}</p>${effects(last.delta)}${years(last.years,true)}<button class="button primary" data-action="next">${state.complete ? c.finish : c.next}<span aria-hidden="true">↗</span></button></section>`
 : `<section class="chapter-story"><h1>${esc(text(state.event.title))}</h1><p class="story-body">${esc(text(state.event.body))}</p><h2 class="choice-question">${c.choose}</h2><div class="choices">${state.event.options.map((option,i) => {
  const available = state.legacy || optionAvailable(option,state);
  return `<button class="choice" data-choice="${i}" ${available ? '' : 'disabled'}><span class="choice-letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span class="choice-content"><span class="choice-text">${esc(text(option.text))}</span><span class="sr-only">${c.impacts}:</span>${effects(option.delta)}${available ? '' : `<span class="requirement">${requirements(option)}</span>`}</span><span class="choice-arrow" aria-hidden="true">${available ? '↗' : '◇'}</span></button>`;
 }).join('')}</div></section>`;
 main.innerHTML = `<div class="play-shell"><div class="play-topline"><span>${c.chapter} ${chapter} / ${CHAPTERS}</span><span>${c.age} ${age}</span><button class="text-button" data-action="restart">${c.newLife}</button></div><progress class="chapter-progress" max="${CHAPTERS}" value="${count}" aria-label="${c.chapter}">${count}/${CHAPTERS}</progress>${stats(state.stats)}${state.legacy ? `<p class="legacy-note">${c.legacyNote}</p>` : `<div class="run-build"><span>${c.currentTalents}</span>${pills(state.talents)}</div>`}<div class="game-layout">${content}${trail(state.history)}</div><div class="play-bottom">${saveNote()}<p>${c.fiction}</p></div></div>`;
}
function achievementList(ids, all = false) {
 return `<div class="achievement-grid">${achievements.filter(a => all || ids.includes(a.id)).map(a => `<div class="achievement ${ids.includes(a.id) ? 'is-earned' : ''}"><span class="achievement-mark" aria-hidden="true">${ids.includes(a.id) ? '✦' : '◇'}</span><div><h3>${esc(text(a.name))}</h3><p>${esc(text(a.description))}</p><span class="sr-only">${ids.includes(a.id) ? c.unlocked : c.locked}</span></div></div>`).join('')}</div>`;
}
function carryButtons(ids) {
 return `<section class="carry-section"><h2>${c.carryTitle}</h2><p>${c.carryNote}</p><div class="carry-options">${ids.map(id => `<button class="carry-option" data-carry="${id}" aria-pressed="${profile.carry === id}">${esc(text(trait(id).name))}<span>${profile.carry === id ? '✓ '+c.carried : c.carry}</span></button>`).join('')}</div><button class="text-button" data-action="clear-carry">${c.noCarry}</button></section>`;
}
function renderSummary(state) {
 if (!state.legacy) { profile = recordRun(profile,life); persistProfile(); }
 const highest = state.stats.indexOf(Math.max(...state.stats));
 main.innerHTML = `<section class="summary-shell"><p class="edition"><span></span>${c.age} 78${state.legacy ? ' · '+c.legacy : ''}</p><h1>${c.summaryTitle}</h1><p class="summary-intro">${state.legacy ? c.legacyNote : c.summaryIntro}</p><div class="ending"><span aria-hidden="true">⌁</span><h2>${c.endings[highest]}</h2><p>${c.endingNote}</p></div>${stats(state.stats)}${state.legacy ? '' : `<p class="build-label">${c.newBuild} · ${esc(text(state.background.name))}</p>${pills(state.talents)}<section class="earned-section"><h2>${c.earned} (${state.achieved.length})</h2>${achievementList(state.achieved)}</section>`}<div class="summary-actions"><button class="button primary" data-action="export">${c.export}<span aria-hidden="true">↓</span></button><button class="button secondary" data-action="share">${c.share}</button><button class="text-button" data-action="restart">${c.newLife}</button></div><p class="share-note">${state.legacy ? c.sharingNote : c.shareNoteNew}</p><div id="share-status" role="status"></div>${state.legacy ? '' : carryButtons(state.talents)}<button class="collection-link" data-action="collection">${c.collection} (${profile.runs.length})</button><h2 class="journal-title">${state.legacy ? c.legacy : c.journal}</h2><ol class="journal">${state.history.map(h => `<li><span class="journal-age">${h.age}</span><div><h3>${esc(text(h.event.title))}</h3><p>${esc(text(h.selected.text))}</p>${effects(h.delta)}${years(h.years)}</div></li>`).join('')}</ol>${saveNote()}<p class="fiction-note">${c.fiction}</p></section>`;
}
function renderCollection() {
 main.innerHTML = `<section class="summary-shell collection-shell"><button class="back-link text-button" data-action="home">‹ ${c.backHome}</button><h1>${c.collectionTitle}</h1><p class="summary-intro">${c.collectionIntro}</p><dl class="collection-stats"><div><dt>${c.lives}</dt><dd>${profile.runs.length}</dd></div><div><dt>${c.eventDiscovery}</dt><dd>${profile.seen.length}<small> / ${eventCount}</small></dd></div><div><dt>${c.talentDiscovery}</dt><dd>${profile.talents.length}<small> / ${talents.length}</small></dd></div></dl>${profile.runs.length ? '' : `<p class="collection-empty">${c.collectionEmpty}</p>`}<h2 class="journal-title">${c.achievementsTitle} (${profile.achievements.length}/${achievements.length})</h2>${achievementList(profile.achievements,true)}<h2 class="journal-title">${c.talentDiscovery}</h2><div class="discovered-talents">${talents.map(t => `<span class="discovered ${profile.talents.includes(t.id) ? 'found' : ''}">${esc(text(t.name))}${profile.talents.includes(t.id) ? ' ✓' : ''}</span>`).join('')}</div>${profileOK ? '' : `<p class="storage-warning">${c.profileFailed}</p>`}</section>`;
 focusMain();
}
let pendingSeed = null, pendingLegacy = false;
function clearIncoming() {
 const url = new URL(location.href); url.searchParams.delete('seed'); url.searchParams.delete('rules');
 history.replaceState(null,'',url.pathname+url.search+url.hash); incomingSeed = null;
}
function beginLegacy(seed) { resolution = false; draft = null; life = newLife(seed); persist(); clearIncoming(); renderGame(); focusMain(); }
function requestRestart(seed = null, legacy = false) {
 if (!life) { legacy ? beginLegacy(seed) : startSetup(seed); return; }
 pendingSeed = seed; pendingLegacy = legacy; document.getElementById('restart-dialog').showModal();
}
document.getElementById('restart-dialog').addEventListener('close',event => {
 if (event.target.returnValue === 'confirm') pendingLegacy ? beginLegacy(pendingSeed) : startSetup(pendingSeed);
 pendingSeed = null; pendingLegacy = false;
});
function exportStory() {
 const state = deriveRun(life);
 const lines = ['1 in 8 Billion',c.summaryTitle,'',`${c.scenario}: ${life.seed}`,`${c.age}: ${state.age}`];
 if (!state.legacy) lines.push(text(state.background.name),state.talents.map(id => text(trait(id).name)).join(', '),life.config.allocation.join(' / '),'');
 for (const h of state.history) {
  lines.push(`${h.age} — ${text(h.event.title)}`,text(h.selected.text));
  for (const y of h.years || []) lines.push(`${y.age}: ${text(y.event.text)}`);
  lines.push('');
 }
 lines.push(...state.stats.map((n,i) => `${c.stats[i]}: ${n}/100`),'',c.fiction,'','https://1in8b.run/');
 const url = URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/plain;charset=utf-8'}));
 const a = document.createElement('a'); a.href=url; a.download=`1in8b-story-${life.seed}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
}
async function shareScenario() {
 const url = new URL(`/${lang}/`,location.origin); url.searchParams.set('seed',life.seed); if (life.v === 2) url.searchParams.set('rules','2');
 const status = document.getElementById('share-status');
 try { await navigator.clipboard.writeText(url.href); status.textContent=c.shared; }
 catch { status.innerHTML=`<label>${c.shareFallback}<input class="share-input" readonly value="${esc(url.href)}"></label>`; const input=status.querySelector('input');input.focus();input.select(); }
}
main.addEventListener('change',event => {
 const i = event.target.dataset.allocation;
 if (i === undefined || !draft) return;
 const value = event.target.valueAsNumber;
 if (Number.isInteger(value) && value >= 0 && value <= 10 && draft.allocation.reduce((s,n) => s+n,0)-draft.allocation[Number(i)]+value <= POINTS) draft.allocation[Number(i)]=value;
 renderSetup(); main.querySelector('#priority-'+i).focus({preventScroll:true});
});
main.addEventListener('click',async event => {
 const target=event.target.closest('button'); if(!target || target.disabled) return;
 if (target.dataset.talent && draft) {
  const id=target.dataset.talent;
  if(draft.talents.includes(id)) draft.talents=draft.talents.filter(t=>t!==id);
  else if(draft.talents.length<3 && compatible([...draft.talents,id])) draft.talents.push(id);
  renderSetup(); main.querySelector(`[data-talent="${id}"]`).focus({preventScroll:true});say(`${draft.talents.length}/3 ${c.selected}`);return;
 }
 if (target.dataset.adjust !== undefined && draft) {
  const i=Number(target.dataset.adjust), direction=Number(target.dataset.direction), next=draft.allocation[i]+direction;
  if(next>=0 && next<=10 && draft.allocation.reduce((s,n)=>s+n,0)+direction<=POINTS) draft.allocation[i]=next;
  renderSetup();main.querySelector('#priority-'+i).focus({preventScroll:true});return;
 }
 if (target.dataset.choice !== undefined && life && !resolution && !deriveRun(life).complete) {
  life=chooseRun(life,Number(target.dataset.choice));persist();resolution=true;renderGame();focusMain();say(c.chosen);return;
 }
 if(target.dataset.carry && life?.v===2 && deriveRun(life).complete && life.config.talents.includes(target.dataset.carry)) {
  profile.carry=profile.carry===target.dataset.carry ? null : target.dataset.carry;persistProfile();renderSummary(deriveRun(life));main.querySelector(`[data-carry="${target.dataset.carry}"]`).focus({preventScroll:true});return;
 }
 const action=target.dataset.action;
 if(action==='begin') {
  if(life && canResumeIncoming()) {resolution=false;renderGame();focusMain();}
  else requestRestart(incomingSeed,!!incomingLegacy);
 } else if(action==='restart') requestRestart();
 else if(action==='home') {showHome();focusMain();}
 else if(action==='redraw' && draft && draft.reroll<2) {draft.reroll++;draft.talents=[];renderSetup();say(c.redraw);}
 else if(action==='allocate' && draft?.talents.length===3) {draft.step='allocation';renderSetup();focusMain();}
 else if(action==='back-talents' && draft) {draft.step='talents';renderSetup();focusMain();}
 else if(action==='balance' && draft) {draft.allocation=[5,5,5,5];renderSetup();}
 else if(action==='start-run' && draft && validAllocation(draft.allocation)) {
  life=newRun(draft.seed,draft);draft=null;persist();clearIncoming();renderGame();focusMain();
 } else if(action==='next') {resolution=false;renderGame();focusMain();}
 else if(action==='collection') renderCollection();
 else if(action==='export') exportStory();
 else if(action==='share') await shareScenario();
 else if(action==='clear-carry') {profile.carry=null;persistProfile();renderSummary(deriveRun(life));}
});
if(document.body.dataset.page==='game') showHome();
