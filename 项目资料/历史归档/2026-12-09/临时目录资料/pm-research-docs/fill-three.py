import json,subprocess,xml.etree.ElementTree as E
from pathlib import Path
p=Path('/tmp/pm-research-docs');t='SMzZdnfPCoW74fxDOoach5qYnTd'
r=E.fromstring('<r>'+json.loads((p/'three-before.json').read_text())['data']['document']['content']+'</r>');old=[];on=False
for e in r:
 if e.tag=='h1':
  if ''.join(e.itertext()).startswith('三、'):on=True;anchor=e.get('id');continue
  if on:break
 if on:
  if e.get('id'):old.append(e.get('id'))
  else:old.extend(x.get('id') for x in e if x.get('id'))
xml='''<p><b>用户需求的主要分歧是“希望有人安排训练”还是“希望自主编排、方便记录”。</b>时间、器械和预算会进一步改变选择。不能用同一套功能同时满足所有人，也不能仅按年龄定义需求。</p>
<p>以下归纳自截至2026年12月8日读取的6组公开用户讨论，保留购买、取消及满意使用等不同反馈；属于用户自述。<span text-color="orange">样本并非美国市场代表性调查，多数国家与年龄未确认；各类用户占比、需求频率与首发优先级仍待确认。</span></p>
<h2>1. 按训练经验与自主程度分层</h2>
<table><colgroup><col width="140"/><col width="210"/><col width="230"/><col width="160"/></colgroup><thead><tr><th>用户类型</th><th>现有做法与触发场景</th><th>具体需求与依据</th><th>产品选择重点</th></tr></thead><tbody>
<tr><td>需要指导的入门用户</td><td>刚开始训练，先用免费工具，预算不足以购买私教。</td><td>theTinkerr自述30岁、刚开始健身，使用免费Planfit，询问Hevy是否有动作姿势指导。<a href="https://www.reddit.com/r/Hevy/comments/1v6eayz/lifetime_sub/">原评论</a></td><td>看得懂动作、知道怎么开始、费用可接受。</td></tr>
<tr><td>希望直接跟计划训练的用户</td><td>已有训练或订阅经历，希望减少自己安排；修改过多时开始质疑付费。</td><td>Fitbod的Upbeat_Main_7141因反复补动作、改重量组次而取消；LADDER的Fantastic_Initial874也质疑大量自编后的价值，但未确认退订。<a href="https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/">Fitbod</a> · <a href="https://www.reddit.com/r/ladderapp/comments/1xy9n50/apps/">LADDER</a></td><td>默认计划是否合适、需要修改多少、是否仍值得付费。</td></tr>
<tr><td>希望掌握编排权的用户</td><td>自己或借助其他工具安排训练，用App保存执行记录。</td><td>BawlCoach44用ChatGPT编排、Hevy记录并回传结果，认可Hevy易用性及朋友督促；Boostcamp的jovian_moon希望导出数据自行分析。<a href="https://www.reddit.com/r/Hevy/comments/1x0gih0/11_months_of_hard_work_paying_off/">Hevy</a> · <a href="https://www.reddit.com/r/Boostcamp/comments/1wnwynb/this_is_a_joke_right/">Boostcamp</a></td><td>编辑自由、记录效率、历史数据可用性；未必需要自动安排。</td></tr>
</tbody></table>
<h2>2. 时间、器械与预算会改变需求</h2>
<table><colgroup><col width="140"/><col width="350"/><col width="250"/></colgroup><thead><tr><th>场景约束</th><th>用户实际反馈</th><th>需求归纳</th></tr></thead><tbody>
<tr><td>工作家庭挤占训练时间</td><td>BawlCoach44希望把力量训练控制在45分钟，原计划每周4次，但因工作、出差和家庭安排，有时只能练2—3次。<a href="https://www.reddit.com/r/Hevy/comments/1x0gih0/11_months_of_hard_work_paying_off/">原帖</a></td><td>实际可完成的时长和频次。并非人人追求短训练：上述LADDER发帖者希望约60分钟。</td></tr>
<tr><td>居家器械不同</td><td>Impressive-Scheme894自述60岁，在家使用哑铃、壶铃和自重训练，新增综合训练器后询问如何纳入计划。<a href="https://www.reddit.com/r/Hevy/comments/1v6eayz/lifetime_sub/">原评论</a></td><td>计划适配已有器械，并能随器械变化调整；“居家”不等于只有徒手或一副哑铃。</td></tr>
<tr><td>预算变化或不愿继续订阅</td><td>LADDER讨论中的ratchetpiececinema自述失业后负担不起月费，改用Hevy保存训练；Sweat的Kels369取消涨价后的订阅，转向免费YouTube内容。<a href="https://www.reddit.com/r/ladderapp/comments/1xy9n50/apps/">LADDER</a> · <a href="https://www.reddit.com/r/KaylaItsines/comments/1xw2dcb/anyone_else_feel_the_app_is_dead/">Sweat</a></td><td>需要区分“产品不好用”与“预算不支持”；流失用户未必愿意转付另一款App。</td></tr>
</tbody></table>
<h2>3. 开始、持续使用与付费的原因</h2>
<ul><li><b>开始：</b>缺少训练知识、希望把已有训练记录下来，或现有计划不再合适。入门用户需要指导，自主用户需要控制权，两者不能混为同一种需求。</li><li><b>持续使用：</b>可靠的训练安排、顺手的记录和进步反馈，以及部分用户重视的朋友督促。Fitbod退订帖中也有多年满意用户，说明已有方案对部分人有效。<a href="https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/">相反反馈</a></li><li><b>从免费转付费：</b>Hevy用户Drik-M自述免费使用约一个月后，因认可记录与训练体验购买年订阅；manofsteelbcn自述从年订阅转为终身购买。它们说明存在体验后购买的案例，不代表普遍转化率。<a href="https://www.reddit.com/r/Hevy/comments/1v6eayz/lifetime_sub/">购买反馈</a></li></ul>
<h2>4. 放弃、退订与切换的原因</h2>
<ul><li><b>付费后仍需大量自己处理：</b>Fitbod取消案例和LADDER换产品意向都涉及反复自编或修改，用户开始质疑所买的服务。</li><li><b>付费功能没有增加足够价值：</b>Boostcamp的LordSwright自述退回免费版，认为额外图表价值不足、操作繁杂。<a href="https://www.reddit.com/r/Boostcamp/comments/1wnwynb/this_is_a_joke_right/">原评论</a></li><li><b>基础体验不稳定：</b>Sweat的chainhang2mydngalng自述因训练中退出、内容加载和收藏丢失而取消。<a href="https://www.reddit.com/r/KaylaItsines/comments/1xw2dcb/anyone_else_feel_the_app_is_dead/">原评论</a></li><li><b>已经满意、习惯现有工具：</b>Hevy满意用户同时依赖现有记录方式和朋友关系。换产品不只是比较功能，还涉及重新建立使用习惯。</li></ul>
<h2>5. 对首版人群与功能的建议</h2>
<p><span text-color="orange"><b>优先候选：</b>已有训练经历、愿意使用计划服务，却反复需要自己修正的人。先验证修改负担的频率、原因及真实切换意愿；暂不认定这是规模最大或最好获客的人群。</span></p>
<p><span text-color="orange"><b>首版重点：</b>默认计划与时间、器械匹配；必要时可替换；训练记录稳定；下一次安排清楚。用“开练前修改次数、准备耗时、是否独立完成训练、是否再次使用”检验体验改善。</span></p>
<p><span text-color="orange"><b>暂不合并解决：</b>完全新手的动作指导、自主编排者的高级控制、长时间中断后的重新开始，所需能力不同。首发健身房或居家、是否优先覆盖中断用户、价格承受范围及年龄分布仍需目标用户研究确认。</span></p>'''
(p/'three.xml').write_text(xml)
def update(args):
 r=subprocess.run(['lark-cli','docs','+update','--doc',t,*args,'--as','user'],capture_output=True,text=True,check=True)
 j=json.loads(r.stdout);assert j.get('ok') and j['data']['result']=='success',j
update(['--command','block_insert_after','--block-id',anchor,'--content',xml])
update(['--command','block_delete','--block-id',','.join(old)])
r=subprocess.run(['lark-cli','docs','+fetch','--doc',t,'--detail','full','--as','user'],capture_output=True,text=True,check=True)
(p/'three-verified.json').write_text(r.stdout);c=json.loads(r.stdout)['data']['document']['content']
assert all(x in c for x in ['按训练经验与自主程度分层','时间、器械与预算会改变需求','开始、持续使用与付费的原因','放弃、退订与切换的原因','对首版人群与功能的建议','rgb(222,120,2)'])
assert c.index('对首版人群与功能的建议')<c.index('四、竞争格局')
print('Verified third section; first, second and remaining outline retained.')
