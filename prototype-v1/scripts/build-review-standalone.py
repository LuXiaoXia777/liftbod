from pathlib import Path
import re,base64,json,mimetypes,subprocess,tempfile
root=Path(__file__).resolve().parents[1]
s=(root/'scripts/review-shell.template').read_text()
inventory=json.loads((root/'app/inventory.json').read_text())
screens=[dict(id=r['ID'],group=r['分组编号'],journey=r['流程'],name=r['页面或状态'],purpose=r['页面或状态'],summary=r['画板摘要'],entry=r['入口'],exit=r['主要操作与出口'],notes=r['依据'],family=r.get('画板对照组'),focus=r.get('画板定位'),mergedInto=r.get('画板归并至'),sharedLayout=r.get('画板共用界面',False),component=r.get('画板组件'),stateLink=r.get('画板状态入口'),startRow=r.get('画板另起一行',False)) for r in inventory]
screen_count=sum(not screen['mergedInto'] and not screen['id'].startswith('D00') for screen in screens)
s=s.replace('__REVIEW_SCREENS__',json.dumps(screens,ensure_ascii=False)).replace('__COUNT__',str(screen_count))
assets={}
def embed_asset(path):
    f=root/path.split('?')[0]
    if not f.is_file(): raise RuntimeError(path)
    mime=mimetypes.guess_type(f.name)[0] or 'text/plain'
    assets[path]=f.stat().st_size
    return 'data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()
s=re.sub(r'opendesign-export/[^\s\x22\x27<>]+\.(?:png|md)(?:\?v=[a-f0-9]+)?',lambda match:embed_asset(match.group(0)),s)
s=s.replace('src="Liftbod-Prototype.html#embed"','title="embedded-prototype"')
with tempfile.TemporaryDirectory(prefix='liftbod-build-') as tmp:
    guide=(root/'Liftbod-设计规范.html').read_text()
    definitions=re.findall(r'<style id="liftbod-foundations">(.*?)</style>',guide,re.S)
    if len(definitions)!=1: raise ValueError('设计规范中必须有一处 liftbod-foundations 样式定义')
    foundations=re.sub(r'url\("(app/assets/navigation/[^"\n]+\.svg)"\)',lambda match:f'url("{embed_asset(match[1])}")',definitions[0])
    css_files=[Path(tmp)/'liftbod-foundations.css',root/'app/styles.css',root/'app/pages/library/library.css',root/'app/pages/cycle/cycle.css',root/'app/pages/workout/workout.css']
    css_files[0].write_text(foundations)
    css='\n'.join(file.read_text() for file in css_files)
    missing=set(re.findall(r'var\((--lb-[\w-]+)',css))-set(re.findall(r'(--lb-[\w-]+)\s*:',definitions[0]))
    if missing: raise ValueError('设计规范缺少样式值 '+', '.join(sorted(missing)))
    compiled=Path(tmp)/'interactive.html' 
    subprocess.run(['node','scripts/build-standalone.mjs','--root','.', '--entry','app/main.jsx',*[arg for file in css_files for arg in ('--css',str(file))],'--out',str(compiled),'--title','Liftbod — Strength Training','--lang','zh-CN'],cwd=root,check=True)
    snapshot_path=Path(tmp)/'snapshots.json'
    subprocess.run(['node','scripts/render-review-snapshots.mjs',str(snapshot_path)],cwd=root,check=True)
    snapshots=json.loads(snapshot_path.read_text())
    preview_css=css.replace(':root',':host').replace('html[lang="zh-CN"]',':host')
    asset_styles=[]
    # Share embedded thumbnail sheets across the review gallery's shadow roots.
    for sheet in ('main-moves.webp','alternate-moves.webp'):
        data=embed_asset('app/pages/library/'+sheet)
        preview_css=preview_css.replace('url("'+sheet+'")', 'var(--'+sheet.split('.')[0]+')')
        asset_styles.append(f':root{{--{sheet.split(".")[0]}:url("{data}")}}')
    s=s.replace('</head>','<style>'+foundations+''.join(asset_styles)+'</style></head>')
    prototype=compiled.read_text().replace('decodeURIComponent(location.hash.slice(1))', '"embed"')
payload=base64.b64encode(prototype.encode()).decode()
timeline_position=(root/'app/pages/cycle/timeline-position.js').read_text().replace('export function ','function ')
preview_focus=timeline_position+'''
function focusReviewPhone(root, selector) {
  const timeline = root.querySelector(".plan-timeline-home");
  if (timeline) {
    syncPlanMasthead(timeline);
    focusNextPlanDay(timeline);
    timeline.onscroll = () => syncPlanTrack(timeline);
    return;
  }
  focusReviewSection(root, selector);
}
'''
bootstrap=preview_focus+'''
const prototypeBytes=Uint8Array.from(atob(PROTOTYPE_PAYLOAD),c=>c.charCodeAt(0));
const standalonePrototypeURL=URL.createObjectURL(new Blob([prototypeBytes],{type:'text/html'}));
prototypeFrame.srcdoc=new TextDecoder().decode(prototypeBytes);
const sourceSnapshots=SNAPSHOT_PAYLOAD;
const sourceStyles=SNAPSHOT_CSS;
function focusReviewPreview(target){
 if(!target.offsetWidth)return;
 const layout=target.closest("#flow-world") ? "canvas" : "gallery";
 if(target.dataset.reviewFocused===layout)return;
 focusReviewPhone(target.shadowRoot,target.dataset.reviewFocus);
 target.dataset.reviewFocused=layout;
}
const previewObserver=new ResizeObserver(entries=>{
 for(const {target,contentRect} of entries){
  const scale=contentRect.width/393;
  target.shadowRoot.querySelector('.preview-canvas').style.transform='scale('+scale+')';
  if(scale)focusReviewPreview(target);
  target.parentElement.style.setProperty('--preview-scale',scale);
 }
});
for(const target of document.querySelectorAll('[data-preview-id]')){
 const shadow=target.attachShadow({mode:'open'});
 const style=document.createElement('style');style.textContent=sourceStyles+'\\n:host{display:block;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px}.preview-canvas{width:393px;height:852px;transform-origin:top left;pointer-events:none}.phone{width:393px!important;height:852px!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important}';
 const canvas=document.createElement('div');canvas.className='preview-canvas';canvas.innerHTML=sourceSnapshots[target.dataset.previewId];
 shadow.append(style,canvas);previewObserver.observe(target);
}
for(const target of document.querySelectorAll('[data-component-id]')){
 const sample=screenById.get(target.dataset.componentId).component;
 const source=document.createElement('template');
 source.innerHTML=sourceSnapshots[target.dataset.componentId];
 const shadow=target.attachShadow({mode:'open'});
 const style=document.createElement('style');
 style.textContent=sourceStyles+`\n
 .phone.component-preview{display:grid;gap:var(--lb-space-8);width:auto;height:auto;min-height:0;
   margin:0;overflow:visible;box-shadow:none;border:0;border-radius:0;background:transparent;
   font-size:var(--lb-body)}
 .component-preview .cycle-weight-form,.component-preview .plan-settings-schedule,
 .component-preview .error,.component-preview .workout-summary-feelings,
 .component-preview .workout-summary-journal{margin:0}
 .component-preview .plan-detail-block{margin:0;padding:0;background:transparent}
 .component-preview .workout-summary-journal{padding:0;background:transparent}
 .component-preview .workout-summary-journal textarea{min-height:58px;resize:none}
 .component-preview .intake-date{margin:0}
 .component-preview .workout-summary-feelings{gap:var(--lb-space-6)}
 .component-preview .cycle-feedback-difficulty{grid-template-columns:1fr}
 `;
 const frame=document.createElement('div');
 frame.className='phone component-preview';
 const content=document.createElement('div');
 if(sample.classes)content.className=sample.classes;
 for(const selector of sample.selectors){
  const node=source.content.querySelector(selector);
  if(!node)throw new Error(target.dataset.componentId+' 缺少画板组件 '+selector);
  content.append(node);
 }
 frame.append(content);
 shadow.append(style,frame);
}

document.addEventListener('click', event=>{
 const a=event.target.closest('a');if(!a)return;
 const href=a.getAttribute('href')||'';
 if(href.startsWith('Liftbod-Prototype.html#state=')){
  event.preventDefault();navigateToScreen(href.split('=')[1]);window.scrollTo(0,0);
 }else if(href.startsWith('data:')){
  event.preventDefault();const comma=href.indexOf(',');
  const bytes=Uint8Array.from(atob(href.slice(comma+1)),c=>c.charCodeAt(0));
  const url=URL.createObjectURL(new Blob([bytes],{type:href.slice(5,href.indexOf(';'))}));
  window.open(url,'_blank');
 }
});
'''.replace('PROTOTYPE_PAYLOAD',json.dumps(payload)).replace('SNAPSHOT_PAYLOAD',json.dumps(snapshots,ensure_ascii=False).replace('</','<\\/')).replace('SNAPSHOT_CSS',json.dumps(preview_css).replace('</','<\\/'))
s=s.replace('</head>', '<style>'+(root/'scripts/flow-canvas.css').read_text()+'</style></head>')
canvas='\n'.join((root/'scripts'/file).read_text() for file in ['flow-routes.js','flow-canvas.js'])
startup='\nreviewReady = true;\nreadReviewLink();'
s=s.replace('</body>','<script>'+bootstrap+'</script><script>'+canvas+startup+'</script></body>')
output=root/'Liftbod-完整评审原型.html'
output.write_text(s)
print(json.dumps({'file':str(output),'bytes':output.stat().st_size,'embedded_assets':len(assets)},ensure_ascii=False))

architecture=root/'Liftbod-功能架构图.html'
data=json.dumps({'screens':screens,'snapshots':snapshots,'previewStyle':preview_css},ensure_ascii=False)
template=(root/'scripts/architecture.template.html').read_text()
for marker, value in {
    '__FOUNDATIONS__': foundations+'\n'+'\n'.join(asset_styles),
    '__FLOW_ROUTES__': preview_focus+(root/'scripts/flow-routes.js').read_text(),
    '__ARCHITECTURE_BOARD__': (root/'scripts/architecture-board.js').read_text(),
    '__ARCHITECTURE_DATA__': data.replace('<',r'\u003c'),
}.items():
    template=template.replace(marker,value)
architecture.write_text(template)
print(json.dumps({'file':str(architecture),'states':len(screens)},ensure_ascii=False))
