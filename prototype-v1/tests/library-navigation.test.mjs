import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {filterExercises,muscleOptions,primaryMuscles,trainingRegions,toggleValue} from '../app/pages/library/filter.js';
import {EXERCISES} from '../app/engine.js';
import zh from '../app/zh-CN.json' with {type:'json'};
const t=name=>zh[name]||name;
const snapshot=JSON.parse(readFileSync('research/feishu-taxonomy-current.json','utf8'));
const rows=new Map(snapshot.rows.map(row=>[row.recordId,row]));
test('every classification and navigation option matches the current Feishu snapshot',()=>{
 assert.deepEqual(muscleOptions(),snapshot.muscles);
 assert.equal(muscleOptions().length,34);assert.ok(muscleOptions().includes('胸大肌'));assert.ok(!muscleOptions().includes('手臂'));assert.ok(!muscleOptions().includes('臀腿'));
 for(const e of EXERCISES){const row=rows.get(e.taxonomySource.recordId);assert.ok(row,e.id);assert.deepEqual(trainingRegions(e),row['训练部位'],e.id);assert.deepEqual(primaryMuscles(e),row['主要肌群明细'],e.id);}
});
test('muscle detail single selection intersects with equipment union and muscle/name search',()=>{
 const filters={muscle:'胸大肌',equipmentValues:['Dumbbell','Barbell']};
 const results=filterExercises(EXERCISES,filters,t);assert.ok(results.length>2);
 assert.ok(results.every(e=>primaryMuscles(e).includes('胸大肌')&&filters.equipmentValues.includes(e.equipment)));
 const arms=filterExercises(EXERCISES,{muscle:'肱二头肌',search:'弯举'},t);assert.ok(arms.length>0);assert.ok(arms.every(e=>primaryMuscles(e).includes('肱二头肌')));
 const press=filterExercises(EXERCISES,{...filters,search:'卧推'},t);assert.ok(press.length>0);
 assert.equal(new Set(results.map(e=>e.id)).size,results.length);
});
test('compound exercises match each source-tagged muscle detail, without duplication',()=>{
 const e=EXERCISES.find(e=>e.name==='哑铃杯式深蹲');assert.ok(e);assert.deepEqual(trainingRegions(e),['臀','腿']);
 for(const muscle of primaryMuscles(e)){assert.equal(filterExercises(EXERCISES,{muscle}).filter(x=>x.id===e.id).length,1);}
});
test('clear filters restores all movements; filtering preserves selected actions',()=>{
 assert.equal(filterExercises(EXERCISES).length,112);
 assert.equal(filterExercises(EXERCISES,{muscle:'腹直肌',search:'Barbell Bench Press'}).length,0);
 const state={muscle:'胸大肌',equipmentValues:['Barbell'],selected:['row','bench']},before=structuredClone(state);filterExercises(EXERCISES,state,t);assert.deepEqual(state,before);
 assert.deepEqual(toggleValue(['Barbell'],'Dumbbell'),['Barbell','Dumbbell']);
});

test('region metadata cannot accidentally become the muscle filter',()=>{assert.equal(filterExercises(EXERCISES,{region:'手臂'}).length,112);assert.equal(filterExercises(EXERCISES,{muscle:'手臂'}).length,0);});

test('multiple muscle details match any selected muscle and intersect with equipment',()=>{
 const results=filterExercises(EXERCISES,{muscles:['胸大肌','肱二头肌'],equipmentValues:['Dumbbell']},t);
 assert.ok(results.some(e=>primaryMuscles(e).includes('胸大肌')));assert.ok(results.some(e=>primaryMuscles(e).includes('肱二头肌')));
 assert.ok(results.every(e=>e.equipment==='Dumbbell'&&primaryMuscles(e).some(m=>['胸大肌','肱二头肌'].includes(m))));
 assert.equal(new Set(results.map(e=>e.id)).size,results.length);
});
