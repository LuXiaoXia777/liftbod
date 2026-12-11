from pathlib import Path
import subprocess,json,xml.etree.ElementTree as E
src=Path('product/review_pro.py').read_text().split('# replace section table')[0]
ns={};exec(src,ns)
u=ns['u'];old=ns['r'];D=ns['D']
j=json.loads(subprocess.run(['lark-cli','docs','+fetch','--as','user','--doc',D,'--detail','full'],capture_output=True,text=True).stdout)
cur=E.fromstring('<r>'+j['data']['document']['content']+'</r>')
oldtable=old.find("table[@id='doxcn62X5X9dDG7eVVXx9UmOEuc']");excluded={x.get('id') for x in oldtable.iter()}
pairs=[]
for bid,t in u.items():
 if bid in excluded:continue
 found=[x for x in cur.iter() if x.tag in ['p','h1','h2','checkbox'] and ''.join(x.itertext())==t]
 assert len(found)==1,(bid,len(found))
 orig=next(x for x in old.iter() if x.get('id')==bid)
 pairs.append((found[0].get('id'),orig))
newtable=next(x for x in cur.findall('table') if '讨论项建议方向理由' in ''.join(x.itertext()))
pairs.append((newtable.get('id'),oldtable))
for i,(bid,node) in enumerate(pairs):
 for n in node.iter():n.attrib.pop('id',None)
 p=Path(f'product/prd-patches/pro-restore-{i}.xml');p.write_text(E.tostring(node,encoding='unicode'))
 out=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout)
 assert out.get('data',{}).get('result')=='success',out
print('restored',len(pairs))
