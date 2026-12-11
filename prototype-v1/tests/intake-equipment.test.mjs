import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,setupEntry,buildCycle,eligible} from '../app/pages/cycle/model.js';
import * as E from '../app/engine.js';
test('new intake has no invented body values or selected gym gear',()=>{
 const p=setupEntry(E.blank(),null).prefs;
 assert.equal(p.sex,'');assert.equal(p.birthday,'');assert.equal(p.weightKg,'');assert.equal(p.heightCm,'');
 assert.deepEqual(p.gear,['Bodyweight']);assert.deepEqual(p.support,[]);
});
test('dumbbell-only program never requires unselected gear or supports',()=>{
 const p={...defaults(),gear:['Dumbbell','Bodyweight'],support:[],focus:['肩']};
 const c=buildCycle(p);assert.ok(!c.error,c.error);assert.equal(c.sessions.length,12);
 for(const o of c.sessions)for(const id of o.exercises){assert.ok(eligible(p,E.ex(id)));assert.ok(!/卧推|飞鸟|保加利亚|上斜|胸托|引体向上|双杠/.test(E.ex(id).name));}
});
test('unknown equipment creates a reviewable plan without changing input',()=>{
 const p={...defaults(),gear:['Bodyweight'],support:[],gearUnknown:true};const before=structuredClone(p);
 const c=buildCycle(p);assert.ok(!c.error,c.error);assert.deepEqual(p,before);
});
