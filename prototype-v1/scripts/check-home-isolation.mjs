import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const inventory = JSON.parse(await readFile(new URL('../app/inventory.json', import.meta.url), 'utf8'));
const url = new URL('../Liftbod-完整评审原型.html', import.meta.url).href;
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1512, height: 1050 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const phone = page.frameLocator('#interactive-view iframe').locator('.phone');
  const selectReviewState = id => page.locator(`#page-map a[data-screen-id="${id}"]`).click();
  const myPlans = phone.getByRole('button', { name: '我的计划', exact: true });
  const back = phone.getByRole('button', { name: '返回', exact: true });
  const assertHome = async () => {
    await myPlans.waitFor();
    assert.equal(await phone.getByRole('tab', { name: /^(官方计划|我的计划)$/ }).count(), 0);
    assert.equal(await phone.locator('.official-program-list').count(), 1);
    assert.equal(await phone.locator('.personal-plan-list').count(), 0);
  };

  await selectReviewState('P02-08');
  await assertHome();
  assert.equal(await phone.getByRole('heading', { name: '今天练什么' }).count(), 0);
  await myPlans.click();
  await phone.getByRole('heading', { name: '我的计划', exact: true }).waitFor();
  assert.equal(await phone.locator('.personal-plan-list .plan-row').count(), 0);
  await phone.getByRole('button', { name: '创建计划', exact: true }).click();
  await phone.getByRole('heading', { name: '创建计划', exact: true }).waitFor();
  await back.click();
  await phone.getByRole('heading', { name: '我的计划', exact: true }).waitFor();
  await phone.getByRole('button', { name: '创建计划', exact: true }).click();
  await phone.getByRole('textbox', { name: '计划名称' }).fill('首次个人计划');
  await phone.getByRole('button', { name: '添加动作', exact: true }).click();
  await phone.locator('.exercise-result-toggle').first().click();
  await phone.locator('.library-selection-footer button').click();
  await phone.getByRole('button', { name: '保存', exact: true }).click();
  await phone.getByRole('heading', { name: '首次个人计划', exact: true }).waitFor();
  await back.click();
  await phone.getByRole('heading', { name: '我的计划', exact: true }).waitFor();
  assert.equal(await phone.locator('.personal-plan-list .plan-row').count(), 1);
  assert.match(await phone.locator('.personal-plan-list .plan-row').innerText(), /首次个人计划/);
  await back.click();
  await assertHome();

  await selectReviewState('P02-01');
  await assertHome();
  await myPlans.click();
  await phone.getByRole('heading', { name: '我的计划', exact: true }).waitFor();
  assert.equal(await phone.locator('.personal-plan-list .plan-row').count(), 3);
  assert.equal(await phone.getByRole('button', { name: '创建计划', exact: true }).count(), 1);
  await phone.locator('.personal-plan-list .plan-row').first().click();
  const start = phone.getByRole('button', { name: '开始训练', exact: true });
  await start.waitFor();
  await back.click();
  await phone.getByRole('heading', { name: '我的计划', exact: true }).waitFor();
  await phone.locator('.personal-plan-list .plan-row').first().click();
  await start.click();
  await phone.getByRole('button', { name: '结束训练', exact: true }).waitFor();

  await selectReviewState('P02-10');
  await phone.getByRole('heading', { name: '今天练什么', exact: true }).waitFor();
  assert.equal(await phone.locator('.today-training-card').count(), 1);
  await phone.getByRole('button', { name: '查看安排', exact: true }).click();
  await phone.getByRole('button', { name: '安排', exact: true, pressed: true }).waitFor();

  await page.getByRole('button', { name: '全部页面', exact: true }).click();
  const preview = id => page.locator(`[data-preview-id="${id}"]`);
  assert.equal(await page.locator('[data-preview-id]').count(), inventory.filter(row => !row.ID.startsWith('D00')).length);
  assert.equal(await preview('P02-08').getByRole('button', { name: '我的计划', exact: true }).count(), 1);
  assert.equal(await preview('P02-08').getByRole('tab', { name: /^(官方计划|我的计划)$/ }).count(), 0);
  assert.equal(await preview('P02-02').locator('.personal-plan-list .plan-row').count(), 0);
  assert.equal(await preview('P02-09').locator('.personal-plan-list .plan-row').count(), 1);
  for (const id of ['P02-02', 'P02-09']) {
    assert.equal(await preview(id).getByRole('heading', { name: '我的计划', exact: true }).count(), 1);
    assert.equal(await preview(id).getByRole('button', { name: '创建计划', exact: true }).count(), 1);
  }
  await page.locator('#screen-P02-09 .state-link').click();
  await phone.getByRole('heading', { name: '我的计划', exact: true }).waitFor();
  assert.equal(await phone.locator('.personal-plan-list .plan-row').count(), 1);
  assert.deepEqual(errors, []);
  console.log('PASS: official home, empty/create/back, saved/detail/start, today and schedule, all-pages previews and state link');
} finally {
  await browser.close();
}
