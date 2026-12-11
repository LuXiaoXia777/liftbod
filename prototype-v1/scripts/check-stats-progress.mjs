import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { addDays, today } from '../app/engine.js';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1512, height: 1050 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('../Liftbod-完整评审原型.html', import.meta.url).href);
  const phone = page.frameLocator('#interactive-view iframe').locator('.phone');
  const open = id => page.locator(`#page-map a[data-screen-id="${id}"]`).click();
  const goal = phone.locator('[data-stats-section="goal"]');
  const overview = phone.locator('[data-stats-section="overview"]');
  const movements = phone.locator('[data-stats-section="movements"]');

  await open('P11-01');
  await goal.getByRole('button', { name: '记录起点' }).click();
  await phone.getByLabel('测量日期').fill(addDays(today(), -2));
  await phone.getByRole('spinbutton', { name: /体重/ }).fill('157');
  await phone.getByRole('button', { name: '保存身体记录' }).click();
  await goal.getByText('起点', { exact: true }).waitFor();
  assert.equal(await goal.getByText('最近一次', { exact: true }).count(), 0);
  await goal.getByRole('button', { name: '添加新记录' }).click();
  await phone.getByRole('spinbutton', { name: /体重/ }).fill('158.2');
  await phone.getByRole('spinbutton', { name: /体脂率/ }).fill('20.5');
  await phone.getByRole('button', { name: '保存身体记录' }).click();
  await goal.getByText('最近一次', { exact: true }).waitFor();
  assert.match(await goal.innerText(), /157 磅[\s\S]*158\.2 磅[\s\S]*20\.5%/);

  await open('P11-04');
  await movements.getByRole('combobox', { name: '选择动作' }).selectOption('bench');
  const goalBefore = await goal.innerText();
  const actionsBefore = await movements.innerText();
  for (const name of ['本月', '本年', '本周']) {
    await overview.getByRole('button', { name, exact: true }).click();
    assert.equal(await overview.getByRole('button', { name, exact: true }).getAttribute('aria-pressed'), 'true');
    assert.equal(await goal.innerText(), goalBefore);
    assert.equal(await movements.innerText(), actionsBefore);
  }
  const column = overview.getByRole('group', { name: '训练时长柱状图' }).getByRole('button').first();
  await column.click();
  const selectedLabel = await column.getAttribute('aria-label');
  assert.equal((await overview.getByRole('status').innerText()).replace(/\s+/g, ' '), selectedLabel.replace(' · ', ' '));
  await movements.locator('.stats-movement-record').first().click();
  await phone.getByRole('heading', { name: '训练记录' }).waitFor();
  await phone.getByRole('button', { name: '返回', exact: true }).click();
  assert.equal(await movements.getByRole('combobox').inputValue(), 'bench');

  await page.getByRole('button', { name: '全部页面', exact: true }).click();
  for (const id of ['P11-01', 'P11-02', 'P11-03', 'P11-04', 'P11-05']) {
    const preview = page.locator(`[data-preview-id="${id}"]`);
    assert.deepEqual(await preview.locator('[data-stats-section]').evaluateAll(items => items.map(item => item.dataset.statsSection)), ['goal', 'overview', 'movements']);
    assert.equal(await preview.locator('.stats-dual-map, .stats-muscle-tabs').count(), 0);
  }
  await page.locator('#screen-P11-05 .state-link').click();
  await phone.getByRole('button', { name: '保存身体记录' }).waitFor();
  assert.deepEqual(errors, []);
  console.log('PASS: body recordings, period isolation, duration bars, original workout return, five statistics previews');
} finally {
  await browser.close();
}
