import json,copy,subprocess,xml.etree.ElementTree as E
from pathlib import Path
from html import escape
P=Path('/tmp/pm-research-docs');T='SMzZdnfPCoW74fxDOoach5qYnTd';before=json.load(open(P/'report-before.json'))['data']['document']['content'];root=E.fromstring('<r>'+before+'</r>')
def p(s):return '<p>'+s+'</p>'
def a(u,s):return '<a href="'+escape(u,quote=True)+'">'+s+'</a>'
def o(s):return '<span text-color="orange">'+s+'</span>'
def table(h,rows):return '<table><thead><tr>'+''.join('<th>'+x+'</th>' for x in h)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+x+'</td>' for x in r)+'</tr>' for r in rows)+'</tbody></table>'
F='https://fitbod.me/faqs/';H='https://help.hevyapp.com/hc/en-us/articles/33106320824727-Everything-You-Need-to-Know-About-the-Hevy-App-2026-Features-Guide';L='https://www.joinladder.com/pricing';B='https://www.boostcamp.app/pro';A='https://alphaprogression.com/en/blog/alpha-progression-workout-plan-generator';G='https://gravl.ai/';HP='https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350'
S='https://press.strava.com/nl/articles/fads-out-future-proofing-in-stravas-13th-year-in-sport-trend-report-reveals-strength-training-is-booming-as-gen-z-focuses-on-long-term-health';HF1='https://www.healthandfitness.org/us-fitness-traffic-keeps-ahead-of-record-2025-pace-through-midyear/';HF3='https://www.healthandfitness.org/us-fitness-facility-visitation-gains-momentum-in-third-quarter/';ABC='https://abcfitness.com/press-release/midyear-wellness-watch-report-2026/';ABCS='https://abcfitness.com/ebook/wellness-watch-report-summer-2026-the-reinforcement-shift/'
RF='https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/';RH='https://www.reddit.com/r/Hevy/comments/1x0gih0/11_months_of_hard_work_paying_off/';RB='https://www.reddit.com/r/Boostcamp/comments/1wnwynb/this_is_a_joke_right/';RL='https://www.reddit.com/r/ladderapp/comments/1xy9n50/apps/'
groups={};n=0
for e in root:
 if e.tag=='title':continue
 if e.tag=='h1':
  n+=1;groups[n]={'id':e.get('id'),'nodes':[],'old':[]}
 else:
  groups[n]['nodes'].append(e);groups[n]['old']+=([e.get('id')] if e.get('id') else [x.get('id') for x in e if x.get('id')])
def clean(e):
 e=copy.deepcopy(e)
 for x in e.iter():x.attrib.pop('id',None)
 return E.tostring(e,encoding='unicode')
out={}
out[1]=p('研究对象为美国英语市场的成年力量训练App用户，覆盖健身房与居家场景。资料截至2026年12月8日；全球平台数据作为趋势参照，不替代美国市场统计。')+p('<b>1. 需求存在增长信号，但不能直接折算为App付费市场增长。</b>Strava的2026报告显示力量活动记录同比增长50%；美国商业健身场馆到访在上半年和第三季度分别同比增长1.5%和1.3%。前者是全球平台活动量，后者是场馆到访量。'+a(S,'Strava')+' · '+a(HF1,'HFA上半年')+' · '+a(HF3,'HFA第三季度'))+p('<b>2. 训练计划、记录与进阶已形成多种成熟供给。</b>Fitbod、Hevy Trainer、LADDER和Boostcamp分别以自动安排、记录与指导、教练计划、计划库与分析切入；能力存在明显重叠。'+a(F,'Fitbod')+' · '+a(H,'Hevy')+' · '+a(L,'LADDER')+' · '+a(B,'Boostcamp'))+p('<b>3. 用户需求的关键区别是指导程度和自主控制程度。</b>公开反馈中既有希望减少编排的人，也有希望自行控制并方便记录的人；时间、器械和预算进一步影响选择。现有证据不支持把30岁设为需求分界线。具体案例见第三部分。')+p('<b>4. 付费压力来自免费替代和持续价值不足。</b>免费记录与免费训练计划已可覆盖部分完整任务；个案中出现因频繁修改、额外功能价值不足而取消或降级的情况，也有长期满意用户。'+a(B,'免费供给')+' · '+a(RF,'修改与退订')+' · '+a(RB,'降级案例')+' · '+a(RH,'满意用户'))+p('<b>5. 机会更接近现有体验的改善，而非尚无人提供的功能。</b>时间适配、器械匹配、自动进阶及计划导入均已有产品覆盖。减少实际操作负担、提高计划与生活条件的匹配度，是有用户案例支持的机会方向；尚不能认定是规模最大的市场空白。'+a(A,'Alpha Progression')+' · '+a(G,'Gravl'))
out[2]=p('市场包含训练计划服务、训练记录工具、教练内容与真人服务；同时受到免费App、公开视频和自行组合工具的替代。统计范围以美国成年用户为目标，公开证据的实际地域和年份分别注明。')+'<h2>1. 2026年需求变化</h2>'+table(['维度','公开依据','市场含义'],[
['力量训练记录增长','Strava 2026年12月1日报告：力量活动记录同比增长50%，成为平台第三大活动类型。'+a(S,'来源'),'数字平台中的力量训练记录需求活跃；活动记录可受用户增长及记录习惯影响，不等于美国参与人数增长50%。'],
['美国场馆使用','2026年上半年平均每店到访量同比增长1.5%，第二季度下降0.5%；第三季度增长1.3%。'+a(HF1,'上半年')+' · '+a(HF3,'第三季度'),'线下训练仍保持使用基础，季度间存在波动；场馆到访并不能直接证明健身App付费需求。'],
['持续使用与价值感','ABC报告的平台数据为2026年1—5月，消费者研究比较2025与2026年；其报告强调持续训练、责任感与可见进步。'+a(ABC,'报告口径'),'训练服务的价值不仅是首次提供计划，还包括帮助持续执行。'],
['AI工具使用','ABC报告摘要：AI健身工具使用者中80%每天或每周使用，90%自述有助保持训练。'+a(ABCS,'摘要'),'说明受访使用者存在持续使用现象；'+o('AI子样本规模、地域与具体调查日期未明确，不能推算美国普及率或证明因果效果。')]
])+'<h2>2. 场景与供给结构</h2>'+p('健身房与居家都已有相应产品供给。Fitbod支持按器械条件生成训练，LADDER覆盖不同训练地点，Nike Training Club提供免费训练指导。场景区别体现在可用器械、训练时间和指导需求，而不只是地点标签。'+a(F,'Fitbod')+' · '+a(L,'LADDER')+' · '+a('https://www.nike.com/ntc-app','Nike Training Club'))+p('免费工具与付费服务并存。Hevy保留免费记录，Boostcamp提供免费计划库与记录；付费权益则延伸至个性化、深入分析、教练内容或持续指导。'+a(H,'Hevy')+' · '+a(B,'Boostcamp'))+'<h2>3. 市场规模边界</h2>'+p(o('本轮未取得可直接对应“2026年美国成年力量训练App用户”的人数、付费比例及收入规模。SFIA的2026力量训练资料基于2025年、6岁及以上居民参与数据，不能当作2026年成人App用户规模；不同器械类别存在重叠，不能直接相加。')+a('https://www.sfia.org/sports-fitness-industry-association/resources/2026-fitness-participation-trends-what-sfias-latest-research-reveals-about-strength-training-yoga-pilates-and-the-return-of-cardio','SFIA统计口径'))
# Keep detailed user examples and cited evidence, remove prescriptive subsection and notes.
out[3]=''
for e in groups[3]['nodes']:
 text=''.join(e.itertext())
 if e.tag=='h2' and text.startswith('5.'):break
 if text.startswith('如何确认：'):continue
 if text.startswith('以下归纳自'):out[3]+=p('以下为截至2026年12月8日读取的6组公开用户讨论，包含购买、取消和满意使用等反馈。'+o('这些是用户自述个案，多数所在地未确认，不代表美国市场用户占比或需求排序。'));continue
 out[3]+=clean(e)
out[3]+=p('<b>用户需求归纳：</b>希望获得指导的人主要关注计划适配与持续安排；自主编排者更关注操作效率、记录自由和数据可用性。公开案例中的差异更直接地对应训练方式与约束，现阶段无法确定哪个年龄或场景的人群占比最大。')
out[4]=''
for e in groups[4]['nodes']:
 text=''.join(e.itertext())
 if text.startswith('如何确认：'):continue
 if text.startswith('竞争位置：'):out[4]+=p('<b>竞争关系：</b>Fitbod、Hevy Trainer及Boostcamp个性化功能都覆盖“安排—记录—进阶”；LADDER用教练计划满足减少编排负担的需求。免费工具与用户既有习惯也构成替代竞争。');continue
 if text.startswith('新增竞品核查：'):out[4]+=p('<b>相邻直接竞品：</b>'+a(A,'Alpha Progression')+'已按经验、目标、时间和器械生成计划，并将热身、休息及动作切换计入估时；'+a(G,'Gravl')+'已提供个性化计划、自动进阶及外部训练内容导入。这进一步说明相关能力并非未被覆盖的市场空白。');continue
 out[4]+=clean(e)
out[5]=''
for e in groups[5]['nodes']:
 text=''.join(e.itertext())
 if text.startswith(('如何确认：','实际体验待补：')):continue
 out[5]+=clean(e)
out[5]+=p(o('上述比较来自官方功能、公开价格和用户讨论，未形成同条件实机体验排名，不能据此判断哪款算法最准或训练效果最好。'))
out[6]=p('<b>市场机会判断：</b>用户案例支持“计划适配与执行负担”具有研究价值，但竞品已经覆盖相关功能。因此，这些属于体验改善机会，而非已证实的功能空白。')+table(['机会方向','需求依据','已有供给与限制','市场判断'],[
['减少反复修改',a(RF,'Fitbod取消案例')+'与'+a(RL,'LADDER讨论')+'涉及自编或修改负担。','多款产品已支持计划调整。','付费服务承诺的“省心”与实际修改成本之间存在个案落差，可能影响续费；'+o('问题覆盖面尚不明确。')],
['时间与器械适配',a(RH,'公开用户案例')+'体现家庭、工作与训练时长约束。',a(A,'Alpha Progression')+'已有全程估时，Fitbod支持器械适配。','需求有具体场景，但配置选项本身不是差异；实际适配质量才是竞争点。'],
['清楚呈现进步与后续安排','自主训练用户重视记录，部分用户希望减少编排。',a(H,'Hevy Trainer')+'、'+a(B,'Boostcamp')+'已有进阶及统计能力。','单纯增加图表的价值有限；数据能否帮助理解训练变化更关键。'],
['降低替换现有工具的负担',a(RH,'Hevy用户案例')+'体现现有记录和朋友关系的使用价值。',a(G,'Gravl')+'已有外部计划导入。','切换涉及历史数据、习惯和关系；导入能力只能解决部分障碍。']])+p('<b>尚无依据支持的定位：</b>“30岁以上专属”“AI即差异化”“功能更多就值得付费”，以及将树洞作为主要购买理由，都没有在当前证据中形成充分支持。')
out[7]=p('<b>商业模式已经多样化，但价格不能代替商业表现。</b>当前供给同时包含免费基础工具、功能升级、计划订阅和教练服务。公开报价反映销售方式，不能直接推出收入、利润或用户愿付金额。')+table(['模式','代表产品','主要付费内容','竞争影响'],[
['免费基础功能＋付费升级',a(H,'Hevy')+'、'+a(B,'Boostcamp'),'更多记录/分析权益、个性化及进阶能力等。','免费版本已覆盖部分完整训练任务；升级需要提供明确增量价值。'],
['个性化训练订阅',a(F,'Fitbod'),'持续适配的训练安排及配套工具。','用户购买的不仅是内容数量，还包括减少自主安排的负担。'],
['教练内容与跟练订阅',a(L,'LADDER'),'每周计划、训练指导及团队互动。','价值涉及持续内容和执行体验，不能只用记录工具的价格横比。'],
['真人教练服务',a('https://faq.future.co/health/en/articles/18706484-here-for-personal-training-future-pro-is-now-future-health-coach','Future Health Coach'),'真人教练及更广的健康服务。','服务范围与交付方式不同，不宜作为纯训练App的直接定价参照。']])+p('<b>公开价格层次：</b>Hevy美区商店列年付$23.99、终身$74.99及$2.99/$3.99两档月付项目；Boostcamp年付$59.99、月付$14.99；Fitbod官网年付$95.99、月付$15.99；LADDER年付$179.99、月付$29.99。年付总额与月付报价分列，不能把折算月价视为按月支付价。'+a(HP,'Hevy')+' · '+a(B,'Boostcamp')+' · '+a(F,'Fitbod')+' · '+a(L,'LADDER'))+p('<b>付费与流失的共同逻辑：</b>满意用户会认可记录、指导及持续使用价值；部分退订或降级案例则与反复修改、额外权益价值不足、预算变化或基础体验问题有关。用户并非都在寻找更便宜的另一款付费App，也可能回到免费工具。具体原始案例见第三部分。')+p(o('四款产品的同口径美国付费转化、续费、获客成本与利润未取得可靠公开数据；现有资料不能给出商业表现排名，也不能确定某个价格是市场最优价格。'))
out[8]=table(['风险或边界','依据与影响'],[
['功能同质化','计划、记录、器械适配与进阶已有多款供给，“功能齐全”不足以证明竞争优势。依据见第四、五部分。'],
['免费替代压力','Hevy与Boostcamp的免费功能、Nike的免费指导覆盖部分需求，付费服务需体现增量价值。依据见第二、七部分。'],
['切换与续费阻力','既有记录、使用习惯和朋友关系形成切换成本；预算及体验变化可能导致降级或取消。依据见第三部分。'],
['市场增长与产品机会不等同','平台活动量和场馆到访增长不能直接证明力量训练App付费人数、收入或某个细分人群增长。'],
['样本与地域限制',o('公开讨论以个案为主，所在地常不明；全球平台数据也不能代表美国居民。需求强度与细分人群占比尚不能量化。')],
['能力与效果不能混为一谈','官方页面可证明产品宣称提供什么，不能独立证明实际操作效率、训练效果或用户满意度排名。']])+p('<b>总体判断：</b>力量训练数字工具已形成成熟竞争，需求并非缺少计划与记录功能，而是不同用户对指导、自由度、便利性和价格存在不同取舍。现有案例支持关注执行负担与持续价值；'+o('尚不足以判定唯一最优目标人群、最佳产品定位或市场规模。'))
# Sources index built from links actually used in current report, retaining existing meaningful titles where possible.
seen=set();links=[]
for k in range(1,9):
 for el in E.fromstring('<r>'+out[k]+'</r>').iter('a'):
  u=el.get('href');label=''.join(el.itertext())
  if u not in seen:seen.add(u);links.append((u,label))
out[9]=p('资料核对截至2026年12月8日。下列官方页面用于功能、价格与统计口径；用户讨论用于呈现具体体验，不用于推算人口占比。')
for title,filtered in [('官方统计与行业资料',[(u,l) for u,l in links if any(k in u for k in ['strava.com','healthandfitness.org','abcfitness.com','sfia.org'])]),('竞品官方功能与价格',[(u,l) for u,l in links if not any(k in u for k in ['reddit.com','strava.com','healthandfitness.org','abcfitness.com','sfia.org'])]),('公开用户反馈',[(u,l) for u,l in links if 'reddit.com' in u])]:
 out[9]+='<h2>'+title+'</h2>'
 for u,l in filtered:out[9]+=p(a(u,l))
headings={1:'一、核心结论',7:'七、商业模式与付费逻辑',8:'八、市场风险与结论边界'}
def run(args):
 r=subprocess.run(['lark-cli','docs',*args,'--as','user'],capture_output=True,text=True,check=True);j=json.loads(r.stdout);assert j.get('ok'),j
 if '+update' in args:assert j['data']['result']=='success',j
 return j
for i in range(1,10):
 E.fromstring('<r>'+out[i]+'</r>');(P/f'market-final-{i}.xml').write_text(out[i])
 run(['+update','--doc',T,'--command','block_insert_after','--block-id',groups[i]['id'],'--content',out[i]])
 run(['+update','--doc',T,'--command','block_delete','--block-id',','.join(groups[i]['old'])])
 if i in headings:run(['+update','--doc',T,'--command','block_replace','--block-id',groups[i]['id'],'--content','<h1>'+headings[i]+'</h1>'])
 print('Updated report section',i,flush=True)
j=run(['+fetch','--doc',T,'--detail','full']);(P/'market-final-verified.json').write_text(json.dumps(j,ensure_ascii=False));c=j['data']['document']['content'];r=E.fromstring('<r>'+c+'</r>');text=''.join(r.itertext())
assert len(r.findall('h1'))==9
for bad in ['如何确认','团队确认','独立开发','先找','首版建议','获客只先选','一页简报','开发前验证']:assert bad not in text,bad
assert not any(s.get('background-color') or s.get('text-color')=='rgb(100,37,208)' for s in r.iter('span'))
assert len(list(r.iter('a')))>30
print('Verified research-only report: nine sections, sources retained, no task instructions or execution notes.',flush=True)
