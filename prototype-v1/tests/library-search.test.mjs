import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesExerciseSearch} from '../app/pages/library/search.js';
import {EXERCISES} from '../app/engine.js';
import zh from '../app/zh-CN.json' with {type:'json'};
const search=q=>EXERCISES.filter(e=>!e.source).filter(e=>matchesExerciseSearch(e,q,zh[e.name]||e.name)).map(e=>e.id);
test('search finds Chinese names, English names and aliases',()=>{
 assert.ok(search('卧推').includes('bench'));
 assert.deepEqual(search('  DUMBBELL   shoulder '),['press']);
 assert.deepEqual(search('肩推'),['press']);
 assert.deepEqual(search('ＲＤＬ'),['rdl']);
});
test('blank query restores all exercises; no match returns no exercises',()=>{
 assert.equal(search('   ').length,EXERCISES.filter(e=>!e.source).length);
 assert.ok(EXERCISES.every(e=>matchesExerciseSearch(e,'   ')));
 assert.deepEqual(search('不存在的动作'),[]);
});
test('search can narrow existing equipment and muscle filters without changing data',()=>{
 const before=JSON.stringify(EXERCISES);
 const shoulder=EXERCISES.find(e=>e.id==='press');
 assert.deepEqual(EXERCISES.filter(e=>!e.source && e.equipment===shoulder.equipment && e.muscle===shoulder.muscle && matchesExerciseSearch(e,'推',zh[e.name])).map(e=>e.id),['press']);
 assert.equal(JSON.stringify(EXERCISES),before);
});
