import{readFile,writeFile,rm}from'node:fs/promises';import{execFileSync}from'node:child_process';
const language=process.argv[2]||'zh';
const source=await readFile('Strength-Interactive-Prototype.html','utf8');
const selected=['P02-01','P03-01','P05-01','P06-01','P07-03','P11-02','P14-01','P15-01'];
const extra=`<style>.phone{height:auto!important;min-height:852px}.phone .screen{overflow:visible!important;flex:none}.board-grid{align-items:start}.sheet-shade{display:none}.official-program-list,.library-groups{padding-bottom:0!important}</style>`;
const prune=`<script>setTimeout(()=>{const ids=${JSON.stringify(selected)};document.querySelectorAll('.board-card').forEach(el=>{if(!ids.includes(el.querySelector('[data-screen-id]').dataset.screenId))el.remove()})},60)</script>`;
await writeFile('.long-pages-export.html',source.replace('</head>',extra+'</head>').replace('</body>',prune+'</body>'));
try{execFileSync(process.execPath,['scripts/export-boards.mjs','--root','.','--html','.long-pages-export.html#boards','--out-dir','opendesign-export/artifacts/'+(language==='en'?'en/':'')+'long-pages','--language',language,'--scale','2'],{stdio:'inherit'})}finally{await rm('.long-pages-export.html')}
