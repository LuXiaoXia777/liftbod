import json,subprocess,xml.etree.ElementTree as E
from pathlib import Path
from html import escape
p=Path('/tmp/pm-research-docs'); token='SMzZdnfPCoW74fxDOoach5qYnTd'
before=json.loads((p/'rest-before.json').read_text())['data']['document']['content']
root=E.fromstring('<r>'+before+'</r>')
def a(url,label):return '<a href="'+escape(url,quote=True)+'">'+label+'</a>'
def orange(s):return '<span text-color="orange">'+s+'</span>'
def para(s):return '<p>'+s+'</p>'
def table(head,rows):return '<table><thead><tr>'+''.join('<th>'+s+'</th>' for s in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+s+'</td>' for s in row)+'</tr>' for row in rows)+'</tbody></table>'
F='https://fitbod.me/'; FP='https://help.fitbod.me/hc/en-us/sections/1500000506081-Subscriptions'; FA='https://help.fitbod.me/hc/en-us/articles/43492523917207-How-does-Fitbod-adapt-as-I-get-stronger'
H='https://help.hevyapp.com/hc/en-us/articles/33106320824727-Everything-You-Need-to-Know-About-the-Hevy-App-2026-Features-Guide'; HP='https://www.hevyapp.com/hevy-pricing-comparison/'
L='https://www.joinladder.com/pricing'; LA='https://www.joinladder.com/help-center/weekly-drop-program-schedule'; B='https://www.boostcamp.app/pro'; N='https://www.nike.com/ntc-app'; U='https://faq.future.co/health/en/articles/18706484-here-for-personal-training-future-pro-is-now-future-health-coach'
RF='https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/'; RH='https://www.reddit.com/r/Hevy/comments/1x0gih0/11_months_of_hard_work_paying_off/'; RL='https://www.reddit.com/r/ladderapp/comments/1xy9n50/apps/'; RB='https://www.reddit.com/r/Boostcamp/comments/1wnwynb/this_is_a_joke_right/'
sections={}
sections[4]=para('<b>竞争焦点已从“有没有计划和记录”转向“谁能让用户更省事地持续训练”。</b>四款重点产品都覆盖计划或记录，且能力正在重叠；仅增加AI、进度图或器械筛选，不能证明有独特价值。')+table(['竞争类型','代表产品与当前供给','对我们的影响'],[
['自动安排训练',a(F,'Fitbod')+'按目标、水平和器械提供训练；'+a(H,'Hevy Pro Trainer')+'已提供个性化计划与进阶建议。','“不用自己编计划”已经有直接替代方案。'],
['教练计划与陪伴',a(L,'LADDER')+'提供教练周计划、语音指导与团队互动。','若主打跟练，需要同时比较教练内容质量和执行体验。'],
['计划库与自主记录',a(B,'Boostcamp')+'提供免费计划库和记录，付费增加个性化与自动进阶；Hevy有免费记录。','免费供给抬高付费门槛，基础功能齐全不等于值得订阅。'],
['免费内容与组合工具',a(N,'Nike Training Club')+'提供免费训练指导；用户也会用ChatGPT安排、Hevy记录，或转向YouTube。'+a(RH,'组合使用案例'),'竞争对象包括现有习惯和免费组合，不只是另一款收费App。'],
['真人服务',a(U,'Future Health Coach')+'仍含真人教练每周训练，已拓展至营养、恢复等服务。','属于更高服务成本的替代方案，不宜把综合健康服务价格直接当作纯训练App定价依据。']])+para('<b>竞争位置：</b>Fitbod、Hevy Trainer、Boostcamp个性化功能直接竞争“安排—记录—进阶”；LADDER竞争“不用自己想怎么练”的同一预算。我们需要证明在一个具体场景里的体验优势，而不是宣称市场缺少完整训练工具。')+para(orange('美国力量训练App市场份额、四款产品的美区活跃用户及收入暂无可比口径，不能判断谁占据最大市场。下一轮应补充Gravl、Alpha Progression等自动编排产品的同任务实测，再确认差异化覆盖范围。'))
sections[5]=para('以下为截至2026年12月8日的官方功能与公开价格。功能表述不等于实机体验结论；美元月价与年付总额分别列出，不把年付折算月价当作月付价。')+table(['产品','计划与训练执行','记录与后续调整','免费、试用与付费'],[
['Fitbod', '按目标、经验及器械安排训练，提供动作演示。'+a(F,'功能'), '根据已记录表现调整负重；官方说明中断后降低建议重量。'+a(FA,'调整规则'),'官网月付$15.99，年付$95.99；帮助中心列7天试用、到期自动续订，具体入口条件以结算页为准。'+a(FP,'订阅说明')],
['Hevy','自主建计划与记录；Pro Trainer也可生成计划，不能再只当作“记录器”。','支持历史表现、进步统计及基于表现的进阶建议。'+a(H,'2026功能说明'),'免费4套routine、7个自定义动作、3个月统计范围；Pro解锁更多及Trainer。官方2026-10-14价表：$2.99/月、$23.99/年、$74.99终身。'+a(HP,'价格')],
['LADDER','问卷匹配团队，跟教练周计划训练，提供语音和视频指导。','Journal记录；周计划可调换日期与训练，个性化周计划限iOS 4.12.0及以上。'+a(LA,'周计划说明'),'7天试用、不预收支付信息；$29.99/月、$179.99/年，年付含更广团队访问权限。'+a(L,'价格及权益')],
['Boostcamp','免费计划库与自建计划；Pro提供个性化计划。','免费记录；Pro增加自动进阶及深入分析。','免费可完整跟计划训练；Pro $14.99/月或$59.99/年，仅年付含7天试用。'+a(B,'功能与订阅')]
])+para('<b>用户价值与阻力：</b>第三部分的公开反馈显示，有用户认可Hevy的记录和朋友支持；也有Fitbod用户因频繁修改而取消、LADDER用户质疑自编后的付费价值、Boostcamp用户退回免费版。'+a(RF,'Fitbod反馈')+' · '+a(RL,'LADDER反馈')+' · '+a(RB,'Boostcamp反馈')+'。这些是具体案例，不能排序为各产品“最常见问题”。')+para(orange('<b>尚缺的体验结果：</b>四款App在相同目标、器械、可用时间下的首次开练耗时、计划修改次数、训练实际时长、异常恢复与下一次建议，尚未完成同条件实测；目前不能得出哪款最好用、哪款算法最准。Hevy当前美区结算价也需在实际购买入口复核。'))
sections[6]=para('<b>现有依据支持研究“执行成本”，尚不支持宣称找到市场空白。</b>公开用户案例说明修改负担、时间限制和付费价值会影响选择；竞品同时已经提供调整能力，机会要靠完成同一任务时的改善来证明。')+table(['候选机会','支持依据与竞争反证','我方切入与成立条件'],[
['更少修改即可开练',a(RF,'Fitbod退订案例')+'涉及反复修改；但'+a(F,'Fitbod')+'、'+a(H,'Hevy')+'均已有个性化能力。',orange('候选：先匹配时间、器械和偏好，保留必要替换。成立条件：相较用户现用方案，准备耗时和无必要修改减少，且训练内容经教练审核。')],
['训练时长更可预期',a(RH,'用户案例')+'明确受45分钟限制；'+a(L,'LADDER')+'已经面向忙碌人群。',orange('候选：将休息、热身和换器械计入估时，提供缩短方案。成立条件：真实训练中时长偏差改善，用户无需频繁删动作。')],
['下次安排更容易理解',a(FA,'Fitbod')+'已有表现适配和中断降重；'+a(B,'Boostcamp')+'已有自动进阶。',orange('候选：说明保持、加重或减量的理由，并允许纠正记录。成立条件：用户理解建议、愿意采用；不把“中断后恢复”包装为独有功能。')],
['降低切换负担',a(RH,'Hevy使用案例')+'已有记录与朋友习惯，免费替代也成熟。',orange('候选：先允许带入现有计划，验证是否需要历史导入。成立条件：出现真实迁移或连续使用，而非只说界面好看。')]
])+para('<b>暂不作为主要卖点：</b>AI标签、功能数量、泛化的“30岁以上”、单纯增加图表，以及私密树洞。前三部分尚无证据证明这些是目标用户优先付费的理由。')+para(orange('<b>优先次序：</b>先验证“少修改＋时长可预期”，再决定是否投入复杂进阶解释、历史迁移和辅助陪伴。我们的计划质量、技术实现成本及可形成的持续优势尚未验证，不应对外使用“比竞品更有效”的承诺。'))
sections[7]='<h2>1. 定位与首版范围</h2>'+para(orange('<b>候选定位：</b>面向美国英语市场、已有力量训练经历但不愿反复编排的人，提供适配可用时间和器械的训练安排，让用户少修改就能开始，并清楚知道下次怎么练。首发年龄、居家或健身房场景仍待验证。'))+table(['优先级建议','交付内容','投入理由'],[
['首版',orange('少量经教练审核的计划；时间与器械匹配；替换动作；组次重量记录与保存；下次训练安排；基础进步反馈。'),'覆盖选计划、执行、记录、再次使用的完整任务，便于与现有工具比较。'],
['后续',orange('历史导入、更多器械场景、可穿戴设备、进阶分析。'),'由迁移障碍与持续使用数据决定，不一次铺开。'],
['暂缓',orange('大社区、私密树洞作为主功能、饮食全家桶、真人一对一服务。'),'现有证据未证明其为优先需求；内容和服务成本会扩大首版范围。']])+'<h2>2. 付费设计与成本</h2>'+para('价格参照跨度很大：Hevy年付$23.99、Boostcamp $59.99、Fitbod $95.99、LADDER $179.99，分别对应不同功能和服务。它们只能说明竞争价格，不能证明用户愿意为我们支付同样金额。出处见第五部分。')+para(orange('<b>付费方案建议：</b>先让用户完成首个训练周期，体验计划匹配和下次调整，再测试订阅；基本记录与历史访问不宜成为试用结束后的数据障碍。先验证月付，再决定年付折扣；价格、试用长度和免费边界均未定。'))+para('<b>成本必须覆盖：</b>训练计划与动作内容制作/授权、教练审核、研发维护、云服务与模型调用、客户支持、支付渠道费用、退款以及运营获客。若采用人工调整，还要单独计算每位用户所需工时。')+'<h2>3. 收入与获客是否成立</h2>'+para('按同一批用户、同一回收周期核算：付费用户数＝有效获客人数×实际付费率；单个付费用户贡献＝周期内实收收入－退款－支付渠道费用－该用户的服务成本；可承受付费获客成本上限＝上述贡献－预留利润。年付回款需预留全年服务成本，不能全部用于买量。')+table(['情景','如何计算','当前结论'],[
['保守','仅计已实际收到且扣除退款和服务成本的收入，不假设续费。',orange('售价、付费率和成本未实测，尚不能给出获客成本上限。')],
['基准','加入同批付费用户实际观察到的留存与续费，核算选定回收周期贡献。',orange('暂无我方留存、续费或获客数据，不能输出可靠收入预测。')],
['扩量','在基准上提高获客成本、退款或服务成本，检查利润是否仍成立。',orange('广告小额试验与服务成本数据齐备后，再决定扩量；不能用竞品点赞或下载量代替。')]
])+para(orange('<b>商业判断：</b>目前可支持投入需求验证与原型，不足以确认订阅商业模式成立或批准规模投放。若用户只愿免费使用，应缩小服务成本或调整付费价值，不能直接以降价解决。'))
sections[8]=para('<b>当前建议：产品验证、搜索研究与素材准备可在开发前同步启动；正式买量以承接页面、真实体验和可衡量目标就绪为前提。</b>Meta也应提前参与需求和创意验证，但没有必要在只有产品概念时持续花钱引流。')+'<h2>1. 开发前需要回答的问题</h2>'+table(['要做的决策','验证交付与责任','通过或调整的条件'],[
['选谁、先做哪种场景','产品访谈美国英语目标用户，查看其最近实际计划、修改和训练记录，区分居家/健身房及自主程度。',orange('建议先招募8—12名有计划使用经历的人做探索，人数不代表统计样本；若困难不反复出现或无切换行动，调整人群。')],
['能否减少训练前负担','产品与设计用相同任务比较现用工具和原型：准备耗时、修改次数、能否独立完成；训练规则由教练审核。',orange('必须出现可重复的体验改善，且不靠减少必要训练内容“省时”；无改善则缩范围或重做方案。验收阈值在测试前确定。')],
['是否值得持续使用和付费','产品安排小范围连续试用，观察第二次开练、计划完成、再次使用和实际付费/拒付原因。',orange('口头喜欢或报名不能算付费验证；若不复用或不愿支付覆盖成本的价格，先调整价值与商业模式。')],
['是否能找到目标用户','Ads＋SEO和Meta分别记录合格报名、试用启动、首次完成、付费及各环节成本，产品统一事件口径。',orange('只有点击没有合格试用，不扩大预算；获客成本与选定回收周期贡献匹配后才考虑扩量。')]
])+'<h2>2. 开发前交给两类运营的内容</h2>'+table(['岗位','产品提供什么','现在启动什么','投入门槛'],[
['Ads＋SEO','人群与场景假设、用户原话、产品解决的任务、可展示原型、已支持/未支持能力、报名与试用目标。','梳理美国英语搜索需求和关键词意图；规划场景页、竞品对比页与内容；准备搜索广告主题、落地页和事件方案。',orange('搜索量、竞争强度和点击成本待账户数据核实。SEO可先建设真实有用的内容；搜索广告在页面与追踪就绪、预算确定后小额测试。')],
['Meta（Facebook / Instagram）','同一产品简报，加上场景素材、可演示流程、卖点假设、品牌与能力边界、承接页。','准备“频繁改计划”“训练时间难控制”等不同诉求的素材，明确人群筛选问题和素材测试变量。',orange('先准备和小范围检验表达；仅当报名/试用承接可用且预算确定时测试。广告兴趣人群设置不等于已验证产品人群。')],
['产品共同负责','原型、事件定义、招募筛选、需求优先级、训练内容审核安排、价格试验范围。','每周把搜索与素材反馈同访谈、试用行为合看，决定做什么、删什么。','素材点击只能帮助判断表达；复用与付款才支持产品、商业决策。']])+para(orange('<b>首轮投放需求：</b>目的为招募符合条件的试用用户，非直接追求下载规模；候选诉求为“少修改即可开练”和“训练时长更可预期”；承接为明确标注开发/试用状态的页面。分别记录来源、合格报名成本、试用启动及后续完成/付费。投放预算、周期、价格与各阶段阈值由试验方案确定后执行。'))+para('<b>开发决策：</b>需求重复出现、原型优于现用方式、目标用户持续使用且有可行付费信号，可推进限定范围开发；只一个场景成立则缩小范围；只有广告点击而缺乏使用价值则暂缓。'+orange('当前尚无我方试验结果，不标记为“已通过”。'))
# Source index includes existing factual references, avoids invented links.
links=[];seen=set()
for el in root.iter('a'):
 u=el.get('href','')
 if u and u not in seen:seen.add(u);links.append((u,''.join(el.itertext())))
new=[(F,'Fitbod功能'),(FP,'Fitbod试用与订阅'),(FA,'Fitbod进阶调整'),(H,'Hevy 2026功能'),(HP,'Hevy官方2026价格表'),(L,'LADDER价格与试用'),(LA,'LADDER周计划编辑'),(B,'Boostcamp功能及价格'),(N,'Nike Training Club'),(U,'Future服务变更')]
sections[9]=para('本报告资料截至2026年12月8日。价格为公开美元报价，实际购买渠道、促销与地区可能不同；用户讨论为个案，不用于推算市场占比。')+ '<h2>1. 市场趋势与用户反馈</h2>'
for u,label in links:
 if any(k in u for k in ['reddit.com','healthandfitness','strava','abcfitness','healthy','acsm']):sections[9]+=para(a(u,label or u))
sections[9]+='<h2>2. 竞品功能与商业模式</h2>'+''.join(para(a(u,l)) for u,l in new)
sections[9]+='<h2>3. 会影响决策的资料缺口</h2>'+para(orange('未取得美国目标细分市场规模及需求占比、代表性访谈、四款App同条件实测、我方付费/留存/成本与渠道数据。原型与实测截图尚未产生；本报告不将官网说明写成亲自体验结论。相关定位、首版、价格和投入建议均为待验证判断。'))
# Find each original heading and only its outline children.
groups={};num=0
for el in root:
 if el.tag=='h1':
  text=''.join(el.itertext());num=next((i for i,s in enumerate(['','一、','二、','三、','四、','五、','六、','七、','八、','九、']) if s and text.startswith(s)),0)
  if num>=4:groups[num]={'anchor':el.get('id'),'old':[]}
 elif num>=4:
  ids=[el.get('id')] if el.get('id') else [x.get('id') for x in el if x.get('id')]
  groups[num]['old']+=ids
for i,content in sections.items():
 E.fromstring('<r>'+content+'</r>');(p/f'section-{i}.xml').write_text(content)

def run(args):
 r=subprocess.run(['lark-cli','docs',*args,'--as','user'],capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stderr)
 j=json.loads(r.stdout);assert j.get('ok'),j
 if '+update' in args:assert j['data']['result']=='success',j
 return j
for i in range(4,10):
 g=groups[i]
 run(['+update','--doc',token,'--command','block_insert_after','--block-id',g['anchor'],'--content',sections[i]])
 if g['old']:run(['+update','--doc',token,'--command','block_delete','--block-id',','.join(g['old'])])
 print('Completed section',i,flush=True)
j=run(['+fetch','--doc',token,'--detail','full']);(p/'rest-verified.json').write_text(json.dumps(j,ensure_ascii=False))
c=j['data']['document']['content'];rr=E.fromstring('<r>'+c+'</r>')
assert len(rr.findall('h1'))==9
assert c[:c.index('<h1 id="doxcn8EK')]==before[:before.index('<h1 id="doxcn8EK')]
for term in ['竞争位置','尚缺的体验结果','优先次序','收入与获客是否成立','开发前交给两类运营的内容','会影响决策的资料缺口']:
 assert term in c,term
assert 'rgb(222,120,2)' in c
print('Verified sections 4-9, source links and orange text; sections 1-3 preserved.',flush=True)
