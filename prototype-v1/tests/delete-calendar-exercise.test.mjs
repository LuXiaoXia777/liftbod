import test from 'node:test';import assert from 'node:assert/strict';
import {deleteRecordedExercise} from '../app/pages/calendar/delete-exercise.js';import {statistics} from '../app/pages/stats/stats-data.js';
test('delete only chosen exercise and recalculate volume and maxima; retain note after last deletion',()=>{
 const state={history:[{id:'a',date:'2026-11-20',elapsed:100,journal:'今天很好',exercises:[{id:'bench',sets:[{done:true,weight:50,reps:12}]},{id:'squat',sets:[{done:true,weight:80,reps:10}]}]},{id:'b',date:'2026-11-20',elapsed:60,exercises:[{id:'bench',sets:[{done:true,weight:20,reps:10}]}]}]};
 deleteRecordedExercise(state,'a',0);
 let stats=statistics(state.history,"week","2026-11-20");assert.equal(stats.muscles.Chest.volume,200);assert.equal(stats.maxima.find(e=>e.id==='bench').weight,20);assert.equal(stats.workouts,2);assert.equal(state.history[0].journal,'今天很好');
 deleteRecordedExercise(state,'a',0);stats=statistics(state.history,"week","2026-11-20");assert.equal(stats.workouts,1);assert.equal(stats.seconds,60);assert.equal(stats.muscles.Quads.volume,0);assert.equal(state.calendarJournals[0].journal,'今天很好');assert.equal(state.calendarJournals[0].date,'2026-11-20');
});
