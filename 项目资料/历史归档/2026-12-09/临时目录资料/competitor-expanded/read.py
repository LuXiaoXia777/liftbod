import json,subprocess,pathlib
p=pathlib.Path('/tmp/competitor-expanded');sheets=json.load(open(p/'current.json'))['data']['sheets']
for s in sheets:
 name=s['name'];n=len(s['data'])+1
 for cmd,extra in [('+cells-get',['--range',f'A1:G{n}','--include','value,style']),('+sheet-info',['--include','row_heights,col_widths,merges'])]:
  r=subprocess.run(['lark-cli','sheets',cmd,'--spreadsheet-token','NhPps7wJbhcbPUteGXic1Fe1nps','--sheet-name',name]+extra+['--as','user'],capture_output=True,text=True);assert r.returncode==0,r.stderr;(p/(name+cmd+'.json')).write_text(r.stdout)
print('read',len(sheets),'sheets')
