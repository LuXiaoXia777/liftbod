import json,pathlib,subprocess
p=pathlib.Path('/tmp/competitor-video-review');rows=json.load(open(p/'revised-data.json'))[0][2];times=json.load(open(p/'key-times.json'));out=[]
for i,r in enumerate(rows,2):
 if r[0] not in times:continue
 z=subprocess.run(['lark-cli','sheets','+cells-set-image','--spreadsheet-token','NhPps7wJbhcbPUteGXic1Fe1nps','--sheet-id','gYPYnH','--range',f'N{i}','--image',r[0]+'/storyboard.jpg','--name',r[0]+'-关键帧.jpg','--as','user'],capture_output=True,text=True,cwd=p)
 assert z.returncode==0,z.stderr+z.stdout;d=json.loads(z.stdout);assert d['ok'];out.append([r[0],i,d['data']]);print(r[0],f'N{i}','uploaded',flush=True)
(p/'image-results.json').write_text(json.dumps(out,ensure_ascii=False));assert len(out)==11
