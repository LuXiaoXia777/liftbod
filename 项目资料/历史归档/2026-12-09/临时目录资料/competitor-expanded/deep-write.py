import json,subprocess,pathlib
p=pathlib.Path('/tmp/competitor-expanded');T='NhPps7wJbhcbPUteGXic1Fe1nps';cfg=json.load(open(p/'deep-data.json'));ids={};ops=[]
def call(cmd,args,content=None):
 r=subprocess.run(['lark-cli','sheets',cmd,'--spreadsheet-token',T,'--as','user']+args,input=content,capture_output=True,text=True);assert r.returncode==0,r.stderr;d=json.loads(r.stdout);assert d['ok'];return d['data']
w=call('+workbook-info',[]);existing={s['sheet_name']:s['sheet_id'] for s in w['sheets']}
for ix,(name,heads,rows) in enumerate(cfg):
 assert name not in existing,'avoid overwrite existing analysis'
 ids[name]=call('+sheet-create',['--title',name,'--index',str(ix+1),'--row-count','50','--col-count',str(len(heads))])['sheet_id']
 sid=ids[name];end=chr(64+len(heads));cells=[]
 for ri,row in enumerate([heads]+rows):
  line=[]
  for j,v in enumerate(row):
   style={'font_size':10,'word_wrap':'auto-wrap','vertical_alignment':'top','horizontal_alignment':'left','background_color':'#DDEBF7' if ri==0 else ('#F3F7FB' if ri%2 else '#FFFFFF')}
   if ri==0 or j==0:style['font_weight']='bold'
   c={'cell_styles':style}
   if v.startswith('https://'):c['rich_text']=[{'type':'link','text':'查看原始素材','link':v}];style.update(font_color='#1765C1',font_line='underline')
   else:c['value']=v
   line.append(c)
  cells.append(line)
 ops.append({'shortcut':'+cells-set','input':{'sheet_id':sid,'range':f'A1:{end}{len(cells)}','cells':cells}})
 ops += [{'shortcut':'+rows-resize','input':{'sheet_id':sid,'range':f'1:{len(cells)}','type':'auto'}},{'shortcut':'+cols-resize','input':{'sheet_id':sid,'range':f'A:{end}','width':235}},{'shortcut':'+cols-resize','input':{'sheet_id':sid,'range':'A','width':80}},{'shortcut':'+dim-freeze','input':{'sheet_id':sid,'dimension':'row','count':1}},{'shortcut':'+dim-freeze','input':{'sheet_id':sid,'dimension':'column','count':2}}]
 note='本轮目的抽样：16条代表素材，非846条全量逐帧分析。视频只分析已读取的标题/文案，不推断未观看镜头。来源为2026-12-07采集，未统一发布时间窗口，不比较品牌投放强度或表现。规律指样本表达模式；非连续监测所得的投放频次/预算趋势。'
 ops.append({'shortcut':'+cells-set','input':{'sheet_id':sid,'range':'A1','cells':[[{'note':note}]]}})
json.dump(ids,open(p/'deep-ids.json','w'));d=call('+batch-update',['--operations','-','--yes'],json.dumps(ops,ensure_ascii=False));assert d['failed']==0
print(ids)
