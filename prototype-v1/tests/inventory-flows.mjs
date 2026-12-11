import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage();page.setDefaultTimeout(5000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(pathToFileURL(resolve('Strength-Interactive-Prototype.html')).href+'#embed');await page.waitForTimeout(350);
const open=async id=>{await page.evaluate(id=>__FORM__.openState(id),id);await page.waitForTimeout(80)};
await open('P08-01');assert.equal(await page.getByRole('button',{name:'返回计划',exact:true}).count(),1);
await open('P08-09');assert.equal(await page.getByRole('button',{name:'保存心得',exact:true}).count(),1);
for(const [id,route,label] of [['P06-05','detail','返回计划'],['P06-06','training','返回训练'],['P06-07','library','选择动作'],['P06-08','arrangement','返回训练']]){
 await open(id);await page.getByRole('button',{name:label}).click();assert.equal(await page.evaluate(()=>__FORM__.getUI().route),route);
}
await open('P06-04');assert.equal(await page.locator('.footer').count(),0);await page.getByRole('button',{name:'返回',exact:true}).first().click();assert.equal(await page.evaluate(()=>__FORM__.getUI().route),'detail');
await open('P06-01');assert.equal(await page.getByRole('button',{name:'加入计划',exact:true}).count(),1);assert.equal(await page.getByRole('button',{name:'开始训练'}).count(),1);
await open('P05-08');assert.deepEqual(await page.evaluate(()=>__FORM__.getUI().selected),await page.evaluate(()=>__FORM__.getState().plans[0].exercises));
await open('P09-14');assert.equal(await page.getByRole('button',{name:'添加动作 · 0',exact:true}).isDisabled(),true);
await page.getByRole('button',{name:'返回',exact:true}).click();assert.equal(await page.locator('.training-exercise-panel').count(),1);
await open('P09-10');assert.equal(await page.getByRole('dialog',{name:'编辑今日心得'}).count(),1);await page.getByRole('button',{name:'关闭心得编辑'}).click();assert.equal(await page.getByRole('dialog').count(),0);
await open('P09-11');assert.equal(await page.getByRole('button',{name:'确认删除',exact:true}).count(),1);
await open('P09-13');assert.equal(await page.getByRole('textbox',{name:'自定义休息原因'}).inputValue(),'调整恢复节奏');
await open('P07-13');assert.equal(await page.getByRole('dialog',{name:'确认退出训练'}).count(),1);
assert.deepEqual(errors,[]);console.log('PASS summary variants; six tutorial entry/return paths; preselected actions; journal/rest/exit dialogs');await browser.close();
