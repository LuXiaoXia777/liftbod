# 已执行记录，不要重跑
import json,copy,re,subprocess,xml.etree.ElementTree as E
from pathlib import Path
p=Path('product');u='https://my.feishu.cn/wiki/NOU3wjEj0i2rCOkrMZFczYujn5e'
s=json.loads((p/'prd-v2-order-before.json').read_text())['data']['document']['content'];root=E.fromstring(s)
blocks=list(root);start=next(i for i,e in enumerate(blocks) if e.get('id')=='doxcnXQ8YcuYbUOoEokDbsqDouh');end=next(i for i,e in enumerate(blocks) if e.get('id')=='doxcncW4Tlcj1EyhqhnznruNJCd')
rows={};template=None
for b in blocks[start:end]:
 if b.tag=='table':
  if template is None:template=b
  for row in b.findall('./tbody/tr'):
   n=int(re.match(r'(\d+)/11',''.join(row.itertext())).group(1));rows[n]=copy.deepcopy(row)
order=[5,6,7,8,1,3,4,10,11,2,9]
for new,old in enumerate(order,1):
 for e in rows[old].iter():
  e.attrib.pop('id',None)
  if e.text:
   e.text=re.sub(r'^\d+/11',f'{new}/11',e.text)
   e.text=e.text.replace('第 3 题','第6题').replace('第10题','第8题')
   if old==11:e.text=e.text.replace('点击「生成我的四周计划」后进入生成页，成功后自动打开预览；失败时保留答案，可重试。','确认时长后继续选择重点肌群和可用器械，全部答完再生成计划。')
   if old==9 and e.text.startswith('按类别多选'):e.text+=' 本页为最后一题，主按钮为「生成我的四周计划」。'
xml=''
for title,nums in [('第一组　身体信息',[5,6,7,8]),('第二组　训练目标',[1]),('第三组　训练经验与近况',[3,4]),('第四组　训练安排',[10,11,2,9])]:
 t=E.Element('table');t.append(copy.deepcopy(template.find('colgroup')));t.append(copy.deepcopy(template.find('thead')));tb=E.SubElement(t,'tbody')
 for n in nums:tb.append(rows[n])
 for e in t.iter():e.attrib.pop('id',None)
 xml+='<h3>'+title+'</h3>'+E.tostring(t,encoding='unicode')
(p/'prd-v2-questionnaire-reordered.xml').write_text(xml)
def run(cmd,key,content=None):
 args=['lark-cli','docs','+update','--doc',u,'--command',cmd,'--pattern' if cmd=='str_replace' else '--block-id',key,'--as','user']
 if content is not None:args+=['--content',content]
 r=subprocess.run(args,capture_output=True,text=True);d=json.loads(r.stdout or r.stderr);assert d.get('ok') and d['data'].get('result')=='success',d;print(cmd,'ok',flush=True)
run('block_replace',blocks[start].get('id'),xml)
# Delete only unchanged old siblings, not newly inserted sections.
run('block_delete',','.join(b.get('id') for b in blocks[start+1:end]))
for a,b in [('按「你的目标、训练近况、身体信息、训练安排」分组','按「身体信息、训练目标、训练经验与近况、训练安排」分组'),('例如「你的目标 · 1/11」','例如「身体信息 · 1/11」'),('第9题选择的可用器械','第11题选择的可用器械'),('目标2题、近况2题、身体信息4题、安排3题','身体信息4题、目标1题、经验与近况2题、安排4题')]:run('str_replace',a,b)
(p/'prd-v2-order-update-record.py').write_text('# 已执行记录，不要重跑\n'+Path('/tmp/reorder_prd.py').read_text())
