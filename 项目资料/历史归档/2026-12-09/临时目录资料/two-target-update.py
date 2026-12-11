import json,subprocess,xml.etree.ElementTree as E
D='SMzZdnfPCoW74fxDOoach5qYnTd'
def upd(b,x):
 p=subprocess.run(['lark-cli','docs','+update','--doc',D,'--command','block_replace','--block-id',b,'--content',x,'--as','user'],capture_output=True,text=True)
 j=json.loads(p.stdout);assert j.get('ok') and j['data']['result']=='success',(p.stdout,p.stderr)
 print('Updated',b,flush=True)
def ps(xs):return ''.join('<p>'+s+'</p>' for s in xs)
def o(s):return '<span text-color="orange">'+s+'</span>'
changes={
'doxcnVOHv7uebRWbQVlg6fzgbcf':'<b>3. 两类目标付费用户：刚入门者，以及已有训练经历但仍需计划指导者。</b>两类用户都需要明确、可执行的训练安排，不设主次排序；区别在于前者需要更多基础教学，后者更关注后续计划与进步。具体购买依据见第三部分。',
'doxcnG7CeOwrD0XxvFGIwUr8ygh':'<b>按能力分为刚开始训练、已入门但不会独立安排、能独立安排训练三个阶段。</b>前两类共同作为目标付费用户，不设主次。忙碌、居家、器械与预算是补充条件，不另立用户类型。',
'doxcnod8526MJZzuCShEiCpHFNf':'判断依据包括竞品转付费用户资料、公开购买及取消案例，并辅以训练坚持研究。'+o('两类目标用户的同口径付费率、续费率与获客成本尚缺，不据此推定谁更赚钱。'),
'doxcn6KDOHV5KzNRUWxZdMMXSqg':'目标付费用户。提供基础动作指导和容易执行的入门计划，承接愿意购买指导的初学者。',
'doxcnRiccu8XOy8fRndNhA3fKxg':'目标付费用户。提供连续训练计划与后续调整，帮助已有基础但仍需指导的人继续进步。',
'doxcneHQOITBulgUeHeR327GvCc':'<b>共同服务两类目标付费用户：刚入门者，以及已练一段时间但仍需计划指导者。</b>前者购买“有人教我开始练”，后者购买“有人帮我继续安排”；两者共用计划、执行、反馈与调整服务，基础教学深度不同。',
'doxcnbBYjBWzmdwQmrZytewkWBe':'<b>范围：</b>两类用户不设主次，也不要求已有App付费经历。能独立安排且主要需要记录的人暂不作为主线；只想了解、尚未开始训练的人不直接算作已成立的购买需求。',
'doxcnbStsbScEGzHDNCIpZase7b':o('现有依据支持两类用户都有购买可能，不代表人人愿意付费。两类人群在目标市场中的规模、我方实际成交、续费和利润仍待确认。')}
for b,s in changes.items():upd(b,ps([s]))
upd('doxcn2jRY5RsBh1GdDOpJfcoasb','<h2>1. 用户阶段与目标付费人群</h2>')
q=E.fromstring(json.load(open('/tmp/two-target-qa.json'))['data']['document']['content']);t=q.find('table');old=t.attrib['id'];rows=t.find('tbody').findall('tr');assert len(rows)==18
updates={
7:('我们面向哪两类付费用户？','刚入门者，以及已练一段时间但仍需计划指导者，都是目标付费用户，不设主次。',[
'刚入门：购买基础动作指导和容易执行的入门计划。',
'已有训练经历但不会独立安排：购买后续训练计划与调整指导。',
'两类都围绕明确的训练安排获得价值；无需曾经买过App，也不以年龄作为购买门槛。']),
8:('为什么两类用户可以一起做？','两类都需要有人安排训练，可以共用核心服务；主要差别是基础教学的深度。',[
'共同服务：计划、执行、记录反馈与后续调整。',
'LADDER披露2026年转付费会员中30%为力量训练新手；Fitbod长期订阅案例说明已有训练经历的人仍会购买安排服务。两者支持同时保留两类目标。',
'<a href="https://www.joinladder.com/groups">LADDER转付费用户资料</a><br/><a href="https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/">Fitbod长期订阅案例</a>',
'训练坚持研究只能辅助理解使用行为，不能据此给两类用户排付费优先级。']),
9:('哪些用户暂不作为主线？','能独立安排、主要需要记录工具的人暂不作为主线；只接受免费方案的人也不因有需求就算作付费客户。',[
'这两类目标均已开始训练或正在执行首次训练，而非只有泛泛的健身兴趣。',
'是否愿意付费，需要实际购买和续购支持；不能用训练阶段、收入或说喜欢替代。',
'自主用户若明确需要购买指导，可按实际需求承接，不仅凭经验排除。']),
10:('两类目标人群是否足够大？','品类已有实际付费规模，但两类目标用户在美国的人数及我们可获得的客户量仍不能确认。',[
'竞品总会员数不等于我方目标人数；购买者构成也不等于每类用户的购买概率。',
'首次付费与竞品转入都可能贡献客户，不能只统计退订者。',o('两类人群的可靠规模、成交与可触达比例缺失，尚不能判定能支撑多大的收入。')]),
18:('最终建议抓住什么机会？','同时服务刚入门者和已有基础但仍需计划指导者，通过清楚的训练计划与持续指导获得收入。',[
'新手侧重点是容易开始；已有基础者侧重点是后续安排与进步。两类不设主次，纯记录需求不混入主线。',
'两类都有购买依据，实际选择我们的理由仍需来自产品价值。',o('目标规模、我方成交与续费、相对竞品的优势及利润仍未确认。')])}
for n,(question,answer,details) in updates.items():
 row=rows[n-1]
 for child in list(row):row.remove(child)
 for texts in [[str(n)+'. '+question],[answer],details]:
  td=E.SubElement(row,'td',{'vertical-align':'top'})
  for s in texts:td.append(E.fromstring('<p>'+s+'</p>'))
for el in t.iter():el.attrib.pop('id',None)
upd(old,E.tostring(t,encoding='unicode'))
