import test from 'node:test';import assert from 'node:assert/strict';import{statistics}from'../app/pages/stats/stats-data.js';
import * as stats from '../app/pages/stats/stats-data.js';
test('Calendar ranges and completed-set statistics remain distinct from all-time records',()=>{
 const h=(date,id,weight)=>({date,elapsed:600,exercises:[{id,sets:[{weight,reps:12,done:true},{weight:999,reps:12,done:false},{weight:888,reps:12,done:true,warmup:true}]}]});
 const history=[h('2026-11-20','bench',20),h('2026-11-02','squat',30),h('2026-01-01','row',40),h('2025-12-31','bench',50),h('2026-12-01','bench',60)];
 const w=statistics(history,'week','2026-11-20'),m=statistics(history,'month','2026-11-20'),y=statistics(history,'year','2026-11-20');
 assert.deepEqual([w.workouts,m.workouts,y.workouts],[1,2,3]);assert.deepEqual([w.bins.length,m.bins.length,y.bins.length],[7,30,12]);assert.equal(w.muscles.Chest.direct,1);assert.equal(m.muscles.Quads.direct,1);assert.equal(y.muscles.Back.direct,1);assert.equal(y.seconds,1800);assert.equal(w.maxima.find(x=>x.id==='bench').weight,50);
 assert.equal(statistics([],'month','2024-02-29').bins.length,29);
});

test('body progress keeps the oldest measurement and latest dated entry separate', () => {
 const state = {profile: {bodyDate: '2026-11-20', weight: '70', fat: ''}};
 assert.equal(typeof stats.saveBodyRecord, 'function');
 assert.equal(stats.saveBodyRecord(state, {date: '2026-12-08', weightKg: '69.2', bodyFat: '18'}, '2026-12-09'), true);
 assert.equal(stats.saveBodyRecord(state, {date: '2026-12-10', weightKg: '69'}, '2026-12-09'), false);
 assert.equal(stats.saveBodyRecord(state, {date: '2026-12-08', weightKg: '69.4', bodyFat: ''}, '2026-12-09'), true);
 assert.deepEqual(stats.bodyRecords(state, '2026-12-09'), [
   {date: '2026-11-20', weightKg: 70, bodyFat: null},
   {date: '2026-12-08', weightKg: 69.4, bodyFat: null},
 ]);
});

test('action progress uses paired weight and reps from a valid set in each saved workout', () => {
 const set = (weight, reps, done = true) => ({weight, reps, done});
 const session = (id, date, sets) => ({id, date, start: '09:00', exercises: [{id: 'bench', sets}]});
 const history = [
   session('older', '2026-11-01', [set(40, 8)]),
   session('latest', '2026-12-08', [set(42, 12), set(45, 8), set(90, 4, false)]),
   session('future', '2026-12-10', [set(90, 8)]),
 ];
 assert.equal(typeof stats.actionProgress, 'function');
 const [bench] = stats.actionProgress(history, '2026-12-09');
 assert.equal(bench.id, 'bench');
 assert.deepEqual(bench.sessions.map(r => [r.id, r.set.weight, r.set.reps]), [
   ['latest', 45, 8], ['older', 40, 8],
 ]);
});

test('calendar statistics aggregate daily or monthly and exclude future and unchecked sets', () => {
  const workout = (date, elapsed) => ({date,elapsed,exercises:[{id:'bench',sets:[
    {weight:10,reps:12,done:true},{weight:100,reps:12,done:false},
  ]}]});
  const history = [workout('2026-01-15',60),workout('2026-12-01',120),
    workout('2026-12-01',180),workout('2026-12-03',120)];
  const monthly = stats.calendarStatistics(history,'month','2026-12-02','2026-12-02');
  assert.deepEqual(monthly.bins,[{date:'2026-12-01',workouts:2,seconds:300,volume:240,sets:2},
    {date:'2026-12-02',workouts:0,seconds:0,volume:0,sets:0}]);
  const yearly = stats.calendarStatistics(history,'year','2026-12-02','2026-12-02');
  assert.equal(yearly.bins.length,12);
  assert.deepEqual(yearly.totals,{workouts:3,seconds:360,volume:360,sets:3});
  assert.equal(stats.calendarStatistics([],'month','2024-02-29','2024-03-01').bins.length,29);
});
