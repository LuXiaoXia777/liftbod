import json,subprocess,xml.etree.ElementTree as E
from pathlib import Path
p=Path('/tmp/pm-research-docs'); t='SMzZdnfPCoW74fxDOoach5qYnTd'
c=json.loads((p/'market-orange-before.json').read_text())['data']['document']['content']; root=E.fromstring('<root>'+c+'</root>')
old=[]; active=False
for e in root:
 if e.tag=='h1':
  if ''.join(e.itertext()).startswith('一、'): active=True; continue
  if active: break
 if active:
  if e.get('id'): old.append(e.get('id'))
  else: old.extend(x.get('id') for x in e if x.get('id'))
xml='''<p><span text-color="orange">橙色为待验证内容。</span></p>
<h2>核心结论</h2>
<p><b>1. 计划、记录和进阶已有成熟供给，功能组合本身不足以构成差异化。</b>Fitbod提供个性化训练推荐，Hevy提供计划与记录，LADDER提供教练周计划，Boostcamp提供免费计划。<a href="https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout">Fitbod</a> · <a href="https://www.hevyapp.com/">Hevy</a> · <a href="https://www.joinladder.com/">LADDER</a> · <a href="https://www.boostcamp.app/">Boostcamp</a></p>
<p><b>2. “忙碌人群”“中断后恢复”不是独有切口。</b>Fitbod已说明中断后降低推荐重量；LADDER已支持调整周计划。年龄和场景标签不能单独证明竞争优势。<a href="https://help.fitbod.me/hc/en-us/articles/43492523917207-How-does-Fitbod-adapt-as-I-get-stronger">Fitbod</a> · <a href="https://www.joinladder.com/help-center/weekly-drop-program-schedule">LADDER</a></p>
<p><b>3. 公开反馈中存在执行负担，但不是所有用户都不满意。</b>有用户因反复修改计划而退订，有用户反映训练超时；也有用户认可现有产品的易用性与持续使用价值。<a href="https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/">修改与退订</a> · <a href="https://www.reddit.com/r/KaylaItsines/comments/1mgx2lw/time_discrepancies/">训练耗时</a> · <a href="https://www.reddit.com/r/Hevy/comments/1x0gih0/11_months_of_hard_work_paying_off/">满意用户</a></p>
<h2>产品建议</h2>
<p><b>既定范围：</b>美区／英语市场，30岁以上、男女皆可，围绕力量训练与肌肉线条。<a href="https://my.feishu.cn/wiki/XTPuwB5h7iPChWkBDu8c5EPBnRG">产品定位</a></p>
<p><span text-color="orange"><b>优先人群：</b>已有训练经历、不想自行编排，却经常需要修改现有计划的人。该人群的需求规模与付费意愿待验证；居家或健身房首发场景待确定。</span></p>
<p><span text-color="orange"><b>候选价值：</b>更少修改即可开练，训练耗时更可预期，下一次安排更容易理解。是否优于现有方案，待对比测试。</span></p>
<p><span text-color="orange"><b>首版建议：</b>少量教练审核计划→按时间和器械匹配→执行与记录→下次安排及进步反馈。先做一种场景的完整体验；树洞仅作辅助，大社区与复杂身体数据分析后置。此范围尚待用户测试确认。</span></p>
<h2>投入决策</h2>
<p><span text-color="orange">建议先投入原型与用户测试。开发前确认三件事：目标用户是否反复遇到这些困难；原型能否减少操作与时间负担；用户是否愿意真实付费。价格、市场规模、收入与获客成本尚无充分依据，不作确定判断。</span></p>'''
def update(args):
 r=subprocess.run(['lark-cli','docs','+update','--doc',t,*args,'--as','user'],capture_output=True,text=True,check=True)
 j=json.loads(r.stdout); assert j.get('ok') and j['data']['result']=='success',j
update(['--command','block_insert_after','--block-id','doxcnbfRbcRwZhu6uRaU8xXQd4f','--content',xml])
update(['--command','block_delete','--block-id',','.join(old)])
update(['--command','block_delete','--block-id','doxcnCuooV0qMW1qhp33i1uTN2g'])
r=subprocess.run(['lark-cli','docs','+fetch','--doc',t,'--detail','full','--as','user'],capture_output=True,text=True,check=True)
(p/'market-orange-verified.json').write_text(r.stdout)
c=json.loads(r.stdout)['data']['document']['content']
assert c.count('text-color="orange"')>=5
assert '开发投入前，先取得三类直接证据' not in c
assert '九、资料来源' in c
print('Verified: concise section, orange pending items, remaining outline preserved.')
