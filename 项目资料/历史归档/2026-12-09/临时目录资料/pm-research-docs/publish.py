import subprocess,pathlib,json
p=pathlib.Path('/tmp/pm-research-docs');parent='CyphwyobyixymqkCdW1c9egSnuc';created={}
def call(args,content=None):
 r=subprocess.run(['lark-cli']+args+['--as','user'],input=content,capture_output=True,text=True);assert r.returncode==0,r.stdout+r.stderr;d=json.loads(r.stdout);assert d['ok'];return d['data']
for kind,title in [('market','市场调研报告｜大纲与输出规范'),('ads','投放调研报告｜大纲与输出规范')]:
 d=call(['wiki','+node-create','--parent-node-token',parent,'--obj-type','docx','--title',title]);created[kind]=d;(p/'created.json').write_text(json.dumps(created,ensure_ascii=False));print('created',kind,d['node_token'],flush=True)
for kind in ['market','ads']:
 other='ads' if kind=='market' else 'market';link='https://my.feishu.cn/wiki/'+created[other]['node_token'];xml=(p/(kind+'.xml')).read_text()+f'<p>关联报告：<a href="{link}">{created[other]["title"]}</a></p>'
 call(['docs','+update','--doc',created[kind]['obj_token'],'--command','append','--content','-'],xml);print('written',kind,flush=True)
 d=call(['docs','+fetch','--doc',created[kind]['obj_token'],'--detail','simple']);(p/(kind+'-verified.json')).write_text(json.dumps(d,ensure_ascii=False));c=d['document']['content']
 for needle in ['V0.1','阶段结论','完成判据','证据台账','评审版','关联报告']:assert needle in c,(kind,needle)
 count=c.count('<h2>');assert count==(10 if kind=='market' else 12),(kind,count)
 n=call(['wiki','+node-get','--node-token',created[kind]['node_token']]);assert n['parent_node_token']==parent;print('verified',kind,'chapters',count,'parent',n['parent_node_token'],flush=True)
(p/'complete.json').write_text(json.dumps({'verified':True,'created':created},ensure_ascii=False))
