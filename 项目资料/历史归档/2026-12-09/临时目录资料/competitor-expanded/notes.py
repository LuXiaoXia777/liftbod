import json,pathlib,subprocess
p=pathlib.Path('/tmp/competitor-expanded');base=json.load(open(p/'append-operations.json'));ops=[]
for o in base:
 if o['shortcut']=='+cells-set' and o['input']['range']=='F1':
  o['input']['cells'][0][0]['note']+='本轮Google直接site查询显示无匹配结果；仅记录此检索现象，不据此判断未收录或没有SEO。';ops.append(o)
rows=json.load(open(p/'new-rows.json'))
for b,rs in rows.items():
 start=len(json.load(open(p/(b+'+cells-get.json')))['data']['ranges'][0]['cells'])+1
 for i,r in enumerate(rs):
  if '日期为目录显示日期' in r[5]:
   r[5]=r[5].replace('日期为目录显示日期，尚未区分首次发布与更新。','目录日期未确认是首次发布还是更新，发布日期暂留空。');ops.append({'shortcut':'+cells-set','input':{'sheet_name':b,'range':f'F{start+i}','cells':[[{'value':r[5]}]]}})
r=subprocess.run(['lark-cli','sheets','+batch-update','--spreadsheet-token','NhPps7wJbhcbPUteGXic1Fe1nps','--operations','-','--yes','--as','user'],input=json.dumps(ops,ensure_ascii=False),capture_output=True,text=True);assert r.returncode==0;rj=json.loads(r.stdout);assert rj['data']['failed']==0
json.dump(rows,open(p/'new-rows.json','w'),ensure_ascii=False)
for o in ops:
 a=o['input'];r=subprocess.run(['lark-cli','sheets','+cells-get','--spreadsheet-token','NhPps7wJbhcbPUteGXic1Fe1nps','--sheet-name',a['sheet_name'],'--range',a['range'],'--include','value,comment','--as','user'],capture_output=True,text=True);assert r.returncode==0;d=json.loads(r.stdout)['data']['ranges'][0]['cells'][0][0]
 for k,v in a['cells'][0][0].items():assert d.get(k)==v,(k,d)
print('notes and date-access descriptions verified',len(ops))
