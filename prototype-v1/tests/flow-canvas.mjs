import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1460, height: 970 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  page.setDefaultTimeout(25000);
  const screen = (id) => page.locator("#screen-" + id);
  const jump = (id) =>
    page.locator('#page-map [data-screen-id="' + id + '"]').click();
  const wires = page.locator("#flow-wires g[data-source]");
  const path = async (target) => {
    await page.waitForFunction(
      (id) => document.querySelector('#flow-wires g[data-target="' + id + '"]'),
      target,
    );
  };
  const world = page.locator("#flow-world"),
    transform = () => world.evaluate((n) => n.style.transform);
  const scope = page.locator("#flow-scope");
  const noWires = () => page.waitForFunction(() => !document.querySelector("#flow-wires g[data-source]"));
  await page.goto(new URL("../全部页面.html", import.meta.url).href);
  assert.equal(await scope.inputValue(),"selection");
  await noWires();
  await page.evaluate(() => localStorage.setItem("liftbod.flow.v5",JSON.stringify({
    wires:true,all:true,links:{},positions:{"P20-11":[140,100]},
  })));
  await page.reload();
  assert.equal(await scope.inputValue(),"selection");
  await noWires();
  const inventory = JSON.parse(
    await readFile(new URL("../app/inventory.json", import.meta.url), "utf8"),
  );
  const expected = inventory.filter(row=>!row.画板归并至);
  const allCardsFit = () => page.evaluate(() => {
    const viewport = document.querySelector("#flow-viewport").getBoundingClientRect();
    return [...document.querySelectorAll("#flow-world .screen-card")].every(card => {
      const box = card.getBoundingClientRect();
      return box.left >= viewport.left && box.right <= viewport.right &&
        box.top >= viewport.top && box.bottom <= viewport.bottom;
    });
  });
  assert.equal(await allCardsFit(),true);
  await screen("P22-01").getByRole("button",{name:"查看全身基础训练详情",exact:true}).click();
  await path("P22-02");
  assert.ok((await wires.evaluateAll(edges=>edges.length > 0 && edges.every(edge => edge.dataset.source.startsWith("P22-01:")) )));
  assert.match(await page.locator(".flow-note").innerText(),/查看全身基础训练详情/);
  await page.keyboard.press("Escape");
  await noWires();
  await page.locator("#flow-fit").click();
  await noWires();
  assert.equal(
    await page.locator("#flow-world .screen-card").count(),
    expected.length,
  );
  for (const row of inventory.filter(row=>row.画板共用界面)) {
    assert.equal(await screen(row.ID).count(),0,row.ID);
    const shared = screen(row.画板归并至);
    const link = shared.locator('a[href$="#state=' + row.ID + '"]');
    assert.equal(await link.textContent(),row.画板状态入口 || row.画板组件.label);
  }
  await scope.selectOption("main");
  await path("P21-07");
  assert.equal(await page.locator('#flow-wires g[data-source^="P09-07:"][data-target="P21-07"]').count(),1);
  assert.equal(await page.locator('#flow-wires g[data-source^="P07-01:"][data-target="P21-08"]').count(),1);
  const notes = page.locator("#flow-world .screen-card > .info");
  assert.deepEqual(await notes.locator(".state-summary").allTextContents(),expected.map(row=>row.画板摘要));
  assert.equal(await notes.locator("dl, h2, h3").count(),0);
  assert.equal(await notes.locator(".state-link[aria-label] > svg").count(),expected.length);
  assert.ok(await notes.evaluateAll(items=>items.every(note=>note.offsetHeight<=56)));
  const components = page.locator("#flow-world .component-fragment");
  assert.equal(await components.count(),inventory.filter(row=>row.画板组件).length);
  assert.ok(await components.evaluateAll(items=>items.every(item=>item.shadowRoot.querySelector(".component-preview").textContent.trim())));
  const layout = await page.evaluate(() => {
    const groups = [...document.querySelectorAll("#flow-world .journey")].map(group => {
      const cards = [...group.querySelectorAll(".screen-card")];
      const rows = new Map();
      for (const card of cards) {
        rows.set(card.offsetTop, (rows.get(card.offsetTop) || 0) + 1);
      }
      return {
        name: group.querySelector("h2").textContent,
        ids: cards.map(card => card.id.slice(7)),
        rows: [...rows.values()],
      };
    });
    return { groups, sidebar: [...document.querySelectorAll("#page-map h2")].map(h => h.textContent) };
  });
  const categories = ["AI 定制计划", "训练 Tab", "训练中", "发现", "日历", "设置", "会员"];
  assert.deepEqual(layout.sidebar, categories);
  assert.deepEqual(layout.groups.map(group => group.name), categories);
  assert.equal(await page.locator("#flow-world .journey").first().evaluate(el=>getComputedStyle(el).marginBottom),"240px");
  assert.equal(await page.locator("#flow-world .board").first().evaluate(el=>getComputedStyle(el).rowGap),"160px");
  for (const {name, ids, rows} of layout.groups) {
    const expectedRows = name === "训练 Tab" ? [12, 6] : Array.from({length: Math.ceil(ids.length / 15)},
      (_, index) => Math.min(15, ids.length - index * 15));
    assert.deepEqual(rows, expectedRows, name);
  }
  console.log("各分组每行页面数", layout.groups.map(({name, rows}) => [name, rows]));
  assert.deepEqual(layout.groups.flatMap(group => group.ids), expected.map(row => row.ID));
  assert.deepEqual(layout.groups[1].ids.slice(0, 6),
    ["P21-09","P21-01","P21-11","P21-21","P21-22","P21-10"]);
  const checkOrder = (group, milestones) => {
    const positions = milestones.map(id => layout.groups[group].ids.indexOf(id));
    assert.ok(positions.every((position, i) => position >= 0 && (i === 0 || position > positions[i - 1])), milestones.join(" → "));
  };
  checkOrder(0,["P20-11","P20-15","P20-10","P20-06","P20-17"]);
  assert.deepEqual(await screen("P20-06").locator(".preview-footer button").allTextContents(),["采用计划"]);
  assert.equal(await screen("P20-06").getByRole("button",{name:"编辑",exact:true}).count(),0);
  checkOrder(1,["P21-09","P21-01","P21-10","P21-08","P21-14","P21-18","P21-20","P21-29","P20-16","P20-19","P20-21"]);
  checkOrder(2,["P07-01","P07-03","P07-18","P07-16","P08-08","P08-07","P08-01"]);
  const workout = screen("P07-01").locator(".source-preview");
  assert.equal(await workout.getByRole("heading",{name:"记录训练"}).count(),1);
  assert.equal(await workout.locator(".workout-movement-image").count(),2);
  assert.equal(await workout.locator("[data-warmup] .workout-movement-art .session-anatomy").count(),1);
  assert.equal(await workout.locator('.workout-movement-art [data-icon="workout"]').count(),0);
  checkOrder(3,["P22-01","P22-02","P22-07","P22-17","P22-18","P22-08","P22-10","P22-12","P22-13","P22-15","P22-19","P22-16"]);
  for (const [id, activeTab] of [["P22-01","官方计划"],["P22-07","我的计划"],["P22-08","我的计划"]]) {
    const preview = screen(id).locator(".source-preview");
    const tabs = preview.getByRole("group",{name:"发现内容"});
    assert.equal(await preview.locator(".discover-header h2").count(),0);
    assert.equal(await tabs.getByRole("button",{pressed:true}).textContent(),activeTab);
    const size = tab => tab.evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
    assert.ok(await size(tabs.getByRole("button",{pressed:true})) >
      await size(tabs.getByRole("button",{pressed:false})));
    const footer = preview.locator(".cycle-footer-floating");
    if (id === "P22-01") assert.equal(await footer.count(),0);
    else {
      assert.equal(await footer.evaluate(el=>getComputedStyle(el).backgroundColor),"rgba(0, 0, 0, 0)");
      const create = await footer.getByRole("button",{name:"新建个人计划",exact:true}).boundingBox();
      const nav = await preview.locator(".nav-bottom").boundingBox();
      assert.ok(create.y + create.height < nav.y);
    }
  }
  await screen("P22-02").locator(".source-preview .plan-session-summary .session-heatmap").waitFor();
  assert.equal(await screen("P22-14").count(),0);
  assert.equal(await screen("P22-02").locator('[data-component-id="P22-14"] .cycle-header .btn').textContent(),"编辑计划");
  const squatThumb = screen("P22-12").getByRole("button",{name:"查看动作：杠铃深蹲",exact:true}).locator(".movement-art");
  assert.match(await squatThumb.evaluate(node=>getComputedStyle(node).backgroundImage),/^url\("data:image\/webp/);
  assert.equal(await screen("P22-12").locator('.source-preview .exercise-result-toggle[aria-pressed="true"]').count(),3);
  assert.equal(await screen("P22-10").locator(".component-fragment").count(),0);
  for (const id of ["P22-13","P22-15"]) {
    const editor = screen(id).locator(".source-preview");
    assert.equal(await editor.getByRole("textbox",{name:"计划名称"}).inputValue(),"周末上肢训练");
    assert.equal(await editor.locator(".editor-exercise-grid .movement-art").count(),3);
    assert.equal(await editor.locator('.editor-remove-action [data-icon="close"]').count(),3);
    const card = editor.locator('.editor-exercise-card').first();
    const remove = card.getByRole('button',{name:'移除动作：杠铃卧推',exact:true});
    const thumbnail = await card.locator('.ex-icon').boundingBox();
    const cross = await remove.locator('[data-icon="close"]').boundingBox();
    assert.ok(cross.x > thumbnail.x + thumbnail.width / 2 && cross.x + cross.width <= thumbnail.x + thumbnail.width);
    assert.ok(cross.y >= thumbnail.y && cross.y + cross.height < thumbnail.y + thumbnail.height / 2);
    await editor.getByRole("button",{name:"保存",exact:true}).waitFor();
    await editor.getByRole("button",{name:"开始训练",exact:true}).waitFor();
  }
  const deletePlan = await screen("P22-15").getByRole("button",{name:"删除计划",exact:true}).boundingBox();
  const editorFooter = await screen("P22-15").locator(".source-preview .editor-footer").boundingBox();
  assert.ok(deletePlan.y + deletePlan.height <= editorFooter.y);
  const sorting = screen("P22-19").locator(".source-preview");
  assert.deepEqual(await sorting.locator(".editor-sort-index").allTextContents(),["1","2","3"]);
  assert.equal(await sorting.locator('.personal-sort-handle [data-icon="handle"]').count(),3);
  const deleteDialog = screen("P22-16").getByRole("dialog",{name:"删除个人计划？"});
  assert.match(await deleteDialog.innerText(),/周末上肢训练/);
  assert.deepEqual(await deleteDialog.getByRole("button").allTextContents(),["取消","确认删除"]);
  assert.equal(await screen("P22-02").locator('[data-component-id="P22-06"] .btn').textContent(),"查看 Pro 权益");
  const joinedPlanButton = screen("P22-02").locator('[data-component-id="P22-09"] .btn');
  assert.equal((await joinedPlanButton.textContent()).trim(),"开始训练");
  assert.equal(await joinedPlanButton.isEnabled(),true);
  for (const [id, action] of [["P22-17","remove"],["P22-18","delete"]]) {
    const preview = screen(id).locator(".source-preview");
    const menu = preview.locator(".discover-plan-actions");
    await menu.locator(".discover-plan-" + action).waitFor();
    assert.equal(await preview.locator(".sheet-shade").count(),0);
    const trigger = await preview.locator('.discover-plan-more[aria-expanded="true"]').boundingBox();
    const popup = await menu.boundingBox();
    assert.ok(Math.abs((popup.x + popup.width) - (trigger.x + trigger.width)) < 1);
    assert.ok(Math.abs(popup.y - (trigger.y + trigger.height)) < 8);
  }
  checkOrder(4,["P23-01","P23-07","P23-04","P23-08","P23-02","P23-09","P21-04","P21-17","P09-14","P09-07","P10-01","P10-02","P10-03","P23-05"]);
  for (const [id,period,section] of [
    ["P23-01","月","日历"],["P23-07","年","日历"],["P23-04","月","统计"],["P23-08","年","统计"],
  ]) {
    const preview = screen(id).locator(".source-preview");
    const periods = preview.getByRole("group",{name:"日历周期"});
    const sections = preview.getByRole("group",{name:"日历内容"});
    assert.deepEqual(await periods.getByRole("button").allTextContents(),["月","年"]);
    assert.deepEqual(await sections.getByRole("button").allTextContents(),["日历","统计"]);
    assert.equal(await periods.getByRole("button",{pressed:true}).textContent(),period);
    assert.equal(await sections.getByRole("button",{pressed:true}).textContent(),section);
    assert.equal(await preview.locator(".calendar-trends").count(),section === "统计" ? 1 : 0);
    if (section === "统计") assert.ok(await preview.locator(".calendar-chart-path").count() >= 2);
    await preview.getByRole("button",{name:"偏好与设置",exact:true}).waitFor();
  }
  checkOrder(5,["P23-06","P24-02","P24-03","P24-04","P24-05","P24-06"]);
  checkOrder(6,["P14-01"]);
  assert.equal(await screen("P14-01").locator(".pro-placeholder p").textContent(),"暂无内容");
  const comparisonRows = await page.evaluate(() => ["本轮打卡","计划设置"].map(family =>
    SCREENS.filter(item => item.family === family && !item.mergedInto).map(item => {
      const card = document.getElementById("screen-" + item.id);
      return [card.offsetTop, card.offsetLeft, card.offsetWidth];
    })));
  for (const row of comparisonRows) {
    assert.equal(new Set(row.map(card => card[0])).size,1);
    assert.ok(row.slice(1).every((card, index) => card[1] - row[index][1] - row[index][2] === 68));
  }
  const savedWeight = screen("P21-29").locator(".cycle-weight-card");
  assert.deepEqual(await savedWeight.locator(".cycle-weight-value span").allTextContents(),["60 kg","56 kg"]);
  assert.equal(await savedWeight.locator(".cycle-weight-form").count(),0);
  await page.waitForFunction(() => {
    const preview = document.querySelector('[data-preview-id="P21-29"]');
    return preview.shadowRoot.querySelector(".screen").scrollTop > 0;
  });
  assert.match(await screen("P21-29").locator(".source-preview .cycle-feedback-difficulty [aria-pressed=true]").innerText(),/刚刚好/);
  assert.ok(await screen("P21-29").locator(".source-preview textarea").inputValue());
  for (const id of ["P20-16","P20-19","P20-21","P21-18","P21-29"]) {
    assert.equal(await screen(id).locator(".component-examples").count(),0,id);
  }
  assert.equal(await screen("P20-19").getByRole("button",{name:"4 次",pressed:true}).count(),1);
  assert.equal(await screen("P20-19").getByRole("spinbutton",{name:"训练分钟数"}).inputValue(),"50");
  assert.deepEqual(await screen("P20-21").locator(".plan-detail-block[open] input").evaluateAll(inputs=>inputs.map(input=>input.value)),["40","50"]);
  assert.deepEqual(await screen("P20-21").locator(".related-states a").allTextContents(),["未选训练日","重点部位达到上限"]);
  assert.ok(["P20-07","P20-06","P20-17"].every(id => layout.groups[0].ids.includes(id)));
  assert.ok(["P21-08","P21-14"].every(id => layout.groups[1].ids.includes(id)));
  assert.ok(["P07-01","P07-17","P07-13","P08-01"].every(id => layout.groups[2].ids.includes(id)));
  assert.ok(["P21-04","P09-06","P10-01","P23-04"].every(id => layout.groups[4].ids.includes(id)));
  const audit = await page.evaluate(() => {
    const ids = new Set(SCREENS.map((s) => s.id)),
      bad = [],
      missing = [],
      unknown = new Set();
    let count = 0;
    for (const h of document.querySelectorAll("[data-preview-id]")) {
      const id = h.dataset.previewId;
      const controls = h.shadowRoot.querySelectorAll(reviewControlSelector);
      for (const n of controls) {
        count++;
        if (!n.hasAttribute("data-port")) missing.push(id);
        const label = (
          n.getAttribute("aria-label") ||
          n.placeholder ||
          n.textContent ||
          n.type ||
          ""
        )
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 55);
        for (const d of reviewDestinations(id, n, label)) {
          if (!d.action && !ids.has(d.page)) bad.push([id, label, d]);
          if (d.action === label && label) unknown.add(label.slice(0, 18));
        }
      }
    }
    return { bad, missing, count, unknown: [...unknown].slice(0, 30) };
  });
  console.log("控件检查", audit);
  assert.deepEqual(audit.missing, []);
  assert.deepEqual(audit.bad, []);
  await scope.selectOption("selection");
  await noWires();
  await page.screenshot({ path: "evidence/V2-无限画板.png" });
  await scope.selectOption("main");
  await path("P20-12");
  const mainRouteCount = await wires.count();
  await page.locator("#flow-scope").selectOption("all");
  await page.waitForFunction(
    count => document.querySelectorAll("#flow-wires g[data-source]").length > count,
    mainRouteCount,
  );
  const allRouteCount = await wires.count();
  console.log("全部跳转", allRouteCount);
  await page.locator("#flow-scope").selectOption("main");
  await page.waitForFunction(
    count => document.querySelectorAll("#flow-wires g[data-source]").length < count,
    allRouteCount,
  );
  await page.locator("#flow-fit").click();
  await path("P21-20");
  assert.equal(await wires.and(page.locator('[data-source^="P20-16:"][data-target="P21-20"]')).count(),0);
  await page.locator("#flow-reset").click();
  await path("P20-12");
  const header = screen("P20-11").locator(".title"),
    before = await header.boundingBox();
  const gridPosition = await transform();
  assert.equal(await screen("P20-11").evaluate(el=>el.style.transform),"");
  await page.mouse.move(before.x + 80, before.y + 8);
  await page.mouse.down();
  await page.mouse.move(before.x + 140, before.y + 15, { steps: 5 });
  await page.mouse.up();
  assert.deepEqual(await header.boundingBox(),before);
  assert.equal(await transform(),gridPosition);
  assert.equal(await page.locator("#flow-layout").count(),0);
  await screen("P20-11").locator("button.intake-answer").first().click();
  await noWires();
  assert.equal(await page.locator(".flow-note").isHidden(),true);
  await jump("P07-02");
  const historyPreview = screen("P07-02").locator(".source-preview");
  await historyPreview.getByRole("spinbutton",{name:"第1组次数",exact:true}).click();
  await noWires();
  assert.equal(await page.locator(".flow-note").isHidden(),true);
  await historyPreview.locator(".set-row .check").first().click();
  await path("P07-03");
  assert.equal(await wires.count(),1);
  const zeroSet = screen("P07-04").locator(".set-row.current");
  assert.deepEqual(await zeroSet.locator("input").evaluateAll(inputs=>inputs.map(input=>input.value)),["0","0"]);
  assert.ok(await zeroSet.locator(".check").isDisabled());
  assert.equal(await screen("P07-04").locator(".training-screen .error").count(),0);
  const addedSets = screen("P07-06").locator(".set-row");
  assert.deepEqual(await addedSets.evaluateAll(rows=>rows.map(row=>row.className)),[
    "set-row done","set-row done","set-row current","set-row upcoming",
  ]);
  await page.locator("#flow-reset").click();
  await page.keyboard.press("Escape");
  await page.locator("#flow-line").click();
  await page.waitForFunction(
    () => !document.querySelector("#flow-wires g[data-source]"),
  );
  await page.locator("#flow-line").click();
  await path("P20-12");
  const start = await transform();
  const firstPhone = await screen("P20-11").locator(".source-preview").boundingBox();
  const secondPhone = await screen("P20-12").locator(".source-preview").boundingBox();
  const gapX = (firstPhone.x + firstPhone.width + secondPhone.x) / 2;
  await page.mouse.move(gapX, firstPhone.y + 80);
  await page.mouse.down();
  await page.mouse.move(810, 375, { steps: 4 });
  await page.mouse.up();
  assert.notEqual(await transform(), start);
  const moved = await transform();
  const scaleBeforeWheel = await world.evaluate(node => new DOMMatrix(node.style.transform).a);
  await page.mouse.wheel(0, 140);
  await page.waitForFunction(
    (t) => document.querySelector("#flow-world").style.transform !== t,
    moved,
  );
  const scaleAfterWheel = await world.evaluate(node => new DOMMatrix(node.style.transform).a);
  assert.ok(scaleAfterWheel < scaleBeforeWheel * 0.65, "滚轮缩放有足够的幅度");
  await page.locator("#flow-fit").click();
  const fit = await world.boundingBox();
  assert(fit.y > 0 && fit.y + fit.height < 970);
  const checkHeadings = async () => {
    const issues = await page
      .locator("#flow-world .journey > h2")
      .evaluateAll((headings) => {
        const bad = [];
        let lastBottom = 0;
        for (const heading of headings) {
          const r = heading.getBoundingClientRect();
          const board = heading.nextElementSibling.getBoundingClientRect();
          const bar = getComputedStyle(heading, "::before");
          const count = getComputedStyle(heading, "::after");
          if (
            r.height < 19 ||
            r.top < lastBottom ||
            r.left <
              document.querySelector("#flow-viewport").getBoundingClientRect()
                .left ||
            Math.abs(board.left - r.right - 12) > 1 ||
            r.width > 240 ||
            parseFloat(count.marginLeft) !== 0 ||
            heading.scrollWidth > heading.clientWidth + 1 ||
            parseFloat(bar.width) < 1
          )
            bad.push(heading.textContent);
          lastBottom = r.bottom;
        }
        return bad;
      });
    assert.deepEqual(issues, []);
  };
  await checkHeadings();
  // Reps normalized to zero are shown on a board, but editing a value has no navigation wire.
  const linkedIds = expected.map(state=>state.ID).filter(id=>id!=="P07-04");
  await page.waitForFunction(ids => {
    const targets = new Set([...document.querySelectorAll("#flow-wires [data-target]")]
      .map(edge => edge.dataset.target));
    return targets.size === ids.length && ids.every(id=>targets.has(id));
  }, linkedIds);
  const entrance = page.locator('#flow-wires [data-source^="P21-10:"][data-target="P21-08"]');
  assert.match(await entrance.locator("title").textContent(),/替换 坐姿绳索划船/);
  assert.equal(await page.locator('#flow-wires [data-target="P07-12"] [marker-end]').getAttribute("stroke-dasharray"),"4 3");
  await scope.selectOption("selection");
  await noWires();
  await page.screenshot({ path: "evidence/V2-画板全览.png" });
  const overviewScale = await world.evaluate(node => new DOMMatrix(node.style.transform).a);
  const overviewPhone = await screen("P21-01").locator(".source-preview").boundingBox();
  await page.mouse.move(overviewPhone.x + overviewPhone.width / 2, overviewPhone.y + overviewPhone.height / 2);
  await page.mouse.wheel(4, -100);
  await page.waitForFunction(scale =>
    new DOMMatrix(document.querySelector("#flow-world").style.transform).a > scale * 1.4,
    overviewScale,
  );
  await page.locator("#flow-fit").click();
  await page.locator("#flow-plus").click();
  assert.ok(await world.evaluate(node => new DOMMatrix(node.style.transform).a) > overviewScale * 1.3);
  await page.locator("#flow-fit").click();
  const percent = page.locator("#flow-percent");
  for (let i = 0; i < 24 && await percent.innerText() !== "1.6%"; i++) {
    await page.locator("#flow-minus").click();
  }
  assert.equal(await percent.innerText(), "1.6%");
  await checkHeadings();
  await page.locator("#flow-reset").click();
  assert.equal(await transform(), start);
  const firstTitle = await page
    .locator("#flow-world .journey > h2")
    .first()
    .boundingBox();
  assert.ok(firstTitle.height > 32);
  console.log("分类标题在常用缩放、全览和最小缩放下可读且不重叠");
  console.log("平移、缩放、全览、复位与连线开关通过");
  for (const [source,label] of [
    ["P21-01","编辑"],["P21-11","编辑"],["P21-21","编辑"],
    ["P21-18","制定下一轮训练计划"],["P21-20","制定下一轮训练计划"],
  ]) {
    await jump(source);
    await screen(source).getByRole("button",{name:label,exact:true}).click();
    await page.getByRole("button",{name:/→ P20-16/}).click();
    await screen("P20-16").getByRole("button",{name:"返回",exact:true}).click();
    await path(source);
    assert.equal(await wires.count(),1,source);
  }
  await jump("P20-16");
  await screen("P20-16").getByRole("button",{name:"返回",exact:true}).click();
  await page.waitForFunction(() => {
    const edges = document.querySelectorAll("#flow-wires g[data-source]");
    return edges.length === 1 && edges[0].dataset.source.startsWith("P20-16:") && edges[0].dataset.target === "P21-01";
  });
  assert.equal(await wires.count(),1);
  await jump("P20-17");
  const preview = screen("P20-17");
  await preview.getByRole("button",{name:"返回四周计划",exact:true}).click();
  await path("P20-06");
  await preview.locator(".session-movements .movement-action").first().click();
  await path("P21-08");
  await page.locator(".flow-goto").click();
  await screen("P21-08").getByRole("button",{name:"返回",exact:true}).click();
  await path("P20-17");
  assert.equal(await wires.count(),1);
  await jump("P21-10");
  const row = screen("P21-10").locator(".session-movements .movement-main").first(),
    icon = screen("P21-10").locator(".movement-action").first();
  await row.click();
  await page.waitForFunction(
    () => document.querySelectorAll("#flow-wires g[data-source]").length === 1,
  );
  await path("P21-07");
  await page.locator(".flow-goto").click();
  await screen("P21-07").getByRole("button",{name:"返回",exact:true}).click();
  await path("P21-10");
  assert.equal(await wires.count(),1);
  assert.equal(await page.locator(".flow-goto").count(),1);
  await jump("P21-10");
  await icon.click();
  await path("P21-08");
  await page.locator(".flow-goto").first().click();
  assert.match(await screen("P21-08").getAttribute("class"), /flow-target/);
  assert.equal(await wires.count(),1);
  await screen("P21-08").locator('button[aria-label="肌群筛选"]').click();
  await path("P21-15");
  assert.match(await page.locator(".flow-note").innerText(), /肌群筛选/);
  await jump("P21-08");
  const sources = page.getByRole("combobox",{name:"进入本页的连线"});
  const sessionSource = await sources.locator("option").filter({hasText:/P21-10.*替换 坐姿绳索划船/}).getAttribute("value");
  await sources.selectOption(sessionSource);
  const replacementEntry = page.locator('#flow-wires [data-selected][data-source^="P21-10:"][data-target="P21-08"]');
  await replacementEntry.waitFor({state:"attached"});
  assert.match(await screen("P21-10").getAttribute("class"),/flow-focus/);
  await jump("P21-14");
  await screen("P21-14").locator('.movement-select[aria-pressed="true"]').click();
  await path("P21-08");
  const directReturn = await page.locator('#flow-wires [data-source^="P21-14:"][data-target="P21-08"] [marker-end]').getAttribute("d");
  const [, startY,, endY] = directReturn.match(/-?[\d.]+/g).map(Number);
  assert.match(directReturn, /^M[^A-Z]+ L[^A-Z]+$/);
  assert.equal(startY,endY,"取消选择沿直线回到未选择页");
  await screen("P21-14").locator(".movement-preview").first().click();
  await path("P21-07");
  await page.locator(".flow-goto").click();
  await screen("P21-07").getByRole("button",{name:"返回",exact:true}).click();
  await path("P21-14");
  assert.equal(await wires.count(),1);
  await jump("P21-01");
  await screen("P21-01").locator(".plan-day-link").first().click();
  await path("P21-10");
  assert.equal(await screen("P21-01").locator(".plan-rest").count(),0);
  await jump("P21-11");
  await screen("P21-11").locator(".plan-day-link").first().click();
  await path("P10-01");
  await screen("P21-11").locator(".plan-primary").click();
  await path("P07-01");
  await jump("P21-10");
  await path("P21-07");
  for (const target of ["P21-07","P21-08","P21-01"]) {
    assert.equal(await wires.and(page.locator('[data-source^="P21-10:"][data-target="'+target+'"]')).count(),1);
  }
  assert.equal(await wires.and(page.locator('[data-direction="out"]:not([data-source^="P21-10:"])')).count(),0);
  assert.equal(await wires.and(page.locator('[data-direction="in"][data-target="P21-10"]')).count(),1);
  assert.ok(await page.locator(".flow-directions .in option").count()>1);
  assert.equal(await page.locator(".flow-directions .out option").count()-1,await wires.and(page.locator('[data-direction="out"]')).count());
  await jump("P21-01");
  const plan = screen("P21-01").locator(".screen").first(),
    pos = await plan.boundingBox();
  const fixed = await transform();
  const phone = screen("P21-01").locator(".source-preview");
  const bounds = await phone.boundingBox();
  const other = screen("P21-10").locator(".screen").first();
  const top = (locator) => locator.evaluate((n) => n.scrollTop);
  const waitForScroll = async (locator, condition) =>
    page.waitForFunction(condition, await locator.elementHandle());
  const nextTop = await top(other);
  await page.mouse.move(pos.x + 100, pos.y + 160);
  await page.mouse.wheel(0, 350);
  await waitForScroll(plan, (n) => n.scrollTop > 10);
  const initial = await top(plan);
  assert.equal(await transform(), fixed);
  assert.deepEqual(await phone.boundingBox(), bounds);
  assert.equal(await top(other), nextTop);
  await page.mouse.wheel(0, 20000);
  await waitForScroll(
    plan,
    (n) => n.scrollTop >= n.scrollHeight - n.clientHeight - 1,
  );
  assert.ok((await top(plan)) > initial);
  const last = await plan
    .locator(".plan-day-link")
    .last()
    .boundingBox();
  assert.ok(
    last.y > bounds.y && last.y + last.height <= bounds.y + bounds.height,
  );
  await page.mouse.wheel(0, 500);
  await page.mouse.wheel(0, -20000);
  await waitForScroll(plan, (n) => n.scrollTop === 0);
  await page.mouse.move(pos.x + 100, pos.y + 260);
  await page.mouse.down();
  await page.mouse.move(pos.x + 100, pos.y + 110, { steps: 6 });
  await page.mouse.up();
  assert.ok((await top(plan)) > 100);
  assert.equal(await transform(), fixed);
  assert.deepEqual(await phone.boundingBox(), bounds);
  assert.equal(await top(other), nextTop);
  const retained = await top(plan);
  const workoutToSharedSwap = async () => {
    await jump("P07-01");
    await screen("P07-01").getByRole("button", {name:"替换动作",exact:true}).click();
    await page.locator('.flow-goto').click();
    await screen("P21-08").locator(".title").click();
  };
  await workoutToSharedSwap();
  const verifySwitch = async () => {
    await page.locator('#flow-wires g[data-source^="P21-08:"][data-target="P21-07"]').waitFor({state:"attached"});
    const directions = await wires.and(page.locator('[data-direction="out"]')).evaluateAll((edges) =>
      edges.map((edge) => [
        edge.dataset.direction,
        edge.dataset.source.split(":")[0],
        edge.dataset.target,
        edge.querySelector("[marker-end]").getAttribute("marker-end"),
        edge.querySelector("[marker-end]").getAttribute("stroke"),
      ]),
    );
    assert.deepEqual(directions.map(d=>d[2]).sort(),["P07-01","P21-07","P21-14","P21-15","P21-16"]);
    assert.ok(directions.every(d=>d[0]==="out" && d[1]==="P21-08" && d[3]==="url(#flow-tip)" && d[4]==="#ff781e"));
  };
  await verifySwitch();
  await screen("P21-08").locator(".title").click();
  await verifySwitch();
  const branch = wires.and(page.locator('[data-target="P07-01"]')).filter({hasText:/返回/});
  await branch.waitFor();
  // The overlay is redrawn during canvas movement. Resolve the current path
  // and its screen coordinates together, inside one browser frame.
  const hit = await page.evaluate(() => {
    const group = [...document.querySelectorAll('#flow-wires g[data-source^="P21-08:"][data-target="P07-01"]')]
      .find(edge => edge.querySelector("title").textContent.includes("返回"));
    const path = group?.querySelector(".hit");
    if (!path) return null;
    const matrix = path.getScreenCTM();
    const length = path.getTotalLength();
    for (let sample=1;sample<1000;sample++) {
      const {x,y} = path.getPointAtLength(length*sample/1000).matrixTransform(matrix);
      if (document.elementFromPoint(x,y) === path) return {x,y};
    }
    return null;
  });
  assert.ok(hit,"有一段可独立点击的跳转线");
  await page.mouse.click(hit.x, hit.y);
  await page.waitForFunction(()=>document.querySelectorAll('#flow-wires g[data-selected="true"]').length === 1);
  assert.equal(await wires.count(),1);
  assert.equal(await wires.getAttribute("data-target"),"P07-01");
  assert.equal(await page.locator(".flow-target").count(),1);
  assert.match(await page.locator(".flow-note").innerText(),/P21-08 · 返回.*P07-01/s);
  await page.locator(".flow-goto").click();
  assert.match(await screen("P07-01").getAttribute("class"), /flow-target/);
  assert.equal(await wires.count(),1);
  assert.equal(await wires.getAttribute("data-target"),"P07-01");
  await page.locator("#flow-line").click();
  await page.waitForFunction(()=>!document.querySelector("#flow-wires g[data-source]"));
  await page.locator("#flow-line").click();
  await path("P07-01");
  assert.equal(await wires.count(),1);
  await page.screenshot({ path: "evidence/V2-画板单线跳转.png" });
  await workoutToSharedSwap();
  await verifySwitch();
  const confirm = (id) => screen(id).getByRole("button",{name:"确认替换",exact:true});
  assert.ok(await confirm("P21-08").isDisabled());
  assert.ok(await confirm("P21-14").isEnabled());
  assert.equal(await screen("P21-14").locator(".movement-select[aria-pressed=true] .movement-check").count(),1);
  for (const [id, available] of [
    ["P21-15",["P21-08","P21-14"]],["P21-16",["P21-08","P21-14"]],
  ]) {
    await jump(id);
    const panel = screen(id).locator(".library-panel");
    await panel.getByRole("button",{name:"关闭面板",exact:true}).click();
    await page.locator(".flow-note").filter({hasText:"放弃本次筛选修改"}).waitFor();
    await page.waitForFunction(() => document.querySelectorAll("#flow-wires g[data-source]").length === 2);
    assert.deepEqual((await wires.evaluateAll(edges=>edges.map(edge=>edge.dataset.target))).sort(),available);
    await panel.locator(".library-filter-options button").first().click();
    await noWires();
    assert.match(await page.locator(".flow-note").innerText(),/更新底部匹配数量/);
    await panel.getByRole("button",{name:/^查看 \d+ 个动作$/}).click();
    await path(available[0]);
    assert.match(await page.locator(".flow-note").innerText(),/应用筛选，列表显示/);
  }
  await workoutToSharedSwap();
  await screen("P21-08").getByRole("button",{name:"俯身杠铃划船",exact:true}).click();
  await page.locator(".flow-goto").click();
  await screen("P21-14").locator(".title").click();
  const remedy = await page.locator(".flow-directions .out option").filter({hasText:/^P07-01.*确认替换/}).getAttribute("value");
  await page.locator(".flow-directions .out").selectOption(remedy);
  await page.waitForFunction(()=>document.querySelectorAll('#flow-wires g[data-selected="true"]').length === 1);
  assert.equal(await wires.count(),1);
  assert.match(await page.locator(".flow-note").innerText(),/P21-14 · 确认替换.*P07-01/s);
  await jump("P07-01");
  await screen("P07-01").locator(".state-link").click();
  const app = page.frameLocator("iframe");
  await app.getByRole("button", { name: "替换动作", exact: true }).click();
  const picker=app.locator(".swap-library");
  await picker.waitFor();
  assert.ok(await picker.locator(".movement-art,.movement-anatomy").count());
  await picker.getByRole("searchbox").fill("绳索直臂下拉");
  await picker.getByRole("button",{name:"查看动作：绳索直臂下拉",exact:true}).click();
  await app.locator(".session-guide-art").waitFor();
  await app.getByRole("button",{name:"返回",exact:true}).click();
  assert.equal(await picker.getByRole("searchbox").inputValue(),"绳索直臂下拉");
  await picker.getByRole("button",{name:"绳索直臂下拉",exact:true}).click();
  assert.equal(await app.getByText("仅本次训练",{exact:true}).count(),0);
  assert.equal(await app.getByRole("button",{name:"本次及后续",exact:true}).count(),0);
  await app.getByRole("button", { name: "确认替换" }).click();
  await app.locator(".training-session-bar").waitFor();
  assert.match(await app.locator(".training-exercise-toggle[aria-expanded=true]").innerText(),/绳索直臂下拉/);
  assert.match(await app.locator(".training-exercise-toggle").nth(2).innerText(),/哑铃推举/);
  await page.locator("#btn-all-pages").click();
  await workoutToSharedSwap();
  await verifySwitch();
  console.log(
    "页面来源与跳出线、单条连线点选与定位、同目标分支、显隐与实际替换返回通过",
  );
  const candidates = screen("P21-08").locator(".screen").first();
  const list = await candidates.boundingBox();
  const footer = screen("P21-08").locator(".footer").first();
  const footerBox = await footer.boundingBox();
  await page.mouse.move(list.x + 90, list.y + 190);
  await page.mouse.wheel(1, 230);
  await waitForScroll(candidates, (n) => n.scrollTop > 20);
  assert.deepEqual(await footer.boundingBox(), footerBox);
  assert.equal(await top(plan), retained);
  console.log("长页独立滚动、拖动、首尾边界、固定高度、邻页位置和底部按钮通过");
  await jump("P21-10");
  await page.locator("#flow-link").click();
  await row.click();
  await jump("P22-01");
  await screen("P22-01").locator(".discover-plan-open").first().click();
  await path("P22-01");
  assert.match(await page.locator(".flow-note").innerText(), /手动连接/);
  await jump("P22-01");
  await path("P22-02");
  assert.equal(await wires.and(page.locator('[data-source^="P21-10:"]')).count(),0);
  await page.reload();
  await page.locator("#flow-world").waitFor();
  await jump("P21-10");
  await row.click();
  await path("P22-01");
  await page.getByRole("button", { name: "恢复默认连线" }).click();
  await path("P21-07");
  await page.keyboard.press("Escape");
  await jump("P21-10");
  const sessionLink = screen("P21-10").getByRole("link",{name:/打开交互状态.*场次详情/});
  assert.equal(await sessionLink.textContent(),"");
  await sessionLink.press("Enter");
  await page.frameLocator("iframe").locator(".session-movements").waitFor();
  await page.locator("#btn-all-pages").click();
  await path("P21-08");
  const trainingLink = new URL("../Liftbod-完整评审原型.html#all-G02", import.meta.url);
  await page.goto(trainingLink.href);
  await page.locator('#flow-world .journey[data-group="G02"] > h2').waitFor();
  assert.equal(new URL(page.url()).hash, "#all-G02");
  const groupTitle = await page.locator('#flow-world .journey[data-group="G02"] > h2').boundingBox();
  const viewport = await page.locator("#flow-viewport").boundingBox();
  assert.ok(groupTitle.y >= viewport.y && groupTitle.y < viewport.y + 130);
  await page.locator("#flow-menu").click();
  await page.locator("#flow-plus").click();
  const beforePan = await transform();
  const board = await page.locator("#flow-viewport").boundingBox();
  const panStart = {x:board.x+board.width-45,y:board.y+board.height-75};
  await page.mouse.move(panStart.x,panStart.y);
  await page.mouse.down({button:"middle"});
  await page.mouse.move(panStart.x-96,panStart.y-74,{steps:5});
  await page.mouse.up({button:"middle"});
  await page.waitForFunction(previous => document.querySelector("#flow-world").style.transform !== previous,beforePan);
  const retainedView = await transform();
  const retainedSidebar = await page.locator("body").evaluate(body=>body.classList.contains("flow-fold"));
  const retainedCard = await screen("P21-09").boundingBox();
  await page.reload();
  await page.locator("#btn-all-pages.active").waitFor();
  await page.waitForFunction(() => location.hash === "#all");
  assert.equal(await scope.inputValue(),"selection");
  await noWires();
  assert.equal(await transform(),retainedView);
  assert.equal(await page.locator("body").evaluate(body=>body.classList.contains("flow-fold")),retainedSidebar);
  assert.deepEqual(await screen("P21-09").boundingBox(),retainedCard);
  await page.locator("#flow-fit").click();
  await page.reload();
  await page.locator("#flow-viewport").waitFor();
  assert.equal(await allCardsFit(),true);
  assert.deepEqual(errors, []);
  console.log("手动连接、重载、还原、模式切换均通过");
} catch (error) {
  console.error(error);
  throw error;
} finally {
  await browser.close();
}
