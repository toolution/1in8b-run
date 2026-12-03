import { copy } from './journey-copy.mjs';
import { yearlyCopy } from './yearly-copy.mjs';
import { getPlaybackFrame, getTimeline, createReadingRecord, getReadingPosition } from './yearly-playback.mjs';
import { CHAPTERS, SAVE_KEY, validSeed, newLife } from './engine.mjs';
import { talents, achievements } from './restart-data.mjs';
import { newRun as newOldRun } from './restart-engine.mjs';
import { aspirations, endings } from './journey-data.mjs';
import { PROFILE_KEY, POINTS, draftTalents, backgroundFor, validAllocation, compatible, newRun, deriveRun, chooseRun, restoreRun, emptyProfile, restoreProfile, recordRun, optionAvailable, startingStatsFor, eventCount, dailySeed, dailyDate, recommendedBuild, getAspirationProgress } from './journey-engine.mjs';

const lang = document.body.dataset.lang, c = {...copy[lang], ...yearlyCopy[lang]};
const main = document.getElementById('main'), announce = document.getElementById('announcer');
const originalLanding = main.innerHTML;
const VIEW_KEY = '1in8b-reading-position-v1';
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const text = value => value?.[lang] || value?.en || '';
const trait = id => talents.find(t => t.id === id);
let life = null, profile = emptyProfile(), storageOK = true, profileOK = true;
let resolution = false, year = 0, savedReading = {resolution:false,year:0}, draft = null, summaryRun = null, pendingStart = null;
let screen = 'home', autoReading = false, readingSpeed = 'normal', readingTimer = null, readingToken = 0;
const incomingURL = new URL(location.href);
let incomingSeed = validSeed(incomingURL.searchParams.get('seed')) ? incomingURL.searchParams.get('seed') : null;
const incomingRules = ['2','3'].includes(incomingURL.searchParams.get('rules')) ? Number(incomingURL.searchParams.get('rules')) : 1;
const incomingMode = incomingRules===3 && incomingURL.searchParams.get('mode')==='daily' && dailyDate(incomingSeed) ? 'daily' : 'classic';
try { const raw = localStorage.getItem(SAVE_KEY); if (raw) life = restoreRun(JSON.parse(raw)); } catch { storageOK = false; }
try { const raw = localStorage.getItem(PROFILE_KEY); if (raw) profile = restoreProfile(JSON.parse(raw)); } catch { profileOK = false; }
try { savedReading = getReadingPosition(JSON.parse(localStorage.getItem(VIEW_KEY)),life); } catch { /* Reading position is optional. */ }
function persist() {
 savedReading = {resolution,year};
 try {
  localStorage.setItem(SAVE_KEY,JSON.stringify(life));
  if(life)localStorage.setItem(VIEW_KEY,JSON.stringify(createReadingRecord(life,savedReading)));
  else localStorage.removeItem(VIEW_KEY);
  storageOK = true;
 } catch { storageOK = false; }
}
function persistProfile(merge=true) {
 try {
  if(merge){
   const current=restoreProfile(JSON.parse(localStorage.getItem(PROFILE_KEY)||'null'));
   const combined={...profile};
   for(const key of ['runs','achievements','seen','talents','endings','goals'])combined[key]=[...new Set([...current[key],...profile[key]])];
   combined.archive=[...new Map([...current.archive,...profile.archive].map(item=>[item.id,item])).values()].slice(-20);
   profile=restoreProfile(combined);
  }
  localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));profileOK=true;
 } catch {profileOK=false;}
}
function randomSeed() { return [...crypto.getRandomValues(new Uint32Array(2))].map(n=>n.toString(36)).join(''); }
function say(message) { announce.textContent=message; }
function focusMain() { main.focus({preventScroll:true}); window.scrollTo({top:0,behavior:'instant'}); }
function focusYear() { main.focus({preventScroll:true}); (main.querySelector('.year-strip')||main.querySelector('.game-layout')||main).scrollIntoView({block:'start',behavior:'instant'}); }
function effects(delta) { return `<span class="effects">${delta.map((n,i)=>n ? `<span class="effect ${n>0?'positive':'negative'}">${c.stats[i]} ${n>0?'+':'−'}${Math.abs(n)}</span>`:'').join('')}</span>`; }
function stats(values) { return `<section class="stats-grid" aria-label="${c.impacts}">${values.map((n,i)=>`<div class="stat"><div><span title="${c.statNotes[i]}">${c.stats[i]}</span><strong>${n}<small>/100</small></strong></div><meter min="0" max="100" value="${n}" aria-label="${c.stats[i]}">${n}</meter></div>`).join('')}</section>`; }
function saveNote() { return `<p class="save-status ${storageOK?'':'storage-warning'}" role="status">${storageOK?c.saved:c.saveFailed}</p>${profileOK?'':`<p class="storage-warning">${c.profileFailed}</p>`}`; }
function pills(ids) { return `<div class="talent-pills">${ids.map(id=>`<span class="talent-pill grade-${trait(id).grade}">${esc(text(trait(id).name))}</span>`).join('')}</div>`; }
function canResumeIncoming() { return !incomingSeed || life?.seed===incomingSeed && life.v===incomingRules && (incomingRules!==3 || life.config.mode===incomingMode); }
function clearIncoming() {
 const url=new URL(location.href); for(const key of ['seed','rules','mode']) url.searchParams.delete(key);
 history.replaceState(null,'',url.pathname+url.search+url.hash); incomingSeed=null;
 for(const link of document.querySelectorAll('.language-menu a')){const target=new URL(link.href);for(const key of ['seed','rules','mode'])target.searchParams.delete(key);link.href=target.href;}
}
function showHome() {
 stopReading(); screen='home';
 draft=null; summaryRun=null; main.innerHTML=originalLanding;
 const begin=main.querySelector('[data-action="begin"]');
 if(begin && life && canResumeIncoming()) {
  begin.firstChild.textContent=c.resume;
  main.querySelector('#save-note').textContent=`${c.savedAtAge} ${getPlaybackFrame(life,savedReading).state.age}${c.ageSuffix} · ${storageOK?c.saved:c.saveFailed}`;
 }
 if(incomingSeed && !canResumeIncoming()) main.querySelector('#save-note').textContent=c.sharedOpening;
 if(!storageOK) main.querySelector('#save-note').textContent=c.saveFailed;
 const today=main.querySelector('[data-daily-date]');
 if(today) today.textContent=dailyDate(dailySeed());
 if(profile.archive.some(item=>item.run.seed===dailySeed()&&item.run.config?.mode==='daily')) main.querySelector('[data-daily-status]').textContent=c.dailyDone;
 const shelf=main.querySelector('[data-shelf-count]'); if(shelf) shelf.textContent=profile.runs.length ? `${profile.runs.length} ${c.lives}`:c.collection;
}
function startSetup(seed=null, rules=3, mode='classic') {
 stopReading(); screen='setup'; summaryRun=null;
 draft={seed:seed||randomSeed(),reroll:0,talents:[],allocation:[5,5,5,5],carried:mode==='daily'?null:profile.carry,step:rules===2?'talents':'wish',aspiration:aspirations[0].id,mode,rules};
 renderSetup(); focusMain();
}
function requestStart(seed=null,rules=3,mode='classic') {
 stopReading();
 const begin=()=> rules===1 ? beginLegacy(seed) : startSetup(seed,rules,mode);
 if(!life || getPlaybackFrame(life,savedReading).complete) { begin(); return; }
 pendingStart=begin; const dialog=document.getElementById('restart-dialog'); dialog.returnValue=''; dialog.showModal();
}
function beginLegacy(seed) { archiveCurrent(); life=newLife(seed); resolution=false; year=0; persist(); clearIncoming(); renderGame();focusMain(); }
const restartDialog=document.getElementById('restart-dialog');
restartDialog.addEventListener('cancel',()=>{pendingStart=null;});
restartDialog.addEventListener('close',event=>{const begin=pendingStart;pendingStart=null;if(event.target.returnValue==='confirm')begin?.();});

function wishPanel(state, compact=false) {
 if(!state.aspiration) return '';
 const goal=state.aspiration, progress=state.aspirationProgress||getAspirationProgress(state,goal.id);
 return `<section class="wish-panel ${compact?'compact':''}"><div class="wish-panel-heading"><span aria-hidden="true">✧</span><div><p>${c.wishLabel}</p><h2>${esc(text(goal.name))}</h2></div><strong>${progress.items.filter(i=>i.complete).length}/${progress.items.length}</strong></div><p class="wish-description">${esc(text(goal.description))}</p><ul class="goal-checks">${progress.items.map(item=>`<li class="${item.complete?'is-done':''}"><span aria-hidden="true">${item.complete?'✓':'○'}</span>${item.index!==undefined ? `${c.stats[item.index]} <strong>${item.current}/${item.target}</strong>` : `${c.milestones[item.flag]||c.goalStory} <strong>${item.complete?c.goalYes:c.goalNo}</strong>`}</li>`).join('')}</ul>${compact?'':`<p class="setup-note">${c.wishFinishNote}</p>`}</section>`;
}
function renderSetup() {
 const stage={wish:0,talents:1,allocation:2}[draft.step];
 let content='';
 if(stage===0) {
  content=`<h1>${c.wishTitle}</h1><p class="setup-intro">${c.wishIntro}</p><div class="wish-grid">${aspirations.map((goal,i)=>`<button class="wish-card ${draft.aspiration===goal.id?'is-selected':''}" data-wish="${goal.id}" aria-pressed="${draft.aspiration===goal.id}"><span class="wish-icon" aria-hidden="true">${['✎','⌂','↝','◇','☷','↻'][i]}</span><h2>${esc(text(goal.name))}</h2><p>${esc(text(goal.description))}</p><span class="wish-card-check" aria-hidden="true">${draft.aspiration===goal.id?'✓':'+'}</span></button>`).join('')}</div><div class="setup-controls"><button class="button primary" data-action="quick-start">${c.quickStart}</button><button class="text-button" data-action="tailor">${c.tailor}</button></div>`;
 } else if(stage===1) {
  const offered=draftTalents(draft.seed,draft.reroll,draft.carried);
  content=`<h1>${c.setupTitle}</h1><p class="setup-intro">${c.setupIntro}</p><div class="draft-heading"><h2>${c.talentsLabel}<span>${draft.talents.length} / 3 ${c.selected}</span></h2>${draft.mode==='daily'?'':`<button class="button secondary small-button" data-action="redraw" ${draft.reroll===2?'disabled':''}>${c.redraw} (${2-draft.reroll})</button>`}</div><p class="setup-note">${draft.mode==='daily'?c.dailyDraft:c.talentNote}</p><div class="talent-grid">${offered.map(t=>{
   const selected=draft.talents.includes(t.id),conflict=!selected&&!compatible([...draft.talents,t.id]);
   return `<button class="talent-card grade-${t.grade} ${selected?'is-selected':''}" data-talent="${t.id}" aria-pressed="${selected}" ${!selected&&(conflict||draft.talents.length===3)?'disabled':''}><span class="talent-grade">${c.grades[t.grade]} ${draft.carried===t.id?' · '+c.carried:''}</span><h3>${esc(text(t.name))}</h3><p>${esc(text(t.description))}</p><span class="talent-state">${selected?'✓ '+c.selected:conflict?c.conflict:'+'}</span></button>`;
  }).join('')}</div><div class="setup-controls"><button class="text-button" data-action="back-wish">${draft.rules===2?c.home:c.backWish}</button><button class="button primary" data-action="allocate" ${draft.talents.length===3?'':'disabled'}>${c.nextSetup}</button></div>`;
 } else {
  const left=POINTS-draft.allocation.reduce((sum,n)=>sum+n,0), background=backgroundFor(draft.seed);
  content=`<h1>${c.allocationTitle}</h1><p class="setup-intro">${c.allocationNote}</p>${pills(draft.talents)}<div class="allocation-layout"><section class="allocation-panel"><div class="allocation-heading"><h2>${c.remaining}</h2><strong class="points-left" role="status">${left}</strong></div>${draft.allocation.map((n,i)=>`<div class="allocation-row"><label for="priority-${i}">${c.stats[i]}<small>${c.statNotes[i]}</small></label><div class="allocation-input"><button data-adjust="${i}" data-direction="-1" aria-label="${c.stats[i]} −1" ${n===0?'disabled':''}>−</button><input id="priority-${i}" data-allocation="${i}" type="number" inputmode="numeric" min="0" max="10" step="1" value="${n}"><button data-adjust="${i}" data-direction="1" aria-label="${c.stats[i]} +1" ${n===10||left===0?'disabled':''}>+</button></div></div>`).join('')}<button class="text-button" data-action="balance">${c.resetAllocation}</button></section><aside class="setting-panel"><span class="setting-icon" aria-hidden="true">⌂</span><p class="setting-label">${c.setting}</p><h2>${esc(text(background.name))}</h2><p>${esc(text(background.description))}</p><h3>${c.startingScores}</h3>${stats(startingStatsFor(draft.seed,draft))}</aside></div><div class="setup-controls"><button class="text-button" data-action="back-talents">${c.backTalents}</button><button class="button primary" data-action="start-run" ${validAllocation(draft.allocation)?'':'disabled'}>${c.startRun}</button></div>`;
 }
 main.innerHTML=`<section class="setup-shell"><div class="screen-nav"><button class="text-button" data-action="home">‹ ${c.home}</button><span>${draft.mode==='daily'?c.dailyMode+' · '+dailyDate(draft.seed):c.classicMode}</span></div><ol class="setup-steps">${c.setupSteps.map((name,i)=>`<li ${i===stage?'aria-current="step"':''}><span>${i+1}</span>${name}</li>`).join('')}</ol>${content}<p class="fiction-note">${c.fiction}</p></section>`;
}
function archiveCurrent(){ if(life?.v>=2 && getPlaybackFrame(life,savedReading).complete){profile=recordRun(profile,life);persistProfile();} }
function startDraft(quick=false) {
 archiveCurrent();
 const config=quick?recommendedBuild(draft.seed,{carried:draft.carried,aspiration:draft.aspiration,mode:draft.mode}):draft;
 life=draft.rules===2?newOldRun(draft.seed,config):newRun(draft.seed,config);
 draft=null; summaryRun=null; resolution=false;year=0;persist();clearIncoming();renderGame();focusMain();
}
function years(entries,expanded=false) {
 if(!entries?.length)return '';
 const list=`<ol class="year-list">${entries.map(y=>`<li><span class="year-age">${y.age}</span><div><p>${esc(text(y.event.text))}</p>${effects(y.delta)}${y.triggered.length?`<p class="talent-activation">${c.talentTriggered}: ${y.triggered.map(id=>esc(text(trait(id).name))).join(', ')}</p>`:''}</div></li>`).join('')}</ol>`;
 return expanded?`<section class="year-section"><h2>${c.yearsTitle}</h2>${list}</section>`:`<details class="year-details"><summary>${c.expandedYears} (${entries.length})</summary>${list}</details>`;
}
function memories(state) {
 const entries=getTimeline(state);
 if(!entries.length)return '';
 return '<details class="memories"><summary>'+c.showMemories+' <span>('+entries.length+')</span></summary><ol class="memory-list">'+entries.map(entry=>'<li><span class="memory-age">'+entry.age+'</span><div><h3>'+esc(entry.kind==='choice'?text(entry.event.title):c.yearCategories[entry.event.tags?.[0]]||c.ordinaryYear)+'</h3>'+(entry.kind==='choice'?'<p class="memory-choice">'+esc(text(entry.selected.text))+'</p>':'')+'<p>'+esc(text(entry.text))+'</p>'+effects(entry.delta)+(entry.triggered.length?'<p class="talent-activation">'+c.talentTriggered+': '+entry.triggered.map(id=>esc(text(trait(id).name))).join(', ')+'</p>':'')+'</div></li>').join('')+'</ol></details>';
}
function requirements(option) { return option.min?c.requirements+': '+option.min.map((n,i)=>n?c.stats[i]+' ≥ '+n:'').filter(Boolean).join(', '):c.requirementNote; }
function stopReading() {
 clearTimeout(readingTimer);readingTimer=null;readingToken++;autoReading=false;
 const button=main.querySelector('[data-action="auto-read"]');
 if(button){button.textContent=c.autoRead;button.setAttribute('aria-pressed','false');}
 const note=main.querySelector('.auto-note');if(note)note.textContent=c.autoNote;
}
function scheduleReading(frame) {
 clearTimeout(readingTimer);readingTimer=null;
 const token=++readingToken;
 if(!autoReading||screen!=='game'||!resolution||document.hidden||restartDialog.open)return;
 const run=life,cursor=year;
 const words=text(frame.entry?.selected?.outcome||frame.entry?.event?.text||frame.entry?.selected?.text);
 const duration=Math.min(12000,Math.max(5000,words.length*(lang==='en'?45:105)+1800));
 readingTimer=setTimeout(()=>{
  if(token!==readingToken||!autoReading||screen!=='game'||run!==life||year!==cursor||!resolution||document.hidden||restartDialog.open)return;
  advanceYear(true);
 },readingSpeed==='fast'?Math.max(2200,duration*.48):duration);
}
function advanceYear(automatic=false) {
 if(screen!=='game'||!life||!resolution)return;
 const frame=getPlaybackFrame(life,{resolution,year});
 if(frame.finalYear){resolution=false;year=0;stopReading();}
 else year++;
 persist();renderGame();
 if(!automatic){if(screen==='game')focusYear();else focusMain();}
 say(resolution?c.thisYear+' '+getPlaybackFrame(life,{resolution,year}).state.age:deriveRun(life).complete?c.allYearsRead:c.autoDecisionPause);
}
function yearStrip(frame) {
 if(life.v===1)return '';
 const start=18+(life.choices.length-(resolution?1:0))*5;
 return '<ol class="year-strip" aria-label="'+c.annualProgress+'">'+Array.from({length:6},(_,i)=>{
  const age=start+i,current=age===frame.state.age;
  return '<li class="'+(current?'is-current':age<frame.state.age?'is-past':'')+'"'+(current?' aria-current="step"':'')+'><span>'+age+'</span><small>'+(current?c.thisYear:i===5?(age===78?c.finished:c.nextMilestone):'')+'</small></li>';
 }).join('')+'</ol>';
}
function renderGame() {
 const focusControl=document.activeElement?.id==='reading-speed'?'#reading-speed':document.activeElement?.matches?.('[data-action="auto-read"]')?'[data-action="auto-read"]':null;
 summaryRun=null;screen='game';
 const frame=getPlaybackFrame(life,{resolution,year}),state=frame.state;
 if(frame.complete){renderSummary(state);return;}
 if(!resolution)stopReading();
 const count=life.choices.length,entry=frame.entry;
 let content='';
 if(resolution){
  const outcome=frame.phase==='outcome',echo=entry.event.requires?.length>0,talent=entry.triggered?.length>0;
  const label=outcome?c.yearOutcome:echo?c.echoYear:talent?c.talentMoment:state.age===77?c.lastYear:c.ordinaryYear;
  const title=outcome?text(entry.selected.text):c.yearCategories[entry.event.tags?.[0]]||c.thisYear;
  const prose=outcome?text(entry.selected.outcome)||c.choiceNote:text(entry.event.text);
  const nextLabel=frame.nextAge===78?c.finish:frame.finalYear?c.nextDecision:c.nextYear;
  content='<section class="year-reading"><article class="year-card '+(outcome?'is-outcome ':'')+(echo?'has-echo ':'')+(talent?'has-talent':'')+'"><header class="year-heading"><div><p class="story-kicker">'+label+'</p><h1>'+esc(title)+'</h1></div><div class="year-stamp"><small>'+c.ageLabel+'</small><strong>'+state.age+'</strong><small>'+c.ageSuffix+'</small></div></header><p class="year-prose">'+esc(prose)+'</p><div class="year-change"><h2>'+c.yearChanged+'</h2>'+(entry.delta.some(n=>n)?effects(entry.delta):'<p>'+c.unchangedYear+'</p>')+'</div>'+(talent?'<div class="year-talents"><p>'+c.talentMoment+'</p>'+pills(entry.triggered)+'</div>':'')+'</article><div class="reading-controls"><div class="next-year"><button class="button primary" data-action="next">'+nextLabel+'<span aria-hidden="true">→</span></button><p>'+c.ageLabel+' '+frame.nextAge+c.ageSuffix+'</p></div><div class="auto-controls"><button class="text-button" data-action="auto-read" aria-pressed="'+autoReading+'">'+(autoReading?c.pauseRead:c.autoRead)+'</button><label for="reading-speed">'+c.speed+'<select id="reading-speed"><option value="normal"'+(readingSpeed==='normal'?' selected':'')+'>'+c.speedNormal+'</option><option value="fast"'+(readingSpeed==='fast'?' selected':'')+'>'+c.speedFast+'</option></select></label></div><p class="auto-note">'+(autoReading?c.autoReading+' · ':'')+c.autoNote+'</p></div></section>';
 }else{
  content='<section class="chapter-story">'+(state.event.requires?.length?'<p class="callback-note">'+c.chapterCallback+'</p>':'')+'<p class="story-kicker">'+c.chooseBeforeContinuing+'</p><h1>'+esc(text(state.event.title))+'</h1><p class="story-body">'+esc(text(state.event.body))+'</p><h2 class="choice-question">'+c.choose+'</h2><div class="choices">'+state.event.options.map((option,i)=>{const available=state.legacy||optionAvailable(option,state);return '<button class="choice" data-choice="'+i+'" '+(available?'':'disabled')+'><span class="choice-letter" aria-hidden="true">'+String.fromCharCode(65+i)+'</span><span class="choice-content"><span class="choice-text">'+esc(text(option.text))+'</span><span class="sr-only">'+c.impacts+':</span>'+effects(option.delta)+(available?'':'<span class="requirement">'+requirements(option)+'</span>')+'</span><span class="choice-arrow" aria-hidden="true">'+(available?'↗':'◇')+'</span></button>';}).join('')+'</div></section>';
 }
 const lived=state.age-18+(resolution?1:0);
 main.innerHTML='<div class="play-shell yearly-play" data-phase="'+frame.phase+'" data-age="'+state.age+'"><div class="screen-nav"><button class="text-button" data-action="home">‹ '+c.leave+'</button><button class="text-button" data-action="collection">'+c.collection+'</button></div><div class="play-topline"><span>'+c.chapterWord+' '+(resolution?count:count+1)+' / '+CHAPTERS+'</span><span class="age-token">'+c.age+' <strong>'+state.age+'</strong></span>'+(life.config?.mode==='daily'?'<span>'+c.dailyMode+'</span>':'')+'</div><progress class="chapter-progress" max="60" value="'+lived+'" aria-label="'+c.annualProgress+'">'+lived+'/60</progress>'+stats(state.stats)+(life.v!==3?'<p class="legacy-note">'+c.oldRules+'</p>':'')+'<details class="build-details"><summary>'+c.currentTalents+'</summary>'+pills(state.talents)+'</details>'+yearStrip(frame)+'<div class="game-layout">'+content+'<aside class="year-sidebar">'+wishPanel(state,true)+'<p class="reading-reminder">'+c.readAtYourPace+'</p></aside></div>'+memories(state)+'<div class="play-bottom">'+saveNote()+'<p>'+c.fiction+'</p></div></div>';
 if(focusControl)main.querySelector(focusControl)?.focus({preventScroll:true});
 scheduleReading(frame);
}
function achievementList(ids,all=false) {
 return `<div class="achievement-grid">${achievements.filter(a=>all||ids.includes(a.id)).map(a=>`<div class="achievement ${ids.includes(a.id)?'is-earned':''}"><span class="achievement-mark" aria-hidden="true">${ids.includes(a.id)?'✦':'◇'}</span><div><h3>${esc(text(a.name))}</h3><p>${esc(text(a.description))}</p><span class="sr-only">${ids.includes(a.id)?c.unlocked:c.locked}</span></div></div>`).join('')}</div>`;
}
function carryButtons(ids) {
 return `<section class="carry-section"><h2>${c.carryTitle}</h2><p>${c.carryNote}</p><div class="carry-options">${ids.map(id=>`<button class="carry-option" data-carry="${id}" aria-pressed="${profile.carry===id}">${esc(text(trait(id).name))}<span>${profile.carry===id?'✓ '+c.carried:c.carry}</span></button>`).join('')}</div><button class="text-button" data-action="clear-carry">${c.noCarry}</button></section>`;
}
function renderSummary(state,run=life,archived=false) {
 stopReading();screen='summary';
 summaryRun=run;
 if(!archived&&run.v!==1){profile=recordRun(profile,run);persistProfile();}
 const ending=state.ending;
 const highest=state.stats.indexOf(Math.max(...state.stats));
 main.innerHTML=`<section class="summary-shell"><div class="screen-nav"><button class="text-button" data-action="home">‹ ${c.home}</button><button class="text-button" data-action="collection">${c.collection}</button></div>${archived?`<p class="archive-notice">${c.archiveNote}</p>`:''}<p class="story-kicker">${c.age} 78 · ${run.config?.mode==='daily'?c.dailyMode:c.finished}</p><h1>${c.summaryTitle}</h1><article class="life-postcard"><div class="postcard-stamp" aria-hidden="true">78</div><span class="postcard-flower" aria-hidden="true">✳</span><h2>${ending?esc(text(ending.name)):c.endings[highest]}</h2><p>${ending?esc(text(ending.description)):c.endingNote}</p><div class="postcard-signature">1 in 8 Billion <span>${esc(text(state.background?.name))}</span></div></article>${stats(state.stats)}${run.v===3?`${wishPanel(state)}<p class="wish-result ${state.aspirationProgress.complete?'is-done':''}">${state.aspirationProgress.complete?'✓ '+c.wishReached:c.wishOpen}</p>`:''}<div class="summary-actions"><button class="button primary" data-action="postcard">${c.postcard}</button><button class="button secondary" data-action="replay">${c.replay}</button><button class="text-button" data-action="share">${c.share}</button><button class="text-button" data-action="export">${c.export}</button></div><p class="share-note">${c.shareNoteNew}</p><div id="share-status" role="status"></div>${state.history.some(h=>h.selected.outcome)?`<section class="highlights"><h2>${c.highlights}</h2>${[state.history[0],...state.history.filter(h=>h.event.requires?.length).slice(-2)].map(h=>`<p><span>${c.age} ${h.age}</span>${esc(text(h.selected.outcome))}</p>`).join('')}</section>`:''}${run.v!==1?`<details class="keepsakes"><summary>${c.earned} (${state.achieved.length})</summary>${achievementList(state.achieved)}</details>${carryButtons(state.talents)}`:''}<div class="shelf-invitation"><button class="button primary" data-action="restart">${c.newLife}</button><button class="text-button" data-action="collection">${c.collection} (${profile.runs.length})</button></div><details class="full-journal"><summary>${c.journal}</summary><ol class="journal">${state.history.map(h=>`<li><span class="journal-age">${h.age}</span><div><h3>${esc(text(h.event.title))}</h3><p>${esc(text(h.selected.text))}</p>${h.selected.outcome?`<p>${esc(text(h.selected.outcome))}</p>`:''}${effects(h.delta)}${years(h.years)}</div></li>`).join('')}</ol></details>${saveNote()}</section>`;
}
function renderCollection() {
 stopReading();screen='collection';
 summaryRun=null;
 main.innerHTML=`<section class="summary-shell collection-shell"><div class="screen-nav"><button class="text-button" data-action="home">‹ ${c.home}</button>${life?`<button class="text-button" data-action="resume">${c.continueLife}</button>`:''}</div><h1>${c.collectionTitle}</h1><p class="summary-intro">${c.collectionIntro}</p><dl class="collection-stats"><div><dt>${c.lives}</dt><dd>${profile.runs.length}</dd></div><div><dt>${c.endingsFound}</dt><dd>${profile.endings.length}<small> / ${endings.length}</small></dd></div><div><dt>${c.goalsFinished}</dt><dd>${profile.goals.length}<small> / ${aspirations.length}</small></dd></div></dl><section class="archive-section"><h2>${c.archive}</h2>${profile.archive.length?`<div class="life-books">${[...profile.archive].reverse().map((item,i)=>{const ending=endings.find(e=>e.id===item.endingId);return `<button class="life-book tone-${i%3}" data-archive="${esc(item.id)}"><span>${c.age} 78 ${item.run.config?.mode==='daily'?' · '+c.dailyMode:''}</span><strong>${ending?esc(text(ending.name)):c.legacy}</strong><span>${c.openStory} ↗</span></button>`;}).join('')}</div>`:`<p class="archive-empty">${c.archiveEmpty}</p><button class="button primary" data-action="restart">${c.begin}</button>`}</section><h2 class="journal-title">${c.endingAtlas}</h2><div class="ending-grid">${endings.map((ending,i)=>{const found=profile.endings.includes(ending.id);return `<article class="ending-tile ${found?'found':''}"><span class="ending-symbol" aria-hidden="true">${found?'✳':'◇'}</span><h3>${found?esc(text(ending.name)):c.undiscovered}</h3><p>${esc(text(ending.hint))}</p><small>${found?c.unlocked:c.locked}</small></article>`;}).join('')}</div><h2 class="journal-title">${c.wishAtlas}</h2><div class="achievement-grid">${aspirations.map(goal=>`<article class="achievement ${profile.goals.includes(goal.id)?'is-earned':''}"><span class="achievement-mark">${profile.goals.includes(goal.id)?'✓':'○'}</span><div><h3>${esc(text(goal.name))}</h3><p>${esc(text(goal.description))}</p></div></article>`).join('')}</div><details class="keepsakes"><summary>${c.achievementsTitle} (${profile.achievements.length}/${achievements.length})</summary>${achievementList(profile.achievements,true)}<h3>${c.talentDiscovery} (${profile.talents.length}/${talents.length})</h3><div class="discovered-talents">${talents.map(t=>`<span class="discovered ${profile.talents.includes(t.id)?'found':''}">${esc(text(t.name))}${profile.talents.includes(t.id)?' ✓':''}</span>`).join('')}</div><p class="setup-note">${c.eventDiscovery}: ${profile.seen.length}/${eventCount}</p></details><section class="backup-panel"><h2>${c.backupTitle}</h2><p>${c.backupNote}</p><div class="backup-actions"><button class="button secondary" data-action="backup">${c.backup}</button><button class="text-button" data-action="restore">${c.restore}</button><input type="file" id="backup-file" accept="application/json,.json" hidden></div><p id="backup-status" role="status"></p><p class="setup-note">${c.storedOnly}</p>${profileOK?'':`<p class="storage-warning">${c.profileFailed}</p>`}</section></section>`;
 focusMain();
}
function download(blob,name) { const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); }
function exportStory() {
 const run=summaryRun||life,state=deriveRun(run),lines=['1 in 8 Billion',state.ending?text(state.ending.name):c.summaryTitle,'',`${c.scenario}: ${run.seed}`,`${c.age}: ${state.age}`];
 if(state.ending)lines.push(text(state.ending.description));
 if(state.aspiration)lines.push(`${c.wishLabel}: ${text(state.aspiration.name)}`,state.aspirationProgress.complete?c.wishReached:c.wishOpen);
 if(!state.legacy)lines.push(text(state.background.name),state.talents.map(id=>text(trait(id).name)).join(', '),'');
 for(const h of state.history){lines.push(`${h.age} — ${text(h.event.title)}`,text(h.selected.text));if(h.selected.outcome)lines.push(text(h.selected.outcome));for(const y of h.years||[])lines.push(`${y.age}: ${text(y.event.text)}`);lines.push('');}
 lines.push(...state.stats.map((n,i)=>`${c.stats[i]}: ${n}/100`),'',c.fiction,'','https://1in8b.run/');
 download(new Blob(['\ufeff'+lines.join('\n')],{type:'text/plain;charset=utf-8'}),`1in8b-story-${run.seed}.txt`);
}
async function shareScenario() {
 const run=summaryRun||life,url=new URL(`/${lang}/`,location.origin);url.searchParams.set('seed',run.seed);if(run.v>=2)url.searchParams.set('rules',run.v);if(run.config?.mode==='daily')url.searchParams.set('mode','daily');
 const status=document.getElementById('share-status');
 try {await navigator.clipboard.writeText(url.href);status.textContent=c.shared;}
 catch {status.innerHTML=`<label>${c.shareFallback}<input class="share-input" readonly value="${esc(url.href)}"></label>`;const input=status.querySelector('input');input.focus();input.select();}
}
async function postcard() {
 const status=document.getElementById('share-status');
 try {
  const run=summaryRun||life,state=deriveRun(run),canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#edf2ee';ctx.fillRect(0,0,1080,1350);ctx.fillStyle='#fffdf8';ctx.fillRect(54,54,972,1242);ctx.strokeStyle='#91a897';ctx.lineWidth=2;ctx.strokeRect(76,76,928,1198);
  function wrap(value,x,y,width,size,lineHeight,family='sans-serif'){ctx.font=`${size}px ${family}`;let line='';const tokens=lang==='zh-hans'?[...value]:value.split(/(\s+)/).filter(Boolean);for(const token of tokens){if(line.trim()&&ctx.measureText(line+token).width>width){ctx.fillText(line.trimEnd(),x,y);line=token.trimStart();y+=lineHeight;}else line+=token;}ctx.fillText(line.trimEnd(),x,y);return y+lineHeight;}
  ctx.fillStyle='#315846';ctx.font='28px sans-serif';ctx.fillText('1 in 8 Billion',120,155);ctx.font='90px Georgia';ctx.fillText('✳',840,200);ctx.fillStyle='#243f35';
  let y=wrap(state.ending?text(state.ending.name):c.endings[state.stats.indexOf(Math.max(...state.stats))],120,315,820,65,82,'Georgia, serif');
  ctx.fillStyle='#4f645b';y=wrap(state.ending?text(state.ending.description):c.endingNote,120,y+42,810,30,48);
  if(state.aspiration){ctx.fillStyle='#315846';y=wrap(`${c.wishLabel}: ${text(state.aspiration.name)}`,120,y+45,810,28,42);y=wrap(state.aspirationProgress.complete?c.wishReached:c.wishOpen,120,y+5,810,26,38);}
  const sy=Math.max(y+40,850);state.stats.forEach((n,i)=>{const x=120+(i%2)*430,row=sy+Math.floor(i/2)*110;ctx.fillStyle='#4f645b';ctx.font='25px sans-serif';ctx.fillText(c.stats[i],x,row);ctx.fillStyle='#315846';ctx.font='38px Georgia';ctx.fillText(`${n} / 100`,x,row+48);});
  ctx.fillStyle='#4f645b';ctx.font='24px sans-serif';ctx.fillText('1in8b.run',120,1200);ctx.font='20px sans-serif';ctx.fillText(run.seed,650,1200);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('Canvas');download(blob,`1in8b-postcard-${run.seed}.png`);status.textContent=c.postcardSaved;
 } catch {status.textContent=c.postcardFailed;}
}
function exportBackup(){download(new Blob([JSON.stringify({format:'1in8b-backup',version:1,life,profile,reading:savedReading.resolution,readingPosition:life?createReadingRecord(life,savedReading):null},null,2)],{type:'application/json'}),'1in8b-backup.json');document.getElementById('backup-status').textContent=c.backupDone;}
async function importBackup(file){
 stopReading();
 const status=document.getElementById('backup-status');
 try {
  if(!file||file.size>2_000_000)throw new Error('Size');
  const raw=JSON.parse(await file.text());if(raw.format!=='1in8b-backup'||raw.version!==1||!raw.profile||raw.profile.v!==1||!Array.isArray(raw.profile.runs))throw new Error('Format');
  const nextLife=raw.life===null?null:restoreRun(raw.life);if(raw.life!==null&&!nextLife)throw new Error('Life');
  const nextProfile=restoreProfile(raw.profile);
  for(const key of ['runs','achievements','seen','talents','endings','goals','archive'])if(!Array.isArray(raw.profile[key])||raw.profile[key].length!==nextProfile[key].length)throw new Error('Collection');
  if(raw.profile.carry!==nextProfile.carry)throw new Error('Carry');
  if(!window.confirm(c.restoreConfirm))return;
  life=nextLife;profile=nextProfile;({resolution,year}=getReadingPosition(raw.readingPosition??raw.reading,life));persist();persistProfile(false);clearIncoming();renderCollection();document.getElementById('backup-status').textContent=storageOK&&profileOK?c.restoreDone:c.saveFailed;
 }catch{status.textContent=c.restoreInvalid;}
}
main.addEventListener('change',event=>{
 if(event.target.id==='reading-speed'){readingSpeed=event.target.value==='fast'?'fast':'normal';renderGame();return;}
 if(event.target.id==='backup-file'){importBackup(event.target.files[0]);return;}
 const i=event.target.dataset.allocation;if(i===undefined||!draft)return;
 const value=event.target.valueAsNumber;if(Number.isInteger(value)&&value>=0&&value<=10&&draft.allocation.reduce((s,n)=>s+n,0)-draft.allocation[Number(i)]+value<=POINTS)draft.allocation[Number(i)]=value;
 renderSetup();main.querySelector('#priority-'+i).focus({preventScroll:true});
});
main.addEventListener('click',async event=>{
 const target=event.target.closest('button');if(!target||target.disabled)return;
 if(target.dataset.wish&&draft){draft.aspiration=target.dataset.wish;renderSetup();main.querySelector(`[data-wish="${draft.aspiration}"]`).focus({preventScroll:true});return;}
 if(target.dataset.talent&&draft){const id=target.dataset.talent;if(draft.talents.includes(id))draft.talents=draft.talents.filter(t=>t!==id);else if(draft.talents.length<3&&compatible([...draft.talents,id]))draft.talents.push(id);renderSetup();main.querySelector(`[data-talent="${id}"]`).focus({preventScroll:true});say(`${draft.talents.length}/3 ${c.selected}`);return;}
 if(target.dataset.adjust!==undefined&&draft){const i=Number(target.dataset.adjust),direction=Number(target.dataset.direction),next=draft.allocation[i]+direction;if(next>=0&&next<=10&&draft.allocation.reduce((s,n)=>s+n,0)+direction<=POINTS)draft.allocation[i]=next;renderSetup();main.querySelector('#priority-'+i).focus({preventScroll:true});return;}
 if(target.dataset.choice!==undefined&&screen==='game'&&life&&!resolution&&!deriveRun(life).complete){life=chooseRun(life,Number(target.dataset.choice));resolution=true;year=0;persist();renderGame();focusYear();say(c.chosen);return;}
 if(target.dataset.archive){const item=profile.archive.find(a=>a.id===target.dataset.archive);if(item){renderSummary(deriveRun(item.run),item.run,true);focusMain();}return;}
 if(target.dataset.carry&&summaryRun?.v>=2&&summaryRun.config.talents.includes(target.dataset.carry)){profile.carry=profile.carry===target.dataset.carry?null:target.dataset.carry;persistProfile();renderSummary(deriveRun(summaryRun),summaryRun,summaryRun!==life);main.querySelector(`[data-carry="${target.dataset.carry}"]`).focus({preventScroll:true});return;}
 const action=target.dataset.action;
 if(action==='begin'||action==='resume'){
  if(life&&(action==='resume'||canResumeIncoming())){({resolution,year}=savedReading);renderGame();focusMain();}
  else requestStart(incomingSeed,incomingSeed?incomingRules:3,incomingSeed&&incomingRules===3&&incomingURL.searchParams.get('mode')==='daily'&&dailyDate(incomingSeed)?'daily':'classic');
 }else if(action==='restart'||action==='customize')requestStart();
 else if(action==='daily')requestStart(dailySeed(),3,'daily');
 else if(action==='home'){showHome();focusMain();}
 else if(action==='quick-start'&&draft)startDraft(true);
 else if(action==='tailor'&&draft){draft.step='talents';renderSetup();focusMain();}
 else if(action==='back-wish'&&draft){if(draft.rules===2)showHome();else{draft.step='wish';renderSetup();}focusMain();}
 else if(action==='redraw'&&draft&&draft.mode!=='daily'&&draft.reroll<2){draft.reroll++;draft.talents=[];renderSetup();say(c.redraw);}
 else if(action==='allocate'&&draft?.talents.length===3){draft.step='allocation';renderSetup();focusMain();}
 else if(action==='back-talents'&&draft){draft.step='talents';renderSetup();focusMain();}
 else if(action==='balance'&&draft){draft.allocation=[5,5,5,5];renderSetup();}
 else if(action==='start-run'&&draft&&validAllocation(draft.allocation))startDraft();
 else if(action==='next')advanceYear();
 else if(action==='auto-read'&&screen==='game'&&resolution){if(autoReading){stopReading();say(c.autoPaused);}else autoReading=true;renderGame();}
 else if(action==='collection')renderCollection();
 else if(action==='export')exportStory();
 else if(action==='share')await shareScenario();
 else if(action==='postcard')await postcard();
 else if(action==='replay'&&summaryRun)requestStart(summaryRun.seed,summaryRun.v,summaryRun.config?.mode||'classic');
 else if(action==='clear-carry'){profile.carry=null;persistProfile();renderSummary(deriveRun(summaryRun),summaryRun,summaryRun!==life);}
 else if(action==='backup')exportBackup();
 else if(action==='restore')main.querySelector('#backup-file').click();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopReading();});
main.addEventListener('toggle',event=>{if(event.target.open&&event.target.matches('.memories,.build-details'))stopReading();},true);
window.addEventListener('pagehide',stopReading);
document.addEventListener('click',event=>{if(event.target.closest('a[href]'))stopReading();});
if(document.body.dataset.page==='game'){
 archiveCurrent();
 for(const link of document.querySelectorAll('.language-menu a')) {
  const url=new URL(link.href);for(const key of ['seed','rules','mode'])if(incomingURL.searchParams.has(key))url.searchParams.set(key,incomingURL.searchParams.get(key));link.href=url.href;
 }
 showHome();
}
