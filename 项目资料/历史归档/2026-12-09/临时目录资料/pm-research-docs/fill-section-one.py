import subprocess,json
from pathlib import Path
p=Path('/tmp/pm-research-docs'); token='SMzZdnfPCoW74fxDOoach5qYnTd'
xml='''<p><b>当前建议：继续推进一个范围有限的原型验证，暂不依据现有资料确定大规模开发和获客投入。</b>优先验证“减少开练前修改、让训练时间更可预期、清楚知道下次怎么练”是否比用户当前方案更有价值。现有证据支持这些问题值得调查，尚不能证明它们在目标市场中普遍存在，也不能证明用户会为我们的方案付费。</p>
<p>本节依据截至2026年12月8日核对的竞品官方说明与公开用户讨论；属于阶段性研究结论。官方页面用于确认产品方公开提供的能力，用户发言用于发现需求线索；本轮未新增App实测、目标用户访谈或真实付费测试。</p>
<h2>1. 优先验证具体使用困难，而非只按年龄定义需求</h2>
<p><b>产品建议：</b>在既定的美区／英语、30岁以上、男女皆可范围内，首轮优先接触“已有力量训练或训练App使用经历，不愿自己编排，但经常需要修改现有计划”的用户。将训练时间受限作为另一个候选场景，分别验证，不预先假定两者总发生在同一群人身上。健身房与居家场景尚未确定，应先选出需求与交付条件更明确的一种。</p>
<p><b>依据：</b>Fitbod用户Upbeat_Main_7141自述已经取消订阅，并说明需要手动补动作、改组次和重量，开始质疑付费价值；Sweat用户thecurious_kid自述标注45分钟的训练实际用时约80分钟，希望找到真正能在30—45分钟内完成的方案。两者年龄与国家未确认，不能归为“美国30岁以上用户的共同问题”。<a href="https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/">Fitbod原帖与作者补充</a>；<a href="https://www.reddit.com/r/KaylaItsines/comments/1mgx2lw/time_discrepancies/">Sweat原帖</a>。</p>
<p><b>判断边界：</b>30岁以上是项目已有的人群选择，不是本轮证明的最优市场。我们还缺少目标地区、人群规模、问题频率和付费意愿的直接证据。<a href="https://my.feishu.cn/wiki/XTPuwB5h7iPChWkBDu8c5EPBnRG">现有产品定位</a>。</p>
<h2>2. 计划、记录与灵活调整已有供给，机会必须来自体验改善</h2>
<p><b>已核对的官方说明：</b>Fitbod依据目标、器械、时长与训练日志推荐训练；Hevy提供训练记录、计划编排与进步查看；LADDER提供教练周计划和训练记录；Boostcamp提供免费计划、记录及自建计划入口。这些是各自公开提供的能力，不是本轮实测的效果结论。<a href="https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout">Fitbod</a>；<a href="https://www.hevyapp.com/">Hevy</a>；<a href="https://www.joinladder.com/">LADDER</a>；<a href="https://www.boostcamp.app/">Boostcamp</a>。</p>
<p><b>反证：</b>Fitbod官方明确说明训练中断后会降低推荐重量；LADDER的周计划功能允许移动训练日、替换训练和设置休息日，并注明iOS版本条件。因此，“恢复训练”和“灵活安排”也不能直接当作独有能力。<a href="https://help.fitbod.me/hc/en-us/articles/43492523917207-How-does-Fitbod-adapt-as-I-get-stronger">Fitbod中断后的调整</a>；<a href="https://www.joinladder.com/help-center/weekly-drop-program-schedule">LADDER周计划说明</a>。</p>
<p><b>产品建议：</b>把竞争目标落实为可比较的任务表现：同样的时间和器械条件下，是否更少修改、更快开练、更容易理解下一次安排。现有资料不足以判定我们已经优于竞品。</p>
<h2>3. 付费价值值得围绕“减少操心”验证，但免费替代与满意用户都不能忽略</h2>
<p><b>需求线索：</b>上述Fitbod退订用户认为自己承担了过多编排工作；Boostcamp讨论中的LordSwright自述已退回免费版，认为额外图表的价值不足、操作繁杂。它们支持调查“付费后是否真正减轻训练管理负担”，不能推算整个市场的退订原因或比例。<a href="https://www.reddit.com/r/Boostcamp/comments/1wnwynb/this_is_a_joke_right/">Boostcamp原评论</a>。</p>
<p><b>相反证据：</b>Fitbod同一退订帖中，WantCookiesNow表示多年使用没有遇到上述问题，仍在进步；Hevy用户BawlCoach44自述43岁、受工作和家庭安排影响，但认可Hevy的易用性和朋友间的相互督促。这说明有时间约束、年龄超过30岁并不意味着对现有方案不满。<a href="https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/">Fitbod正反反馈</a>；<a href="https://www.reddit.com/r/Hevy/comments/1x0gih0/11_months_of_hard_work_paying_off/">Hevy用户原帖</a>。</p>
<p><b>产品建议：</b>先证明目标用户在原方案上有明确负担，再测试其是否愿意切换并付费。暂不确定订阅价格、收入预期或可承受获客成本；树洞和额外图表不作为已证实的收费理由，这不等于认定它们没有价值。</p>
<h2>4. 首版建议围绕一条完整训练链路验证</h2>
<p><b>候选定位，待验证：</b>帮助不想自行编排力量训练的成年人，在实际可用时间和器械条件下，少修改地开始训练，并清楚知道下一次如何继续。</p>
<p><b>最小体验：</b>确认经验、器械、每周频次与可用时间→匹配少量经教练审核的完整计划→执行、替换与记录→给出下一次安排和调整理由→回顾训练进步。先覆盖一种场景，不同时扩展自由生成计划、大社区和复杂身体数据分析。</p>
<p><b>依据与取舍：</b>计划到记录的连续体验是上述竞品共同覆盖的任务；手动修正和时间预期是本轮用户讨论中出现的困难。少量审核计划是控制原型成本、便于比较体验的实现建议，并不是已经验证的最佳技术方案。现阶段只能承诺验证使用负担，不能用短期测试证明增肌效果。</p>
<h2>5. 开发投入前，先取得三类直接证据</h2>
<ul><li><b>需求证据：</b>核对目标用户最近一次需要修改、放弃或超时的训练记录，同时接触满意用户与选择免费方案的用户。确认困难发生在哪些场景、频率多高、现有办法为何不足。</li><li><b>体验证据：</b>让同一用户用当前方案和原型完成相同任务，记录准备时间、修改次数、计划与实际用时差异，以及能否说明下一次怎么练。交替测试顺序，避免熟悉程度影响比较。</li><li><b>付费证据：</b>在可交付的体验和明确价格下观察真实购买或续用选择；报名、点赞与口头表示喜欢不能视为付费需求已经成立。</li></ul>
<p><b>决策建议：</b>若困难重复出现、原型能减轻负担且出现真实付费选择，再据此收窄首版范围；若用户使用现有方案已经满意，或只愿使用免费内容，应调整人群、价值或收费方式。市场规模、最优首发场景和商业回报仍需后续章节补证，当前不能据此给出“市场已成立”的结论。</p>'''
(p/'market-section-one.xml').write_text(xml)
(p/'research-rules.txt').write_text('每条建议有原始依据；官方能力陈述不等于实测效果；用户自述不等于总体结论；用户年龄国家不推测；跨来源查证并主动找反例；来源日期不清不猜日期；结论强度匹配证据；内部定位不当外部市场证据；未知项不补数字；新增章节更新摘要。')
def run(args):
 r=subprocess.run(['lark-cli','docs','+update','--doc',token,*args,'--as','user'],capture_output=True,text=True,check=True)
 j=json.loads(r.stdout); assert j.get('ok') and j['data']['result']=='success',j
 print(j['data']['result'])
run(['--command','block_replace','--block-id','doxcn5slry8SqMcpWOEuKCvERAe','--content',xml])
run(['--command','block_delete','--block-id','doxcnIekBqYHPuXd4rcCm0pTtUe'])
run(['--command','str_replace','--pattern','调研大纲','--content','第一部分已填入阶段性研究结论；第二至九部分保留调研大纲。'])
r=subprocess.run(['lark-cli','docs','+fetch','--doc',token,'--detail','full','--as','user'],capture_output=True,text=True,check=True)
(p/'market-section-one-verified.json').write_text(r.stdout)
c=json.loads(r.stdout)['data']['document']['content']
assert '首版建议围绕一条完整训练链路验证' in c
assert '优先服务的人群、核心问题与市场机会。' not in c
assert c.index('5. 开发投入前')<c.index('二、市场范围')
assert all(h in c for h in ['三、用户分层','四、竞争格局','九、资料来源'])
print('verified: first section filled; remaining outline retained')
