from pathlib import Path
import json,subprocess,concurrent.futures
ROOT=Path(__file__).resolve().parents[2];out=ROOT/'项目资料'/'飞书快照'/'2026-12-09';out.mkdir(parents=True,exist_ok=True)
docs=[('竞品投放调研方法论','JSrHdJKQfourzTxyfG5cFFDon1v','MhVawGEvlim5mDkXiCecAk1Bnhd'),('市场调研报告','SMzZdnfPCoW74fxDOoach5qYnTd','SK5IwebEdiCNigkGZ7wcYpVgnfe'),('投放调研报告','XmuNd5FQTorgKCxLlZmcWxugnse','XFGbwxLXAirvLpk8FcKcQLaan6d'),('产品定位','https://my.feishu.cn/wiki/XTPuwB5h7iPChWkBDu8c5EPBnRG','XTPuwB5h7iPChWkBDu8c5EPBnRG')]
def run(args):
 r=subprocess.run(['lark-cli']+args+['--as','user'],capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stderr[:300])
 j=json.loads(r.stdout);assert j.get('ok');return j
def doc(item):
 name,token,wiki=item
 if (out/(name+'.md')).exists() and (out/(name+'.json')).exists():return name+'（已有快照）'
 j=run(['docs','+fetch','--doc',token,'--detail','full']);(out/(name+'.json')).write_text(json.dumps(j,ensure_ascii=False,indent=2))
 m=run(['docs','+fetch','--doc',token,'--doc-format','markdown']);(out/(name+'.md')).write_text('# 在线来源\n\nhttps://my.feishu.cn/wiki/'+wiki+'\n\n快照日期：2026-12-09；以飞书当前版本为准。\n\n'+m['data']['document']['content'])
 return name
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 for n in pool.map(doc,docs):print('Snapshot',n,flush=True)
info=run(['sheets','+workbook-info','--spreadsheet-token','NhPps7wJbhcbPUteGXic1Fe1nps']);(out/'竞品素材表-结构.json').write_text(json.dumps(info,ensure_ascii=False,indent=2))
def sheet(s):
 dest=out/('竞品素材表-'+s['sheet_name']+'.json')
 if dest.exists():return s['sheet_name']+'（已有快照）'
 count=s['column_count'];c=''
 while count:count,r=divmod(count-1,26);c=chr(65+r)+c
 chunks=[]
 for start in range(1,s['row_count']+1,50):
  end=min(start+49,s['row_count'])
  j=run(['sheets','+cells-get','--spreadsheet-token','NhPps7wJbhcbPUteGXic1Fe1nps','--sheet-id',s['sheet_id'],'--range',f'A{start}:{c}{end}','--include','value,formula,style,comment'])
  data=j['data'];assert not data.get('has_more') and not data.get('truncated')
  chunks.append(j)
 dest.write_text(json.dumps({'sheet':s,'chunks':chunks},ensure_ascii=False,indent=2));return s['sheet_name']
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 for n in pool.map(sheet,info['data']['sheets']):print('Snapshot sheet',n,flush=True)
