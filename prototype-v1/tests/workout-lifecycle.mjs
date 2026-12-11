import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import * as E from '../app/engine.js';
import {buildCycle,defaults} from '../app/pages/cycle/model.js';

const browser=await chromium.launch({channel:'chrome'});
const context=await browser.newContext();
const url=pathToFileURL(resolve('Liftbod-完整评审原型.html')).href;
const key='form-strength-prototype-v1';
const seed=E.seeded('history');
E.start(seed,seed.plans[0]);
seed.draft.exercises[0].sets[0].done=true;
seed.preferences=defaults(E.today());
const cycle=buildCycle(seed.preferences);
seed.cycle={start:cycle.start,end:cycle.end};
seed.sessions=cycle.sessions;
await context.addInitScript(({key,seed})=>{
  if(window.top===window && !localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));
},{key,seed});
async function launch(){
  const page=await context.newPage();
  await page.goto(url+"#interactive");
  const frame=page.frames().find(f=>f.parentFrame());
  await frame.waitForFunction(()=>!!window.__FORM__);
  return {page,frame};
}
const state=frame=>frame.evaluate(()=>window.__FORM__.getState());
async function start(frame){
  await frame.getByRole('button',{name:'开始训练',exact:true}).click();
  await frame.locator('.set-row .check').first().click();
}
try{
  let {page,frame}=await launch();
  assert.equal((await state(frame)).draft,null);
  assert.equal((await state(frame)).history.length,seed.history.length);
  await start(frame);
  const inProgress=(await state(frame)).draft;
  assert.equal(inProgress.exercises[0].sets[0].done,true);
  await frame.getByRole('button',{name:'查看动作教程'}).click();
  const background=await context.newPage();
  await background.bringToFront();
  await page.waitForTimeout(1300);
  await page.bringToFront();
  await frame.getByRole('button',{name:'返回训练',exact:true}).click();
  const resumed=(await state(frame)).draft;
  assert.equal(resumed.id,inProgress.id);
  assert(resumed.elapsed>inProgress.elapsed);
  assert.equal(resumed.exercises[0].sets[0].done,true);
  assert.equal(await frame.evaluate(k=>JSON.parse(localStorage.getItem(k)).draft,key),undefined);
  await page.close();
  ({page,frame}=await launch());
  assert.equal(await frame.evaluate(()=>window.__FORM__.getUI().route),'home');
  assert.equal((await state(frame)).draft,null);
  assert.deepEqual((await state(frame)).history,seed.history);
  await start(frame);
  const click=name=>frame.getByRole('button',{name,exact:true}).click();
  const exercises=frame.locator('.training-exercise-toggle');
  for(let i=1;i<await exercises.count();i++){
    if(await frame.getByRole('button',{name:'跳过',exact:true}).count()) await click('跳过');
    if(await frame.getByRole('button',{name:'开始下一组',exact:true}).count()) await click('开始下一组');
    await exercises.nth(i).click();
    await click('完成第1组');
  }
  await frame.locator('.training-session-bar .tap-link').click();
  await frame.getByRole('dialog').getByRole('button',{name:'结束训练',exact:true}).click();
  const summary = frame.locator('.workout-summary');
  await summary.waitFor();
  assert.equal(await frame.getByRole('dialog').count(),0);
  assert.equal(await frame.locator('.nav-bottom').count(),0);
  assert.equal(await summary.getByRole('region',{name:'已练肌群'}).count(),1);
  const saved = (await state(frame)).history.at(-1);
  assert.deepEqual(await summary.locator('.workout-summary-stats dd').allTextContents(),[
    E.formatWorkoutDuration(saved.elapsed),
    E.completed(saved)+' 组',
    saved.exercises.length+' / '+saved.exercises.length+' 个',
  ]);
  const feeling=summary.getByRole('button',{name:'合适',exact:true});
  await feeling.click();
  assert.equal(await feeling.getAttribute('aria-pressed'),'true');
  await summary.getByRole('textbox',{name:'今日健身心得'}).fill('动作稳了，下次继续保持。');
  await click('保存心得');
  await frame.locator('.plan-timeline').waitFor();
  await page.close();
  ({page,frame}=await launch());
  assert.equal((await state(frame)).history.length,seed.history.length+1);
  assert.equal((await state(frame)).draft,null);
  assert.equal((await state(frame)).history.at(-1).effort,'合适');
  assert.equal((await state(frame)).history.at(-1).journal,'动作稳了，下次继续保持。');
  console.log('PASS legacy draft discarded, tutorial/background continues, cold launch discards unchecked and checked progress, explicit save survives restart');
}finally{await browser.close()}
