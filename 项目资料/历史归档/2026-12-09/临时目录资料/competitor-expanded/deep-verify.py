import json,subprocess,pathlib
p=pathlib.Path('/tmp/competitor-expanded');ids=json.load(open(p/'deep-ids.json'));cfg=json.load(open(p/'deep-data.json'));T='NhPps7wJbhcbPUteGXic1Fe1nps'
def run(cmd,args):
 r=subprocess.run(['lark-cli','sheets',cmd,'--spreadsheet-token',T,'--as','user']+args,capture_output=True,text=True);assert r.returncode==0,r.stderr;return json.loads(r.stdout)['data']
for name,hs,rows in cfg:
 d=run('+cells-get',['--sheet-id',ids[name],'--range',f'A1:{chr(64+len(hs))}{len(rows)+1}','--include','value,style']);assert not d['has_more'];cs=d['ranges'][0]['cells'];assert len(cs)==len(rows)+1
 for a,b in zip(cs,[hs]+rows):
  for c,v in zip(a,b):
   if v.startswith('https://'):assert c['rich_text'][0]['link']==v
   else:assert c.get('value','')==v
   assert c['cell_styles']['font_size']==10
 layout=run('+sheet-info',['--sheet-id',ids[name],'--include','row_heights']);assert all(x['type']=='auto' for x in layout['row_heights'] if x['rows'].startswith('1:'))
 print(name,len(rows),'verified',flush=True)
w=run('+workbook-info',[]);assert [s['sheet_name'] for s in w['sheets']]==['竞品投放概览']+list(ids)+['Fitbod','Hevy','LADDER','Boostcamp'];print('order verified')
