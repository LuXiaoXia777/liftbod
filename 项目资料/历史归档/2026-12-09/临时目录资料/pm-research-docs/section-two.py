import subprocess,json
from pathlib import Path
p=Path('/tmp/pm-research-docs');t='SMzZdnfPCoW74fxDOoach5qYnTd'
xml='''<p><b>美国健身参与和力量训练具有明确的用户基础；本项目所在的细分市场是力量训练计划与执行工具。行业增长不等于本产品的付费市场已经成立。</b></p>
<h2>市场范围</h2>
<p>以美国英语市场为本轮研究范围，产品面向30岁以上成年人，核心任务是制定力量训练计划、执行与记录、查看进步和调整后续训练。健身房与居家训练均纳入场景比较；其他英语国家不与美国数据合并。资料截至2026年12月8日，统计年份见下表。<a href="https://my.feishu.cn/wiki/XTPuwB5h7iPChWkBDu8c5EPBnRG">项目定位</a></p>
<h2>需求趋势</h2>
<table><colgroup><col width="150"/><col width="370"/><col width="220"/></colgroup><thead><tr><th>趋势</th><th>公开数据</th><th>对本项目的含义</th></tr></thead><tbody>
<tr><td>美国健身场馆参与继续增长</td><td>2025年会员约8100万人，比2024年增长5.2%；统计范围为美国6岁及以上居民。自由重量器械是自2021年以来使用增长最快的器械类别。<a href="https://www.healthandfitness.org/81-million-americans-were-members-of-a-fitness-facility-in-2025-new-hfa-report-finds/">HFA，2026年发布</a></td><td>健身房力量训练具备用户基础；该人数不是训练App用户数或付费人数。</td></tr>
<tr><td>规律力量训练已有广泛参与</td><td>2024年，美国成年人每周至少两天进行休闲时间肌肉强化活动的比例为32.9%；2020年为31.9%。2024年25—44岁为37.6%，45—64岁为29.2%。<a href="https://odphp.health.gov/healthypeople/objectives-and-data/browse-objectives/physical-activity/increase-proportion-adults-who-do-enough-muscle-strengthening-activity-pa-04/data?from=2024&amp;tab=data-chart&amp;to=2024">Healthy People 2030／NHIS</a></td><td>中年人群也存在训练参与；年龄分组不等于30岁以上目标市场，参与率不等于App需求。</td></tr>
<tr><td>移动训练工具与力量训练仍受行业关注</td><td>2026年10月发布的ACSM 2027趋势调查中，移动运动App由第4升至第2，传统力量训练由第7升至第5。<a href="https://acsm.org/2027-fitness-trends/">ACSM</a></td><td>数字化力量训练方向与行业关注一致；这是专业人士趋势调查，不是2027年已实现的销售增长。</td></tr>
</tbody></table>
<h2>用户有哪些替代选择</h2>
<table><colgroup><col width="150"/><col width="300"/><col width="290"/></colgroup><thead><tr><th>选择</th><th>代表供给</th><th>用户获得的主要价值</th></tr></thead><tbody>
<tr><td>训练计划与记录工具</td><td><a href="https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout">Fitbod</a>、<a href="https://www.hevyapp.com/">Hevy</a></td><td>安排训练、保存记录、查看进步；与本项目直接重叠。</td></tr>
<tr><td>教练编排的训练内容</td><td><a href="https://www.joinladder.com/">LADDER</a></td><td>获得持续更新的周计划与训练指导，减少自行编排。</td></tr>
<tr><td>人工教练服务</td><td><a href="https://future.co/">Future的教练服务</a></td><td>个性化计划、沟通和持续督促；属于服务型替代。</td></tr>
<tr><td>免费计划与指导</td><td><a href="https://www.boostcamp.app/">Boostcamp免费计划</a>、<a href="https://www.nike.com/ntc-app">Nike Training Club免费指导</a></td><td>不付计划费用也能开始训练；单纯提供动作和课程已有免费替代。</td></tr>
</tbody></table>
<h2>可服务市场与切入方向</h2>
<p>本项目需争取的是“需要力量训练安排或执行支持、愿意使用App”的人群，而非全部健身参与者。竞争同时来自付费App、教练服务和免费内容。</p>
<p><span text-color="orange"><b>可服务市场规模：</b>美国30岁以上人群中，符合具体训练场景、存在现有方案未解决的问题且愿意付费的人数尚未确定；暂不提供人数、收入规模或市场份额预测。</span></p>
<p><span text-color="orange"><b>切入建议：</b>优先比较健身房与居家用户在计划修改、时间安排和训练记录上的实际负担，再确定首发场景。宏观增长尚不足以支持直接扩大功能范围或投放预算。</span></p>'''
(p/'section-two.xml').write_text(xml)
def update(args):
 r=subprocess.run(['lark-cli','docs','+update','--doc',t,*args,'--as','user'],capture_output=True,text=True,check=True)
 j=json.loads(r.stdout);assert j.get('ok') and j['data']['result']=='success',j
update(['--command','block_replace','--block-id','doxcn95wlEt9hBeLgBiEU2g0eih','--content',xml])
update(['--command','block_delete','--block-id','doxcnMO8RAgjAgzbtItXigGzBwe'])
r=subprocess.run(['lark-cli','docs','+fetch','--doc',t,'--detail','full','--as','user'],capture_output=True,text=True,check=True)
(p/'section-two-verified.json').write_text(r.stdout)
c=json.loads(r.stdout)['data']['document']['content']
assert all(x in c for x in ['8100','32.9%','2027','可服务市场规模','rgb(222,120,2)','三、用户分层与真实需求'])
assert c.index('可服务市场规模')<c.index('三、用户分层与真实需求')
print('Verified section two, data, links, orange text and subsequent outline.')
