import subprocess,json
ids=json.load(open('evidence-created.json'))['data']['record_id_list']; imgs=json.load(open('image-map.json'))
for i,f in zip(ids,imgs):
 if not f:continue
 p=subprocess.run(['lark-cli','base','+record-upload-attachment','--base-token','OKQXbovnZafOGisOkMGcQWc0nJf','--table-id','tblwo8345ghrotx8','--record-id',i,'--field-id','截图与录屏','--file','output/playwright/'+f,'--as','user'],capture_output=True,text=True)
 open('upload-'+i+'.json','w').write(p.stdout); print(f,p.stdout[:180],flush=True)
