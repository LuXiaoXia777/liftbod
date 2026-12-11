import json,subprocess,xml.etree.ElementTree as E,copy
from pathlib import Path
from html import escape
P=Path('/tmp/pm-research-docs');T='SMzZdnfPCoW74fxDOoach5qYnTd'
before=json.load(open(P/'color-before.json'))['data']['document']['content'];root=E.fromstring('<r>'+before+'</r>')
def link(u,t):return '<a href="'+escape(u,quote=True)+'">'+t+'</a>'
def col(c,t):return '<span text-color="'+c+'">'+t+'</span>'
def purple(t):return col('purple','【团队确认】'+t)
def orange(t):return col('orange',t)
def p(t):return '<p>'+t+'</p>'
A='https://alphaprogression.com/en/blog/alpha-progression-workout-plan-generator';G='https://gravl.ai/';H='https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350';ABC='https://abcfitness.com/press-release/midyear-wellness-watch-report-2026/';S='https://www.sfia.org/sports-fitness-industry-association/resources/2026-fitness-participation-trends-what-sfias-latest-research-reveals-about-strength-training-yoga-pilates-and-the-return-of-cardio';K='https://support.google.com/google-ads/answer/3022575/about-keyword-planner-forecasts'
changes={}
# Most previous orange items are internal experiments or decisions, not facts obtainable by web search.
external={'doxcnwcuMhGSt0kyWAUeFaAn4pc','doxcnwc7Pw0kf70com4Jy7VleMg','doxcnbYgwDNaYQNTJu3mdCeuI5b','doxcnJCjdq90OIh4L88Bd1pziAe','doxcnzZNXyzGXnsKs2dmAyO3A5b','doxcnPJRhgkwl0LXHzAz2CIdHsc'}
for el in root.iter('p'):
 spans=[s for s in el.iter('span') if s.get('text-color')=='rgb(222,120,2)']
 if not spans or el.get('id') in external:continue
 e=copy.deepcopy(el)
 for s in e.iter('span'):
  if s.get('text-color')=='rgb(222,120,2)':s.set('text-color','purple')
 lead=E.Element('span',{'text-color':'purple'});lead.text='【团队确认】';e.insert(0,lead)
 e.attrib.pop('id',None);changes[el.get('id')]=E.tostring(e,encoding='unicode')
changes['doxcnJuXkOayLi00lV12BCs7oTh']=p('<b>研究范围：</b>美国英语市场成年力量训练用户。现有证据不足以把30岁设为需求分界线。'+purple('产品负责人在招募时记录年龄，但先按训练经验、时间与器械约束分组；收到访谈与试用结果后，再决定是否聚焦某个年龄段。'))
changes['doxcnwcuMhGSt0kyWAUeFaAn4pc']=p('<b>市场规模核查：</b>SFIA的2026年力量训练资料基于2025年参与数据，覆盖6岁及以上美国居民，不是2026年成年用户统计。'+link(S,'SFIA统计口径')+'。'+orange('本轮未找到可直接对应“2026年美国成年力量训练＋需要App＋愿意付费”的公开人数；相关市场规模仍不估算。不能把多个器械类别人数直接相加。'))
changes['doxcnwc7Pw0kf70com4Jy7VleMg']=p('ABC Fitness报告摘要列出：AI健身工具使用者中80%每天或每周使用，90%自述有助于保持训练。官方新闻稿补充：平台数据为2026年1月1日至5月31日，消费者研究比较2025与2026年调查。'+link(ABC,'统计口径')+'。'+orange('AI子样本人数、国家构成及具体调查日期仍未在已读取公开资料中明确；不能把平台4000万会员当作问卷样本，也不能据此推算美国AI健身普及率。'))
changes['doxcnbYgwDNaYQNTJu3mdCeuI5b']=p('<b>商业化证据：</b>'+orange('美国用户跨App、课程、教练及免费内容的可比使用占比，以及四款竞品同口径付费转化、续费率，本轮仍未找到可靠公开数据。')+purple('我方价格由产品设计试用与付费试验，运营记录实际转化，研发/财务提供成本；不能通过查询竞品报价确认我方收入。'))
changes['doxcnJCjdq90OIh4L88Bd1pziAe']=p('以下归纳自截至2026年12月8日读取的6组公开用户讨论，属于用户自述，包含购买、取消及满意反馈。'+orange('这些讨论不是美国代表性样本，多数国家与年龄不明，不能推算用户占比。')+purple('产品通过美国目标用户访谈确认困难的频率和场景，再选择首发人群；小样本访谈也不用于推算全国占比。'))
changes['doxcnzZNXyzGXnsKs2dmAyO3A5b']=p('<b>新增竞品核查：</b>'+link(A,'Alpha Progression')+'已按经验、目标、时间、器械生成计划，训练估时包含热身、休息与动作切换；'+link(G,'Gravl')+'已提供个性化计划、自动进阶及外部训练内容导入。功能层面进一步证明“按时间/器械安排”和“带入现有计划”不是空白。'+orange('美国市场份额、美区活跃用户及收入仍无可比公开口径。')+purple('产品做同条件实测后，再判断我们的执行效率是否优于这些方案。'))
changes['doxcnAOpZkRULgsQlzaGv7f7Kxf']=p(purple('产品/设计分别用四款App完成同一任务，记录设备与版本、训练目标、器械、时间限制、首次开练耗时、修改次数、训练耗时及下次建议，并保留录屏。当前尚未完成实测，不能排序“最好用”或“算法最准”。'))
changes['doxcnfFMkGJR6K7Re18gcz5OQZe']=p('免费4套routine、7个自定义动作、3个月统计范围；Pro解锁更多及Trainer。2026-12-08美区App Store列有月付$2.99与$3.99两个项目、年付$23.99、终身$74.99。'+link(H,'美区商店')+'。'+orange('商店未说明两个按月项目的适用条件；不统一认定所有新用户均为$2.99。'))
changes['doxcnJW7eKpZSuoZxTUc6o8EcZc']=p(link(A,'Alpha Progression官方说明')+'已经将热身、休息和动作切换计入估时，并明确实际时间会有偏差。'+purple('比较我方与现用工具的估时偏差、用户删改次数；只在实测改善后使用“更可预期”的卖点。'))
changes['doxcnMYQZQJHSc6zzY2lt0i9xO2']=p(link(G,'Gravl官方页面')+'已支持把图片、PDF或社媒训练内容转成可记录训练，导入不是独有能力。'+purple('先询问用户必须带走的是计划、历史表现还是社交关系，再决定首版支持哪种迁移，并测试真实迁移成功率。'))
changes['doxcneNaIILpcp2zMNpaC7HjgHd']=p(purple('Ads＋SEO运营从Keyword Planner导出美国/英语条件下的关键词、月度搜索量或区间、广告竞争度及页首出价区间，并保留查询日期。竞争度是广告竞争，不等于SEO难度；出价区间不是我方实际获客成本。')+link(K,'Google指标定义'))
changes['doxcnPJRhgkwl0LXHzAz2CIdHsc']=p(orange('外部证据仍缺：美国目标细分市场人数/占比、竞品同口径转化与续费、ABC AI子样本信息，以及Hevy两档月付适用条件。')+purple('团队待做：用户访谈、同条件实测、原型试用、真实付费与留存观察、成本评估和账户关键词导出；对应交付见第八部分。'))
# Write minimal leaf blocks; original links keep their blue style.
def run(args):
 r=subprocess.run(['lark-cli','docs',*args,'--as','user'],capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stderr)
 j=json.loads(r.stdout);assert j.get('ok'),j
 if '+update' in args:assert j['data']['result']=='success',j
 return j
for i,(bid,xml) in enumerate(changes.items(),1):
 E.fromstring(xml)
 run(['+update','--doc',T,'--command','block_replace','--block-id',bid,'--content',xml])
 if i%10==0:print('Updated',i,'of',len(changes),flush=True)
legend=p('标记：'+col('orange','橙色＝外部依据仍不足')+'；'+col('purple','紫色【团队确认】＝你或团队需提供资料、实测或作决定')+'。已核实内容用正文黑色，蓝色仅用于链接。')
run(['+update','--doc',T,'--command','block_insert_after','--block-id',T,'--content',legend])
rows=[
('你／产品负责人','首发场景与人群','整理可接触的美国英语用户、团队支持的器械/平台和开发约束；访谈后明确首发居家或健身房，不预设30岁门槛。'),
('你／产品、设计','竞品实际好不好用','同一目标、器械与可用时长，录制四款竞品任务流程；交付耗时、修改次数、失败点和截图。训练时长需真人训练记录。'),
('你／产品＋目标用户','痛点是否反复、是否愿换产品','访谈近期实际训练和修改案例，记录现用工具、付费经历与放弃原因；交付原话和场景，不能仅问“喜不喜欢”。'),
('产品／设计＋教练','首版方案是否有效','准备可操作原型和审核后的计划；比较准备耗时、独立完成与再次使用，教练检查训练安排。'),
('Ads＋SEO运营','需求词与搜索机会','导出美国英语关键词月度量/区间、广告竞争、出价区间；另查搜索结果页面判断SEO内容机会。'),
('Meta运营＋产品','素材表达和合格报名','准备两类候选诉求与真实原型素材，承接页说明试用状态；预算确定后测试，交付合格报名、试用启动及后续行为。'),
('产品＋研发／财务','价格、成本与投入范围','先提供制作、审核、云服务、支持等成本表；试用后补实际付款、退款、留存，再计算获客上限。')]
table='<h2>3. 团队需要补充的实际材料</h2><table><thead><tr><th>谁来做</th><th>确认什么</th><th>交付什么</th></tr></thead><tbody>'+''.join('<tr><td>'+x+'</td><td>'+y+'</td><td>'+purple(z)+'</td></tr>' for x,y,z in rows)+'</tbody></table>'
# Insert before section 9 using the final existing block of section 8 (already replaced: fetch new ID).
j=run(['+fetch','--doc',T,'--detail','full']);r=E.fromstring('<r>'+j['data']['document']['content']+'</r>');prev=None
for e in r:
 if e.tag=='h1' and ''.join(e.itertext()).startswith('九、'):break
 prev=e
run(['+update','--doc',T,'--command','block_insert_after','--block-id',prev.get('id'),'--content',table])
j=run(['+fetch','--doc',T,'--detail','full']);(P/'color-verified.json').write_text(json.dumps(j,ensure_ascii=False));c=j['data']['document']['content']
assert '团队需要补充的实际材料' in c and '两个项目' in c and 'Alpha Progression官方说明' in c
assert len(E.fromstring('<r>'+c+'</r>').findall('h1'))==9
colors={s.get('text-color') for s in E.fromstring('<r>'+c+'</r>').iter('span')}
print('Verified',len(changes),'updated blocks; colors:',colors,flush=True)
