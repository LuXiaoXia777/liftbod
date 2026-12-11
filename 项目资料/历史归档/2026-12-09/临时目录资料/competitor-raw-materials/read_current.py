import json,subprocess
from pathlib import Path
p=Path('/tmp/competitor-raw-materials');nodes=json.load(open(p/'nodes.json'))
for b,n in nodes.items():
 for op,extra in [('+workbook-info',[]),('+cells-get',['--sheet-id',n['sheet_id'],'--range','A1:G60','--include','value,style,formula'])]:
  r=subprocess.run(['lark-cli','sheets',op,'--spreadsheet-token',n['obj_token']]+extra+['--as','user'],capture_output=True,text=True);assert r.returncode==0,r.stderr;json.dump(json.loads(r.stdout),open(p/(b+'-current-'+op[1:]+'.json'),'w'),ensure_ascii=False)
 print(b,flush=True)
