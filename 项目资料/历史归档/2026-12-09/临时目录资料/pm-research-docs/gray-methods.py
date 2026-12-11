import json,subprocess,xml.etree.ElementTree as E
from pathlib import Path
P=Path('/tmp/pm-research-docs');T='SMzZdnfPCoW74fxDOoach5qYnTd'
r=E.fromstring('<r>'+json.load(open(P/'method-verified.json'))['data']['document']['content']+'</r>')
n=0
for e in r.iter('p'):
 if not ''.join(e.itertext()).startswith('如何确认：'):continue
 bid=e.attrib.pop('id')
 for s in e.iter('span'):
  if s.get('background-color'):s.set('text-color','rgb(100,106,115)')
 z=subprocess.run(['lark-cli','docs','+update','--doc',T,'--command','block_replace','--block-id',bid,'--content',E.tostring(e,encoding='unicode'),'--as','user'],capture_output=True,text=True,check=True)
 j=json.loads(z.stdout);assert j.get('ok') and j['data']['result']=='success',j
 n+=1
 if n%10==0:print('Styled',n,flush=True)
z=subprocess.run(['lark-cli','docs','+fetch','--doc',T,'--detail','full','--as','user'],capture_output=True,text=True,check=True)
(P/'gray-methods-verified.json').write_text(z.stdout)
c=json.loads(z.stdout)['data']['document']['content'];rr=E.fromstring('<r>'+c+'</r>');styles=[]
for e in rr.iter('p'):
 if ''.join(e.itertext()).startswith('如何确认：'):
  s=e.find('span');assert s.get('background-color')=='rgb(242,243,245)';assert s.get('text-color')=='rgb(100,106,115)',s.attrib;styles.append(s.attrib)
assert len(styles)==43 and '【团队确认】' not in c
print('Verified 43 gray-background explanations with dark gray text; all labels removed.',flush=True)
