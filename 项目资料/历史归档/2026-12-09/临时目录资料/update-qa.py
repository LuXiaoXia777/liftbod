import json, subprocess, xml.etree.ElementTree as E
p='/tmp/qa-current.json'
r=E.fromstring(json.load(open(p))['data']['document']['content'])
t=r.find('table'); old=t.attrib['id']; rows=t.find('tbody').findall('tr')
a={
2:['研究对象：美国英语市场的成年力量训练用户。','使用场景：健身房与居家训练。','研究重点：训练计划、执行指导、记录和后续调整。'],
3:['<b>有，力量训练App已有实际付费需求，并有产品实现付费用户规模增长。</b>','2026年1月13日，LADDER创始人与CEO参与的访谈披露：超过30万付费会员；RevenueCat较早的客户案例记录其从零增长至超过10万付费会员。','这证明训练安排与指导服务已有规模化购买，且单个产品能够增长；上述数据为企业披露，不能直接当作美国市场总量或全行业增速。','<a href="https://colossus.com/episode/building-the-worlds-best-fitness-app/">依据：LADDER 2026年访谈</a>','<a href="https://www.revenuecat.com/customers/ladder-revenuecat-case-study">依据：RevenueCat付费会员案例</a>'],
4:['需要基础指导的入门者。','希望直接跟计划训练的人。','希望自主编排和记录的人。','这是基于现有案例的需求分类，不是市场占比统计。'],
5:['入门者：知道怎么开始、动作怎么做。','跟计划者：减少研究和编排负担。','自主训练者：方便记录、查看进步，并保留控制权。'],
6:['训练前：选择或调整计划。','训练中：查看动作、记录组次重量。','训练后：查看表现、安排下一次训练。','可用时间和器械变化会影响整个过程。'],
7:['部分案例反映：计划需要反复修改、操作繁杂、基础体验不稳定，或付费权益价值不足。','也有长期满意用户，不能概括为现有产品普遍不好用。'],
8:['自动编排App。','教练跟练App。','自主记录工具与免费计划库。','YouTube内容与真人教练。','多个工具组合使用。'],
9:['Fitbod：自动安排和调整训练。','Hevy：记录、自主控制及付费指导。','LADDER：教练周计划与跟练。','Boostcamp：计划库、记录与进阶分析。'],
10:['计划生成、动作演示、组次重量记录。','进步统计、器械适配。','这些功能均已有多款产品提供；是否好用仍因产品和用户而异。'],
11:['由谁安排训练。','用户能修改多少。','训练时获得什么指导。','免费与付费权益如何划分。'],
12:['减少不必要的计划修改。','更好适配实际时间和器械。','降低记录负担。','让训练变化更容易理解。','这些是体验改善方向，尚不是已证实的市场空白。'],
13:['公开用户案例中，有人因上述问题质疑付费价值、退订或更换工具。','案例证明问题存在，但不能单独证明影响人数多或市场规模大。'],
14:['省去训练安排：不用每次研究练什么、怎么组合。','获得执行指导：训练时有动作示范、语音提示与节奏指导。','获得持续调整：结合目标、器械和训练历史安排后续训练。','上述价值来自已有付费规模产品的服务归纳，不代表每位用户的购买动机相同。','<a href="https://www.joinladder.com/pricing">LADDER：周计划、跟练与教练交流</a>','<a href="https://fitbod.me/faqs/">Fitbod：个性化训练与动态调整</a>'],
15:['免费内容能提供动作知识与训练计划，免费工具也能完成部分完整任务。','付费空间在于减少选择和编排负担，将计划、执行指导、记录与后续调整连起来。','已有付费会员规模说明整合服务有人购买；仅增加动作数量或重复免费功能，仍缺少充分收费理由。'],
16:['现有体验不合适。','价格与价值不匹配，或个人预算变化。','可能换到其他付费产品，也可能转向免费方案。','迁移成本包括历史记录、使用习惯与朋友关系。'],
17:['当前值得关注的候选：希望省去编排负担，却仍频繁修改现有计划的人。','<span text-color="orange">这一人群是否是最优切入点、规模及付费转化水平，仍缺少充分依据。</span>'],
18:['目前没有充分依据把30岁设为需求分界线。','现有需求差异更直接地对应训练经验、指导需求、时间与器械条件。','年龄不能单独解释购买需求。'],
19:['<span text-color="orange">当前调研尚未证明我方优势。</span>','竞争理由需要落在具体场景中更好的解决能力；AI标签、功能齐全或更低价格，本身不足以证明优势。'],
20:['力量训练App存在明确付费需求，已有产品积累数十万付费会员。','可商业化的价值包括训练安排、执行指导与持续调整；市场已有多种供给，也存在免费替代。','进入理由应是更好满足某类具体需求，无需以整个市场高速增长为唯一前提。','<span text-color="orange">最优目标人群、可获得的机会规模、我方竞争优势及投资回报，尚不能由当前资料确定。</span>']
}
for i,row in enumerate(rows,1):
 if i not in a: continue
 td=row.findall('td')[1]
 for child in list(td): td.remove(child)
 for s in a[i]: td.append(E.fromstring('<p>'+s+'</p>'))
for el in t.iter(): el.attrib.pop('id',None)
xml=E.tostring(t,encoding='unicode')
open('/tmp/qa-replacement.xml','w').write(xml)
p=subprocess.run(['lark-cli','docs','+update','--doc','SMzZdnfPCoW74fxDOoach5qYnTd','--command','block_replace','--block-id',old,'--content',xml,'--as','user'],capture_output=True,text=True)
j=json.loads(p.stdout); assert j.get('ok') and j['data']['result']=='success',(p.stdout,p.stderr)
print('Existing 20-row table replaced:',j['data']['result'])
