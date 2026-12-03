import test from 'node:test';
import assert from 'node:assert/strict';
import { copy } from '../src/locales.mjs';
import { talents, backgrounds, yearlyEvents, achievements } from '../src/restart-data.mjs';
import { restartEvents } from '../src/restart-events.mjs';
import { newLife, derive, choose } from '../src/engine.mjs';
import { draftTalents, compatible, validAllocation, newRun, deriveRun, chooseRun, restoreRun, emptyProfile, recordRun, restoreProfile, optionAvailable, startingStatsFor } from '../src/restart-engine.mjs';
function build(seed, allocation=[5,5,5,5]) {
 const ids=[];
 for (const talent of draftTalents(seed)) if (ids.length<3 && compatible([...ids,talent.id])) ids.push(talent.id);
 return { talents:ids, allocation, reroll:0, carried:null };
}
function finish(seed,strategy=0,allocation) {
 let run=newRun(seed,build(seed,allocation));
 for(let stage=0;stage<12;stage++) {
  const state=deriveRun(run), order=[strategy%3,(strategy+1)%3,(strategy+2)%3];
  const index=order.find(i=>optionAvailable(state.event.options[i],state));
  run=chooseRun(run,index);
 }
 return run;
}
test('drafts are deterministic, distinct, bounded and carry a talent without duplicating it',()=>{
 const a=draftTalents('drafttest');
 assert.equal(a.length,8);assert.equal(new Set(a.map(t=>t.id)).size,8);
 assert.deepEqual(a,draftTalents('drafttest'));
 assert.notDeepEqual(a,draftTalents('drafttest',1));
 assert.equal(draftTalents('drafttest',2,'inventor').filter(t=>t.id==='inventor').length,1);
 assert.throws(()=>draftTalents('drafttest',3));
});
test('conflicting and unavailable talents, invalid point totals and forged saves are rejected',()=>{
 assert.equal(compatible(['homebody','wayfarer','maker']),false);
 assert.equal(compatible(['planner','improv','maker']),false);
 for(const alloc of [[10,10,1,0],[-1,7,7,7],[11,3,3,3],[4.5,5.5,5,5]]) assert.equal(validAllocation(alloc),false);
 const config=build('forgery');
 assert.throws(()=>newRun('forgery',{...config,allocation:[10,10,1,0]}));
 const unavailable=talents.find(t=>!draftTalents('forgery').some(d=>d.id===t.id));
 assert.equal(restoreRun({v:2,seed:'forgery',config:{...config,talents:[unavailable.id,...config.talents.slice(1)]},choices:[]}),null);
 assert.equal(restoreRun({v:2,seed:'forgery',config,choices:Array(13).fill(0)}),null);
});
test('allocation and talents have real, reproducible starting effects',()=>{
 const a=build('starting',[10,0,0,10]),b=build('starting',[0,10,10,0]);
 const stateA=deriveRun(newRun('starting',a)),stateB=deriveRun(newRun('starting',b));
 assert.deepEqual(stateA.stats,startingStatsFor('starting',a));
 assert.equal(stateA.stats[0]-stateB.stats[0],40);
 assert.equal(stateB.stats[2]-stateA.stats[2],40);
});
test('a completed restart contains twelve choices and forty-eight annual events through age 77',()=>{
 const run=finish('wholelife'),state=deriveRun(run);
 assert.equal(state.complete,true);assert.equal(state.age,78);assert.equal(state.history.length,12);assert.equal(state.yearly.length,48);
 assert.equal(state.yearly[0].age,19);assert.equal(state.yearly.at(-1).age,77);
 assert.equal(new Set(state.yearly.map(y=>y.age)).size,48);
 assert(state.stats.every(n=>n>=0&&n<=100));assert(state.achieved.includes('first-life'));
 assert.throws(()=>chooseRun(run,0));
 assert.deepEqual(deriveRun(restoreRun(JSON.parse(JSON.stringify(run)))),state);
});
test('condition chains respect prerequisites and talent-exclusive stories cannot leak into other builds',()=>{
 let chains=0,specials=0,triggers=0;
 for(let n=0;n<24;n++) {
  const run=finish('conditions'+n,n%3),state=deriveRun(run);
  const started=state.yearly.findIndex(y=>y.event.id==='first-project');
  const feedback=state.yearly.findIndex(y=>y.event.id==='project-feedback');
  if(feedback>=0){assert(started>=0&&started<feedback);chains++;}
  for(const year of state.yearly) {
   if(year.event.talents){assert(year.event.talents.some(id=>run.config.talents.includes(id)));specials++;}
   if(year.event.age) assert(year.age>=year.event.age[0]&&year.age<=year.event.age[1]);
   for(const id of year.triggered){assert(run.config.talents.includes(id));triggers++;}
  }
  for(const chapter of state.history) {
   const activated=chapter.years.flatMap(y=>y.triggered);
   assert.equal(new Set(activated).size,activated.length,'a talent activates at most once per chapter');
  }
 }
 assert(chains>0);assert(specials>0);assert(triggers>0);
});
test('many builds and choice styles always have an available option and complete',()=>{
 const endings=new Set();
 for(let n=0;n<24;n++){
  const allocation=n%2?[0,10,10,0]:[10,0,0,10];
  const state=deriveRun(finish('cohort'+n,n%3,allocation));
  assert.equal(state.yearly.length,48);assert(state.stats.every(n=>Number.isInteger(n)&&n>=0&&n<=100));
  endings.add(state.stats.join(','));
 }
 assert(endings.size>10);
});
test('locked options are enforced by the engine, not just the button',()=>{
 let found=false;
 for(let n=0;n<30&&!found;n++){
  let run=newRun('locked'+n,build('locked'+n,[10,10,0,0]));
  for(let stage=0;stage<12;stage++){
   const state=deriveRun(run),locked=state.event.options.findIndex(o=>!optionAvailable(o,state));
   if(locked>=0){assert.throws(()=>chooseRun(run,locked));found=true;break;}
   const spendingChoice=state.event.options.map((o,i)=>({o,i})).filter(x=>optionAvailable(x.o,state)).sort((a,b)=>a.o.delta[3]-b.o.delta[3])[0].i;
   run=chooseRun(run,spendingChoice);
  }
 }
 assert(found,'the sample reaches a real option requirement');
});
test('completed runs are recorded once and collection/carry data survive save restoration',()=>{
 const run=finish('profiletest');
 const first=recordRun(emptyProfile(),run),again=recordRun(first,JSON.parse(JSON.stringify(run)));
 assert.equal(first.runs.length,1);assert.deepEqual(first,again);assert(first.seen.length>20);
 assert.deepEqual(recordRun(emptyProfile(),newRun('partial',build('partial'))),emptyProfile());
 const carried=restoreProfile({...first,carry:run.config.talents[0],achievements:[...first.achievements,'fake']});
 assert.equal(carried.carry,run.config.talents[0]);assert(!carried.achievements.includes('fake'));
 assert.equal(restoreProfile({...first,carry:'fake'}).carry,null);
});
test('legacy lives keep their exact situations, choices, and scores',()=>{
 let old=newLife('legacytest');
 for(let i=0;i<5;i++) old=choose(old,i%3);
 const restored=restoreRun(JSON.parse(JSON.stringify(old))),before=derive(old),after=deriveRun(restored);
 for(const key of ['stats','history','age','event','complete']) assert.deepEqual(after[key],before[key]);
 assert.deepEqual(chooseRun(restored,1),choose(old,1));assert.equal(after.legacy,true);
});
test('all new content and interface strings have English, Simplified Chinese and Korean versions',()=>{
 const translatable=[];
 for(const item of talents) translatable.push(item.name,item.description);
 for(const item of backgrounds) translatable.push(item.name,item.description);
 for(const item of achievements) translatable.push(item.name,item.description);
 for(const item of yearlyEvents) translatable.push(item.text);
 for(const item of restartEvents) translatable.push(item.title,item.body,...item.options.map(o=>o.text));
 for(const values of translatable)for(const lang of Object.keys(copy))assert.equal(typeof values[lang],'string');
 for(const lang of Object.keys(copy))assert(copy[lang].setupTitle&&copy[lang].collectionTitle&&copy[lang].referencesBody);
});
