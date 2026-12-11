import json,subprocess
plan=json.load(open('/tmp/ads-complete-plan.json'));log=[]
for i,op in enumerate(plan):
 args=['lark-cli','docs','+update','--doc','XmuNd5FQTorgKCxLlZmcWxugnse','--command',op['command'],'--block-id',op['block_id'],'--as','user']
 if 'content' in op:args+=['--content',op['content']]
 r=subprocess.run(args,capture_output=True,text=True)
 try:j=json.loads(r.stdout)
 except Exception:raise RuntimeError(r.stderr[:1000])
 assert j.get('ok') and j['data']['result']=='success',(r.stdout[:1500],r.stderr[:1000])
 log.append({'step':i+1,'result':j['data']['result']});json.dump(log,open('/tmp/ads-complete-write-log.json','w'))
 print('Updated',i+1,'/',len(plan),flush=True)
