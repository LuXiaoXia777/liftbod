import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { addDays, OFFICIAL } from '../app/engine.js';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1512, height: 1050 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('../Liftbod-完整评审原型.html', import.meta.url).href);
  const phone = page.frameLocator('#interactive-view iframe').locator('.phone');
  const button = (scope, name) => scope.getByRole('button', { name, exact: true });
  const selectState = id => page.locator(`#page-map a[data-screen-id="${id}"]`).click();
  const nav = phone.locator('.nav-bottom');
  const schedule = phone.locator('.calendar-schedule');
  const plans = schedule.locator('.agenda-plans button');
  const fullPlan = plans.filter({ hasText: '全身基础训练' });
  const records = phone.locator('.planning-calendar');
  const recordedActions = phone.locator('.day-workout .plan-row');
  const active = name => phone.getByRole('button', { name, exact: true, pressed: true }).waitFor();
  const start = button(phone, '开始训练');
  const officialPlan = OFFICIAL.find(plan => plan.id === 'full');
  const dateInSchedule = iso => button(schedule, '选择 ' + iso);
  const today = () => schedule.locator('.cycle-day').first().getAttribute('aria-label').then(label => label.slice(-10));
  const openSchedule = async () => {
    await button(phone, '查看安排').click();
    await active('安排');
  };
  const save = async (sets, full) => {
    await button(phone, '结束训练').click();
    const menu = phone.locator('.sheet').filter({ hasText: '结束本次训练？' });
    assert.equal(await button(menu, '继续训练').count(), full ? 0 : 1);
    await button(menu, '结束训练').click();
    const summary = phone.locator('.workout-summary');
    await summary.waitFor();
    assert.equal(await summary.locator('.workout-summary-stats dd').nth(1).innerText(), sets + ' 组');
    await button(phone, '返回日历').click();
    await active('记录');
  };
  const weekForward = async () => {
    const strip = schedule.locator('.cycle-dates');
    await button(schedule, '下一周').click();
    await strip.evaluate(el => new Promise(resolve => {
      if (el.scrollLeft > 0) resolve();
      else el.addEventListener('scroll', resolve, { once: true });
    }));
  };

  await selectState('P02-08');
  await button(nav, '日历').click();
  await active('记录');
  await records.waitFor();
  assert.equal(await schedule.count(), 0);
  const futureCell = records.locator('.cal-grid button[disabled]').first();
  if (await futureCell.count()) assert.equal(await futureCell.getAttribute('class'), '');
  await button(phone, '安排').click();
  await active('安排');
  await schedule.getByText('加入官方计划后，可以在这里查看训练安排。', { exact: true }).waitFor();
  await button(nav, '日历').click();
  await active('记录');

  await selectState('P02-10');
  await openSchedule();
  const date = await today();
  assert.equal(await dateInSchedule(date).getAttribute('aria-pressed'), 'true');
  assert.equal(await plans.count(), 1);
  assert.match(await plans.first().innerText(), /全身基础训练/);
  assert.match(await schedule.locator('.agenda-month strong').innerText(), /\d{4}年\d{1,2}月/);
  await weekForward();
  const laterDate = addDays(date, 7);
  await dateInSchedule(laterDate).click();
  assert.equal(await dateInSchedule(laterDate).getAttribute('aria-pressed'), 'true');
  await dateInSchedule(date).click();

  await button(phone, '提醒').click();
  const reminderSheet = phone.locator('.sheet').filter({ hasText: '训练日提醒' });
  await reminderSheet.getByRole('checkbox', { name: '全身基础训练' }).waitFor();
  await button(reminderSheet, '完成').click();
  await fullPlan.click();
  await start.waitFor();
  assert.match(await phone.locator('.cycle-topline').innerText(), /0\/8/);
  await button(phone, '返回').click();
  await active('安排');
  assert.equal(await dateInSchedule(date).getAttribute('aria-pressed'), 'true');

  await plans.first().click();
  await start.click();
  await button(phone, '完成第1组').click();
  await save(1, false);
  assert.equal(await recordedActions.count(), 1);
  assert.match(await recordedActions.first().innerText(), /杠铃深蹲/);
  assert.equal(await phone.locator('.agenda-plans').count(), 0);
  await button(phone, '安排').click();
  await active('安排');
  assert.equal(await plans.count(), 1);
  assert.match(await plans.first().innerText(), /全身基础训练/);
  await plans.first().click();
  await start.waitFor();
  assert.match(await phone.locator('.cycle-topline').innerText(), /0\/8/);

  await start.click();
  const actionToggles = phone.locator('.training-exercise-toggle');
  for (let i = 0; i < officialPlan.exercises.length; i++) {
    if (i > 0) await actionToggles.nth(i).click();
    for (let set = 1; set <= officialPlan.sets; set++) {
      const rest = phone.locator('.workout-break');
      if (await rest.count()) {
        const skip = button(rest, '跳过');
        if (await skip.isVisible()) await skip.click();
        await button(rest, '开始下一组').click();
      }
      await button(phone, `完成第${set}组`).click();
    }
  }
  await save(officialPlan.exercises.length * officialPlan.sets, true);
  assert.equal(await phone.locator('.day-workout').count(), 2);
  assert.equal(await recordedActions.count(), 1 + officialPlan.exercises.length);
  await button(phone, '安排').click();
  await active('安排');
  assert.equal(await plans.count(), 0);
  assert.equal(await dateInSchedule(date).locator('span').innerText(), '');
  await schedule.getByText('这一天没有待练计划。', { exact: true }).waitFor();
  const upcoming = schedule.locator('.cycle-day.training-day');
  let nextDate;
  for (const day of await upcoming.all()) {
    await day.click();
    if (await fullPlan.count()) {
      nextDate = (await day.getAttribute('aria-label')).slice(-10);
      break;
    }
  }
  assert.ok(nextDate > date, 'the completed plan still has a future session');
  await fullPlan.click();
  await button(phone, "改到今天").waitFor();
  assert.match(await phone.locator('.cycle-topline').innerText(), /1\/8/);
  await button(phone, '返回').click();
  await active('安排');
  assert.equal(await dateInSchedule(nextDate).getAttribute('aria-pressed'), 'true');
  await button(nav, '日历').click();
  await active('记录');
  assert.equal(await recordedActions.count(), 1 + officialPlan.exercises.length);

  await page.getByRole('button', { name: '全部页面', exact: true }).click();
  const preview = id => page.locator(`[data-preview-id="${id}"]`);
  await preview('P09-15').waitFor();
  const previewPlans = id => preview(id).locator('.agenda-plans button').count();
  assert.equal(await preview('P02-10').getByRole('button', { name: '查看安排', exact: true }).count(), 1);
  assert.equal(await preview('P09-03').getByRole('button', { name: '记录', exact: true, pressed: true }).count(), 1);
  for (const id of ['P03-11', 'P09-15', 'P09-16', 'P09-17']) {
    assert.equal(await preview(id).getByRole('button', { name: '安排', exact: true, pressed: true }).count(), 1);
  }
  assert.equal(await previewPlans('P09-15'), 1);
  assert.equal(await previewPlans('P09-16'), 0);
  assert.equal(await previewPlans('P09-17'), 0);
  await page.locator('#screen-P09-15 .state-link').click();
  await active('安排');
  assert.equal(await plans.count(), 1);
  assert.deepEqual(errors, []);
  console.log('PASS: default records, home schedule, week navigation, partial and full saves, official check-in, future sessions, all-pages states and live links');
} finally {
  await browser.close();
}
