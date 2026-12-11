import json,subprocess,xml.etree.ElementTree as E,copy
from pathlib import Path
from html import escape
P=Path('/tmp/pm-research-docs');T='SMzZdnfPCoW74fxDOoach5qYnTd';root=E.fromstring('<r>'+json.load(open(P/'leader-before.json'))['data']['document']['content']+'</r>')
def p(s):return '<p>'+s+'</p>'
def a(u,t):return '<a href="'+escape(u,quote=True)+'">'+t+'</a>'
def o(s):return '<span text-color="orange">'+s+'</span>'
changes={}
# Calibrate claims to the evidence actually present, not market-wide or causal assertions.
subs={
'2. 训练计划、记录与进阶已形成多种成熟供给。':'2. 已核查产品普遍覆盖计划、记录或进阶，功能重叠明显。',
'3. 用户需求的关键区别是指导程度和自主控制程度。':'3. 用户案例呈现不同的指导需求和自主控制偏好。',
'4. 付费压力来自免费替代和持续价值不足。':'4. 免费替代客观存在，部分用户会因感知价值不足退订。',
'5. 机会更接近现有体验的改善，而非尚无人提供的功能。':'5. 在已核查范围内，体验改善比“功能空白”更有证据支持。',
'对我们的影响':'竞争含义',
'若主打跟练，需要同时比较教练内容质量和执行体验。':'跟练类产品同时提供内容与执行指导，价值范围不同于单纯记录工具。',
'自主建计划与记录；Pro Trainer也可生成计划，不能再只当作“记录器”。':'自主建计划与记录；Pro Trainer提供个性化计划。',
'免费4套routine、7个自定义动作、3个月统计范围':'免费可创建4套训练模板、7个自定义动作，查看3个月训练与统计历史',
'问卷匹配团队，跟教练周计划训练':'问卷匹配教练训练组（Team），跟随教练周计划训练',
'Journal记录；周计划可调换日期与训练':'训练日志（Journal）记录；周计划可调换日期与训练',
'单纯增加图表的价值有限；数据能否帮助理解训练变化更关键。':'Boostcamp降级案例显示，额外图表未给该用户带来足够价值；不能据此判断所有用户都不需要分析功能。',
'付费与流失的共同逻辑：':'公开案例呈现的付费与流失因素：',
'用户购买的不仅是内容数量，还包括减少自主安排的负担。':'该服务的销售主张包含减少自主编排负担，不仅是增加内容数量。'
}
for el in root.iter('p'):
 e=copy.deepcopy(el);dirty=False
 for n in e.iter():
  if n.text:
   for old,new in subs.items():
    if old in n.text:n.text=n.text.replace(old,new);dirty=True
 if dirty:
  bid=e.attrib.pop('id');changes[bid]=E.tostring(e,encoding='unicode')
changes['doxcnQ0C5XkHnxk5R2HdvcYrvwg']=p('研究主题：美国英语市场成年力量训练用户的计划、记录与训练指导工具。资料截至2026年12月8日。报告基于公开行业资料、官方功能与价格，以及6个英语用户讨论串；全球平台数据用于趋势参照，用户案例不作为美国代表性样本。')
changes['doxcnWqah327RlzkzaYOzAr8EQe']=p('<b>公开案例呈现两种不同诉求：希望获得更多指导，以及希望保留自主编排与记录的控制权。</b>下列分层是对案例的整理，不是互斥的人群统计。同一用户可能随训练经验、器械或时间变化而改变需求。')
changes['doxcnjTLvNqO6CfpZh01f9CEdve']=p('<b>已核查产品的核心功能重叠明显，但服务方式不同。</b>自动安排、教练跟练、自主记录和免费计划库共同满足力量训练任务。由此可以判断“拥有计划与记录功能”并不独特，不能进一步推断全行业竞争焦点已经完成转移。')
changes['doxcnDcYy2yUScg8kGPv03ST5oc']=p('<b>机会结论：</b>现有证据更支持“不同训练方式需要不同程度的指导与控制”，不足以证明某个年龄段、AI标签或功能数量本身构成优势。'+o('四项机会方向均缺少美国代表性需求规模与付费数据，不能作市场优先级排名。'))
changes['doxcniy3q8MhPESWEyrOBUxD2Nc']=p('<b>总体判断：</b>已核查产品显示，力量训练数字工具已有多种供给方式和清晰的免费／付费分层。行业与平台资料支持训练活动保持活跃，用户案例支持关注计划适配、执行便利及持续价值。'+o('现有证据不能确定美国细分市场收入规模、竞争份额、最优目标人群或投资回报；这些未被计入确定性结论。'))
# Add balanced counter-evidence where dissatisfaction could be mistaken for systematic failure.
RF='https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/';RL='https://www.reddit.com/r/ladderapp/comments/1xy9n50/apps/'
balance=p('<b>反馈并不一致：</b>Fitbod同一讨论中，WantCookiesNow表示多年使用仍满意，官方回复将投诉现象描述为异常并邀请排查；LADDER讨论中的emmajeanc表示指导与激励使其持续训练。上述投诉不能据此认定为普遍故障，也不能证明多数用户想更换产品。'+a(RF,'Fitbod原讨论')+' · '+a(RL,'LADDER原讨论'))
coverage=p('重点比较Fitbod、Hevy、LADDER、Boostcamp，是因为它们分别体现个性化编排、记录与指导、教练周计划、计划库与分析四种供给方式；Alpha Progression、Gravl用于核对相邻功能，Nike Training Club和Future用于比较免费内容与真人服务替代。该名单不是市场份额排名，也不构成美国市场全部产品清单。')
# Move weakly specified AI percent out of trend headline table into a short source limitation note.
table=copy.deepcopy(next(e for e in root if e.get('id')=='doxcnZGuusveJHBiGJt63A51gDf'))
for e in table.iter():e.attrib.pop('id',None)
tbody=table.find('tbody')
for row in list(tbody):
 if 'AI工具使用' in ''.join(row.itertext()):tbody.remove(row)
changes['doxcnZGuusveJHBiGJt63A51gDf']=E.tostring(table,encoding='unicode')
# Replace generic source labels with a useful source index; retain all cited URLs.
labels={
'press.strava.com':('Strava｜2026 Year in Sport 官方摘要','2026-12-01发布；全球平台活动及调查，不能外推美国人口'),
'us-fitness-traffic-keeps':('HFA｜2026上半年美国场馆到访','2026-07-22发布；美国商业健身场馆平均每店到访量'),
'us-fitness-facility-visitation':('HFA｜2026第三季度美国场馆到访','2026-11-09发布；同比为每店到访量，非App人数'),
'midyear-wellness-watch-report-2026':('ABC Fitness｜2026年中报告新闻稿','平台数据2026年1—5月；消费者调查比较2025与2026年'),
'wellness-watch-report-summer':('ABC Fitness｜2026年中报告摘要','AI子样本信息不完整；80%/90%只作附录线索，不支撑市场规模或效果结论'),
'sfia.org':('SFIA｜2026力量训练参与趋势','2026年发布，基础参与数据为2025年，6岁及以上；不作2026成人App规模'),
'fitbod.me/faqs':('Fitbod｜功能与官网价格','官方当前供给；非独立效果测评'),
'33106320824727':('Hevy｜2026功能指南','官方功能与免费/Pro边界'),
'joinladder.com/pricing':('LADDER｜价格、试用与权益','美元月付和年付总额；非实际成交均价'),
'boostcamp.app/pro':('Boostcamp｜Pro功能、价格与免费边界','官方2026-10更新页面；年付试用与月付条件不同'),
'alphaprogression.com':('Alpha Progression｜计划生成与时长估计','官方功能；估时不等于实测准确率'),
'gravl.ai':('Gravl｜编排、进阶与内容导入','官方功能主张；未作实机效率排名'),
'nike.com':('Nike Training Club｜免费训练指导','免费替代供给'),
'future.co':('Future｜从Pro到Health Coach的服务变化','真人服务替代，范围不同于纯训练App'),
'43492523917207':('Fitbod｜进阶与中断后的调整规则','官方规则说明，非对效果的独立验证'),
'1500000506081':('Fitbod｜订阅和试用条款','7天试用及续订条件，具体入口可能不同'),
'apps.apple.com':('Hevy｜美国App Store内购项目','列出两档月付，适用条件未明确'),
'weekly-drop-program-schedule':('LADDER｜周计划编辑与平台限制','2026-10-06更新；个性化周计划限指定iOS版本'),
'previously_satisfied_customer':('Reddit／Fitbod｜取消订阅及相反反馈','Upbeat_Main_7141、WantCookiesNow及官方回复；用户自述'),
'this_is_a_joke_right':('Reddit／Boostcamp｜降级与数据导出诉求','LordSwright、jovian_moon；用户自述，非当前功能边界证据'),
'11_months_of_hard_work':('Reddit／Hevy｜组合使用、时间限制及朋友支持','BawlCoach44；不将体型变化归因于单一App'),
'lifetime_sub':('Reddit／Hevy｜购买、入门指导及居家器械','多名发言者；不把一个讨论串当作一名用户或代表性样本'),
'/apps/':('Reddit／LADDER｜编辑、退订意向与满意反馈','区分已取消、计划取消和满意使用'),
'anyone_else_feel':('Reddit／Sweat｜取消订阅与免费替代','chainhang2mydngalng、Kels369；个人经历')}
urls=[];seen=set()
for x in root.iter('a'):
 u=x.get('href')
 if u not in seen:seen.add(u);urls.append(u)
source=p('核对日期：2026年12月8日。行业统计仅按原始对象解释；官方页面用于确认供给与价格；公开用户讨论用于描述案例。讨论页面部分仅显示相对时间，不将其统一标作2026年发布，亦不据此计算年度变化。')
for heading,us in [('行业趋势与统计口径',[u for u in urls if any(k in u for k in ['strava.com','healthandfitness.org','abcfitness.com','sfia.org'])]),('竞品官方功能、价格与条款',[u for u in urls if not any(k in u for k in ['reddit.com','strava.com','healthandfitness.org','abcfitness.com','sfia.org'])]),('用户案例（6个讨论串，非代表性调查）',[u for u in urls if 'reddit.com' in u])]:
 source+='<h2>'+heading+'</h2>'
 for u in us:
  match=next((v for k,v in labels.items() if k in u),('Fitbod｜官方网站','官方产品供给'))
  source+=p(a(u,match[0])+'。'+match[1]+'。')
old=[];active=False
for e in root:
 if e.tag=='h1':active='九、' in ''.join(e.itertext());continue
 if active:old+=([e.get('id')] if e.get('id') else [n.get('id') for n in e if n.get('id')])
def run(args):
 r=subprocess.run(['lark-cli','docs',*args,'--as','user'],capture_output=True,text=True,check=True);j=json.loads(r.stdout);assert j.get('ok'),j
 if '+update' in args:assert j['data']['result']=='success',j
 return j
# additions before replacing anchors preserve exact positions
run(['+update','--doc',T,'--command','block_insert_after','--block-id','doxcn8EKFEWacYxnHvwmKEu6xig','--content',coverage])
run(['+update','--doc',T,'--command','block_insert_after','--block-id','doxcnviYTReoJjO1bnuX2MTQ5wf','--content',balance])
for i,(bid,xml) in enumerate(changes.items(),1):
 run(['+update','--doc',T,'--command','block_replace','--block-id',bid,'--content',xml])
 if i%10==0:print('Revised',i,'of',len(changes),flush=True)
run(['+update','--doc',T,'--command','block_insert_after','--block-id','doxcnQJQqYETNNpLQuUtRHuYBsb','--content',source]);run(['+update','--doc',T,'--command','block_delete','--block-id',','.join(old)])
j=run(['+fetch','--doc',T,'--detail','full']);(P/'leader-verified.json').write_text(json.dumps(j,ensure_ascii=False));c=j['data']['document']['content'];rr=E.fromstring('<r>'+c+'</r>');txt=''.join(rr.itertext())
assert len(rr.findall('h1'))==9
for s in ['竞争焦点已从','用户需求的主要分歧','付费与流失的共同逻辑','如何确认','独立开发','团队确认']:assert s not in txt,s
assert '反馈并不一致' in txt and '该名单不是市场份额排名' in txt
print('Verified complete nine-section public-source report, qualified conclusions, source index and counter-evidence.',flush=True)
