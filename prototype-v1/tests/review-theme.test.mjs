import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import vm from 'node:vm';
import {transform} from 'esbuild';
const dir=mkdtempSync(join(tmpdir(),'liftbod-review-check-'));
const inventory=JSON.parse(readFileSync('app/inventory.json','utf8'));
let pages;
try{const path=join(dir,'pages.json');execFileSync(process.execPath,['scripts/render-review-snapshots.mjs',path]);pages=JSON.parse(readFileSync(path,'utf8'));}finally{rmSync(dir,{recursive:true,force:true});}
test('all inventoried source-rendered states are present; home never includes the weekly summary',()=>{
 assert.deepEqual(Object.keys(pages),inventory.map(row=>row.ID));
 for(const [id,html] of Object.entries(pages)){
  assert.ok(html.includes('class="phone'),id);
  if(html.includes('home-screen'))assert.ok(!html.includes('weekly-summary'),id);
 }
});
test('calendar and statistics share two exclusive segments and render the correct content',()=>{
 for(const id of ['P23-01','P23-02','P23-03','P23-07','P23-04','P23-08']){
  const html=pages[id];
  assert.match(html,/aria-label="日历周期"/);
  assert.match(html,/aria-label="偏好与设置"/);
  assert.match(html,/aria-label="日历内容"/);
  assert.doesNotMatch(html,/>日<\/button>/);
 }
 assert.match(pages['P23-01'],/class="cycle-month"/);
 assert.match(pages['P23-07'],/class="calendar-year-days"/);
 assert.doesNotMatch(pages['P23-01'],/class="calendar-chart-path"/);
 for (const [id,range] of [['P23-04','month'],['P23-08','year']]) {
  assert.match(pages[id],new RegExp('data-period="'+range+'"'));
  assert.match(pages[id],/class="calendar-chart-path"/);
  assert.match(pages[id],/身体变化/);
  assert.match(pages[id],/动作进步/);
 }
 assert.match(pages['P23-05'],/保存测量/);
});
test('delivered HTML contains current source previews and syntactically valid scripts',()=>{
 const html=readFileSync('Liftbod-完整评审原型.html','utf8');
 assert.ok(!html.includes('data:image/png;base64'));
 assert.ok(html.includes('const sourceSnapshots='));
 for(const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);
 assert.ok(html.includes('repeat(3, minmax(0, 1fr))'));
});
test('shared stylesheet parses and includes reference background and frosted controls',async()=>{
 const css=readFileSync('app/styles.css','utf8');const result=await transform(css,{loader:'css'});
 assert.deepEqual(result.warnings,[]);assert.match(css,/--bg:\s*var\(--lb-page\)/);assert.match(css,/backdrop-filter:blur\(24px\)/);
});

test('library states render two filter entries below search, without muscle tabs',()=>{
 const library=Object.entries(pages).filter(([,html])=>html.includes('library-navigation'));assert.ok(library.length>=3);
 for(const [id,html] of library){assert.ok(html.includes('library-filter-pair'),id);assert.ok(html.includes('aria-label="肌群筛选"'),id);assert.ok(html.includes('aria-label="器械筛选"'),id);assert.ok(!html.includes('library-muscle-scroll'),id);assert.ok(!html.includes('library-tray-trigger'),id);assert.ok(html.indexOf('exercise-search')<html.indexOf('library-filter-pair'),id);}
});

test('training has a minimize control and minimized snapshot retains a return timer',()=>{assert.match(pages['P07-02'],/最小化训练，计时继续/);assert.match(pages['P07-14'],/workout-mini-bar/);assert.match(pages['P07-14'],/休息剩余/);assert.match(pages['P07-14'],/返回训练/);});

test('daily training and curated discovery have separate entry points',()=>{
 assert.match(pages['P21-09'],/定制我的计划/);
 assert.match(pages['P21-01'],/开始训练/);
 assert.match(pages['P21-10'],/替换 坐姿绳索划船/);
 assert.doesNotMatch(pages['P21-01'],/按恢复情况/);
 assert.match(pages['P22-01'],/官方计划筛选/);
 assert.match(pages['P22-01'],/按恢复情况/);
 assert.doesNotMatch(pages['P22-01'],/安排训练日|选择计划/);
 assert.match(pages['P22-02'],/开始训练/);
 assert.match(pages['P22-06'],/查看 Pro 权益/);
});

test('standalone classic scripts share a scope without duplicate declarations',()=>{
 const html=readFileSync('Liftbod-完整评审原型.html','utf8');
 const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(match=>match[1]);
 new vm.Script(scripts.join('\n;\n'));
});
