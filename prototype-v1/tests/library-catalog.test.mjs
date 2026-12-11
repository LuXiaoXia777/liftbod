import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EXERCISES,OFFICIAL,newExercise,blank,today} from '../app/engine.js';
import {statistics} from '../app/pages/stats/stats-data.js';
import {matchesExerciseSearch} from '../app/pages/library/search.js';
const imported=EXERCISES.filter(e=>e.source);
const source=JSON.parse(readFileSync('research/feishu-library-sample-2026-12-02.json','utf8'));
const records=new Map(Object.values(source.groups).flat().map(r=>[r.recordId,r]));
test('100 additions preserve source names, full primary muscles and traceable IDs',()=>{
 assert.equal(imported.length,100);assert.equal(EXERCISES.length,112);
 assert.equal(new Set(EXERCISES.map(e=>e.id)).size,112);
 assert.equal(new Set(EXERCISES.map(e=>e.equipment)).size,9);
 for(const e of imported){const r=records.get(e.source.recordId);assert.equal(e.name,r['动作名称']);assert.equal(e.englishName,r['英文原名']);assert.deepEqual(e.primaryMuscles,r['主要肌群']);}
 for(const plan of OFFICIAL)for(const id of plan.exercises)assert.ok(EXERCISES.find(e=>e.id===id&&!e.source));
});
test('new movements can be found by Chinese and English names and become training records',()=>{
 for(const e of imported){
  assert.ok(matchesExerciseSearch(e,e.name));assert.ok(matchesExerciseSearch(e,e.englishName));
  const exercise=newExercise(blank(),e.id);exercise.sets[0]={weight:10,reps:12,done:true};
  const result=statistics([{date:today(),elapsed:60,exercises:[exercise]}],'week');
  assert.equal(result.workouts,1);assert.ok(Number.isFinite(result.muscles[e.muscle].volume));
 }
 assert.ok(matchesExerciseSearch(EXERCISES.find(e=>e.id==='squat'),'杠铃背蹲'));
});
