import json,pathlib,subprocess,datetime
p=pathlib.Path('/tmp/competitor-expanded');counts=json.load(open(p/'final-counts.json'));rows=json.load(open(p/'new-rows.json'))
def call(cmd,brand,args):
 r=subprocess.run(['lark-cli','sheets',cmd,'--spreadsheet-token','NhPps7wJbhcbPUteGXic1Fe1nps','--sheet-name',brand]+args+['--as','user'],text=True,capture_output=True);assert r.returncode==0,r.stderr;return json.loads(r.stdout)
for b,n in counts.items():
 old=json.load(open(p/(b+'+cells-get.json')))['data']['ranges'][0]['cells'];actual=[]
 for st in range(1,n+2,60):
  d=call('+cells-get',b,['--range',f'A{st}:G{min(st+59,n+1)}','--include','value,style']);(p/(b+'-verify-'+str(st)+'.json')).write_text(json.dumps(d,ensure_ascii=False));assert not d['data']['has_more'];actual+=d['data']['ranges'][0]['cells']
 assert len(actual)==n+1,(b,len(actual),n)
 for a,o in zip(actual[:len(old)],old):
  for ac,oc in zip(a,o):
   assert ac.get('value','')==oc.get('value',''),(b,'old value changed')
   assert ac.get('rich_text')==oc.get('rich_text'),(b,'old rich text changed')
 for a,r in zip(actual[len(old):],rows[b]):
  for i in [0,1,2,3,5]:assert a[i].get('value','')==r[i],(b,i)
  assert a[4]['rich_text'][0]['link']==r[4]
  for c in a:assert c['cell_styles']['font_size']==10 and c['cell_styles']['word_wrap']=='auto-wrap'
  if r[6]:assert a[6]['value']==r[6]
  else:assert not a[6].get('value')
 info=call('+sheet-info',b,['--include','row_heights,col_widths,merges']);(p/(b+'-final-layout.json')).write_text(json.dumps(info));assert all(x['type']=='auto' for x in info['data']['row_heights'])
 assert info['data']['column_widths']==json.load(open(p/(b+'+sheet-info.json')))['data']['column_widths']
 print(b,n,'verified',flush=True)
print('ALL VERIFIED',sum(counts.values()))
