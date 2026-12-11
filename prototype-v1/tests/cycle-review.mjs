import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {today,addDays} from '../app/engine.js';
const root=new URL('../',import.meta.url);
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1500,height:1080}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const results=[];
try{
 page.setDefaultTimeout(6000);
 await page.goto(new URL('Liftbod-完整评审原型.html#interactive',root).href);
 const phone=page.frameLocator('iframe').locator('.phone');
 const button=name=>phone.getByRole('button',{name,exact:true});
 const text=str=>phone.getByText(str,{exact:true});
 const click=async name=>button(name).click();
 const stamp=today();
 await phone.getByText('你的目标 · 1/6',{exact:true}).waitFor();
 await click('肌肉更饱满，想让身形更壮实');await click('继续');
 await phone.locator('.cycle-choices').getByRole('button',{name:'肩',exact:true}).click();
 await phone.locator('.cycle-choices').first().getByRole('button',{name:'背',exact:true}).click();await click('继续');
 await click('常见动作能自己做，但不知道怎么搭配');await click('继续');
 await click('1–3 次');await click('继续');await phone.getByLabel('开始日期').fill(stamp);await click('继续');
 await click('45 分钟');await click('生成我的四周计划');await text('正在生成你的四周计划').waitFor();
 await text('共 12 次训练').waitFor();assert.match(await phone.innerText(),new RegExp(addDays(stamp,27)));
 assert.equal(await phone.evaluate(()=>JSON.parse(localStorage.getItem('form-strength-prototype-v1')).sessions?.length || 0),0);
 await click('编辑');await click('调整偏好');await click('继续');await text('最在意的部位').waitFor();
 for(let i=0;i<4;i++)await click('继续');
 await click('生成我的四周计划');await click('采用计划');
 await phone.locator('.plan-timeline').waitFor();assert.equal(await phone.locator('.plan-days li').count(),12);
 await phone.locator('.first-session .plan-day-link').first().click();
 const original=await phone.locator('button[aria-label^="替换 "]').first().getAttribute('aria-label');
 await click(original);
 const replacement=phone.locator('.swap-library .movement-select').first();
 const name=await replacement.getAttribute('aria-label');
 await replacement.click();await click('确认替换');await button('替换 '+name).waitFor();
 await click('返回');
 await phone.getByRole('button',{name:new RegExp(addDays(stamp,7))}).click();
 await button(original).waitFor();
 await click('返回');
 results.push('六题定制、生成中、调整偏好，预览四周／12 场，采用后本次换动作，下周同主题仍保留原动作。');
 const state=()=>phone.evaluate(()=>window.__FORM__.getState());
 const scheduled=(await state()).sessions;
 await click('发现');await click('查看全身基础训练详情');await click('开始训练');
 for(const head of await phone.locator('.training-exercise-toggle').all()){
  if(await button('跳过').count())await click('跳过');
  if(await button('开始下一组').count())await click('开始下一组');
  if(await head.getAttribute('aria-expanded')!=='true')await head.click();
  await click('完成第1组');
 }
 await click('结束训练');
 await phone.getByRole('dialog').getByRole('button',{name:'结束训练',exact:true}).click();
 await phone.locator('.workout-summary').waitFor();await click('返回日历');
 assert.equal((await state()).history.at(-1).source,'官方计划');
 assert.deepEqual((await state()).sessions,scheduled);
 await click('训练');
 assert.equal(await phone.locator('.first-session .plan-day-link').count(),1);
 assert.equal(await phone.getByRole('button',{name:/^(我的训练|随时练)$/}).count(),0);
 results.push('发现直接开练并将实绩记入日历，四周训练安排保持原样。');
 await click('开始训练');await click('完成第1组');await click('结束训练');
 const dialog=phone.getByRole('dialog');
 await dialog.getByRole('button',{name:'继续训练',exact:true}).waitFor();
 await dialog.getByRole('button',{name:'结束训练',exact:true}).click();
 await phone.locator('.workout-summary').waitFor();await click('合适');await click('返回计划');await click('日历');
 await text('训练记录').waitFor();await button('查看安排').waitFor();
 assert.ok((await phone.innerText()).includes(name));
 await text('目标进展').waitFor();await text('动作进步').waitFor();
 const vals=await phone.locator('.cycle-metrics b').allTextContents();
 assert.equal(vals[0],'1');assert.equal(vals[1],'2');
 await click('腰围');await click('记录起点');await phone.getByLabel('测量日期').fill(addDays(stamp,-7));await phone.getByLabel('测量数值').fill('82');await click('保存测量');
 await click('记录下一次');await phone.getByLabel('测量数值').fill('81');await click('保存测量');assert.match(await phone.innerText(),/变化\s+\-1 cm/);
 results.push('保存一组并反馈，日历显示实际替换动作，另一场仍待练；趋势计一天一场，腰围 82 → 81 cm 单独显示。');
 await click('训练');await click('开始训练');
 const cards=phone.locator('.training-exercise-head,.training-exercise-toggle');
 const heads=phone.locator('button[aria-controls^="exercise-panel-"]');
 const n=await heads.count();assert.ok(n>0);
 for(let i=0;i<n;i++){
  if(i>0){if(await button('跳过').count())await click('跳过');if(await button('开始下一组').count())await click('开始下一组');await heads.nth(i).click();}
  await click('完成第1组');
 }
 await click('结束训练');assert.equal(await dialog.getByRole('button',{name:'继续训练',exact:true}).count(),0);
 await dialog.getByRole('button',{name:'结束训练',exact:true}).click();await click('返回计划');await click('日历');
 const latest=await phone.locator('.cycle-metrics b').allTextContents();assert.equal(latest[0],'1');assert.equal(latest[1],'3');
 results.push('下一场完成全部目标后保存，同日三场统计为 1 天、3 场。');
 await page.getByRole('button',{name:'全部页面',exact:true}).click();
 const previews=page.locator('[data-preview-id]');
 const count=await previews.count();
 assert.equal(await previews.locator('.phone').count(),count);
 assert.equal(await page.locator('#page-map a').count(),count);
 for(const id of ['P20-01','P20-08','P20-03','P20-09','P20-04','P20-05','P20-10','P20-07','P20-06','P21-08','P22-02','P23-04']){
   await page.locator('#screen-'+id+' .state-link').click();
   await page.waitForFunction(id=>document.querySelector('#live-note-id').textContent.startsWith(id),id);
   await page.getByRole('button',{name:'全部页面',exact:true}).click();
 }
 await page.locator('#screen-P21-08 .state-link').click();
 await page.getByRole('button',{name:'返回刚才的交互进度'}).click();
 await text('训练概览').waitFor();
 assert.deepEqual(await phone.locator('.cycle-metrics b').allTextContents(),latest);
 await page.reload();await page.getByRole("button",{name:"交互模式",exact:true}).click();await click('日历');
 assert.deepEqual(await phone.locator('.cycle-metrics b').allTextContents(),latest);
 assert.deepEqual(errors,[]);
 results.push(count+' 个全部页面预览均已渲染；从六道题、生成、失败、预览及后续关键快照进入交互，返回与刷新仍可查看同一记录。');
 const out=new URL('evidence/V2-四周计划验收.md',root);
 await writeFile(out,'# V2 原型浏览器验收\n\nChrome · 本地离线 HTML · '+stamp+'\n\n'+results.map(s=>'- '+s).join('\n')+'\n');
 console.log(results.join('\n'));
}catch(e){console.error('当前页面',await page.frameLocator('iframe').locator('.phone').innerText().catch(()=>''));throw e;}
finally{await browser.close();}
