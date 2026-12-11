from pathlib import Path
import json,subprocess,re,hashlib
R=Path(__file__).resolve().parents[2];O=R/'项目资料/清理核查';TOKEN='It2zsiheIhPhTytTJbscoRccnBf';SID='KfoJqR'
def run(cmd):
 r=subprocess.run(['lark-cli','sheets']+cmd+['--spreadsheet-token',TOKEN,'--sheet-id',SID,'--as','user'],cwd=R,capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stderr[:1200])
 j=json.loads(r.stdout);assert j.get('ok');return j
p=O/'实操截图上传清单.json'
if p.exists():items=json.loads(p.read_text())
else:
 files=sorted(f for f in (R/'实操截图').rglob('*') if f.is_file() and f.suffix.lower() in ['.png','.jpg','.jpeg']);assert len(files)==139
 items=[]
 for idx,f in enumerate(files,2):
  rel=f.relative_to(R);product=rel.parts[1];date=next((x for x in rel.parts if re.fullmatch(r'\d{4}-\d{2}-\d{2}',x)),'未记录')
  if product=='补充Tab':product=f.name.split('_')[0]
  items.append({'path':str(rel),'product':product,'date':date,'row':idx,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'type':'整理预览图' if any(x in f.name for x in ['表格预览','导图预览','规则表格']) else '实操截图（文件原名）'})
 p.write_text(json.dumps(items,ensure_ascii=False,indent=2))
 style={'font_size':10,'vertical_alignment':'top','word_wrap':'auto-wrap'}
 rows=[[{'value':v,'cell_styles':dict(style,font_weight='bold',background_color='#F0F0F0')} for v in ['竞品','截图名称','实操日期','截图（点击放大）','类型']]]
 for i in items:rows.append([{'value':v,'cell_styles':style} for v in [i['product'],Path(i['path']).name,i['date'],'',i['type']]])
 run(['+cells-set','--range','A1:E140','--cells',json.dumps(rows,ensure_ascii=False)])
 run(['+cols-resize','--widths',json.dumps({'A':130,'B':270,'C':110,'D':240,'E':190})])
for n,i in enumerate(items,1):
 if i.get('token'):continue
 j=run(['+cells-set-image','--range','D'+str(i['row']),'--image',i['path']]);i['token']=j['data']['file_token'];p.write_text(json.dumps(items,ensure_ascii=False,indent=2))
 if n%20==0:print('Uploaded',n,'/ 139',flush=True)
run(['+rows-resize','--range','1:140','--type','auto'])
# Read all written cells; verify each image and filename, not merely API success.
seen={}
for start in range(1,141,35):
 end=min(start+34,140);j=run(['+cells-get','--range',f'A{start}:E{end}','--include','value'])
 assert not j['data'].get('has_more');(O/f'截图归档回读-{start}.json').write_text(json.dumps(j,ensure_ascii=False))
 for ran in j['data']['ranges']:
  for rn,cells in zip(ran['row_indices'],ran['cells']):seen[rn]=dict(zip(ran['col_indices'],cells))
for i in items:
 row=seen[i['row']];assert row['B'].get('value')==Path(i['path']).name
 assert any(x.get('image_token')==i['token'] for x in row['D'].get('rich_text',[]))
(O/'实操截图上传验收.json').write_text(json.dumps({'verified':True,'count':139,'url':'https://my.feishu.cn/wiki/HR5hwPilGiN7Mek05LMcDEaen8b?sheet='+SID},ensure_ascii=False))
print('Verified all 139 uploaded screenshots',flush=True)
