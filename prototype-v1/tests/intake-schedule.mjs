import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const results=[];
import {today,addDays,weekStart} from '../app/engine.js';
const browser=await chromium.launch({channel:'chrome'});
const start=addDays(weekStart(today()),13); // Sunday before the first training Monday.
try {
 for(const flex of [false,true]) {
  const page=await browser.newPage({viewport:{width:1500,height:1000}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
  const ph=page.frameLocator('iframe').locator('.phone');
  const b=name=>ph.getByRole('button',{name,exact:true}),click=name=>b(name).click();
  const state=()=>ph.evaluate(()=>JSON.parse(localStorage.getItem('form-strength-prototype-v1')));
  await page.goto(new URL('../Liftbod-完整评审原型.html#interactive',import.meta.url).href);
  const progress = async (step, fills) => {
    const bar = ph.getByRole('progressbar',{name:'定制计划引导进度'});
    await ph.locator('.cycle-progress[aria-valuenow="'+step+'"]').waitFor();
    assert.deepEqual(await bar.locator('span > i').evaluateAll(nodes =>
      nodes.map(n=>Math.round(100*n.getBoundingClientRect().width/n.parentElement.getBoundingClientRect().width))),fills);
  };
  await progress(1,[25,0,0]);
  assert.equal(await b('定制我的计划').count(),0);
  assert.equal(await b('返回').count(),0);
  assert.ok(await b('继续').isDisabled());
  await click('女');await click('继续');
  const dial=name=>ph.getByRole('spinbutton',{name,exact:true});
  await dial('出生月份').press('PageUp');await dial('出生日期').press('ArrowUp');await click('继续');
  await ph.getByLabel('体重',{exact:true}).fill('60');await click('继续');
  await dial('身高').press('ArrowDown');await dial('身高').press('ArrowDown');await click('继续');
  await progress(5,[100,33,0]);
  await click('增肌');await click('继续');
  await click('能独立训练');await click('继续');await click('1–3 次');await click('继续');
  await progress(8,[100,100,25]);
  await click('返回');await progress(7,[100,100,0]);await click('继续');
  await progress(8,[100,100,25]);
  await ph.getByLabel('开始日期').fill(start);
  if(flex){await click('每周不太一样');await click('3');}
  else {
   for(const day of ['一','二','三','四','五','六','日']){
    const button=b('周'+day),active=(await button.getAttribute('aria-pressed'))==='true';
    if(active!==['一','三','六'].includes(day))await button.click();
   }
   await ph.getByText('每周 3 练',{exact:true}).waitFor();
  }
  await click('继续');await click('45 分钟');
  if(!flex){await ph.getByText('有一天时间不一样').click();await ph.getByLabel('周三时长').fill('30');}
  await click('继续');await ph.locator('.intake-regions').getByRole('button',{name:'肩',exact:true}).click();await click('继续');await progress(11,[100,100,100]);await click('哑铃');await click('训练凳');
  if(flex)await page.locator('[data-demo="failPlan"]').check();
  await click('生成我的四周计划');await ph.getByRole('heading',{name:'正在生成你的四周计划'}).waitFor();
  if(flex){
   await ph.getByText('计划暂时没有生成').waitFor();
   assert.equal((await state()).sessions?.length || 0,0);
   await page.locator('[data-demo="failPlan"]').uncheck();
   await click('重新生成');
  }
  await ph.getByText('共 12 次训练').waitFor();
  assert.equal(await ph.locator('.plan-masthead + .plan-week').count(),1);
  assert.doesNotMatch(await ph.locator('.plan-timeline').innerText(),/可用器械：|每周 .* 练 · 每次/);
  const first=flex?start:addDays(start,1);
  assert.equal(await ph.locator('.plan-days').count(),4);
  assert.equal(await ph.locator('.plan-phase').count(),0);
  assert.equal(await ph.locator('.plan-days li').count(),12);
  assert.ok(await ph.locator('.plan-timeline img').evaluateAll(imgs=>imgs.every(img=>img.complete && img.naturalWidth>0)));
  const card=ph.locator('.first-session .plan-day-link');
  assert.match(await card.getAttribute('aria-label'),/查看第 1 天/);
  assert.equal(Number(await card.getAttribute('data-day-offset')),flex?0:1);
  await card.click();
  await ph.locator('.intake-move').first().click();await click('返回');
  await b('返回四周计划').waitFor();
  if(!flex){
   await click('返回四周计划');await click('编辑');await ph.getByText('按训练日调整主题和时长',{exact:true}).click();
   for(const [day,theme] of [['一','肩背'],['三','胸腹'],['六','臀腿']])await ph.getByLabel('周'+day+'主题').selectOption(theme);
  }else{
   await ph.getByText('调整本次主题或时长').first().click();
   await ph.getByLabel('本次时长').fill('35');await ph.getByLabel('本次时长').press('Tab');
  }
  assert.equal((await state()).sessions?.length || 0,0);
  await click(flex?'完成':'生成计划');await click('采用计划');await ph.getByLabel('我的四周训练计划').waitFor();assert.equal(await ph.locator('.plan-days li').count(),12);
  const saved=await state(), dates=saved.sessions.map(o=>o.date);
  assert.equal(dates.length,12);assert.equal(new Set(dates).size,12);assert.equal(dates[0],first);
  assert.equal(saved.cycle.end,addDays(start,27));assert.equal(saved.history.length,0);
  if(!flex){assert.equal(saved.sessions[1].name,'胸腹训练');assert.equal(saved.sessions[1].minutes,30);}
  else {assert.equal(saved.sessions[0].minutes,35);assert.equal(saved.sessions[3].minutes,45);}
  await click('日历');if(first.slice(0,7)!==today().slice(0,7))await click('下个月');
  await click(first);await click('查看安排');
  assert.match(await ph.locator('.cycle-pick').innerText(),new RegExp(saved.sessions[0].name));
  await click('关闭安排');
  await page.reload();await page.getByRole("button",{name:"交互模式",exact:true}).click();await ph.getByLabel("我的四周训练计划").waitFor();assert.equal(await ph.locator(".plan-days li").count(),12);assert.equal((await state()).sessions.length,12);assert.deepEqual(errors,[]);
  if (flex) {
   await click('开始训练');
   const firstId = saved.sessions[0].id;
   await click('完成第1组');
   await click('结束训练');
   await ph.getByRole('dialog',{name:'训练未完成'}).getByRole('button',{name:'退出训练',exact:true}).click();
   await ph.getByLabel("我的四周训练计划").waitFor();
   assert.equal(await ph.locator('.first-session .plan-day-link').getAttribute('data-session-id'),firstId);
   assert.doesNotMatch(await ph.locator('.plan-timeline').innerText(),/部分完成/);
   assert.equal((await state()).history.length,0);
   assert.equal(await ph.evaluate(()=>window.__FORM__.getState().draft),null);
   results.push('首次定制后开始第 1 场，完成一组后退出。清除本次训练数据，未新增记录。');
  }
  results.push((flex?'灵活排期与失败重试':'固定周一三六与逐日主题')+'：'+start+' 至 '+saved.cycle.end+'，采用前 0 场，采用后 12 场，日历首练 '+first+'。');
 }
 await writeFile(new URL('../evidence/V2-引导排期验收.md',import.meta.url),'# 十一题引导与排期实测\n\nChrome · 本地 HTML · '+today()+'\n\n'+results.map(x=>'- '+x).join('\n')+'\n');
 console.log(results.join('\n'));
}finally{await browser.close();}
