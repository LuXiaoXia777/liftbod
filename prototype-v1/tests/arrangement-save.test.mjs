import test from 'node:test';import assert from 'node:assert/strict';
import * as E from '../app/engine.js';import {prepareArrangement,saveArrangement} from '../app/pages/calendar/arrangement-data.js';import {statistics} from '../app/pages/stats/stats-data.js';
test('partial completion becomes history once; remaining sets continue the same workout',()=>{
 const s=E.blank(),date=E.TODAY;const exercise=E.newExercise(s,'squat');assert.equal(exercise.sets.length,1);
 exercise.sets[0].weight=10;exercise.sets.push(...Array.from({length:3},()=>({...exercise.sets[0]})));const items=prepareArrangement([exercise]);
 items[0].sets[0].done=true;
 assert.equal(saveArrangement(s,date,items).completed,1);
 assert.equal(s.history.length,1);assert.equal(s.history[0].date,date);assert.equal(s.history[0].elapsed,0);assert.equal(s.calendarEntries[date].exercises[0].sets.length,3);
 assert.equal(statistics(s.history).muscles.Quads.volume,120);assert.equal(statistics(s.history).workouts,1);
 assert.equal(saveArrangement(s,date,items).completed,0);assert.equal(s.history[0].exercises[0].sets.length,1);
 const rest=E.clone(s.calendarEntries[date].exercises);rest[0].sets.forEach(t=>t.done=true);
 saveArrangement(s,date,rest);assert.equal(s.history.length,1);assert.equal(s.history[0].exercises[0].sets.length,4);assert.equal(s.calendarEntries[date],undefined);assert.equal(statistics(s.history).muscles.Quads.volume,480);
 saveArrangement(s,date,rest);assert.equal(s.history.length,1);assert.equal(s.history[0].exercises[0].sets.length,4);
});
test('unchecked arrangements and failed saves do not create completed training',()=>{
 const s=E.blank(),date='2026-11-12',items=prepareArrangement([E.newExercise(s,'bench')]);
 saveArrangement(s,date,items);assert.equal(s.history.length,0);
 const before=E.clone(s);items[0].sets[0].done=true;s.failSave=true;
 assert.equal(saveArrangement(s,date,items).error,'save');assert.deepEqual(s.calendarEntries,before.calendarEntries);assert.equal(s.history.length,0);
 s.failSave=false;saveArrangement(s,date,items);assert.equal(s.history[0].date,date);assert.equal(s.draft,null);
});

test('separate occurrences survive a partial save, a retry, and completion',()=>{
 const s=E.blank(), date=E.today();
 const items=prepareArrangement([E.newExercise(s,'bench'),E.newExercise(s,'bench')]);
 for(const exercise of items){
  exercise.sets.push({...exercise.sets[0],sourceSetId:exercise.sourceExerciseId+'-second'});
  exercise.sets[0].done=true;
 }
 const future=E.addDays(date,1);
 assert.equal(saveArrangement(s,future,items).error,'validation');
 assert.equal(saveArrangement(s,date,items).completed,2);
 const pending=prepareArrangement(s.calendarEntries[date].exercises);
 for(const exercise of pending) exercise.sets[0].done=true;
 assert.equal(saveArrangement(s,date,pending).completed,2);
 assert.equal(saveArrangement(s,date,pending).completed,0);
 assert.deepEqual(s.history[0].exercises.map(e=>e.sets.length),[2,2]);
});
