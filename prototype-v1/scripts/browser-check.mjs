import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { writeFile, mkdir } from "node:fs/promises";
await mkdir("output/playwright", { recursive: true });
import assert from "node:assert/strict";
let b;
try {
  b = await chromium.launch();
} catch {
  b = await chromium.launch({ channel: "chrome" });
}
const page = await b.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(5000);
const errors = [],
  network = [],
  results = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("request", (r) => {
  if (/^https?:/.test(r.url())) network.push(r.url());
});
const url = pathToFileURL(resolve("Strength-Interactive-Prototype.html")).href;
await page.goto(url);
await page.waitForFunction(() => window.__FORM__);
const phone = page.locator(".phone");
const click = (name) =>
  phone.getByRole("button", { name, exact: true }).click();
const state = () => page.evaluate(() => window.__FORM__.getState());
const reset = async (kind = "new") => {
  await page.evaluate((k) => window.__FORM__.reset(k), kind);
  await page.waitForTimeout(60);
};
const scene = async (id) => {
  await page.evaluate((k) => window.__FORM__.openState(k), id);
  await page.waitForTimeout(60);
};
const run = async (name, fn) => {
  try {
    await fn();
    results.push({ name, status: "PASS" });
    console.log("PASS " + name);
  } catch (e) {
    results.push({
      name,
      status: "FAIL",
      error: e.message.split("\n").slice(0, 5).join("\n"),
    });
    console.log("FAIL " + name + " " + e.message.split("\n")[0]);
    await page.screenshot({
      path: "output/playwright/failure-" + results.length + ".png",
    });
  }
};
await run(
  "A01 complete official program → first login → save → calendar",
  async () => {
    await reset();
    await phone.locator(".hero-plan").click();
    await click("Start Workout");
    for (let ei = 0; ei < 5; ei++) {
      await phone.locator(".exercise-strip button").nth(ei).click();
      for (let si = 1; si <= 4; si++) await click("Complete set " + si);
    }
    assert.equal((await state()).history.length, 0);
    await phone.getByRole("button", { name: /Finish Workout/ }).click();
    await click("Save Workout");
    await click("Continue with Apple");
    await phone.getByText("How did that feel?", { exact: true }).waitFor();
    await click("Skip for now");
    const s = await state();
    assert.equal(s.history.length, 1);
    assert.equal(
      s.history[0].exercises.reduce((n, e) => n + e.sets.length, 0),
      20,
    );
    assert.equal(s.plans.length, 0);
    assert.equal(s.draft, null);
    await page.screenshot({ path: "output/playwright/free-flow-calendar.png" });
  },
);
await run("A01 partial official workout saves without check-in", async () => {
  await reset();
  await phone.locator(".hero-plan").click();
  await click("Start Workout");
  await click("Complete set 1");
  await phone.getByRole("button", { name: /Finish Workout/ }).click();
  await phone
    .getByText("Partial workout · No new program check-in", { exact: true })
    .waitFor();
  await click("Save Workout");
  await click("Continue with Apple");
  await phone.getByText("How did that feel?", { exact: true }).waitFor();
  assert.equal((await state()).history[0].exercises[0].sets.length, 1);
});
await run(
  "A02 profile and subscription do not reorder official list",
  async () => {
    await reset("history");
    const names = await phone
      .locator(".hero-plan h2,.plan-row h3")
      .allTextContents();
    await page
      .getByRole("button", { name: "打开演示控制台", exact: true })
      .click();
    await page.locator(".notes select").nth(1).selectOption("pro");
    assert.deepEqual(
      await phone.locator(".hero-plan h2,.plan-row h3").allTextContents(),
      names,
    );
  },
);
await run(
  "A03 12-plan limit preserves attempted name and selected movements",
  async () => {
    await scene("P04-05");
    await click("Back to what I was doing");
    await phone
      .getByLabel("Plan name", { exact: true })
      .fill("Thirteenth Plan");
    await click("Save plan");
    await phone.getByText("A little more room?", { exact: true }).waitFor();
    assert.equal((await state()).plans.length, 12);
    await click("Back to what I was doing");
    assert.equal(
      await phone.getByLabel("Plan name", { exact: true }).inputValue(),
      "Thirteenth Plan",
    );
  },
);
await run(
  "A04/A05 library creates plan directly and cancellation retains selection",
  async () => {
    await reset();
    await phone
      .getByRole("button", { name: /Exercise library Explore/ })
      .click();
    await click("Select Dumbbell Curl");
    await click("Add to my plan · 1");
    await click("Cancel · Keep selection");
    assert.equal(
      await phone
        .getByRole("button", { name: "Select Dumbbell Curl", exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
    await click("Add to my plan · 1");
    await click("Create a new plan");
    await phone.getByLabel("Plan name", { exact: true }).fill("Arms Day");
    await click("Create plan");
    assert.equal((await state()).plans[0].name, "Arms Day");
    await click("Start Workout");
    assert.equal((await state()).draft.exercises[0].sets.length, 5);
    assert.equal((await state()).draft.exercises[0].sets[0].weight, "");
  },
);
await run(
  "A06/A25 draft persists inputs and completion across file reload",
  async () => {
    await scene("P07-03");
    await phone.getByLabel("Set 3 weight", { exact: true }).fill("47.5");
    await page.reload();
    await page.waitForFunction(() => window.__FORM__);
    await click("Continue Workout");
    assert.equal(
      await phone.getByLabel("Set 3 weight", { exact: true }).inputValue(),
      "47.5",
    );
    assert.equal(
      await phone
        .getByRole("button", { name: "Complete set 1", exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await phone
        .getByRole("button", { name: "Complete set 3", exact: true })
        .getAttribute("aria-pressed"),
      "false",
    );
  },
);
await run(
  "A07 pending skip and draft discard do not delete templates",
  async () => {
    await scene("P02-07");
    await click("Skip");
    assert.equal((await state()).pending, null);
    await scene("P07-11");
    const n = (await state()).plans.length;
    const h = (await state()).history.length;
    await click("Discard this workout");
    await click("Discard workout");
    assert.equal((await state()).draft, null);
    assert.equal((await state()).plans.length, n);
    assert.equal((await state()).history.length, h);
  },
);
await run(
  "A08 negative inputs become zero; zero reps stay incomplete",
  async () => {
    await scene("P07-04");
    const check = phone.getByRole("button", { name: "Complete set 3", exact: true });
    const weight = phone.getByLabel("Set 3 weight", { exact: true });
    const reps = phone.getByLabel("Set 3 reps", { exact: true });
    await weight.fill("-10");
    await reps.fill("-8");
    assert.equal(await weight.inputValue(), "0");
    assert.equal(await reps.inputValue(), "0");
    assert.equal(await check.isDisabled(), true);
    assert.equal(await phone.locator(".training-screen .error").count(), 0);
    assert.equal((await state()).draft.exercises[0].sets[2].done, false);
    await reps.fill("8");
    await click("Complete set 3");
    assert.equal((await state()).draft.exercises[0].sets[2].done, true);
    assert((await page.evaluate(() => window.__FORM__.getUI())).rest > 0);
    await click("Complete set 3");
    assert.equal((await state()).draft.exercises[0].sets[2].done, false);
  },
);
await run(
  "A09 membership placeholder returns to the original program",
  async () => {
    await scene("P03-02");
    await click("Start Workout");
    await phone.getByText("暂无内容", { exact:true }).waitFor();
    assert.equal(await phone.locator(".pro-placeholder button").count(),1);
    await click("Back");
    await phone.getByText("Back & Shoulders", { exact: true }).waitFor();
    assert.equal((await state()).member, "free");
    assert.equal((await state()).draft, null);
  },
);
await run("A10 expiry disables set entry but permits save", async () => {
  await scene("P07-12");
  assert.equal(
    await phone.getByLabel("Set 3 weight", { exact: true }).isDisabled(),
    true,
  );
  assert.equal(
    await phone
      .getByRole("button", { name: "Complete set 3", exact: true })
      .isDisabled(),
    true,
  );
  const old = (await state()).history.length;
  await phone.getByRole("button", { name: /Save and end workout/ }).click();
  await click("Save Workout");
  await phone.getByText("How did that feel?", { exact: true }).waitFor();
  assert.equal((await state()).history.length, old + 1);
  assert.equal(
    (await state()).history
      .at(-1)
      .exercises.reduce((n, e) => n + e.sets.length, 0),
    8,
  );
});
await run(
  "A11 save failure and retry create exactly one history record",
  async () => {
    await scene("P08-08");
    const old = (await state()).history.length;
    await click("Retry save");
    await phone.getByText("How did that feel?", { exact: true }).waitFor();
    assert.equal((await state()).history.length, old + 1);
    await page.reload();
    await page.waitForFunction(() => window.__FORM__);
    assert.equal((await state()).history.length, old + 1);
  },
);
await run(
  "A12 private note edits without altering completed sets",
  async () => {
    await scene("P08-09");
    const before = (await state()).history.at(-1).exercises;
    await phone
      .getByLabel("今日健身心得", { exact: true })
      .fill("A steady session.");
    await click("保存心得");
    assert.equal((await state()).history.at(-1).journal, "A steady session.");
    assert.deepEqual((await state()).history.at(-1).exercises, before);
  },
);
await run(
  "A13 deleting one of same-day records keeps remaining day",
  async () => {
    await scene("P09-03");
    const before = (await state()).history.length;
    await phone.locator(".plan-row").first().click();
    await click("Delete workout");
    await phone
      .getByRole("dialog")
      .getByRole("button", { name: "Delete workout", exact: true })
      .click();
    const s = await state();
    assert.equal(s.history.length, before - 1);
    assert.equal(s.history.filter((h) => h.date === "2026-11-20").length, 1);
  },
);
await run(
  "A14/A15 neutral muscle map remains unchanged across period filters",
  async () => {
    await scene("P11-02");
    const fills = await phone.locator(".human").innerHTML();
    await click("Last 30 days");
    assert.equal(await phone.locator(".human").innerHTML(), fills);
    await click("Back");
    await phone
      .locator(".body-tabs button")
      .filter({ hasText: "Back" })
      .waitFor();
    assert.equal(
      (await page.evaluate(() => window.__FORM__.getUI())).back,
      true,
    );
  },
);
await run(
  "A15 units change display without modifying recorded kilograms",
  async () => {
    await scene("P15-04");
    const before = (await state()).history;
    await click("Kilograms (kg)");
    await click("Pounds (lb)");
    await click("Done");
    assert.deepEqual((await state()).history, before);
  },
);
await run(
  "A16 deleting personal template keeps draft and history snapshots",
  async () => {
    await scene("P07-03");
    const before = await state();
    await page
      .getByRole("button", { name: /01训练首页|01 训练首页/ })
      .click()
      .catch(() => page.locator(".studio-nav button").first().click());
    await click("My plans");
    await phone.locator(".plan-row").first().click();
    await click("Edit");
    await click("Delete plan");
    await phone
      .getByRole("dialog")
      .getByRole("button", { name: "Delete plan", exact: true })
      .click();
    const after = await state();
    assert.deepEqual(after.history, before.history);
    assert.equal(after.draft.name, before.draft.name);
    assert.equal(after.plans.length, before.plans.length - 1);
  },
);
await run("A22 new personal exercise starts with five empty sets", async () => {
  await scene("P07-01");
  const ex = (await state()).draft.exercises[0];
  assert.equal(ex.sets.length, 5);
  assert(ex.sets.every((t) => t.weight === "" && t.reps === "" && !t.done));
  await click("Complete set 1");
  assert.equal((await state()).draft.exercises[0].sets[0].done, false);
});
await run(
  "A23 recent three sets retain per-set values but no completion",
  async () => {
    await scene("P07-02");
    const e = (await state()).draft.exercises[0];
    assert.equal(e.sets.length, 3);
    assert(e.sets.every((t) => !t.done));
    assert.equal(new Set(e.sets.map((t) => t.weight)).size, 3);
  },
);
await run(
  "A24 adding a sixth set preserves earlier values and completion",
  async () => {
    await scene("P07-06");
    const before = (await state()).draft.exercises[0].sets;
    await click("+ Add set");
    const after = (await state()).draft.exercises[0].sets;
    assert.deepEqual(after.slice(0, -1), before);
    assert.equal(after.at(-1).done, false);
  },
);
await run(
  "A26 different targets and program calendars are independent",
  async () => {
    await scene("P03-03");
    await phone.getByText("6 / 8 days", { exact: true }).waitFor();
    await scene("P03-02");
    await phone.getByText("0 / 12 days", { exact: true }).waitFor();
  },
);
await run(
  "Extra tutorial genuinely pauses and resumes local animation",
  async () => {
    await scene("P06-01");
    await click("Pause animation");
    assert.equal(
      await phone.locator(".lifter").getAttribute("class"),
      "lifter paused",
    );
    await click("Play animation");
    assert.equal(
      await phone.locator(".lifter").getAttribute("class"),
      "lifter ",
    );
  },
);
await run(
  "Extra manual history validation and save update calendar",
  async () => {
    await scene("P10-05");
    await click("Save changes");
    assert(await phone.getByRole("alert").isVisible());
    await phone.getByLabel("kg", { exact: true }).fill("25");
    const old = (await state()).history.length;
    await click("Save changes");
    assert.equal((await state()).history.length, old + 1);
    assert.equal((await state()).history.at(-1).manual, true);
  },
);
await run(
  "Extra first login cancellation retains draft and no history",
  async () => {
    await scene("P08-04");
    const before = (await state()).history.length;
    await click("Not now · Keep my draft");
    assert((await state()).draft);
    assert.equal((await state()).history.length, before);
  },
);
await run(
  "Extra phone-sized view keeps core controls in viewport",
  async () => {
    await page.setViewportSize({ width: 393, height: 852 });
    await scene("P07-03");
    assert(
      await phone.getByRole("button", { name: /Finish Workout/ }).isVisible(),
    );
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      393,
    );
    await page.screenshot({ path: "output/playwright/mobile-training.png" });
    await page.setViewportSize({ width: 1440, height: 1000 });
  },
);
await run(
  "Extra editor selection creates directly with no parameter form",
  async () => {
    await reset();
    await click("My plans");
    await click("Create a plan");
    await phone.getByLabel("Plan name", { exact: true }).fill("New session");
    await click("+ Add exercises");
    await click("Select Forearm Plank");
    await click("Add exercises · 1");
    assert.equal((await state()).plans[0].name, "New session");
    await phone
      .getByRole("button", { name: "Start Workout", exact: true })
      .waitFor();
  },
);
await run(
  "Extra replacing unfinished movement keeps completed work and template",
  async () => {
    await scene("P07-03");
    const old = (await state()).draft.exercises[0];
    const template = (await state()).plans[0];
    await click("Replace unfinished movement");
    await click("Select Dumbbell Curl");
    await click("Replace unfinished movement · 1");
    const s = await state();
    assert.deepEqual(
      s.draft.exercises[0].sets,
      old.sets.filter((t) => t.done),
    );
    assert.equal(s.draft.exercises[1].id, "curl");
    assert.deepEqual(s.plans[0], template);
  },
);
await run(
  "Extra onboarding answers resume at same question after refresh",
  async () => {
    await page.evaluate(() =>
      localStorage.removeItem("form-strength-prototype-v1"),
    );
    await page.reload();
    await page.waitForFunction(() => window.__FORM__);
    await click("Make it yours");
    await phone.getByRole("button", { name: /Build muscle/ }).click();
    await click("Continue");
    await phone.getByRole("button", { name: /3 days/ }).click();
    await click("Continue");
    await click("Continue");
    await phone.getByLabel("Height · cm", { exact: true }).fill("178");
    await phone.getByLabel("Weight · kg", { exact: true }).fill("74");
    await page.reload();
    await page.waitForFunction(() => window.__FORM__);
    assert.equal((await state()).step, 4);
    assert.equal((await state()).profile.height, "178");
    assert.equal((await state()).profile.weight, 74);
    await phone.getByLabel("Height · cm", { exact: true }).waitFor();
  },
);
await run(
  "Extra paywall cancellation restores detail scroll position",
  async () => {
    await scene("P03-02");
    await phone
      .locator(".screen")
      .evaluate((el) => (el.scrollTop = el.scrollHeight));
    const before = await phone
      .locator(".screen")
      .evaluate((el) => el.scrollTop);
    await click("Start Workout");
    await click("Back");
    const after = await phone.locator(".screen").evaluate((el) => el.scrollTop);
    assert(Math.abs(after - before) < 3);
  },
);
await run(
  "Extra mobile membership placeholder and reset controls remain usable",
  async () => {
    await page.setViewportSize({ width: 393, height: 852 });
    await scene("P14-01");
    await phone.getByText("暂无内容", { exact:true }).waitFor();
    await page.locator(".mobile-demo").click();
    await page
      .getByRole("button", { name: "加载场景（先确认重置）", exact: true })
      .click();
    await click("Keep my changes");
    await page.setViewportSize({ width: 1440, height: 1000 });
  },
);
const report = {
  browser: await b.version(),
  runDate: "2026-11-20",
  results,
  errors,
  network,
  passed: results.filter((r) => r.status === "PASS").length,
  total: results.length,
};
await writeFile(
  "output/playwright/browser-report.json",
  JSON.stringify(report, null, 2),
);
console.log(
  JSON.stringify({
    passed: report.passed,
    total: report.total,
    errors,
    network,
  }),
);
await b.close();
if (report.passed !== report.total || errors.length || network.length)
  process.exitCode = 1;
