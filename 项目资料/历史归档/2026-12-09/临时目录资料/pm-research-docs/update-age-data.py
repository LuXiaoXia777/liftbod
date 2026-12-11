import subprocess,json
from pathlib import Path
p=Path('/tmp/pm-research-docs');t='SMzZdnfPCoW74fxDOoach5qYnTd'
edits=[('doxcnGABvYcYckjm6zPc062aQUc','''<p><b>研究范围：</b>美区／英语市场，围绕成年人的力量训练与肌肉线条需求。<span text-color="orange">原定位中的“30岁以上”尚无充分市场依据，暂不作为排除其他成年用户的条件；优先按训练经验、时间与器械条件、计划使用困难划分人群。</span></p>'''),('doxcnZZoGdueMYKD9bS69fLfFJv','''<p>本轮研究美国英语市场的成年力量训练用户，核心任务是制定计划、执行与记录、查看进步及调整后续训练。健身房与居家均纳入场景比较，其他英语国家不与美国数据合并。资料截至2026年12月8日。<span text-color="orange">首发年龄范围待用户研究确定，不预设30岁是需求分界线。</span></p>'''),('doxcndQuBkxCBrayKNeIN2XykNf','''<table><colgroup><col width="150"/><col width="370"/><col width="220"/></colgroup><thead><tr><th>统计时间</th><th>2026年实际数据</th><th>市场判断</th></tr></thead><tbody><tr><td>2026年上半年</td><td>美国商业健身场馆平均每店到访量同比增长1.5%；其中第二季度同比下降0.5%。<a href="https://www.healthandfitness.org/us-fitness-traffic-keeps-ahead-of-record-2025-pace-through-midyear/">HFA，2026年7月22日</a></td><td>整体保持温和增长，但并非每个季度都增长。</td></tr><tr><td>2026年第三季度</td><td>平均每店到访量同比增长1.3%；精品工作室增长1.9%，高容量低价健身房增长1.5%，中价健身房增长1.4%。<a href="https://www.healthandfitness.org/us-fitness-facility-visitation-gains-momentum-in-third-quarter/">HFA，2026年11月9日</a></td><td>第三季度恢复增长，各类场馆表现有差异。</td></tr></tbody></table><p>以上为场馆到访量，不是独立用户数、力量训练人数或App付费人数。2026年场馆使用总体保持韧性，不能据此推算本产品市场规模。</p>'''),('doxcnSDGDPaWg96blthxscaoIag','''<p><span text-color="orange"><b>可服务市场规模：</b>美国成年用户中，符合首发训练场景、存在未解决的问题且愿意付费的人数尚未确定；年龄分层与场景选择明确后再估算，不提供无依据的人数、收入或份额预测。</span></p>''')]
for bid,xml in edits:
 r=subprocess.run(['lark-cli','docs','+update','--doc',t,'--command','block_replace','--block-id',bid,'--content',xml,'--as','user'],capture_output=True,text=True,check=True)
 j=json.loads(r.stdout); assert j.get('ok') and j['data']['result']=='success',j
r=subprocess.run(['lark-cli','docs','+fetch','--doc',t,'--detail','full','--as','user'],capture_output=True,text=True,check=True)
(p/'age-data-verified.json').write_text(r.stdout)
c=json.loads(r.stdout)['data']['document']['content']
assert all(x not in c for x in ['8100','32.9%','37.6%','ACSM 2027'])
assert all(x in c for x in ['1.3%','1.5%','0.5%','不预设30岁','rgb(222,120,2)'])
print('Verified 2026 data replacement and age corrections.')
