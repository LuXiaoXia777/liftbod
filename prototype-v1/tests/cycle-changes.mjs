import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {today,addDays} from '../app/engine.js';
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1460,height:1024}});page.setDefaultTimeout(6000);
 await page.goto(new URL('../Liftbod-完整评审原型.html#interactive',import.meta.url).href);
 const ph=page.frameLocator('iframe').locator('.phone'),b=name=>ph.getByRole('button',{name,exact:true}),click=name=>b(name).click(),now=today();
 await click('女');await click('继续');await ph.getByRole('spinbutton',{name:'出生日期'}).press('ArrowUp');await click('继续');
 await ph.getByLabel('体重',{exact:true}).fill('60');await click('继续');await ph.getByRole('spinbutton',{name:'身高'}).press('ArrowDown');await click('继续');
 await click('增肌');await click('继续');await click('能独立训练');await click('继续');
 await click('4–7 次');await click('继续');await ph.getByLabel('开始日期').fill(now);
 const slots=[0,2,5].map(n=>new Date(addDays(now,n)+'T12:00:00').getDay());
 for(const [i,d] of [...'日一二三四五六'].entries()){
   const day=b('周'+d);
   if(((await day.getAttribute('aria-pressed'))==='true')!==slots.includes(i))await day.click();
 }
 await click('继续');await click('45 分钟');
 const weekday=['日','一','二','三','四','五','六'][new Date(now+'T12:00:00').getDay()];
 await ph.getByText('有一天时间不一样').click();await ph.getByLabel('周'+weekday+'时长').fill('30');
 await click('继续');await ph.locator('.intake-regions').getByRole('button',{name:'肩',exact:true}).click();await click('继续');await click('哑铃');await click('训练凳');
 await click('生成我的四周计划');await click('编辑');await ph.getByText('按训练日调整主题和时长',{exact:true}).click();
 await ph.getByLabel('周'+weekday+'主题').selectOption('胸腹');await click('生成计划');await b('采用计划').waitFor();
 assert.ok((await ph.innerText()).includes('胸腹训练'));await click('采用计划');
 await ph.locator('.first-session .plan-day-link').first().click();
 const first=ph.locator('button[aria-label^="替换 "]').first(),old=await first.getAttribute('aria-label');await first.click();
 await click('肌群筛选');await click('查看 '+(await ph.getByRole('button',{name:/查看 \d+ 个动作/}).innerText()).match(/\d+/)[0]+' 个动作');
 const beforeSwap=await ph.evaluate(()=>window.__FORM__.getState().sessions);
 const pick=ph.locator('.swap-library .movement-select').first(),name=await pick.getAttribute('aria-label');
 await pick.click();await click('确认替换');await b('替换 '+name).waitFor();
 const afterSwap=await ph.evaluate(()=>window.__FORM__.getState().sessions);
 assert.deepEqual(afterSwap.slice(1),beforeSwap.slice(1));
 await click('返回');await ph.locator('.plan-week').nth(1).locator('.plan-day-link').first().click();
 await b(old).waitFor();assert.equal(await b('替换 '+name).count(),0);
 await click('返回');await click('日历');
 if(now.slice(0,7)!==addDays(now,7).slice(0,7))await click('下个月');
 await click(addDays(now,7));
 await click('查看安排');
 await ph.locator('.calendar-schedule-move').first().click();
 if(addDays(now,7).slice(0,7)!==addDays(now,8).slice(0,7))await click('下个月');
 await ph.locator('[data-date="'+addDays(now,8)+'"]').click();await click('保存改期');
 assert.equal(await ph.locator('.cycle-month [aria-pressed="true"]').getAttribute('aria-label'),addDays(now,8));
 await click('查看安排');await ph.locator('.cycle-pick').first().click();await b(old).waitFor();await click('返回');
 await click('日历');assert.equal((await ph.locator('.cycle-metrics b').allTextContents())[1],'0');
 await click('训练');await click('开始训练');await click('完成第1组');await page.reload();await page.getByRole("button",{name:"交互模式",exact:true}).click();await click('日历');assert.equal((await ph.locator('.cycle-metrics b').allTextContents())[1],'0');
 console.log('通过：逐日主题与时长、组合筛选、单场替换、改期，以及刷新丢弃未保存组。');
}finally{await browser.close();}
