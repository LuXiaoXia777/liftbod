import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
let browser;try{browser=await chromium.launch()}catch{browser=await chromium.launch({channel:'chrome'})}
const page=await browser.newPage({viewport:{width:1600,height:1080}});page.setDefaultTimeout(7000);const errors=[];page.on('pageerror',e=>errors.push(e.message));const results=[];
for(const file of ['查看 FORM 全部页面.html','index.html','opendesign-export/index.html']){
 await page.goto(pathToFileURL(resolve(file)).href);await page.getByRole('button',{name:'交互模式',exact:true}).click();
 const frame=page.frameLocator('iframe');await frame.getByRole('button',{name:'Make it yours',exact:true}).click();
 await page.getByRole('heading',{name:'训练目标 · 1/5',exact:true}).waitFor();
 await frame.getByRole('button',{name:/Build muscle/}).click();await page.getByText('已选择目标；可以继续，也可重新选择。',{exact:true}).waitFor();
 if(file.startsWith('查看'))await page.screenshot({path:'output/playwright/live-notes-onboarding.png'});
 await frame.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('heading',{name:'每周频次 · 2/5',exact:true}).waitFor();
 await frame.getByRole('button',{name:'Skip',exact:true}).click();await page.getByRole('heading',{name:'训练首页',exact:true}).waitFor();
 const child=page.frames().find(f=>f!==page.mainFrame());await child.evaluate(()=>window.__FORM__.openState('P08-04'));
 await page.getByRole('heading',{name:'首次保存 · 登录',exact:true}).waitFor();
 await frame.getByRole('button',{name:'Continue with email',exact:true}).click();await page.getByRole('heading',{name:'邮箱登录／注册',exact:true}).waitFor();
 await page.getByRole('button',{name:'全部页面',exact:true}).click();assert.equal(await page.locator('#live-notes').isVisible(),false);
 await page.getByRole('button',{name:'交互模式',exact:true}).click();await page.getByRole('heading',{name:'邮箱登录／注册',exact:true}).waitFor();
 await page.setViewportSize({width:900,height:950});assert.equal(await page.locator('#live-notes').isVisible(),true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),900);await page.setViewportSize({width:1600,height:1080});
 results.push({file,status:'PASS',checked:['initial context','answer updates','next step','home navigation','login dialog','email dialog','mode switch','narrow viewport']});
 // Clear only this isolated test browser's storage so the next entry starts fresh.
 await child.evaluate(()=>localStorage.clear());
}
assert.deepEqual(errors,[]);await writeFile('opendesign-export/verification/live-notes-check.json',JSON.stringify({results,errors},null,2));console.log(JSON.stringify({results,errors}));await browser.close();
