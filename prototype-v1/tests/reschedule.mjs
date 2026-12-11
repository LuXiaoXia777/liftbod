import assert from "node:assert/strict";
import { chromium } from "playwright";
import { addDays, today } from "../app/engine.js";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1480, height: 1024 },
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const ph = page.frameLocator("iframe").locator(".phone");
  const btn = (name) => ph.getByRole("button", { name, exact: true }),
    click = (name) => btn(name).click();
  const day = (n) => addDays(today(), n);
  const dates = async () =>
    ph.locator(".plan-day-link").evaluateAll((nodes) => {
      const sessions = window.__FORM__.getState().sessions;
      return nodes.map(n => sessions.find(s => s.id === n.dataset.sessionId).date);
    });
  const jump = async (id) => {
    await page.locator('#page-map a[data-screen-id="' + id + '"]').click();
    await page.waitForFunction(
      (id) =>
        document.querySelector("#live-note-id").textContent.startsWith(id),
      id,
    );
  };
  const choose = async (n) => {
    const d = day(n),
      item = ph.locator('[data-date="' + d + '"]');
    if (!(await item.count())) await click("下个月");
    await item.click();
  };
  await page.goto(
    new URL("../Liftbod-完整评审原型.html#screen-P21-01", import.meta.url).href,
  );
  await ph.locator(".plan-timeline").waitFor();
  const before = await dates();
  assert.equal(before.length, 12);
  assert.equal(await ph.locator(".plan-rest").count(),0);
  assert.equal(await ph.locator(".plan-timeline").count(), 1);
  await click("日历");
  await click("查看安排");
  await click("改期 · 肩背训练");
  assert.ok(await btn("保存改期").isDisabled());
  assert.equal(await btn("仅本次").getAttribute("aria-pressed"), "true");
  assert.equal(
    await ph.locator(".move-calendar button[data-date]:disabled").count(),
    Number(day(0).slice(-2)) - 1,
  );
  await choose(1);
  assert.match(await ph.locator(".move-summary").innerText(), /改为休息/);
  await click("保存改期");
  const selectedDate = () => ph.locator(".cycle-month [aria-pressed=true]").getAttribute("aria-label");
  assert.equal(await selectedDate(), day(1));
  await click("查看安排");
  await ph.locator(".cycle-pick").first().click();
  await ph.locator(".session-meta").waitFor();
  assert.equal(await ph.getByRole("button",{name:/改期|调整训练日/}).count(),0);
  await click("返回");
  await click(day(0).slice(0,7) === day(1).slice(0,7) ? day(0) : "上个月");
  if (day(0).slice(0,7) !== day(1).slice(0,7)) await click(day(0));
  await ph.getByText("休息日", { exact: true }).waitFor();
  assert.equal(await ph.locator(".calendar-schedule-move").count(),0);
  if (day(1).slice(0, 7) !== day(0).slice(0, 7)) await click("下个月");
  await click(day(1));
  await click("查看安排");
  await click("改期 · 肩背训练");
  await choose(2);
  await click("保存改期");
  await btn("确认同日安排").waitFor();
  assert.match(await ph.locator(".move-conflict").innerText(), /胸腹/);
  await click("返回");
  assert.equal(await selectedDate(),day(1));
  await click("查看安排");
  await click("改期 · 肩背训练");
  await choose(2);
  await click("保存改期");
  await click("确认同日安排");
  assert.equal(
    await ph
      .locator(".cycle-month [aria-pressed=true]")
      .getAttribute("aria-label"),
    day(2),
  );
  await click("查看安排");
  assert.equal(await ph.locator(".cycle-pick").count(), 2);
  await click("关闭安排");
  await click("训练");
  await ph.locator(".plan-timeline").waitFor();
  assert.deepEqual(await dates(), [day(2), ...before.slice(1)]);
  assert.equal(await ph.locator(".plan-day").count(),11);
  assert.equal(await ph.locator(".plan-day").first().locator(".plan-day-link").count(),2);
  assert.equal(await ph.locator(".plan-day").first().locator("strong").count(),1);
  console.log("仅本次、改到休息日、同日确认和撤回、原日期与新日期同步通过");
  await jump("P21-01");
  await btn("开始训练").waitFor();
  assert.deepEqual(await dates(), before);
  await click("日历");
  await click("查看安排");
  await click("改期 · 肩背训练");
  await choose(1);
  await click("本次及后续");
  await ph.locator(".move-summary summary").click();
  assert.equal(await ph.locator(".move-summary details div").count(), 4);
  await click("保存改期");
  await click("训练");
  await ph.locator(".plan-timeline").waitFor();
  assert.deepEqual(
    await dates(),
    before.map((d, i) => (i % 3 ? d : addDays(d, 1))),
  );
  console.log("待练场次直接开练、同系列四场改期和跨月排期通过");
  await click("日历");
  const lastDate = before.at(-1);
  if (lastDate.slice(0,7) !== day(0).slice(0,7)) await click("下个月");
  await click(lastDate);
  await click("查看安排");
  await click("改期 · 臀腿训练");
  await choose(29);
  await click("保存改期");
  assert.equal(await selectedDate(),day(29));
  await click("训练");
  await ph.locator(".plan-week").last().waitFor();
  assert.equal((await dates()).at(-1),day(29));
  await ph.locator(".plan-week").last().locator(".plan-day-link").last().click();
  assert.ok((await ph.locator(".session-meta").innerText()).includes(day(29)));
  assert.deepEqual(errors, []);
  console.log("周期外的改期场次仍能查看通过");
} finally {
  await browser.close();
}
