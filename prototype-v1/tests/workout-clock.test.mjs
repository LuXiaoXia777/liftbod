import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../app/engine.js';
test('elapsed recovers missed ticks from actual time and never decreases',()=>{
 const draft={startedAt:100000,elapsed:0};
 E.syncWorkoutElapsed(draft,225900);assert.equal(draft.elapsed,125);
 E.syncWorkoutElapsed(draft,200000);assert.equal(draft.elapsed,125);
});
test('legacy draft preserves elapsed when creating clock anchor',()=>{
 const draft={elapsed:732};E.syncWorkoutElapsed(draft,1000000);
 assert.equal(draft.elapsed,732);E.syncWorkoutElapsed(draft,1060000);assert.equal(draft.elapsed,792);
});
test('save records elapsed even without interval ticks',()=>{
 const s=E.seeded('new');s.loggedIn=true;E.start(s,E.OFFICIAL[0]);
 s.draft.startedAt=Date.now()-125000;s.draft.exercises[0].sets[0].done=true;
 assert.equal(E.save(s).ok,true);assert.equal(s.history[0].elapsed,125);assert.equal(s.draft,null);
});

test('saved tutorial and background time feeds calendar and all statistics periods',async()=>{
 const {orderedDayRecords}=await import('../app/pages/calendar/calendar-data.js');
 const {statistics,trainingTimeSeries}=await import('../app/pages/stats/stats-data.js');
 const s=E.seeded('new');s.loggedIn=true;E.start(s,E.OFFICIAL[0]);
 const now=Date.now();s.draft.startedAt=now-3600000;
 // Only five active minutes were ticked; tutorial/background consumed the rest.
 s.draft.elapsed=300;s.draft.exercises[0].sets[0].done=true;
 assert.equal(E.save(s).ok,true);
 const saved=s.history[0];assert(saved.elapsed>=3600&&saved.elapsed<=3601);
 assert.equal(orderedDayRecords(s.history,saved.date)[0].elapsed,saved.elapsed);
 for(const period of ['week','month','year']){
  assert.equal(statistics(s.history,period,saved.date).seconds,saved.elapsed);
  assert.equal(trainingTimeSeries(s.history,period,saved.date).bins.at(-1).seconds,saved.elapsed);
 }
 assert.equal(E.weeklySummary(s).seconds,saved.elapsed);
 // Editing calendar set values must not alter recorded duration.
 saved.exercises[0].sets[0].reps=15;
 assert.equal(statistics(s.history,'week',saved.date).seconds,saved.elapsed);
});

test('summary and calendar history duration retain seconds',()=>{
 assert.equal(E.formatWorkoutDuration(4333),'72:13');
 assert.equal(E.formatWorkoutDuration(732),'12:12');
 assert.equal(E.formatWorkoutDuration(undefined),'0:00');
});
