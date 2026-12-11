import assert from "node:assert/strict";
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
const root = new URL("../", import.meta.url);
const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage({viewport:{width:1560,height:1040},deviceScaleFactor:1.5});
  page.setDefaultTimeout(7500);
  const errors = [];
  page.on("pageerror",e=>errors.push(e.message));
  const phone = page.frameLocator("iframe").locator(".phone");
  const button = name => phone.getByRole("button",{name,exact:true});
  const open = async id => {
    await page.locator('#page-map a[data-screen-id="'+id+'"]').click();
    await page.waitForFunction(id=>document.querySelector("#live-note-id").textContent.startsWith(id),id);
  };
  const counts = () => phone.locator(".session-key-row").evaluateAll(rows => Object.fromEntries(
    rows.map(row=>[row.childNodes[1].textContent, row.querySelector("span").textContent])));
  await page.goto(new URL("Liftbod-完整评审原型.html#screen-P21-10",root).href);
  await phone.locator(".session-heatmap").waitFor();
  const original = {背阔肌:"2 组",三角肌:"2 组",上背肌群:"1 组"};
  assert.deepEqual(await counts(),original);
  assert.equal(await phone.locator(".session-anatomy").count(),1);
  assert.equal(await button("开始训练").count(),1);
  const start = phone.locator(".cycle-footer").getByRole("button",{name:"开始训练"});
  const top = (await start.boundingBox()).y;
  await phone.screenshot({path:fileURLToPath(new URL("evidence/V2-单日训练.png",root))});
  await phone.locator(".screen").evaluate(el=>el.scrollTop=el.scrollHeight);
  assert.equal((await start.boundingBox()).y,top);
  assert.equal(await button("查看四周计划").count(),0);
  const warmupSwitch=phone.getByRole("switch",{name:"热身动作"});
  const cooldownSwitch=phone.getByRole("switch",{name:"放松动作"});
  assert.equal(await warmupSwitch.isChecked(),false);
  assert.equal(await cooldownSwitch.isChecked(),false);
  assert.equal(await phone.locator(".session-supplement .movement-row").count(),0);
  await cooldownSwitch.check();
  assert.match(await phone.locator(".session-supplement [data-cooldown]").innerText(),/横臂拉伸.*1 组 × 30 秒/s);
  assert.equal(await phone.locator(".session-supplement [data-warmup]").count(),0);
  await warmupSwitch.check();
  await page.waitForFunction(()=>document.querySelector("#live-note-id").textContent.startsWith("P21-12"));
  assert.match(await phone.locator(".session-meta").innerText(),/6 个动作/);
  await cooldownSwitch.uncheck();
  assert.equal(await phone.locator(".session-supplement [data-cooldown]").count(),0);
  assert.ok(await warmupSwitch.isChecked());
  await cooldownSwitch.check();
  await phone.locator(".session-supplement [data-cooldown] .movement-main").click();
  assert.match(await phone.locator(".session-prescription").innerText(),/^1 组 × 30 秒$/);
  await button("返回").click();
  assert.ok(await warmupSwitch.isChecked() && await cooldownSwitch.isChecked());
  await phone.locator(".screen").evaluate(el=>el.scrollTop=el.scrollHeight);
  assert.equal((await start.boundingBox()).y,top);
  await button("替换 坐姿绳索划船").click();
  await button("绳索直臂下拉").click();
  await button("确认替换").click();
  await phone.locator(".session-heatmap").waitFor();
  assert.deepEqual(await counts(),{背阔肌:"2 组",三角肌:"2 组"});
  await start.click();
  const exercises=phone.locator(".training-exercise-toggle");
  assert.match(await exercises.first().innerText(),/肩部绕环/);
  assert.equal(await exercises.first().getAttribute("aria-expanded"),"true");
  assert.match(await exercises.last().innerText(),/横臂拉伸.*放松/s);
  await button("完成第1组").click();
  await exercises.last().click();
  await button("完成第1组").click();
  await exercises.nth(1).click();
  await button("完成第1组").click();
  for(let i=2;i<(await exercises.count())-1;i++){
    if(await button("跳过").count()) await button("跳过").click();
    if(await button("开始下一组").count()) await button("开始下一组").click();
    await exercises.nth(i).click();
    await button("完成第1组").click();
  }
  await button("结束训练").click();
  await phone.getByRole("dialog").getByRole("button",{name:"结束训练",exact:true}).click();
  await button("返回计划").click();
  await phone.locator(".plan-timeline").waitFor();
  assert.match(await phone.locator(".first-session").innerText(),/胸腹训练.*开始训练/s);
  await phone.locator(".plan-day-link").first().click();
  await phone.locator('[aria-label="已练肌群"]').waitFor();
  assert.equal(await phone.locator(".workout-record .pill").innerText(),"已完成");
  assert.equal(await phone.locator(".workout-record-movement").count(),6);
  assert.equal(await phone.getByText("原定动作",{exact:true}).count(),0);
  assert.deepEqual(await counts(),{背阔肌:"2 组",三角肌:"2 组"});
  assert.ok(await phone.evaluate(()=>{
    const h=window.__FORM__.getState().history.at(-1);
    return h.exercises.some(e=>e.id===h.warmupId && e.sets[0].reps===10)
      && h.exercises.some(e=>e.id===h.cooldownId && e.sets[0].reps===30)
      && h.requirements.every(r=>r.id!==h.warmupId && r.id!==h.cooldownId);
  }));
  assert.equal(await button("开始训练").count(),0);
  await open("P21-01");
  for(const [i,names] of [[1,["胸大肌","腹直肌"]],[2,["股四头肌","臀肌","腘绳肌"]]]){
    await phone.locator(".plan-day-link").nth(i).click();
    await phone.locator(".session-heatmap").waitFor();
    assert.deepEqual(Object.keys(await counts()).sort(),names.sort());
    assert.equal(await button("开始训练").count(),0);
    assert.ok(await phone.locator(".session-meta").evaluate(el=>el.scrollWidth<=el.clientWidth));
    await button("返回").click();
  }
  await page.getByRole("button",{name:"全部页面",exact:true}).click();
  const preview=page.locator('[data-preview-id="P21-10"]');
  assert.equal(await preview.locator(".session-key-row").count(),3);
  assert.equal(await preview.locator(".session-supplement .movement-row").count(),0);
  const enabledPreview=page.locator('[data-preview-id="P21-12"]');
  assert.match(await enabledPreview.locator(".session-supplement [data-warmup]").innerText(),/肩部绕环.*1 组 × 10 次/s);
  assert.match(await enabledPreview.locator(".session-supplement [data-cooldown]").innerText(),/横臂拉伸.*1 组 × 30 秒/s);
  assert.equal(await preview.locator(".cycle-footer .btn").innerText(),"开始训练");
  assert.deepEqual(errors,[]);
  console.log("通过：热身与放松开关、局部肌群图、置底与滚动、替换、开始、完成并保存、后续胸腹和臀腿场次、全部页面。");
  await page.close();
} finally {
  await browser.close();
}
