import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { createCycle, seeded } from "../app/engine.js";

const root = new URL("../", import.meta.url);
const screens = JSON.parse(await readFile(new URL("app/inventory.json", root), "utf8"));
const galleryScreens = screens.filter(screen=>!screen.画板归并至);
const mergedScreens = new Set(screens.filter(screen=>screen.画板归并至).map(screen=>screen.ID));
const prototype = new URL("Liftbod-完整评审原型.html",root).href;
const tabs = {
  ...Object.fromEntries(screens.filter(screen => screen.画板对照组 === "本轮打卡").map(screen => [screen.ID, "训练"])),
  "P21-01": "训练", "P21-11": "训练", "P21-21": "训练", "P21-09": "训练", "P07-14": "训练",
  "P22-01": "发现", "P22-07": "发现", "P22-08": "发现",
  "P22-17": "发现", "P22-18": "发现",
  "P23-01": "日历", "P23-02": "日历", "P23-03": "日历", "P23-04": "日历", "P23-07": "日历", "P23-08": "日历",
};
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1460, height: 1040 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(25000);
  const phone = page.frameLocator("iframe").locator(".phone");
  const click = name => phone.getByRole("button", {name, exact: true}).click();
  const jump = async id => {
    if (mergedScreens.has(id)) await page.goto(prototype+"#screen-"+id);
    else await page.locator('#page-map a[data-screen-id="' + id + '"]').click();
    await page.waitForFunction(id => document.querySelector("#live-note-id").textContent.startsWith(id), id);
  };
  await page.goto(new URL("Liftbod-设计规范.html",root).href);
  assert.deepEqual(await page.locator(".tab-material [data-icon]").evaluateAll(nodes =>
    nodes.map(glyph => glyph.dataset.icon)), ["trainingSelected","discover","calendar"]);
  const selectionFill = await page.locator(".tab-material [aria-current]").evaluate(node =>
    getComputedStyle(node,"::before").backgroundColor
  );
  function readNav(el) {
    const tree = el.shadowRoot || el;
    const bar = tree.querySelector(".nav-bottom");
    const active = bar?.querySelector('[aria-current="page"]');
    const selection = active && getComputedStyle(active,"::before");
    return {
      count: tree.querySelectorAll(".nav-bottom").length,
      current: [...tree.querySelectorAll('.nav-bottom button.on[aria-current="page"]')].map(n => n.textContent.trim()),
      widths: [...tree.querySelectorAll(".nav-bottom button")].map(n => getComputedStyle(n).width),
      back: !!tree.querySelector('button[aria-label="返回"]'),
      material: bar && getComputedStyle(bar,"::before").backdropFilter,
      selection: selection && {
        fill:selection.backgroundColor, width:selection.width,
        image:selection.backgroundImage, blur:selection.backdropFilter,
      },
      glyphs: [...tree.querySelectorAll(".nav-bottom [data-icon]")].map(glyph => ({
        id: glyph.dataset.icon,
        width: getComputedStyle(glyph).width,
        height: getComputedStyle(glyph).height,
        embedded: getComputedStyle(glyph).backgroundImage.includes("data:image/svg+xml"),
      })),
    };
  }
  const verify = (nav, id) => {
    const tab = tabs[id];
    assert.equal(nav.count, tab ? 1 : 0, id);
    assert.deepEqual(nav.current, tab ? [tab] : [], id);
    if (tab) {
      assert.equal(nav.back, false, id);
      assert.match(nav.material,/blur\(/,id);
      assert.deepEqual(nav.selection,{
        fill:selectionFill,width:"68px",image:"none",blur:"none",
      },id);
      assert.deepEqual(nav.widths,["68px","68px","68px"],id);
      assert.deepEqual(nav.glyphs.map(glyph => glyph.id), [
        tab === "训练" ? "trainingSelected" : "trainingTab",
        "discover",
        tab === "日历" ? "calendarSelected" : "calendar",
      ],id);
      assert.ok(nav.glyphs.every(glyph => glyph.width === "24px" && glyph.height === "24px" &&
        glyph.embedded === glyph.id.endsWith("Selected")),id);
    } else {
      assert.deepEqual(nav.glyphs, [], id);
    }
  };
  await page.goto(prototype);
  await page.locator("#all-pages-view").waitFor({state:"visible"});
  assert.equal(new URL(page.url()).hash,"#all");
  assert.equal(await page.locator("#interactive-view").isHidden(),true);
  const gallery = page.locator("[data-preview-id]");
  assert.equal(await gallery.count(), galleryScreens.length);
  const divergent = await gallery.evaluateAll(cards => cards.flatMap(card => {
    const illustrations = ".session-anatomy,.stats-anatomy,.human,.lifter,.calendar-chart-plot svg";
    return [...card.shadowRoot.querySelectorAll("svg")].filter(node => {
      if (node.matches(illustrations)) return false;
      if (!node.matches(".lb-icon")) return true;
      const css = getComputedStyle(node);
      const expectedStroke = node.classList.contains("lb-icon-emphasis") ? "2.25px" : "1.8px";
      const expectedViewBox = node.closest('.lb-plan-marker') && node.dataset.icon === "check" ? "0 -1 24 24" : "0 0 24 24";
      return css.strokeWidth !== expectedStroke || css.strokeLinecap !== "round" ||
        css.strokeLinejoin !== "round" || css.fill !== "none" || node.getAttribute("viewBox") !== expectedViewBox ||
        !["12px","16px","20px","24px","32px"].includes(css.width) || css.height !== css.width;
    }).map(node=>[card.dataset.previewId,node.outerHTML]);
  }));
  assert.deepEqual(divergent,[]);
  for (const {ID} of galleryScreens) {
    const card = page.locator('[data-preview-id="' + ID + '"]');
    assert.equal(await card.locator(".phone").count(), 1, ID);
    verify(await card.evaluate(readNav), ID);
  }
  console.log("全部页面", galleryScreens.length, "张页面稿通过");
  await page.locator('#page-map a[data-screen-id="P21-01"]').click();
  await page.locator("#screen-P21-01 .state-link").click();
  await phone.locator(".plan-day-link").first().waitFor();
  for (const {ID} of screens) {
    await jump(ID);
    verify(await phone.evaluate(readNav), ID);
  }
  console.log("交互模式", screens.length, "个状态通过");
  const inner = async selector => {
    await phone.locator(selector).first().waitFor();
    const nav = await phone.evaluate(readNav);
    assert.equal(nav.count, 0, selector);
    assert.ok(nav.back, selector);
  };
  await jump("P21-01");
  await phone.locator(".nav-bottom").screenshot({path:"evidence/V2-训练Tab选中.png"});
  await click("日历");
  verify(await phone.evaluate(readNav), "P23-01");
  await phone.locator(".nav-bottom").screenshot({path:"evidence/V2-日历Tab选中.png"});
  await click("发现");
  verify(await phone.evaluate(readNav), "P22-01");
  await click("训练");
  verify(await phone.evaluate(readNav), "P21-01");
  await phone.locator(".plan-day-link").first().click();
  await inner(".plan-session-summary");
  await phone.locator('button[aria-label^="替换 "]').first().click();
  await inner(".swap-library");
  await click("返回");
  await inner(".plan-session-summary");
  assert.equal(await phone.getByRole("button", { name: /改期|调整训练日/ }).count(), 0);
  await click("返回");
  assert.equal(await phone.locator(".plan-rest").count(),0);
  await jump("P23-02");
  const selected = phone.locator('.cycle-month [aria-pressed="true"]');
  const date = await selected.getAttribute("aria-label");
  await click("查看安排");
  await phone.locator(".cycle-pick").first().click();
  await inner(".plan-session-summary");
  await click("返回");
  assert.equal(await selected.getAttribute("aria-label"), date);
  await click("查看安排");
  await click("改期 · 胸腹训练");
  await inner(".move-calendar");
  await click("返回");
  assert.equal(await selected.getAttribute("aria-label"), date);
  verify(await phone.evaluate(readNav), "P23-02");
  await phone.getByRole("group",{name:"日历内容"}).getByRole("button",{name:"统计",exact:true}).click();
  await phone.locator('.calendar-trends[data-period="month"]').waitFor();
  await phone.getByRole("heading",{name:"四周计划进度",exact:true}).waitFor();
  assert.equal(await phone.getByRole("button",{name:"四周周期回顾"}).count(),0);
  verify(await phone.evaluate(readNav), "P23-04");
  await jump("P23-01");
  await phone.locator(".cycle-ex-name").first().click();
  await inner(".workout-record");
  await click("返回");
  verify(await phone.evaluate(readNav), "P23-01");
  await click("发现");
  await phone.locator(".discover-plan-open").first().click();
  await inner(".plan-session-summary");
  await click("返回");
  verify(await phone.evaluate(readNav), "P22-01");
  await jump("P10-01");
  await inner(".workout-record");
  await click("返回");
  verify(await phone.evaluate(readNav), "P21-11");
  assert.deepEqual(errors, []);
  console.log("训练详情、换动作、改期、日历原日期、四周计划进度、发现详情和训练记录返回路径通过");

  const legacy = seeded("history");
  assert.equal(createCycle(legacy, "full", 3), true);
  const legacyPage = await browser.newPage();
  legacyPage.setDefaultTimeout(6000);
  await legacyPage.addInitScript(state => {
    const key = "form-strength-prototype-v1";
    if (window === top && location.protocol === "file:" && !localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify(state));
  }, legacy);
  await legacyPage.goto(prototype + "#interactive");
  const legacyPhone = legacyPage.frameLocator("iframe").locator(".phone");
  const landing = legacyPhone.getByRole("heading", {name:"定制四周训练计划", exact:true});
  const readLegacyState = () => legacyPhone.evaluate(() => window.__FORM__.getState());
  await landing.waitFor();
  await legacyPage.locator('#page-map [data-screen-id="P21-09"][aria-current="page"]').waitFor();
  assert.equal(await legacyPhone.locator(".cycle-pick").count(), 0);
  const migrated = await readLegacyState();
  assert.ok(migrated.sessions.length > 0);
  await legacyPhone.getByRole("button", {name:"日历", exact:true}).click();
  await legacyPhone.getByRole("button", {name:"查看安排", exact:true}).click();
  await legacyPhone.locator(".calendar-schedule-item .cycle-pick").first().click();
  await legacyPhone.locator(".plan-session-summary").waitFor();
  await legacyPhone.getByRole("button", {name:"返回", exact:true}).click();
  await legacyPhone.getByRole("button", {name:"训练", exact:true}).click();
  await landing.waitFor();
  assert.deepEqual((await readLegacyState()).sessions, migrated.sessions);
  assert.deepEqual((await readLegacyState()).history, migrated.history);
  await legacyPage.reload();
  await legacyPage.getByRole("button",{name:"交互模式",exact:true}).click();
  await landing.waitFor();
  await legacyPage.locator('#page-map [data-screen-id="P21-09"][aria-current="page"]').waitFor();
  await legacyPage.close();
  console.log("旧官方排期保留在日历，训练首页与 P21-09 画板一致，刷新后仍一致");
} catch(error) {
  console.error(error); throw error;
} finally {
  await browser.close();
}
