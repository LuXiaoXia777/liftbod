import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const inventory = JSON.parse(await readFile(new URL("../app/inventory.json", import.meta.url)));
const architecture = new URL("../Liftbod-功能架构图.html", import.meta.url);
const prototype = new URL("../Liftbod-完整评审原型.html", import.meta.url);
const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage({viewport:{width:1440,height:1000}});
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(10000);
  await page.goto(prototype.href);
  const galleryMode = page.locator("#btn-all-pages.active");
  await galleryMode.waitFor();
  assert.equal(new URL(page.url()).hash,"#all");
  assert.equal(await page.locator("#interactive-view").isHidden(),true);
  await page.keyboard.press("+");
  const boardURL = page.url();
  const boardPosition = await page.locator("#flow-world").evaluate(node=>node.style.transform);
  for (const [label,url] of [
    ["功能架构图 ↗",architecture],
    ["设计规范 ↗",new URL("../Liftbod-设计规范.html",import.meta.url)]
  ]) {
    const [tab] = await Promise.all([
      page.waitForEvent("popup"),
      page.getByRole("link",{name:label,exact:true}).click(),
    ]);
    await tab.waitForURL(url.href);
    await tab.close();
    assert.equal(page.url(),boardURL);
    assert.equal(await galleryMode.isVisible(),true);
    assert.equal(await page.locator("#flow-world").evaluate(node=>node.style.transform),boardPosition);
  }
  await page.getByRole("button",{name:"交互模式",exact:true}).click();
  await page.frameLocator("iframe").locator(".intake-title").waitFor();
  assert.equal(new URL(page.url()).hash,"#interactive");
  await page.reload();
  await galleryMode.waitFor();
  assert.equal(new URL(page.url()).hash,"#all");
  await page.goto(architecture.href);
  const navigation = page.locator('[aria-labelledby="architecture-navigation"]');
  const shared = page.locator('[aria-labelledby="architecture-shared"]');
  assert.deepEqual(await navigation.locator(".module").allTextContents(),["训练","发现","日历"]);
  assert.deepEqual(await shared.locator(".module").allTextContents(),["AI 定制计划","训练执行","动作库与教程","设置","会员"]);
  const dataFlow = page.locator(".architecture-data");
  assert.deepEqual(await dataFlow.locator("th").allTextContents(),["触发操作","写入的数据","可查看的位置"]);
  assert.deepEqual(await dataFlow.locator("tbody tr td:nth-child(2)").allTextContents(),
    ["当前计划与待练安排","实际训练记录","按日期记录的身体指标"]);
  assert.equal(await navigation.getByRole("link",{name:"年度趋势",exact:true}).getAttribute("href"),"#P23-08");
  const architectureLinks = await page.locator('#board-architecture a').evaluateAll(nodes=>nodes.map(node=>node.hash.slice(1)));
  assert.ok(architectureLinks.every(target=>target==="flows" ||
    (target.startsWith("group-") ? inventory.some(row=>Number(row.分组编号.slice(1))===Number(target.slice(6)))
      : inventory.some(row=>row.ID===target))));
  const viewport = page.locator(".diagram-viewport");
  const world = viewport.locator(".diagram-world");
  assert.equal(await world.locator("#board-architecture, #board-flows").count(),2);
  assert.equal(await page.locator(".diagram-nav, .flow-nav, [role=tab]").count(),0);
  const known = new Set(inventory.map(row => row.ID));
  const modules = world.locator(".flow-module");
  assert.deepEqual(await modules.evaluateAll(sections => sections.map(section=>section.dataset.module)),
    ["plan","home","workout","discover","calendar","settings","membership"]);
  const legendShapes = await world.locator(".process-legend .process-swatch").evaluateAll(swatches => swatches.map(swatch=>swatch.dataset.shape));
  assert.deepEqual(legendShapes,["terminal","step","decision","input","subprocess"]);
  assert.deepEqual(await world.locator(".process-node").evaluateAll(nodes=>Array.from(new Set(nodes.map(node=>node.dataset.shape))).sort()),
    [...legendShapes].sort());
  for (const [id,shape] of [["discover","terminal"],["officialDetail","step"],["entitled","decision"],["personalMovements","input"],["officialWorkout","subprocess"]]) {
    assert.equal(await world.locator("#flow-node-"+id).getAttribute("data-shape"),shape);
  }
  assert.match(await world.locator("#flow-node-personalMovements").evaluate(node=>getComputedStyle(node,"::before").clipPath),/^polygon\(24px/);
  assert.equal(await world.locator("#flow-node-officialWorkout").evaluate(node=>getComputedStyle(node,"::before").borderInlineEndWidth),"1px");
  const positions = await modules.evaluateAll(sections => sections.map(section=>{
    const {left,right,top} = section.getBoundingClientRect();
    return {left,right,top};
  }));
  assert.ok(positions.slice(1).every(({left,top},index)=>top === positions[0].top && left > positions[index].right));
  const layout = await world.locator(".process-line").evaluateAll(lines => lines.map(line=>{
    const node = key => document.getElementById("flow-node-"+line.dataset[key]);
    return {
      from:line.dataset.from,to:line.dataset.to,
      fromLevel:Number(node("from").dataset.level),toLevel:Number(node("to").dataset.level),
      kind:line.dataset.kind,
    };
  }));
  assert.ok(layout.filter(edge=>edge.kind==="main").every(edge=>edge.toLevel>edge.fromLevel));
  for (const [decision, outcomes] of [
    ["generated",["preview","planError"]],["done",["save","unfinished"]],
    ["saved",["summary","saveError"]],["afterWorkout",["next","cycleFinish"]],
    ["entitled",["member","officialWorkout"]],["validMeasure",["trendResult","fixMeasure"]],
  ]) {
    const levels = layout.filter(edge=>edge.from===decision && outcomes.includes(edge.to)).map(edge=>edge.toLevel);
    assert.equal(levels.length,2);
    assert.equal(levels[0],levels[1]);
  }
  assert.equal(await world.locator("#board-flows").evaluate(node=>getComputedStyle(node).backgroundColor),"rgba(0, 0, 0, 0)");
  const nodeLinks = await world.locator("a.process-node:not([data-target])").evaluateAll(
    nodes => nodes.map(node => node.hash.slice(1))
  );
  assert.ok(nodeLinks.every(id => known.has(id)));
  const edges = await world.locator(".process-line").evaluateAll(lines => lines.map(line => ({
    ...line.dataset,
    width: parseFloat(getComputedStyle(line).strokeWidth),
    marker: line.getAttribute("marker-end"),
  })));
  assert.ok(edges.every(({width,marker}) => width <= 2 && /^url\(#arrow-[a-z]+-(main|branch|handoff|error)\)$/.test(marker)));
  edges.push(...await world.locator(".process-node[data-target]").evaluateAll(nodes=>nodes.map(node=>({
    from:node.dataset.node,to:node.dataset.target,
  }))));
  const missingTargets = await world.locator(".process-node[data-target]").evaluateAll(nodes =>
    nodes.filter(node=>!document.getElementById("flow-node-"+node.dataset.target)).map(node=>node.hash)
  );
  assert.deepEqual(missingTargets,[]);
  function reaches(start, end) {
    const visited = new Set();
    const remaining = [start];
    while (remaining.length) {
      const node = remaining.pop();
      if (node === end) return true;
      if (visited.has(node)) continue;
      visited.add(node);
      remaining.push(...edges.filter(edge => edge.from === node).map(edge => edge.to));
    }
    return false;
  }
  for (const start of ["intake","discover","calendar"]) {
    assert.ok(reaches(start,"workout"));
    assert.ok(reaches(start,"record"));
  }
  assert.ok(reaches("calendar","updatedDate") && reaches("calendar","trendResult"));
  const exitNode = world.locator('[data-node="exit"]');
  assert.match(await exitNode.innerText(),/丢弃本次数据\s*返回来源页/);
  assert.equal(await exitNode.getAttribute("href"),null);
  assert.ok(edges.some(edge=>edge.from==="unfinished" && edge.to==="exit"));
  assert.ok(edges.some(edge=>edge.from==="save" && edge.to==="workout" && edge.condition==="取消结束"));
  assert.ok(edges.some(edge=>edge.from==="saveError" && edge.to==="resume"));
  assert.ok(edges.some(edge=>edge.from==="actionDetail" && edge.to==="session"));
  assert.ok(edges.some(edge=>edge.from==="previewDay" && edge.to==="preview"));
  assert.ok(reaches("summary","cycleFinish") && reaches("cycleFinish","nextCycle"));
  assert.ok(reaches("home","weekAdvance") && reaches("weekAdvance","newWeekWorkout"));
  assert.ok(reaches("weekAdvance","expiredSession") && reaches("cycleIncomplete","nextAfterIncomplete"));
  assert.deepEqual(edges.filter(edge=>edge.from==="generated").map(edge=>edge.condition),["成功","失败"]);

  const initialPosition = await world.evaluate(node => node.style.transform);
  await page.getByRole("button",{name:"放大画板"}).click();
  assert.notEqual(await world.evaluate(node => node.style.transform),initialPosition);
  const bounds = await viewport.boundingBox();
  await page.mouse.move(8,bounds.y+12);
  await page.mouse.down();
  await page.mouse.move(84,bounds.y+42,{steps:5});
  await page.mouse.up();
  assert.notEqual(await world.evaluate(node => node.style.transform),initialPosition);
  await page.getByRole("button",{name:"全览画板"}).click();
  const overviewPosition = await world.evaluate(node => node.style.transform);
  assert.notEqual(overviewPosition,initialPosition);
  const picker = page.getByRole("combobox",{name:"定位功能模块"});
  await picker.selectOption("plan");
  await page.waitForURL(architecture.href+"#flows/plan");
  const planTarget = world.locator("#flow-node-openPlan");
  await planTarget.click();
  await page.waitForURL(architecture.href+"#flow-node/home");
  await world.locator("#flow-node-home.process-target").waitFor();
  assert.equal(await picker.inputValue(),"home");
  await picker.selectOption("architecture");
  await page.waitForURL(architecture.href+"#architecture");
  await page.locator('.module[href="#group-2"]').click();
  await page.locator(".state-list a").first().waitFor();
  assert.deepEqual(await page.locator(".state-list a").evaluateAll(links =>
    links.slice(0,6).map(link=>link.hash.slice(1))),
  ["P21-09","P21-01","P21-11","P21-21","P21-22","P21-10"]);
  await page.getByRole("link",{name:"全部模块",exact:true}).click();
  await page.locator('.module[href="#group-6"]').click();
  await page.getByRole("heading",{name:"训练中 · 开始训练",level:1}).waitFor();
  assert.equal(await page.locator(".state-list a").filter({hasText:"P07-20"}).count(),0);
  assert.equal(await page.locator(".state-list a").filter({hasText:"P21-01"}).count(),0);
  const coverage = await page.evaluate(() => [...controls].map(([id, items]) => [
    id, items.map(({label,outcomes}) => [label,outcomes.length])
  ]));
  assert.deepEqual(coverage.map(([id])=>id),inventory.map(row=>row.ID));
  assert.ok(coverage.every(([,items])=>items.length && items.every(([label])=>label)));
  for (const id of ["P24-05","P24-06"]) {
    assert.deepEqual(coverage.find(([pageId])=>pageId===id)[1],[["返回",1]]);
  }
  for (const [source,label] of [
    ["P21-01","编辑"],["P21-18","制定下一轮训练计划"],["P21-20","制定下一轮训练计划"],
  ]) {
    await page.goto(architecture.href+"#"+source);
    await page.locator(".phone-place").getByRole("button",{name:label,exact:true}).click();
    await page.locator('.outcomes .target[href="#P20-16?from='+source+'"]').click();
    await page.locator('.outcomes .target[href="#'+source+'"]').waitFor();
    assert.equal(await page.locator(".outcomes .target").count(),1);
  }

  await page.goto(architecture.href+"#P21-10");
  await page.locator(".phone-place .session-movements .movement-main").first().click();
  await page.locator('.outcomes .target[href="#P21-07?from=P21-10"]').click();
  await page.getByRole("heading",{level:1,name:"动作详情",exact:true}).waitFor();
  assert.deepEqual(await page.locator(".outcomes .target").evaluateAll(nodes=>nodes.map(node=>node.hash)),["#P21-10"]);
  for (const source of ["P21-12","P21-08","P21-14","P21-22","P20-17","P22-02"]) {
    await page.goto(architecture.href+"#P21-07?from="+source);
    await page.locator('.outcomes .target[href="#'+source+'"]').waitFor();
    assert.equal(await page.locator(".outcomes .target").count(),1);
  }
  await page.goto(architecture.href+"#P20-17");
  await page.locator(".phone-place .session-movements .movement-action").first().click();
  await page.locator('.outcomes .target[href="#P21-08?previewSwap=1"]').click();
  await page.waitForURL(architecture.href+"#P21-08?previewSwap=1");
  await page.locator(".phone-place").getByRole("button",{name:"返回",exact:true}).click();
  assert.deepEqual(await page.locator(".outcomes .target").evaluateAll(nodes=>nodes.map(node=>node.hash)),["#P20-17"]);
  await page.keyboard.press("Escape");
  await page.locator("#state-inspector").waitFor({state:"hidden"});
  assert.equal(await world.evaluate(node => node.style.transform),initialPosition);
  await page.goto(architecture.href+"#flows/home");
  await world.locator("#flow-node-weekAdvance").click();
  await page.locator('.phone-place [data-session-status="未完成"]').first().click();
  await page.locator('.outcomes .target[href="#P21-22?from=P21-21"]').click();
  await page.locator(".phone-place").getByText("训练周已结束 · 未完成").waitFor();
  assert.equal(await page.locator(".phone-place .session-movements .movement-action").count(),0);
  await page.locator(".phone-place").getByRole("button",{name:"返回",exact:true}).click();
  assert.deepEqual(await page.locator(".outcomes .target").evaluateAll(nodes=>nodes.map(node=>node.hash)),["#P21-21"]);
  await page.keyboard.press("Escape");
  await page.locator("#state-inspector").waitFor({state:"hidden"});
  await page.goto(architecture.href+"#P22-02");
  await page.getByRole("heading",{level:1,name:"官方训练详情"}).waitFor();
  await page.locator(".phone-place").getByRole("button",{name:"开始训练",exact:true}).click();
  assert.deepEqual(await page.locator(".outcomes .target").evaluateAll(nodes=>nodes.map(node=>node.hash)),["#P07-01","#P07-02"]);
  await page.getByRole("link",{name:"打开此交互状态"}).click();
  await page.waitForURL(prototype.href+"#screen-P22-02");
  const frame = page.frameLocator("iframe");
  const appButton = name => frame.getByRole("button",{name,exact:true});
  const note = id => page.locator("#live-note-architecture").waitFor().then(async () =>
    page.waitForFunction(target => document.getElementById("live-note-architecture").hash.split("?")[0] === "#"+target, id)
  );
  const markup = selector => frame.locator(selector);
  const exerciseSource = async source => {
    await note("P21-07");
    assert.equal(await page.locator("#live-note-architecture").evaluate(node=>node.hash),
      "#P21-07?from="+source);
  };
  await markup(".cycle-page").waitFor();
  await page.goto(prototype.href+"#screen-P23-01");
  await note("P23-01");
  const record = markup(".calendar-workout-record").first();
  const firstMovement = record.locator(".recorded-movement").first();
  await firstMovement.locator(".movement-art.main").waitFor();
  assert.equal(await firstMovement.locator("li").count(),3);
  assert.match(await firstMovement.locator("li").nth(1).innerText(),/12 kg\s+12 次/);
  assert.match(await firstMovement.locator("li").nth(2).innerText(),/12 kg\s+10 次/);
  assert.equal(await markup(".calendar-schedule-item, .calendar-record-list").count(),0);
  assert.equal(await appButton("补录训练").evaluate(button=>getComputedStyle(button).backgroundColor),"rgb(26, 26, 26)");
  await appButton("写下今天的训练感受").click();
  const journal = frame.getByRole("dialog",{name:"编辑今日心得"});
  await journal.getByRole("textbox").fill("今天的划船动作更稳了。");
  await journal.getByRole("button",{name:"保存心得"}).click();
  assert.match(await appButton("编辑训练心得").innerText(),/划船动作更稳/);
  await record.locator(".cycle-ex-name").click();
  await note("P10-01");
  await markup(".workout-record .movement-art").first().waitFor();
  await appButton("返回").click();
  await note("P23-01");
  await page.goto(prototype.href+"#screen-P23-06");
  for (const [id,label,section] of [
    ["P24-05","隐私政策","如何管理数据"],
    ["P24-06","用户协议","原型用途"],
  ]) {
    await appButton(label).click();
    await note(id);
    assert.equal(await markup(".cycle-header h2").textContent(),label);
    await frame.getByRole("heading",{name:section,exact:true}).waitFor();
    await appButton("返回").click();
    await note("P23-06");
  }
  const gear = markup(".settings-detail summary");
  const gearCount = await gear.innerText();
  await gear.click();
  const gearChoices = frame.getByRole("group",{name:"可用器械"});
  const firstGear = gearChoices.getByRole("button").first();
  await firstGear.click();
  assert.notEqual(await gear.innerText(),gearCount);
  await firstGear.click();
  assert.equal(await gear.innerText(),gearCount);
  await gear.click();
  await appButton("磅").click();
  assert.equal(await appButton("磅").getAttribute("aria-pressed"),"true");
  await appButton("千克").click();
  await appButton("调整训练偏好").click();
  await note("P20-11");
  await appButton("返回").click();
  await note("P23-06");
  await appButton("默认组间休息").click();
  await note("P24-04");
  await frame.getByRole("combobox",{name:"分钟"}).selectOption("2");
  await appButton("确定").click();
  await note("P23-06");
  assert.match(await appButton("默认组间休息").innerText(),/2:30/);
  await appButton("Liftbod Pro").click();
  await note("P14-01");
  assert.equal(await markup(".pro-placeholder p").textContent(),"暂无内容");
  assert.equal(await markup(".pro-placeholder button").count(),1);
  await appButton("返回").click();
  await note("P23-06");
  await page.goto(prototype.href+"#screen-P20-16");
  await appButton("按次数安排").click();
  await note("P20-19");
  await appButton("固定训练日").click();
  await note("P20-18");
  await markup(".plan-detail-block summary").click();
  await note("P20-21");
  await markup(".plan-detail-block summary").click();
  await note("P20-18");
  await appButton("自定义").click();
  await note("P20-20");
  await frame.getByRole("spinbutton",{name:"训练分钟数"}).fill("5");
  await appButton("生成计划").click();
  await note("P20-23");
  await frame.getByRole("spinbutton",{name:"训练分钟数"}).fill("50");
  await note("P20-20");
  await appButton("返回").click();
  await note("P21-01");
  await page.goto(prototype.href+"#screen-P20-06");
  await note("P20-06");
  assert.deepEqual(await markup(".preview-footer button").allTextContents(),["采用计划"]);
  assert.equal(await appButton("编辑").count(),0);
  await appButton("采用计划").click();
  await note("P21-01");
  await appButton("编辑").click();
  await note("P20-16");
  await appButton("返回").click();
  await note("P21-01");
  for(const id of ["P20-17","P21-14","P21-15","P21-16","P21-17","P21-18","P22-06","P07-13","P23-07","P07-19","P07-20"]) {
    await page.goto(prototype.href+"#screen-"+id);
    await note(id);
  }

  // Does a real click in the timeline reach and return from the documented preview?
  await page.goto(prototype.href+"#screen-P20-06");
  await markup(".plan-topline h1").waitFor();
  assert.doesNotMatch(await markup(".plan-masthead").innerText(),/AI 定制计划/);
  await markup(".plan-day-link").first().click();
  await note("P20-17");
  await markup(".plan-session-summary .session-heatmap").waitFor();
  assert.equal(await appButton("开始训练").count(),0);
  assert.equal(await appButton("完成").count(),0);
  await markup(".session-movements .movement-main").first().click();
  await exerciseSource("P20-17");
  assert.match(await markup(".session-prescription").innerText(),/1 组 × 12 次/);
  await appButton("返回").click();
  await note("P20-17");
  await appButton("返回四周计划").click();
  await note("P20-06");

  // Reuse the same action library, including its filter state and the selected state.
  await page.goto(prototype.href+"#screen-P21-10");
  await markup(".session-movements .movement-main").first().click();
  await exerciseSource("P21-10");
  await appButton("返回").click();
  await note("P21-10");
  await appButton("替换 坐姿绳索划船").click();
  await note("P21-08");
  await appButton("肌群筛选").click();
  await note("P21-15");
  await appButton("关闭面板").click();
  await note("P21-08");
  await frame.getByRole("searchbox",{name:"搜索动作"}).fill("绳索直臂下拉");
  await appButton("绳索直臂下拉").click();
  await note("P21-14");
  await appButton("查看动作：绳索直臂下拉").click();
  await exerciseSource("P21-14");
  await appButton("返回").click();
  await note("P21-14");
  assert.equal(await frame.getByRole("searchbox",{name:"搜索动作"}).inputValue(),"绳索直臂下拉");
  await appButton("确认替换").click();
  await note("P21-10");
  assert.match(await markup(".session-movements, .movement-list").first().textContent(),/绳索直臂下拉/);

  await page.goto(prototype.href+"#screen-P21-12");
  await markup("[data-warmup] .movement-main").click();
  await exerciseSource("P21-12");
  await appButton("返回").click();
  await note("P21-12");
  for (const name of ["热身动作","放松动作"])
    assert.equal(await frame.getByRole("switch",{name,exact:true}).isChecked(),true);

  await page.goto(prototype.href+"#screen-P07-01");
  await appButton("替换动作").click();
  await note("P07-19");
  await appButton("器械筛选").click();
  await note("P07-22");
  await appButton("关闭面板").click();
  await note("P07-19");
  await frame.getByRole("searchbox",{name:"搜索动作"}).fill("绳索直臂下拉");
  await appButton("查看动作：绳索直臂下拉").click();
  await note("P07-23");
  await appButton("返回").click();
  await note("P07-19");
  await appButton("绳索直臂下拉").click();
  await note("P07-20");
  assert.equal(await frame.getByText("仅本次训练",{exact:true}).count(),0);
  assert.equal(await appButton("本次及后续").count(),0);
  await appButton("确认替换").click();
  await note("P07-01");

  const readWorkout = () => markup(".phone").evaluate(()=>window.__FORM__.getState().draft);
  await page.goto(prototype.href+"#screen-P09-07");
  const reps = frame.getByRole("spinbutton",{name:"第1组次数",exact:true});
  await reps.fill("9");
  await appButton("查看动作教程").click();
  await note("P06-08");
  await markup(".exercise-guide").waitFor();
  assert.equal(await markup(".cycle-footer").count(),0);
  assert.ok(!(await readWorkout()));
  await appButton("返回").click();
  await note("P09-07");
  assert.equal(await reps.inputValue(),"9");

  await page.goto(prototype.href+"#screen-P07-01");
  const beforeTutorial = await readWorkout();
  await appButton("查看动作教程").click();
  await note("P06-06");
  await markup(".exercise-guide").waitFor();
  assert.equal(await markup(".cycle-footer").count(),0);
  await markup(".exercise-guide").evaluate((_,elapsed)=>new Promise((resolve,reject)=>{
    const deadline = Date.now() + 5000;
    const check = () => {
      if (window.__FORM__.getState().draft.elapsed > elapsed) resolve();
      else if (Date.now() > deadline) reject(new Error("训练计时未继续"));
      else setTimeout(check,100);
    };
    check();
  }),beforeTutorial.elapsed);
  await appButton("返回").click();
  await note("P07-01");
  assert.deepEqual((await readWorkout()).exercises,beforeTutorial.exercises);

  await page.goto(prototype.href+"#screen-P06-07");
  const beforeSelection = await readWorkout();
  await appButton("选择动作").click();
  await note("P05-07");
  assert.deepEqual((await readWorkout()).exercises,beforeSelection.exercises);
  assert.ok(await frame.getByRole("button",{name:/^加入本次训练/}).isEnabled());

  // Only the active attempt changes until it is saved.
  await page.goto(prototype.href+"#screen-P21-01");
  await note("P21-01");
  const workoutState = () => markup(".phone").evaluate(()=>window.__FORM__.getState());
  const beforeExit = await workoutState();
  await appButton("开始训练").click();
  await appButton("结束训练").click();
  await note("P07-13");
  await appButton("继续训练").click();
  await appButton("替换动作").click();
  await frame.getByRole("searchbox",{name:"搜索动作"}).fill("绳索直臂下拉");
  await appButton("绳索直臂下拉").click();
  await appButton("确认替换").click();
  await note("P07-01");
  const beforeMinimize = await workoutState();
  assert.deepEqual(beforeMinimize.sessions,beforeExit.sessions);
  assert.notEqual(beforeMinimize.draft.exercises[0].id,beforeExit.sessions[0].exercises[0]);
  assert.equal(beforeMinimize.draft.requirements[0].id,beforeMinimize.draft.exercises[0].id);
  assert.match(await markup(".training-exercise-toggle[aria-expanded=true]").innerText(),/绳索直臂下拉/);
  await frame.getByRole("spinbutton",{name:"第1组重量",exact:true}).fill("99");
  await markup(".set-row .check").first().click();
  const attempt = (await workoutState()).draft;
  assert.ok(attempt.exercises.some(exercise=>exercise.sets.some(set=>set.done&&set.weight===99)));
  await appButton("最小化训练，计时继续").click();
  const returnBar = appButton("返回进行中的训练");
  const dockGap = async selector => returnBar.evaluate((button,selector) => {
    const target = button.closest(".phone").querySelector(selector);
    return target.getBoundingClientRect().top - button.getBoundingClientRect().bottom;
  },selector);
  for (const tab of ["训练","日历","发现"]) {
    await appButton(tab).click();
    assert.ok(await dockGap(".nav-bottom") > 0,tab);
  }
  await appButton("查看全身基础训练详情").click();
  assert.equal(await markup(".nav-bottom").count(),0);
  assert.ok(await dockGap(".home-indicator") > 0);
  const barBounds = await returnBar.boundingBox();
  const actionBounds = await appButton("开始训练").boundingBox();
  assert.ok(barBounds.y + barBounds.height < actionBounds.y);
  await returnBar.click();
  let continued = (await workoutState()).draft;
  assert.equal(continued.id,attempt.id);
  assert.deepEqual(continued.exercises,attempt.exercises);
  assert.deepEqual(continued.breakTimer,attempt.breakTimer);
  await appButton("结束训练").click();
  await appButton("继续训练").click();
  continued = (await workoutState()).draft;
  assert.deepEqual(continued.exercises,attempt.exercises);
  await appButton("结束训练").click();
  await note("P07-13");
  const unfinished = frame.getByRole("dialog",{name:"训练未完成"});
  assert.equal(await unfinished.getByRole("button",{name:"结束训练",exact:true}).count(),0);
  await unfinished.getByRole("button",{name:"退出训练",exact:true}).click();
  await note("P21-01");
  assert.equal(await frame.getByRole("dialog").count(),0);
  assert.equal(await markup(".workout-mini-bar,.workout-summary").count(),0);
  const exited = await workoutState();
  assert.equal(exited.draft,null);
  assert.deepEqual(exited.sessions,beforeExit.sessions);
  assert.deepEqual(exited.history,beforeExit.history);
  const starts = markup(".plan-day:has(.plan-primary) .plan-day-link");
  assert.match(await starts.getAttribute("aria-label"),/第 1 天/);
  assert.doesNotMatch(await markup(".plan-timeline").innerText(),/部分完成/);
  await appButton("开始训练").click();
  await note("P07-01");
  const restarted = await markup(".phone").evaluate(()=>window.__FORM__.getState().draft);
  assert.notEqual(restarted.id,attempt.id);
  assert.equal(restarted.breakTimer,undefined);
  assert.deepEqual(restarted.exercises.map(exercise=>exercise.id),beforeExit.sessions[0].exercises);
  assert.ok(restarted.exercises.every(exercise=>exercise.sets.every(set=>!set.done)));
  await appButton("结束训练").click();
  await appButton("退出训练").click();
  await note("P21-01");
  await appButton("日历").click();
  await note("P23-01");
  assert.equal(await markup(".cycle-ex-name").count(),0);
  assert.equal(await markup(".calendar-schedule-item").count(),0);
  assert.equal(await appButton("查看安排").count(),1);

  // A failed save can return to the same workout, or retry once into the summary.
  await page.goto(prototype.href+"#screen-P08-08");
  await note("P08-08");
  const failedSave = await workoutState();
  await frame.getByRole("dialog").getByRole("button",{name:"返回训练",exact:true}).click();
  await appButton("结束训练").click();
  await note("P07-16");
  await appButton("取消").click();
  assert.deepEqual((await workoutState()).draft.exercises,failedSave.draft.exercises);
  await appButton("结束训练").click();
  await frame.getByRole("dialog").getByRole("button",{name:"结束训练",exact:true}).click();
  await note("P08-08");
  assert.equal((await workoutState()).history.length,failedSave.history.length);
  await appButton("重试保存").click();
  await note("P08-01");
  assert.equal((await workoutState()).history.length,failedSave.history.length+1);
  assert.equal((await workoutState()).draft,null);

  // Calendar-origin workouts return to the date the user was viewing.
  await page.goto(prototype.href+"#screen-P23-02");
  await note("P23-02");
  const calendarDate = await markup(".cycle-month [aria-pressed=true]").getAttribute("aria-label");
  await appButton("查看安排").click();
  await note("P23-09");
  await markup(".calendar-schedule-item .cycle-pick").first().click();
  await note("P21-10");
  await appButton("开始训练").click();
  await appButton("结束训练").click();
  await appButton("退出训练").click();
  await note("P23-02");
  assert.equal(await markup(".cycle-month [aria-pressed=true]").getAttribute("aria-label"),calendarDate);
  assert.equal((await workoutState()).draft,null);
  assert.equal((await workoutState()).history.length,0);

  await page.goto(prototype.href+"#screen-P22-01");
  await note("P22-01");
  const discoverFilters = frame.getByRole("group",{name:"官方计划筛选"});
  assert.deepEqual(await discoverFilters.getByRole("button").allTextContents(),
    ["全部推荐","按恢复情况","推","拉","上肢","下肢","全身"]);
  assert.match(await markup(".discover-plan").first().innerText(),/全身基础训练/);
  await appButton("按恢复情况").click();
  assert.match(await markup(".program-filter-note").innerText(),/训练记录暂不足/);
  assert.ok(await markup(".discover-plan").count());
  await appButton("推").click();
  await appButton("查看推类基础训练详情").waitFor();
  assert.equal(await markup(".discover-plan").count(),1);
  await appButton("拉").click();
  await appButton("查看背部拉力训练详情").waitFor();
  assert.equal(await markup(".discover-plan").count(),1);
  await appButton("下肢").click();
  assert.equal(await markup(".discover-plan").count(),1);
  await appButton("查看下肢专项训练详情").click();
  await note("P22-06");
  await markup(".plan-session-summary .session-heatmap").waitFor();
  assert.equal(await appButton("开始训练").count(),0);
  await markup(".session-movements .movement-main").first().click();
  await exerciseSource("P22-06");
  await appButton("返回").click();
  await note("P22-06");
  await appButton("查看 Pro 权益").click();
  await note("P14-01");
  await appButton("返回").click();
  await note("P22-06");
  await appButton("返回").click();
  await note("P22-01");
  assert.equal(await appButton("下肢").getAttribute("aria-pressed"),"true");
  assert.equal(await markup(".discover-plan").count(),1);
  await appButton("我的计划").click();
  await note("P22-08");
  await appButton("官方计划").click();
  await appButton("全部推荐").click();
  await appButton("查看全身基础训练详情").click();
  const officialHeatmap = markup(".plan-session-summary .session-heatmap");
  await officialHeatmap.waitFor();
  assert.match(await officialHeatmap.innerText(),/股四头肌\s*1 组/);
  assert.match(await officialHeatmap.innerText(),/胸大肌\s*1 组/);
  const originalSchedule = (await workoutState()).sessions;
  await appButton("加入我的计划").click();
  await note("P22-09");
  assert.deepEqual(await markup(".cycle-footer button").allTextContents(),["开始训练"]);
  assert.equal(await frame.getByRole("button",{name:/移出我的计划/}).count(),0);
  assert.deepEqual((await workoutState()).savedOfficialPlanIds,["full"]);
  await appButton("返回").click();
  await appButton("我的计划").click();
  await note("P22-07");
  await appButton("查看全身基础训练详情").waitFor();
  await appButton("新建个人计划").click();
  await note("P22-10");
  await frame.getByRole("textbox",{name:"计划名称"}).fill("周末训练");
  await appButton("添加动作").click();
  await note("P22-11");
  assert.match(await appButton("查看动作：杠铃深蹲").locator(".movement-art").evaluate(node=>getComputedStyle(node).backgroundImage),/^url\("data:image\/webp/);
  await appButton("杠铃深蹲").click();
  await note("P22-12");
  await appButton("添加动作 · 1").click();
  await note("P22-13");
  assert.equal(await frame.getByRole("textbox",{name:"计划名称"}).inputValue(),"周末训练");
  await appButton("保存").click();
  await note("P22-07");
  await appButton("查看周末训练详情").click();
  await note("P22-14");
  assert.equal(await markup(".session-movements .movement-art.main").count(),1);
  assert.equal(await markup(".plan-session-summary .session-heatmap").count(),1);
  await appButton("编辑计划").click();
  await note("P22-15");
  await frame.getByRole("textbox",{name:"计划名称"}).fill("周六训练");
  await appButton("保存").click();
  await note("P22-14");
  await appButton("返回").click();
  await appButton("查看周六训练详情").waitFor();
  const officialPlanCard = markup(".discover-official-plan");
  const personalPlanCard = markup(".discover-personal-plan");
  await officialPlanCard.getByRole("button",{name:"开始训练",exact:true}).click();
  await note("P07-01");
  assert.equal((await workoutState()).draft.source,"官方计划");
  assert.equal((await workoutState()).draft.cycleId,null);
  await appButton("结束训练").click();
  await appButton("退出训练").click();
  await note("P22-07");
  assert.equal(await personalPlanCard.locator(".cycle-movement-strip .movement-art").count(),1);
  await personalPlanCard.getByRole("button",{name:"开始训练",exact:true}).click();
  await appButton("结束训练").waitFor();
  assert.deepEqual((await workoutState()).draft.exercises.map(exercise=>exercise.id),["squat"]);
  await appButton("结束训练").click();
  await appButton("退出训练").click();
  await note("P22-07");
  await appButton("周六训练的更多操作").click();
  await note("P22-18");
  assert.deepEqual(await personalPlanCard.locator(".discover-plan-actions button").allTextContents(),["编辑计划","删除计划"]);
  assert.equal(await markup(".sheet-shade").count(),0);
  await page.keyboard.press("Escape");
  await note("P22-07");
  await appButton("周六训练的更多操作").click();
  await note("P22-18");
  await markup(".discover-header").click({position:{x:250,y:15}});
  await note("P22-07");
  await appButton("周六训练的更多操作").click();
  await note("P22-18");
  await appButton("删除计划").click();
  await note("P22-16");
  await markup(".sheet .btn.secondary").click();
  await note("P22-07");
  await appButton("全身基础训练的更多操作").click();
  await note("P22-17");
  assert.deepEqual(await officialPlanCard.locator(".discover-plan-actions button").allTextContents(),["移出我的计划"]);
  assert.equal(await markup(".sheet-shade").count(),0);
  await appButton("移出我的计划").click();
  await note("P22-07");
  assert.equal(await appButton("查看全身基础训练详情").count(),0);
  assert.deepEqual((await workoutState()).sessions,originalSchedule);
  assert.equal((await workoutState()).plans[0].name,"周六训练");

  await page.goto(prototype.href+"#screen-P21-01");
  await note("P21-01");
  const originalPlan = await workoutState();
  assert.equal(await frame.getByRole("button",{name:/^(我的训练|随时练)$/}).count(),0);
  await appButton("发现").click();
  await note("P22-01");
  await appButton("查看全身基础训练详情").click();
  await note("P22-02");
  await appButton("开始训练").click();
  await note("P07-01");
  const draft = (await workoutState()).draft;
  assert.equal(draft.source,"官方计划");
  assert.equal(draft.cycleId,null);
  assert.equal(draft.occurrenceId,undefined);
  await appButton("结束训练").click();
  await note("P07-13");
  await appButton("退出训练").click();
  await note("P22-02");
  assert.deepEqual((await workoutState()).history,originalPlan.history);
  await appButton("开始训练").click();
  await note("P07-01");
  const exerciseHeads = markup(".training-exercise-toggle");
  for (const head of await exerciseHeads.all()) {
    if (await appButton("跳过").count()) await appButton("跳过").click();
    if (await appButton("开始下一组").count()) await appButton("开始下一组").click();
    if (await head.getAttribute("aria-expanded") !== "true") await head.click();
    await appButton("完成第1组").click();
  }
  await appButton("结束训练").click();
  await note("P07-16");
  await frame.getByRole("dialog").getByRole("button",{name:"结束训练",exact:true}).click();
  await note("P08-01");
  await appButton("返回日历").click();
  await note("P23-01");
  const savedOfficial = await workoutState();
  assert.deepEqual(savedOfficial.sessions,originalPlan.sessions);
  assert.deepEqual(savedOfficial.cycle,originalPlan.cycle);
  assert.deepEqual(savedOfficial.cycles,originalPlan.cycles);
  assert.equal(savedOfficial.history.length,originalPlan.history.length+1);
  assert.equal(savedOfficial.history.at(-1).planId,"full");
  assert.equal(savedOfficial.history.at(-1).date,draft.date);
  assert.equal(savedOfficial.history.at(-1).source,"官方计划");
  await frame.getByText("训练记录",{exact:true}).waitFor();
  assert.equal(await markup(".calendar-schedule-item").count(),0);
  assert.equal(await appButton("查看安排").count(),1);

  await page.goto(prototype.href+"#screen-P21-11");
  await note("P21-11");
  assert.equal(await markup('.lb-plan-marker[data-state="complete"] svg').count(),1);
  const markers = await markup(".plan-days").first().locator(".lb-plan-marker").evaluateAll(nodes =>
    nodes.map(node => {
      const {width,height,backgroundColor,borderTopColor} = getComputedStyle(node);
      return [node.dataset.state,width,height,backgroundColor,borderTopColor];
    }));
  assert.deepEqual(markers,[
    ["complete","20px","20px","rgb(26, 26, 26)","rgb(26, 26, 26)"],
    ["current","20px","20px","rgb(255, 255, 255)","rgb(26, 26, 26)"],
    ["upcoming","20px","20px","rgba(0, 0, 0, 0)","rgb(215, 215, 215)"],
  ]);
  const links = await markup(".plan-days").first().locator("li.plan-day").evaluateAll(days =>
    days.slice(1).map((day,index) => [getComputedStyle(days[index],"::after").borderLeftColor,
      getComputedStyle(day,"::before").borderLeftColor]));
  assert.deepEqual(links,[["rgb(218, 218, 218)","rgb(218, 218, 218)"],
    ["rgb(218, 218, 218)","rgb(218, 218, 218)"]]);
  assert.equal(await markup(".plan-day-heading .plan-status-complete").textContent(),"已完成");
  assert.equal(await markup(".first-session .plan-day-link").first().getAttribute("aria-label").then(label=>label.startsWith("查看第 2 天")),true);
  await page.goto(prototype.href+"#screen-P23-08");
  await note("P23-08");
  const annualHistory = (await workoutState()).history;
  await appButton("查看本轮打卡").click();
  await note("P21-18");
  const completionHeader = markup(".plan-masthead");
  assert.equal(await completionHeader.locator("h1").innerText(),"全身 增肌");
  assert.deepEqual(await completionHeader.locator("p span").allTextContents(),["4 周","共训练 12/12 次"]);
  assert.equal(await completionHeader.getByRole("button",{name:"编辑",exact:true}).count(),0);
  const completion = markup(".cycle-completion");
  await completion.getByRole("heading",{name:"你做到了！"}).waitFor();
  assert.equal(await markup(".plan-week, .plan-day-link").count(),0);
  assert.deepEqual(await completion.locator(".cycle-completion-card h3").allTextContents(), [
    "本轮训练数据","练过的动作","这轮练起来怎么样？","结训体重 选填",
  ]);
  const nextPlan = appButton("制定下一轮训练计划");
  const completionFooter = markup(".cycle-footer-floating");
  assert.deepEqual(await completionFooter.getByRole("button").allTextContents(),["制定下一轮训练计划"]);
  assert.deepEqual(await completionFooter.evaluate(node=>{
    const style=getComputedStyle(node);
    return [style.backgroundColor,style.borderTopWidth,style.boxShadow,style.backdropFilter,style.pointerEvents];
  }),["rgba(0, 0, 0, 0)","0px","none","none","none"]);
  const nextPlanBounds = await nextPlan.boundingBox();
  const tabBounds = await markup(".nav-bottom").boundingBox();
  assert.ok(nextPlanBounds.y + nextPlanBounds.height < tabBounds.y);
  const scrollGap = await completionFooter.evaluate(node => {
    const footer = node.getBoundingClientRect();
    const hit = document.elementFromPoint(footer.left + 2, footer.bottom - 4);
    return hit?.closest(".screen") === node.parentElement && !node.contains(hit);
  });
  assert.equal(scrollGap,true);
  const headerBounds = await completionHeader.boundingBox();
  await markup(".phone > .screen").evaluate(node => { node.scrollTop = node.scrollHeight; });
  assert.deepEqual(await completionHeader.boundingBox(),headerBounds);
  assert.deepEqual(await nextPlan.boundingBox(),nextPlanBounds);
  const fullProgress = completion.getByRole("progressbar",{name:"打卡天数"});
  assert.equal(await fullProgress.getAttribute("aria-valuenow"),"12");
  assert.equal(await fullProgress.getAttribute("aria-valuemax"),"12");
  assert.match(await completion.innerText(),/12 \/ 12 场/);
  assert.doesNotMatch(await completion.innerText(),/首练|末练/);
  await appButton("刚刚好").click();
  await note("P21-24");
  const cycleJournal = frame.getByRole("textbox",{name:"本轮训练心得"});
  await cycleJournal.fill("这一轮练得更稳。");
  await note("P21-26");
  await nextPlan.click();
  await note("P20-16");
  assert.equal(await appButton("增肌").getAttribute("aria-pressed"),"true");
  assert.equal(await appButton("提升力量").getAttribute("aria-pressed"),"false");
  await appButton("返回").click();
  await note("P21-26");
  assert.equal(await appButton("刚刚好").getAttribute("aria-pressed"),"true");
  assert.equal(await cycleJournal.inputValue(),"这一轮练得更稳。");
  const cycleWeight = completion.getByRole("region",{name:/结训体重/});
  const weightInput = cycleWeight.getByRole("spinbutton",{name:"结训体重（kg）"});
  const saveWeight = cycleWeight.getByRole("button",{name:"保存",exact:true});
  assert.equal(await saveWeight.isDisabled(),true);
  await weightInput.fill("19");
  await note("P21-27");
  await saveWeight.click();
  await note("P21-28");
  assert.match(await cycleWeight.getByRole("alert").innerText(),/20.*400 kg/);
  assert.deepEqual((await workoutState()).measurements.filter(item=>item.metric==="体重").map(item=>item.value),[60]);
  await weightInput.fill("61.2");
  await saveWeight.click();
  await note("P21-29");
  assert.match(await cycleWeight.innerText(),/起点\s+60 kg\s+结训\s+61\.2 kg\s+变化\s+\+1\.2 kg/);
  assert.equal(await cycleWeight.getByRole("spinbutton").count(),0);
  const editClosing = cycleWeight.getByRole("button",{name:"编辑结训体重"});
  const editBaseline = cycleWeight.getByRole("button",{name:"编辑起点体重"});
  await editClosing.click();
  await note("P21-31");
  assert.equal(await weightInput.inputValue(),"61.2");
  await weightInput.fill("19");
  await saveWeight.click();
  await note("P21-32");
  await weightInput.fill("60.8");
  await weightInput.press("Enter");
  await note("P21-29");
  assert.match(await cycleWeight.innerText(),/变化\s+\+0\.8 kg/);
  assert.equal(await cycleWeight.getByRole("spinbutton").count(),0);
  await editBaseline.click();
  await note("P21-30");
  const baselineInput = cycleWeight.getByRole("spinbutton",{name:"起点体重（kg）"});
  assert.equal(await baselineInput.inputValue(),"60");
  await baselineInput.fill("62");
  await cycleWeight.getByRole("button",{name:"取消",exact:true}).click();
  assert.match(await cycleWeight.innerText(),/起点\s+60 kg/);
  await editBaseline.click();
  await baselineInput.fill("59.5");
  await saveWeight.click();
  assert.match(await cycleWeight.innerText(),/起点\s+59\.5 kg\s+结训\s+60\.8 kg\s+变化\s+\+1\.3 kg/);
  assert.equal(await cycleWeight.getByRole("spinbutton").count(),0);
  assert.equal(await frame.getByRole("heading",{name:"记录身体指标"}).count(),0);
  await nextPlan.click();
  await note("P20-16");
  await appButton("腿").click();
  await appButton("生成计划").click();
  await note("P20-06");
  await appButton("采用计划").click();
  await note("P21-01");
  const adopted = await markup(".phone").evaluate(()=>window.__FORM__.getState());
  assert.deepEqual(adopted.history,annualHistory);
  assert.equal(adopted.cyclesAI.length,2);
  assert.deepEqual(adopted.preferences.focus,["腿"]);
  const [baseline,closing] = adopted.measurements.filter(item=>item.metric==="体重").sort((a,b) => a.date.localeCompare(b.date));
  assert.deepEqual([baseline.value,closing.value],[59.5,60.8]);
  assert.equal(baseline.cycleStarts,undefined);
  assert.equal(closing.cycleStarts.length,1);
  await page.goto(prototype.href+"#screen-P21-20");
  await note("P21-20");
  await completion.getByRole("heading",{name:"每一次都算数"}).waitFor();
  assert.equal(await fullProgress.getAttribute("aria-valuenow"),"9");
  assert.equal(await fullProgress.getAttribute("aria-valuemax"),"12");
  await weightInput.fill("59.5");
  await saveWeight.click();
  await note("P21-20");
  assert.match(await cycleWeight.innerText(),/变化\s+-0\.5 kg/);
  assert.equal(await markup(".plan-day-link").count(),0);
  const strip = completion.locator(".cycle-movement-strip");
  const provided = await workoutState();
  assert.equal(await strip.getByRole("listitem").count(),new Set(provided.history.flatMap(record=>record.exercises.map(exercise=>exercise.id))).size);
  assert.ok(await strip.evaluate(node=>node.scrollWidth>node.clientWidth));
  await strip.evaluate(node=>node.scrollIntoView({block:"center"}));
  const stripBounds = await strip.boundingBox();
  const stripY = stripBounds.y + stripBounds.height / 2;
  await page.mouse.move(stripBounds.x + stripBounds.width - 16, stripY);
  await page.mouse.down();
  await page.mouse.move(stripBounds.x + 16, stripY, {steps:8});
  await page.mouse.up();
  assert.ok(await strip.evaluate(node=>node.scrollLeft)>0);
  await appButton("偏难").click();
  await cycleJournal.fill("下轮让每周安排更灵活。");
  assert.deepEqual(await completionFooter.getByRole("button").allTextContents(),["制定下一轮训练计划"]);
  await nextPlan.click();
  await note("P20-16");
  await appButton("返回").click();
  await note("P21-20");
  assert.match(await completion.innerText(),/3 个训练日未完成/);
  assert.doesNotMatch(await completion.innerText(),/补练/);
  assert.deepEqual((await workoutState()).history,provided.history);
  assert.equal(await appButton("偏难").getAttribute("aria-pressed"),"true");
  assert.equal(await cycleJournal.inputValue(),"下轮让每周安排更灵活。");

  await page.goto(prototype.href+"#screen-P21-21");
  await note("P21-21");
  const weekReview = await workoutState();
  assert.match(await markup(".plan-week-reminder").innerText(),/上周有 2 场未完成/);
  const missedRow = markup('.plan-day-link[data-session-status="未完成"]').first();
  await missedRow.click();
  await note("P21-22");
  assert.equal(await appButton("开始训练").count(),0);
  await markup(".session-movements .movement-main").first().click();
  await exerciseSource("P21-22");
  await appButton("返回").click();
  await note("P21-22");
  await appButton("返回").click();
  await note("P21-21");
  await appButton("日历").click();
  const missedDate = weekReview.sessions[1].date;
  if (missedDate.slice(0,7) !== weekReview.sessions[3].date.slice(0,7))
    await appButton("上个月").click();
  await appButton(missedDate).click();
  await appButton("查看安排").click();
  await note("P23-09");
  assert.equal(await markup(".calendar-schedule-move").count(),0);
  await markup('.cycle-pick[data-session-status="未完成"]').click();
  await note("P21-22");
  assert.equal(await appButton("开始训练").count(),0);
  await appButton("返回").click();
  await appButton("训练").click();
  await appButton("开始训练").click();
  await note("P07-02");
  assert.equal((await workoutState()).draft.occurrenceId,weekReview.sessions[3].id);
  await appButton("结束训练").click();
  await appButton("退出训练").click();
  await note("P21-21");
  assert.deepEqual((await workoutState()).history,weekReview.history);
  const mobile = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await mobile.goto(architecture.href);
  assert.equal(await mobile.locator("#board-architecture .module").count(),8);
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  await mobile.locator('.module[href="#group-2"]').click();
  await mobile.getByRole("heading",{level:1,name:"训练首页 · 暂无生效计划"}).waitFor();
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  await mobile.getByRole("link",{name:"关闭详情"}).click();
  await mobile.goto(architecture.href+"#flows/workout");
  await mobile.getByRole("heading",{name:"总功能流程图",exact:true}).waitFor();
  assert.equal(await mobile.getByRole("combobox",{name:"定位功能模块"}).inputValue(),"workout");
  assert.equal(await mobile.locator(".diagram-world > .board-section").count(),2);
  assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
  await mobile.close();
  assert.deepEqual(errors,[]);
  console.log(`功能架构图与原型同步。验证 ${coverage.length} 个状态、${coverage.reduce((sum,[,items])=>sum+items.length,0)} 项控件及关键实走分支。`);
} finally {
  await browser.close();
}
