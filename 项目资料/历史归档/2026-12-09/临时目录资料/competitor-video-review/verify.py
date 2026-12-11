import pathlib,subprocess,json
p=pathlib.Path('/tmp/competitor-video-review');T='NhPps7wJbhcbPUteGXic1Fe1nps'
def call(cmd,args):
 z=subprocess.run(['lark-cli','sheets',cmd,'--spreadsheet-token',T,'--as','user']+args,capture_output=True,text=True);assert z.returncode==0,z.stdout+z.stderr;d=json.loads(z.stdout);assert d['ok'];return d['data']
for sid,expected in json.load(open(p/'expected.json')):
 n=len(expected);m=len(expected[0]);d=call('+cells-get',['--sheet-id',sid,'--range',f'A1:{chr(64+m)}{n}','--include','value,style']);assert not d['has_more'];cs=d['ranges'][0]['cells'];assert len(cs)==n
 for ri,(rr,er) in enumerate(zip(cs,expected)):
  for ci,(v,e) in enumerate(zip(rr,er)):
   if e.get('rich_text'):assert v.get('rich_text',[{}])[0].get('link')==e['rich_text'][0].get('link'),(sid,ri,ci,'link')
   else:assert v.get('value')==e.get('value'),(sid,ri,ci,'value')
   assert v['cell_styles']['font_size']==10
 (p/(sid+'-verified.json')).write_text(json.dumps(d,ensure_ascii=False));print(sid,n-1,'rows values/links/font verified',flush=True)
ov=call('+cells-get',['--sheet-id','i9UBDa','--range','A1:H12','--include','value,style'])['ranges'][0]['cells']
for ref,v in json.load(open(p/'overview-changes.json')).items():assert ov[int(ref[1:])-1][ord(ref[0])-65]['value']==v
print('overview verified',flush=True)
x=call('+cells-get',['--sheet-id','gYPYnH','--range','N1:N17','--include','value,style']);cs=x['ranges'][0]['cells'];rows=json.load(open(p/'revised-data.json'))[0][2];count=0
for i,r in enumerate(rows,1):
 if (p/r[0]/'storyboard.jpg').exists():
  assert cs[i][0].get('rich_text',[{}])[0].get('type')=='embed-image',(r[0],cs[i][0]);count+=1
assert count==11
(p/'images-verified.json').write_text(json.dumps(x,ensure_ascii=False));print(count,'embedded images verified',flush=True)
w=call('+workbook-info',[]);assert [s['sheet_name'] for s in w['sheets']]==['竞品投放概览','代表素材拆解','投放规律与借鉴','运营投放需求','Fitbod','Hevy','LADDER','Boostcamp'];print('sheet order preserved',flush=True)
