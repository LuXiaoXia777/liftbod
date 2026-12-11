import test from 'node:test';
import assert from 'node:assert/strict';
import {statistics,muscleVolumeSeries,exerciseVolume} from '../app/pages/stats/stats-data.js';
import {EXERCISES,kgTo} from '../app/engine.js';
const record=(date,sets,id='bench')=>({date,elapsed:3600,exercises:[{id,sets}]});
const set={weight:50,reps:12,done:true};
test('volume counts all completed weighted sets and excludes assisting muscles',()=>{
 const history=[record('2026-11-20',[set,{...set,done:false},{...set,warmup:true}]),record('2026-11-20',[set],EXERCISES.find(e=>e.kind==='time').id)];
 const data=statistics(history,'week','2026-11-20');
 assert.equal(data.muscles.Chest.volume,1200);
 assert.equal(data.muscles.Triceps.volume,0);
 assert.equal(exerciseVolume(history[1].exercises[0]),0);
 assert.equal(kgTo(600,'lb'),1322.8);
});
test('map and current chart agree for week, month and year, ignoring future records',()=>{
 const history=['2026-11-20','2026-11-03','2026-10-05','2026-11-21','2025-12-01'].map(d=>record(d,[set]));
 for(const [period,expected] of [['week',600],['month',1200],['year',1800]]) {
  assert.equal(statistics(history,period,'2026-11-20').muscles.Chest.volume,expected);
  assert.equal(muscleVolumeSeries(history,'Chest',period,'2026-11-20').bins.at(-1).volume,expected);
 }
 assert.equal(muscleVolumeSeries([],'Chest','week','2026-11-20').bins.at(-1).volume,0);
});
