import assert from "node:assert/strict";
import {chromium} from "playwright";
import {addDays, today} from "../app/engine.js";

const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage({viewport:{width:1440,height:1000}});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(new URL("../Liftbod-完整评审原型.html",import.meta.url).href);
  const phone = page.frameLocator("#prototype-frame, #interactive-view iframe").first().locator(".phone");
  const button = name => phone.getByRole("button",{name,exact:true});
  const review = id => page.locator('#page-map [data-screen-id="'+id+'"]').click();
  const state = () => phone.evaluate(()=>window.__FORM__.getState());
  await review("P02-08");
  await button("选择计划").click();
  await phone.locator(".program-choice").filter({hasText:"全身基础训练"}).click();
  await button("安排训练日 · 1").click();
  await button("确认安排").click();
  await phone.locator(".agenda-plans").waitFor();
  assert.deepEqual(Object.keys((await state()).cycles),["full"]);

  await review("P02-08");
  await page.locator('[data-demo="member"]').selectOption("pro");
  await button("选择计划").click();
  for (const name of ["全身基础训练","背部与肩部"]) await phone.locator(".program-choice").filter({hasText:name}).click();
  await button("安排训练日 · 2").click();
  assert.equal(await phone.locator(".program-days").count(),2);
  await button("确认安排").click();
  await phone.locator(".agenda-plans button").filter({hasText:"全身基础训练"}).click();
  const initial = await state();
  const original = initial.cycles.full.dates;
  const day = today();
  const replace = async (value,later) => {
    await phone.locator(".session-action .tap-link").first().click();
    assert.ok(await phone.getByRole("radio",{name:"仅本次",exact:true}).isChecked());
    await phone.locator(".sheet select").selectOption(value);
    if(later) await phone.getByRole("radio",{name:"本次及后续"}).check();
    await button("保存调整").click();
    await phone.locator(".sheet").waitFor({state:"hidden"});
  };
  await replace("split",false);
  let current = await state();
  assert.deepEqual(Object.keys(current.cycles.full.movements),[day]);
  assert.equal(current.cycles.full.movements[day][0],"split");
  await replace("curl",true);
  current = await state();
  for (const date of original) assert.equal(current.cycles.full.movements[date][0],"curl");
  const move = async (date,later) => {
    await button("改训练日").click();
    assert.ok(await phone.getByRole("radio",{name:"仅本次",exact:true}).isChecked());
    await phone.locator('.sheet input[type="date"]').fill(date);
    if(later) await phone.getByRole("radio",{name:"本次及后续"}).check();
    await button("保存调整").click();
    await phone.locator(".sheet").waitFor({state:"hidden"});
  };
  await move(addDays(day,1),false);
  assert.deepEqual((await state()).cycles.full.dates,[addDays(day,1),...original.slice(1)]);
  await move(addDays(day,2),true);
  current = await state();
  assert.deepEqual(current.cycles.full.dates,[addDays(day,2),...original.slice(1).map(d=>addDays(d,1))]);
  assert.deepEqual(current.cycles.upper,initial.cycles.upper);
  assert.deepEqual(current.history,initial.history);
  await button("返回").click();
  await phone.locator(".calendar-schedule").waitFor();
  await phone.locator(".agenda-plans button").nth(1).waitFor();
  assert.equal(await phone.locator(".agenda-plans button").count(),2);
  await phone.locator(".agenda-plans button").filter({hasText:"全身基础训练"}).click();
  await move(day,false);
  await button("开始训练").click();
  assert.equal((await state()).draft.exercises[0].id,"curl");
  assert.equal((await state()).draft.requirements[0].id,"curl");
  await page.getByRole("button",{name:"全部页面",exact:true}).click();
  for(const id of ["P03-12","P03-13","P03-14","P03-15","P03-16"]) {
    assert.ok(await page.locator('[data-preview-id="'+id+'"]').locator(".phone").count());
  }
  assert.equal(await page.locator('#page-map a').filter({hasText:/个人计划|我的计划|创建计划/}).count(),0);
  assert.deepEqual(errors,[]);
  console.log("单选、多选、按计划排期、换动作与改期的两种范围、同日多计划、历史隔离、开练清单及评审画廊通过");
} finally {
  await browser.close();
}
