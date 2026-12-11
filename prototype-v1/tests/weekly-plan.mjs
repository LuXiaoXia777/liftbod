import {chromium} from "playwright";
import assert from "node:assert/strict";
import {addDays,today} from "../app/engine.js";
const browser=await chromium.launch({channel:"chrome"});
try {
  const page=await browser.newPage({viewport:{width:1510,height:1060},deviceScaleFactor:1.5});
  const errors=[];
  page.setDefaultTimeout(7000);
  page.on("pageerror",e=>errors.push(e.message));
  const phone=page.frameLocator("iframe").locator(".phone");
  const click=name=>phone.getByRole("button",{name,exact:true}).click();
  const verify=async (root,counts=[3,3,3,3])=>{
    const list=root.locator(".plan-timeline");
    await list.waitFor();
    assert.deepEqual(await list.locator(".plan-week h2").allTextContents(),["第一周","第二周","第三周","第四周"]);
    assert.deepEqual(await list.locator(".plan-week").evaluateAll(w=>w.map(el=>el.querySelectorAll(".plan-day").length)),counts);
    const labels=await list.locator(".plan-day").evaluateAll(nodes=>nodes.map(el=>el.querySelector("strong").innerText.replaceAll(" ","")));
    assert.deepEqual(labels,Array.from({length:counts.reduce((a,b)=>a+b)},(_,i)=>"第"+(i+1)+"天"));
    assert.doesNotMatch(await list.innerText(),/休息|今天|28天/);
    assert.equal(await list.locator(".plan-week-dates time").count(),8);
    assert.equal(await list.locator(".plan-rest").count(),0);
    const summaries=await list.locator(".plan-day-link small").allTextContents();
    assert.equal(summaries.length,labels.length);
    assert.ok(summaries.every(text=>/^45 分钟 · 4 个动作/.test(text)));

  };
  await page.goto(new URL("../Liftbod-完整评审原型.html#screen-P21-01",import.meta.url).href);
  await verify(phone);
  const trainingCount = phone.locator(".plan-masthead p span").last();
  assert.equal(await phone.locator(".plan-masthead h1").innerText(),"全身 增肌");
  assert.equal(await trainingCount.textContent(),"共训练 0/12 次");
  assert.equal(await trainingCount.evaluate(el=>getComputedStyle(el).borderInlineStartWidth),"1px");
  await phone.screenshot({path:"evidence/V2-训练首页四周分组.png"});
  const state=()=>phone.evaluate(()=>window.__FORM__.getState());
  const initial=await state();
  const [first,second,third]=initial.sessions;
  assert.notEqual(second.date,today());
  const nextCard=phone.locator(".plan-day:has(.plan-primary)");
  assert.equal(await nextCard.locator(".plan-day-link").getAttribute("data-session-id"),first.id);
  async function saveCompleteSession(skipCooldown=false) {
    const exercises=phone.locator(".training-exercise-toggle");
    await exercises.first().waitFor();
    const planned = await exercises.count();
    for (let i=0;i<planned - Number(skipCooldown);i++) {
      if(await phone.getByRole("button",{name:"跳过",exact:true}).count()) await click("跳过");
      if(await phone.getByRole("button",{name:"开始下一组",exact:true}).count()) await click("开始下一组");
      const exercise=exercises.nth(i);
      if(await exercise.getAttribute("aria-expanded")!=="true") await exercise.click();
      await click("完成第1组");
    }
    await click("结束训练");
    await phone.getByRole("dialog").getByRole("button",{name:"结束训练",exact:true}).click();
    await phone.locator(".workout-summary").waitFor();
    assert.equal(await phone.getByRole("dialog").count(),0);
    assert.deepEqual(await phone.locator(".workout-summary-stats dd").allTextContents().then(values=>values.slice(1)),["4 组","4 / 4 个"]);
    await click("返回计划");
    await phone.locator(".plan-timeline").waitFor();
  }
  await click("开始训练");
  await saveCompleteSession();
  await page.waitForFunction(() => document.querySelector("#live-note-id").textContent.startsWith("P21-11"));
  assert.equal(await trainingCount.textContent(),"共训练 1/12 次");
  assert.match(await phone.locator(".plan-day-link").first().innerText(),/已完成/);
  assert.equal(await nextCard.locator(".plan-day-link").getAttribute("data-session-id"),second.id);
  await phone.screenshot({path:"evidence/V2-完成后开始下一天.png"});
  await phone.locator(".plan-day-link").nth(1).click();
  await phone.getByRole("switch",{name:"放松动作"}).check();
  await click("开始训练");
  assert.equal((await state()).draft.occurrenceId,second.id);
  assert.equal((await state()).draft.date,today());
  assert.equal(await phone.locator(".training-exercise-toggle[data-warmup]").count(),0);
  assert.equal(await phone.locator(".training-exercise-toggle[data-cooldown]").count(),1);
  await saveCompleteSession(true);
  assert.equal(await trainingCount.textContent(),"共训练 2/12 次");
  assert.equal(await nextCard.locator(".plan-day-link").getAttribute("data-session-id"),third.id);
  const saved=(await state()).history.find(item=>item.occurrenceId===second.id);
  assert.equal(saved.date,today());
  assert.equal(await phone.locator(".plan-day-link").nth(1).locator(".plan-day-completed-on").getAttribute("datetime"),saved.date);
  assert.ok(saved.exercises.every(item=>item.id!==saved.cooldownId));
  assert.equal((await state()).sessions.find(item=>item.id===second.id).date,second.date);
  await phone.locator(".plan-day-link").nth(1).click();
  const record = phone.locator(".workout-record");
  await record.getByRole("heading",{name:"训练记录",exact:true}).waitFor();
  assert.match(await record.locator(".pill").innerText(),/已完成/);
  assert.equal(await record.locator(".workout-record-movement").count(),saved.exercises.length);
  assert.equal(await phone.locator(".plan-session-summary,.cycle-month").count(),0);
  await record.screenshot({path:"evidence/V2-AI训练记录.png"});
  await click("返回");
  await phone.locator(".plan-timeline").waitFor();
  await click("日历");
  await phone.getByText("训练记录",{exact:true}).waitFor();
  assert.equal(await phone.locator('.cycle-month [aria-pressed="true"]').getAttribute("aria-label"),today());
  assert.equal(await phone.locator(".cycle-ex-name").count(),2);
  await page.locator('#page-map a[data-screen-id="P21-01"]').click();
  await verify(phone);
  const target=addDays(today(),8);
  await click("日历");
  await click("查看安排");
  await click("改期 · 肩背训练");
  if(target.slice(0,7)!==today().slice(0,7)) await click("下个月");
  await phone.locator('[data-date="'+target+'"]').click();
  await click("保存改期");
  await click("训练");
  await verify(phone,[2,4,3,3]);
  await phone.locator(".plan-week").nth(1).locator(".plan-day-link").nth(1).click();
  assert.match(await phone.locator(".session-meta").innerText(),new RegExp(target));
  await page.locator("#btn-all-pages").click();
  for(const id of ["P20-06","P21-01","P21-11"]) await verify(page.locator("#screen-"+id));
  const completedBoard = page.locator("#screen-P21-11");
  assert.match(await completedBoard.locator(".plan-day-link").first().innerText(),/已完成/);
  assert.match(await completedBoard.locator(".first-session").innerText(),/第 2 天.*开始训练/s);
  assert.equal(await completedBoard.locator(".plan-primary").count(),1);
  await completedBoard.locator(".is-complete[data-marker-covered]").waitFor({state:"attached"});
  assert.equal(await completedBoard.locator(".first-session").evaluate(el=>
    getComputedStyle(el,"::before").visibility),"hidden");
  await page.locator('#page-map a[data-screen-id="P21-11"]').click();
  await completedBoard.locator(".state-link").click();
  await phone.locator(".is-complete[data-marker-covered]").waitFor({state:"attached"});
  await phone.locator(".plan-timeline-home").evaluate(el=>{ el.scrollTop=0; });
  await phone.locator(".is-complete:not([data-marker-covered])").waitFor({state:"attached"});
  assert.equal(await phone.locator(".first-session").evaluate(el=>
    getComputedStyle(el,"::before").visibility),"visible");
  await phone.getByRole("button",{name:/查看第 1 天.*已完成/}).click();
  await phone.locator(".workout-record").getByText("已完成",{exact:true}).waitFor();
  await click("返回");
  await click("开始训练");
  assert.equal((await state()).draft.occurrenceId,second.id);
  await page.clock.install({time:new Date(today()+"T12:00:00")});
  await page.goto(new URL("../Liftbod-完整评审原型.html?review=week#screen-P21-11",import.meta.url).href);
  await phone.locator(".plan-timeline").waitFor();
  const planStart=(await state()).cycle.start;
  await page.clock.setSystemTime(new Date(addDays(planStart,6)+"T12:00:00"));
  await page.clock.runFor(1100);
  const beforeRollover=await state();
  assert.equal(await nextCard.locator(".plan-day-link").getAttribute("data-session-id"),beforeRollover.sessions[1].id);
  await click("开始训练");
  await phone.locator(".session-minimize").click();
  await page.clock.setSystemTime(new Date(addDays(planStart,7)+"T12:00:00"));
  await page.clock.runFor(1100);
  await phone.getByText(/上周有 2 场未完成/).waitFor();
  assert.equal((await state()).draft,null);
  assert.deepEqual((await state()).history,beforeRollover.history);
  assert.equal(await nextCard.locator(".plan-day-link").getAttribute("data-session-id"),beforeRollover.sessions[3].id);
  assert.equal(await phone.locator(".plan-week").first().locator('[data-session-status="未完成"]').count(),2);
  await page.clock.runFor(32);
  const timeline = phone.locator(".plan-timeline-home");
  const placement = () => timeline.evaluate(list => {
    const masthead = list.querySelector(".plan-masthead").getBoundingClientRect();
    const firstWeek = list.querySelector(".plan-week-heading").getBoundingClientRect();
    const active = list.querySelector(".first-session");
    const activeWeek = active.closest(".plan-week").querySelector(".plan-week-heading").getBoundingClientRect();
    const button = active.querySelector(".plan-primary").getBoundingClientRect();
    const tab = list.parentElement.querySelector(".nav-bottom").getBoundingClientRect();
    return {top:list.scrollTop,mastheadTop:masthead.top,mastheadBottom:masthead.bottom,
      firstWeekTop:firstWeek.top,activeWeekTop:activeWeek.top,buttonBottom:button.bottom,tabTop:tab.top};
  });
  const weekTwo = await placement();
  assert.ok(weekTwo.top>0);
  assert.ok(Math.abs(weekTwo.activeWeekTop-weekTwo.mastheadBottom)<1);
  assert.ok(weekTwo.buttonBottom<weekTwo.tabTop);
  await timeline.evaluate(list=>{ list.scrollTop=80; });
  const weekOne = await placement();
  assert.equal(weekOne.mastheadTop,weekTwo.mastheadTop);
  assert.ok(Math.abs(weekOne.firstWeekTop-weekOne.mastheadBottom)<1);
  await timeline.evaluate(list=>{ list.scrollTop=0; });
  assert.ok(await timeline.evaluate(list=>list.querySelector(".plan-day").getBoundingClientRect().top>
    list.querySelector(".plan-masthead").getBoundingClientRect().bottom));
  await timeline.evaluate((list,top)=>{ list.scrollTop=top; },weekTwo.top);
  const firstWeekLinks = await phone.locator(".plan-week").first().locator(".plan-day").evaluateAll(days =>
    days.slice(1).map((day,index)=>[
      getComputedStyle(days[index],"::after").borderLeftColor,
      getComputedStyle(day,"::before").borderLeftColor,
    ]));
  assert.deepEqual(firstWeekLinks,[["rgb(218, 218, 218)","rgb(218, 218, 218)"],
    ["rgb(218, 218, 218)","rgb(218, 218, 218)"]]);
  for (const [i,week] of (await phone.locator(".plan-week-dates").evaluateAll(nodes =>
    nodes.map(node=>Array.from(node.querySelectorAll("time"),date=>date.dateTime)))).entries()) {
    assert.deepEqual(week,[addDays(planStart,7*i),addDays(planStart,7*i+6)]);
  }
  await click("开始训练");
  assert.equal((await state()).draft.occurrenceId,beforeRollover.sessions[3].id);
  assert.equal(await page.locator("#screen-P21-02,#screen-P21-05,#screen-P21-06").count(),0);
  assert.deepEqual(errors,[]);
  console.log("完成星期、日期区间、跨周改期、跨周自动推进及旧周草稿到期通过");
} finally {await browser.close();}
