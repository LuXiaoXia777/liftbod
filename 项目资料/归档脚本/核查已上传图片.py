from pathlib import Path
import json,subprocess,concurrent.futures,xml.etree.ElementTree as E
R=Path(__file__).resolve().parents[2];O=R/'项目资料'/'清理核查';O.mkdir(exist_ok=True)
info=json.loads((R/'项目资料/清理核查-竞品表结构.json').read_text())['data']
def run(args):
 r=subprocess.run(['lark-cli']+args+['--as','user'],capture_output=True,text=True)
 if r.returncode:return None
 try:return json.loads(r.stdout)
 except:return None
def col(i):
 s=''
 while i:i,r=divmod(i-1,26);s=chr(65+r)+s
 return s
def sheet(s):
 j=run(['sheets','+cells-get','--spreadsheet-token',info['token'],'--sheet-id',s['sheet_id'],'--range','A1:'+col(s['column_count'])+str(s['row_count']),'--include','value'])
 if not j or not j.get('ok') or j['data'].get('has_more'):return []
 (O/('在线-'+s['sheet_id']+'.json')).write_text(json.dumps(j,ensure_ascii=False))
 out=[]
 for ran in j['data']['ranges']:
  for rownum,row in zip(ran['row_indices'],ran['cells']):
   for c,cell in zip(ran['col_indices'],row):
    for v in cell.get('rich_text',[]):
     if v.get('image_token'):out.append({'token':v['image_token'],'url':'https://my.feishu.cn/wiki/HR5hwPilGiN7Mek05LMcDEaen8b?sheet='+s['sheet_id'],'location':c+str(rownum),'title':s['sheet_name']})
 return out
out=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 for images in pool.map(sheet,info['sheets']):out+=images
for name,token in [('Fitbod旧调研报告','E0Dfdw7oOoSFhHx09DJcvZxXnoe'),('投放报告','XmuNd5FQTorgKCxLlZmcWxugnse'),('方法论','JSrHdJKQfourzTxyfG5cFFDon1v')]:
 j=run(['docs','+fetch','--doc',token,'--detail','full'])
 if not j or not j.get('ok'):continue
 (O/(name+'.json')).write_text(json.dumps(j,ensure_ascii=False))
 content=j['data']['document']['content'];root=E.fromstring('<root>'+content+'</root>')
 for img in root.iter('img'):
  t=img.get('token') or img.get('src')
  if t:out.append({'token':t,'url':'https://my.feishu.cn/docx/'+token,'location':img.get('id',''),'title':name})
(O/'在线图片位置.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print('Live image placements',len(out),'Unique',len(set(v['token'] for v in out)))
