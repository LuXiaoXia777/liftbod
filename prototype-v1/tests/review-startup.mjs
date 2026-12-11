import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const html = await readFile(new URL("../Liftbod-完整评审原型.html", import.meta.url), "utf8");
const bootstrap = html.lastIndexOf("<script>", html.indexOf("function focusReviewPhone("));
const renderer = html.lastIndexOf("<script>");
assert.ok(bootstrap > 0 && renderer > bootstrap);
let delayedResponse;
const server = createServer((request, response) => {
  if (request.url === "/favicon.ico") {
    response.writeHead(204).end();
    return;
  }
  response.setHeader("Content-Type", "text/html; charset=utf-8");
  if (!delayedResponse) {
    response.end(html);
    return;
  }
  delayedResponse(response);
  response.write(html.slice(0,bootstrap));
});
await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
const browser = await chromium.launch({channel:"chrome",args:["--disable-gpu"]});
try {
  const page = await browser.newPage({viewport:{width:1460,height:970}});
  page.setDefaultTimeout(8000);
  const base = `http://127.0.0.1:${server.address().port}/`;
  await page.goto(base+"#screen-P14-01");
  await page.locator('#live-note-architecture[href$="#P14-01"]').waitFor();

  const responseReady = new Promise(resolve => { delayedResponse = resolve; });
  await page.reload({waitUntil:"commit"});
  const response = await responseReady;
  await page.locator('#screen-P20-11').waitFor({state:"attached"});
  assert.equal(await page.locator("#all-pages-view").isHidden(),true,
    "底层画板就绪之前不应露出排版用的页面列表");
  assert.equal(await page.locator("#interactive-view").isHidden(),true);

  response.write(html.slice(bootstrap,renderer));
  await page.locator('[data-preview-id="P20-11"] .phone').waitFor({state:"attached"});
  assert.equal(await page.locator("#all-pages-view").isHidden(),true,
    "预览已生成，画板定位前仍应隐藏列表");
  response.end(html.slice(renderer));
  delayedResponse = null;

  await page.locator("#flow-viewport").waitFor();
  assert.equal(new URL(page.url()).hash,"#all");
  assert.equal(await page.locator("#flow-scope").inputValue(),"selection");
  assert.equal(await page.locator("#flow-wires g[data-source]").count(),0);
  assert.equal(await page.locator(".gallery-intro").isHidden(),true);
  assert.equal(await page.locator("#interactive-view").isHidden(),true);
  const cardsFit = await page.locator("#flow-viewport").evaluate(viewport => {
    const bounds = viewport.getBoundingClientRect();
    const cards = [...viewport.querySelectorAll(".screen-card")];
    return cards.length > 0 && cards.every(card => {
      const box = card.getBoundingClientRect();
      return box.left >= bounds.left && box.right <= bounds.right &&
        box.top >= bounds.top && box.bottom <= bounds.bottom;
    });
  });
  assert.equal(cardsFit,true,"首屏显示的画板应容纳全部页面");
  await page.waitForFunction(() => document.querySelector('[data-preview-id="P21-29"]')
    .shadowRoot.querySelector(".screen").scrollTop > 0);
  await page.goto(base+"?boards=1#all");
  await page.locator(".gallery-intro").waitFor();
  assert.equal(await page.locator("#flow-world").count(),0);
  console.log("慢速刷新前后、默认全览及静态导出入口通过");
} finally {
  server.closeAllConnections();
  server.close();
  await browser.close();
}
