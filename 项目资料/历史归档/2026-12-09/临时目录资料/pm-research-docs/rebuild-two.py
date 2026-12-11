import json,subprocess,xml.etree.ElementTree as E
from pathlib import Path
p=Path('/tmp/pm-research-docs');t='SMzZdnfPCoW74fxDOoach5qYnTd'
r=E.fromstring('<r>'+json.loads((p/'rebuild-two-before.json').read_text())['data']['document']['content']+'</r>')
old=[];on=False;anchor=None
for e in r:
 if e.tag=='h1':
  if ''.join(e.itertext()).startswith('二、'): on=True;anchor=e.get('id');continue
  if on:break
 if on:
  if e.get('id'):old.append(e.get('id'))
  else:old.extend(x.get('id') for x in e if x.get('id'))
xml='''<p><b>市场判断：</b>力量训练与数字化记录存在活跃需求，免费工具、计划订阅与教练服务同时竞争。对本产品而言，关键是能否降低训练安排和执行负担，而非增加动作数量或只强调AI。</p>
<h2>市场范围</h2>
<p>研究美国英语市场的成年力量训练用户，覆盖健身房与居家场景；产品任务为计划、执行、记录及后续调整。以下区分美国场馆数据、全球平台数据与当前产品供给，资料核对截至2026年12月8日。<span text-color="orange">首发年龄与训练场景待确定，不预设30岁为需求分界。</span></p>
<h2>1. 力量训练需求与变化</h2>
<p><b>数字平台上的力量训练记录增长。</b>Strava于2026年12月1日发布的年度报告称，平台力量类活动记录较上一报告年度增长50%，成为跑步、步行之后的第三大活动类型。统计对象是全球平台活动记录，不是美国力量训练人数或付费人数。<a href="https://press.strava.com/nl/articles/fads-out-future-proofing-in-stravas-13th-year-in-sport-trend-report-reveals-strength-training-is-booming-as-gen-z-focuses-on-long-term-health">Strava官方报告摘要</a>。<span text-color="orange">报告完整统计窗口与力量类活动细分口径尚未从原报告核实，不将50%作为美国纯力量训练市场增速。</span></p>
<p><b>美国线下训练场景仍有稳定使用。</b>2026年上半年商业健身场馆平均每店到访量同比增长1.5%，第二季度下降0.5%，第三季度增长1.3%。它支持场馆使用保持韧性的判断，仅作为背景。<a href="https://www.healthandfitness.org/us-fitness-traffic-keeps-ahead-of-record-2025-pace-through-midyear/">HFA上半年</a> · <a href="https://www.healthandfitness.org/us-fitness-facility-visitation-gains-momentum-in-third-quarter/">HFA第三季度</a>。</p>
<p><span text-color="orange"><b>规模缺口：</b>尚未取得2026年美国成年力量训练参与人数、其中需要App支持的人数及付费比例；可服务市场人数与收入规模暂不估算。</span></p>
<h2>2. 数字工具使用与训练需求</h2>
<table><colgroup><col width="150"/><col width="350"/><col width="240"/></colgroup><thead><tr><th>发现</th><th>对应依据</th><th>产品决策含义</th></tr></thead><tbody>
<tr><td>手机记录是已有使用行为</td><td>Strava 2026报告称，78%的平台用户曾用手机App记录训练，上一年度为72%；这是平台用户口径，不是美国居民普及率。<a href="https://press.strava.com/nl/articles/fads-out-future-proofing-in-stravas-13th-year-in-sport-trend-report-reveals-strength-training-is-booming-as-gen-z-focuses-on-long-term-health">来源</a></td><td>训练记录是应重点比较的基础体验；不能假设用户尚无记录工具。</td></tr>
<tr><td>数字指导的价值指向持续训练</td><td>ABC Fitness 2026年中报告摘要：受访AI健身工具使用者中，80%每天或每周使用，90%自述工具有助于保持训练。<a href="https://abcfitness.com/ebook/wellness-watch-report-summer-2026-the-reinforcement-shift/">来源</a>。<span text-color="orange">摘要未给出该子样本人数、地域构成与调查时间，数据只作为补充线索。</span></td><td>评价工具应看能否帮助反复完成训练；AI使用频率不等于付费或留存效果。</td></tr>
<tr><td>有计划仍可能存在执行负担</td><td>Fitbod退订者反映反复手动修改；同帖有用户表示仍满意。Hevy一位43岁用户认可易用性和朋友督促。<a href="https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/">Fitbod正反反馈</a> · <a href="https://www.reddit.com/r/Hevy/comments/1x0gih0/11_months_of_hard_work_paying_off/">Hevy反馈</a></td><td>应比较修改成本、记录便利性和继续训练的支持，而非只比较功能有无。个案不代表需求占比。</td></tr>
</tbody></table>
<h2>3. 替代方案与免费／付费供给</h2>
<p>以下为2026年12月8日核对的公开供给快照；美元报价属于对应官方页面，不代表用户实际成交价，也不是行业平均价格。</p>
<table><colgroup><col width="150"/><col width="350"/><col width="240"/></colgroup><thead><tr><th>用户选择</th><th>当前供给与付费边界</th><th>对本产品的约束</th></tr></thead><tbody>
<tr><td>免费计划与训练指导</td><td>Boostcamp提供免费计划；Nike Training Club提供免费训练指导。<a href="https://www.boostcamp.app/">Boostcamp</a> · <a href="https://www.nike.com/ntc-app">Nike</a></td><td>动作和计划本身已有免费替代，收费需要额外价值。</td></tr>
<tr><td>记录与进步工具</td><td>Hevy提供免费训练记录、计划编排与进步查看入口。<a href="https://www.hevyapp.com/">Hevy</a></td><td>记录便利性和数据连续性是竞争对象，不能仅以“能记录”收费。</td></tr>
<tr><td>个性化计划订阅</td><td>Fitbod官方列价：15.99美元／月或95.99美元／年，7天试用；渠道、地区及促销可能不同。<a href="https://help.fitbod.me/hc/en-us/articles/30542136101527-How-the-Trial-Works">Fitbod</a></td><td>用户已有可比较的计划订阅；需说明我们的方案为何值得切换。</td></tr>
<tr><td>教练周计划订阅</td><td>LADDER：29.99美元／月或179.99美元／年；7天试用无需支付信息，提供周计划、音频指导与训练记录。<a href="https://www.joinladder.com/pricing">LADDER</a></td><td>竞争包含持续内容和指导服务，不能只按单次课程数量对标。</td></tr>
<tr><td>人工教练服务</td><td>Future提供个性化计划、定期沟通与督促，服务还覆盖营养及其他健康事项。<a href="https://future.co/">Future</a></td><td>属于服务型替代；若承诺同等陪伴，需要考虑人工交付成本。</td></tr>
</tbody></table>
<h2>4. 付费动力、阻力与切入判断</h2>
<p><b>付费阻力已经在个案中出现：</b>Fitbod用户因需要反复修改而取消；Boostcamp用户LordSwright自述退回免费版，认为额外图表价值不足、操作繁杂。付费版存在不等于用户认为值得续费。<a href="https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/">取消订阅案例</a> · <a href="https://www.reddit.com/r/Boostcamp/comments/1wnwynb/this_is_a_joke_right/">退回免费版案例</a>。</p>
<p><span text-color="orange"><b>切入建议：</b>优先验证“更少修改即可开练、记录不中断训练、下次安排更清楚”的价值。需要在用户原有工具上做对比，不能仅凭行业增长决定开发。</span></p>
<p><span text-color="orange"><b>商业化缺口：</b>2026年美国用户在App、课程、人工教练和免费内容之间的使用占比，以及竞品付费转化、续费率和我方可接受价格尚未确认。现有报价只能作为测试参考，不能据此确定我方定价或收入预测。</span></p>'''
(p/'rebuilt-two.xml').write_text(xml)
def update(args):
 r=subprocess.run(['lark-cli','docs','+update','--doc',t,*args,'--as','user'],capture_output=True,text=True,check=True)
 j=json.loads(r.stdout);assert j.get('ok') and j['data']['result']=='success',j
update(['--command','block_insert_after','--block-id',anchor,'--content',xml])
update(['--command','block_delete','--block-id',','.join(old)])
r=subprocess.run(['lark-cli','docs','+fetch','--doc',t,'--detail','full','--as','user'],capture_output=True,text=True,check=True)
(p/'rebuilt-two-verified.json').write_text(r.stdout)
c=json.loads(r.stdout)['data']['document']['content']
assert all(x in c for x in ['1. 力量训练需求与变化','2. 数字工具使用与训练需求','3. 替代方案与免费／付费供给','4. 付费动力、阻力与切入判断','rgb(222,120,2)','三、用户分层与真实需求'])
assert c.index('商业化缺口')<c.index('三、用户分层与真实需求')
print('Verified rebuilt chapter and preserved surrounding chapters.')
