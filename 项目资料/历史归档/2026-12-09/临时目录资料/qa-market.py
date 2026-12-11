import json,subprocess,re,xml.etree.ElementTree as E
r=E.fromstring(json.load(open('/tmp/qa-market-before.json'))['data']['document']['content']);t=r.find('table');old=t.attrib['id'];body=t.find('tbody');assert len(body.findall('tr'))==16
new=[
('我们研究的是什么市场？','面向成年用户的力量训练App与数字训练指导服务市场，核心生意是出售训练安排和持续指导。',[
'用户目标：增肌、改善肌肉线条、提升或维持力量。市场需求围绕计划、执行、记录和后续调整展开，不把整个健身健康行业当作我们的市场。',
'直接竞争：Fitbod式个性化训练安排、LADDER式教练计划与跟练。邻近竞争：Hevy、Boostcamp等记录与计划工具。',
'替代方案：免费训练视频、通用AI加记录工具、纸笔计划和真人教练；用户会在这些方案之间分配时间和预算。',
'市场边界：不将健身房会籍、器械销售、饮食减重或康复治疗收入并入我们的App市场规模。',
'<a href="https://fitbod.me/faqs/">Fitbod：个性化力量训练服务</a><br/><a href="https://www.joinladder.com/pricing">LADDER：计划与教练指导服务</a>'
]),
('我们研究哪个地区，为什么先看这里？','本报告以美国英语市场的成年力量训练用户为研究对象，兼顾健身房和居家场景。美国是当前产品的拟进入市场，并非已经证实的全球最优市场。',[
'需求分析：看当地用户如何安排训练、购买指导，以及有哪些免费或付费替代；不预设30岁是购买需求分界线。',
'价格比较：优先采用面向美国用户的美元价格，并区分月付、年付与服务内容。',
'数据范围：竞品全球会员数只能证明服务品类已有购买；不能直接当作美国市场人数，英语社区评论也不自动等于美国用户。',
'<span text-color="orange">尚未完成美国与其他英语国家在获客成本、付费及竞争强度上的同口径比较，因此不能宣称美国最容易盈利。</span>'
])]
for pos,(q,ans,detail) in enumerate(new):
 row=E.Element('tr')
 for parts in [[q],[ans],detail]:
  cell=E.SubElement(row,'td',{'vertical-align':'top'})
  for s in parts:cell.append(E.fromstring('<p>'+s+'</p>'))
 body.insert(pos,row)
for i,row in enumerate(body.findall('tr'),1):
 p=row.findall('td')[0].find('p');p.text=str(i)+'. '+re.sub(r'^\d+\.\s*','',p.text)
for el in t.iter():el.attrib.pop('id',None)
xml=E.tostring(t,encoding='unicode')
p=subprocess.run(['lark-cli','docs','+update','--doc','SMzZdnfPCoW74fxDOoach5qYnTd','--command','block_replace','--block-id',old,'--content',xml,'--as','user'],capture_output=True,text=True)
j=json.loads(p.stdout);assert j.get('ok') and j['data']['result']=='success',(p.stdout,p.stderr)
print('Updated existing table: market definition and geography placed before demand and users.')
