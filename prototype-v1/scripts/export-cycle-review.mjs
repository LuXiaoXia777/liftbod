import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const out=new URL('evidence/V2-评审图/',root);
await mkdir(out,{recursive:true});
const source=new URL('Liftbod-完整评审原型.html',root);
const digest=async()=>createHash('sha256').update(await readFile(source)).digest('hex');
const revision=await digest();
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1460,height:1040}});
 await page.goto(source.href+'?boards=1#interactive');
 await page.frameLocator('iframe').locator('.phone .cycle-page .intake-title').waitFor();
 await page.screenshot({path:decodeURIComponent(new URL('交互模式.png',out).pathname)});
 await page.getByRole('button',{name:'全部页面',exact:true}).click();
 const states=JSON.parse(await readFile(new URL('app/inventory.json',root),'utf8'));
 const pages=states.filter(state=>!state.画板归并至);
 const groups=page.locator('#all-pages-view .journey');
 // Size the export to the widest declared board at full card width.
 const exportWidth=await groups.evaluateAll(sections=>{
  const width=Math.max(...sections.map(section=>parseFloat(getComputedStyle(section).maxWidth)));
  return Math.max(3440,Math.ceil(width+innerWidth-document.getElementById('all-pages-view').clientWidth));
 });
 await page.setViewportSize({width:exportWidth,height:1040});
 const index=[];
 for (let i=0;i<await groups.count();i++){
  const group=groups.nth(i),name=await group.locator('h2').first().innerText();
  const ids=await group.locator('.screen-card').evaluateAll(cards=>cards.map(card=>card.id.slice(7)));
  const file='分组-'+String(i+1).padStart(2,'0')+'.png';
  await group.screenshot({path:decodeURIComponent(new URL(file,out).pathname),
   style:"body > header { position: static !important; }"});
  const merged=states.filter(state=>ids.includes(state.画板归并至)).map(state=>state.ID);
  index.push({name,file,ids,merged});
 }
 const exported=new Set(index.flatMap(group=>group.ids));
 if (exported.size!==pages.length || pages.some(state=>!exported.has(state.ID)) ||
     states.some(state=>state.画板归并至 && !exported.has(state.画板归并至)))
  throw Error('图板覆盖数与页面清单不一致');
 await writeFile(new URL('索引.md',out),'# 全部页面评审图\n\n'+index.map(g=>'- ['+g.name+' · '+g.ids.length+' 张页面稿]('+g.file+')\n  '+g.ids.join('、')+
  (g.merged.length ? '\n  归并的组件状态：'+g.merged.join('、') : '')).join('\n')+'\n');
 if(revision!==await digest())throw Error('原型在导出期间发生了变化，请重新导出');
 await writeFile(new URL('source.sha256',out),revision+'\n');
 console.log(pages.length+' 张页面稿，'+(states.length-pages.length)+' 个归并状态，'+index.length+' 张分组图');
}finally{await browser.close();}
