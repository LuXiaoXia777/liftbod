import json,copy,subprocess,xml.etree.ElementTree as E
from pathlib import Path
from html import escape
P=Path('/tmp/pm-research-docs');T='SMzZdnfPCoW74fxDOoach5qYnTd'
root=E.fromstring('<r>'+json.load(open(P/'method-before.json'))['data']['document']['content']+'</r>')
methods={
'doxcnp3X59Kpj0orVBaTazRgM3b':'招募时记录年龄、训练年限、场景与每周可用时间。比较相似训练条件下不同年龄的困难；只有年龄持续影响需求或使用结果，才考虑按年龄收窄。不要用少数受访者推算年龄占比。',
'doxcnb08E9PvG5WS6DvyPmHprjd':'请受访者展示最近两周的计划与修改记录，逐次问“为什么改、不改会怎样”。分别整理居家和健身房案例；优先选择困难反复、现有解决成本明显且团队能交付的场景。',
'doxcneMn42X7NVFT078cJz3u3ac':'让同一用户分别用现用工具和原型完成相同任务，交替测试顺序；计时并记录修改次数，再请其解释下次怎么练。只有多名用户重复改善，才保留优势判断。',
'doxcnRvM8czUix8V12XJYCr5JHc':'把计划选择、替换、记录和下次安排做成一条可操作流程；请目标用户不经提示完成。必要步骤不能完成就补齐；辅助功能不影响完成时先不投入。训练内容另请教练审核。',
'doxcnuLDct4ock0TS4rX1syvG7c':'先看真实训练案例，再测可操作原型，最后用可交付试用观察复用与付款。把三项结果及成本放在一页评审；需求或体验未通过时，先改方案，不直接扩大开发。',
'doxcnsk98HfBN9WGh1Em8ZdrExb':'准备同样的目标、器械和时间要求，让用户在原工具和原型各做一次；保存录屏、耗时及错误。没有稳定减少准备或记录负担，就修改切入点。',
'doxcngiYNue5G6CsDkeFzanG1If':'你提供候选服务与价格，研发/财务列实际成本，运营记录试用到付款人数及退款。按同一批用户计算收入与贡献；暂无付款时，只能判断意向，不能确认商业化成立。',
'doxcnGkKaduydw4ywSmOwAfLyUb':'从美国英语训练用户中分别招募现有付费、免费和曾退订者；询问最近一次具体困难并查看记录。交付匿名案例表，注明来源与训练条件，不把访谈比例当作全国比例。',
'doxcn1oiPM5usDwWTUK9Mp4KjRc':'核对每次修改是器械不可用、时间不够、偏好还是计划质量问题；问其是否尝试替代工具，并邀请实际试用。只有抱怨而没有使用或切换行动时，保留为弱需求线索。',
'doxcn74hgm2M4UarCNgJTEbenZc':'让用户从选计划做到保存训练，再找出下一次安排。记录是否独立完成、准备时间、修改和保存失败；约定下一次训练后回访是否真的再次使用。',
'doxcn2OkZRmJ4F0uJoNXR7mhyGc':'将新手、自主编排者和中断用户分别访谈，列出其必须完成的任务与所需支持。挑选需求一致、可招募且首版能服务的一组；不要只凭年龄把三类合并。',
'doxcnqigrkMZEUQZ1A1oi5oewSd':'在四款主竞品之外，用同一场景检查Alpha Progression与Gravl；记录默认计划适配、改动步骤和下次建议。功能已存在时，比执行效率，不再把“有这个功能”列为差异。',
'doxcnHIe7fjLOhYro5U6BiVbdfd':'建一张对照表：设备/版本、输入条件、开始与结束时间、改动、失败及录屏链接。先完成操作任务；实际训练时长由真实用户执行并记录，不能用观看演示代替。',
'doxcnHW2RwcvZ0U3kRbVbTnWXcd':'让用户按当天真实器械和时间生成计划；将修改分为个人偏好与不改就无法训练两类。对比原工具的准备耗时和必要修改；由教练确认省步骤没有牺牲计划合理性。',
'doxcnA9Iwt8zUB60Ue3fThFxMyb':'每次训练保存预计时长和实际起止时间，另记临时聊天、排队等中断；计算绝对误差并同时查看原始耗时。比较多次相似训练后，才能判断估时是否改善。',
'doxcn9rZ6IEbmNhaQCakgnV2XoT':'展示保持、加重、减量的建议，请用户用自己的话复述原因，再让其选择接受或修改并解释。教练审核建议；用户看懂但不采用时，继续核对信任或适配问题。',
'doxcn55a0A4zMuSAFKWcZG9y0uc':'请用户拿出自己愿意迁移的一份真实计划或历史文件，观察从导入到首次训练能否独立完成；逐项核对动作、单位和组次。若主要障碍是朋友关系，数据导入并不能解决。',
'doxcnUT346gsnfMgbpSC98POg1d':'把候选功能按用户困难频率、原型改善、研发成本和教练审核结果排序。先实现能消除主要阻碍的最小组合；没有对照结果时，不使用“优于竞品”的宣传。',
'doxcnHVJOBeyRI12yvgYWIXXQzb':'把这句话给目标用户看，请其复述“为谁、解决什么、何时会用”，再观察其是否报名并完成试用。按不同场景比较实际行为，最后由产品负责人定首发定位。',
'doxcnMoeIum238WQD9Wr5oWSTmb':'逐项检查它是否是完成“拿到计划—训练—保存—下次开练”必需的步骤；在原型中删去可选项再测试。删后无法独立完成的优先保留，训练规则需教练审核。',
'doxcnBi64A5qbr22Q6mVLezq47g':'在访谈和试用中登记每项缺失造成的具体阻碍、发生次数及替代方法；只有持续阻碍目标用户使用，才加入后续排期，并让研发估算成本。',
'doxcnkwQ5KVqtM3g2ti8c0TLouG':'先测试不含这些功能的核心流程，记录用户是否因此放弃使用或付款。若只是“有更好”而不影响行为，继续暂缓；若反复成为主要障碍，再单独评估需求与成本。',
'doxcnDktQ5JZ1diw1QLY8b1sDFf':'先让用户体验完整训练与下次调整，再展示清楚的价格、权益和取消方式；记录购买、拒付、退款原因。有可交付服务时才收款；报名或点击价格不能替代真实付款。',
'doxcnAB3gJYUxQRhxbPqQChy2od':'汇总同批用户实收款、退款、渠道费用和服务成本，计算选定回收周期内单个付费用户贡献，再减预留利润。没有这些数据时不填获客上限数字。',
'doxcnestYrDvojbwohedowvfUPc':'按首次付费周分组，逐周记录持续训练、有效订阅、退款与续费；仅采用已观察周期。年付仍有效不等于在使用，首年回款也不等于已续费。',
'doxcn95qkt5vdIuNXQxLkX5jYbd':'将各渠道成本追踪到同批付费用户，和已实现贡献比较；先排除埋点缺失、退款及未计服务成本。超过承受范围就暂停扩量，定位损失最大的环节。',
'doxcnHBOENrPExkka82QfwDr6Nd':'把用户案例、对照测试、复用/付款和成本表一起评审。只满足兴趣不满足体验或付费时，选择缩小范围、调整服务或继续验证，不把“有人报名”当成开发通过。',
'doxcnk5kugxgoNTEru39j6vEcRg':'先筛选美国英语、近期实际训练且用过计划工具的人，覆盖免费、付费和退订经历。逐个访谈最近真实行为；8—12人为探索起点，出现新分歧时继续补样，不用于统计估计。',
'doxcnqEAID4MdqCgO8w9tUmVbEc':'先测现用工具作为基线，再在看原型结果前确定可接受的改善和失败条件。相同任务交替测试顺序，记录每人结果；未达到条件时修改方案并重测。',
'doxcnTn2z4alnelU4CZDxnWoC4f':'约定连续试用后查看再次使用和实际购买；对拒付者询问价值、价格还是预算原因。区分未用、用后不买、付款后退款，分别调整体验、权益或价格。',
'doxcneXSx8gRLC0Ducwz24Jtdqf':'统一报名合格标准和来源标记，逐层核对报名、开始试用、完成训练、付费人数；结合成本查瓶颈。只有点击增长而后续没有改善时，不增加预算。',
'doxcnpCF05MXvEr02JmZcXGlrwn':'让Ads＋SEO同事在Keyword Planner设美国、英语及一致时间范围，导出关键词指标和设置截图；保留工具给出的区间。再看搜索结果前列页面，分别判断购买意图和SEO内容机会。',
'doxcnGBXx98qrikFpnkSObhJYNd':'先把不同诉求素材给目标用户看，让其复述卖点；上线测试前检查报名页与追踪。保持目标和承接一致，比较合格报名及试用，不用点赞选“获胜素材”。',
'doxcny7ExmgER8AaJKLML5zxAtd':'做一页试验简报：目标用户、两个诉求、素材、报名筛选、试用流程、预算/周期及停止条件。运营与产品核对承接可用后测试；产品负责跟进报名者的实际试用。',
'doxcnMXKQWuo4vtuopJPoStnx8f':'将访谈、原型、连续试用和成本四类结果放到同一次评审，由负责人记录继续、缩范围、重做或暂缓及其依据。尚未产生的结果明确留空，不能用团队意见代替。',
'doxcng8eS6WUzWh0ljWWwD1ua1b':'你先列可招募用户与团队设备、平台、时间预算；访谈时补真实训练记录。比较场景困难和交付成本，形成一条明确的首发人群及场景决定。',
'doxcnACbMZertWkjG778Kyymwjb':'按固定任务录屏并计时，逐项记录必要修改和失败；把录屏、条件及结果放在同一行。实际训练时间另由真人执行，不以页面标注时间代替。',
'doxcnAAhZESjktzUs8o828hEXuc':'问“上次什么时候发生、你怎么处理、花了多少时间或钱”，请其展示记录；最后邀请试用。交付匿名原话、证据和后续行动，不只整理态度评价。',
'doxcn7YDimwqrai2NXmwVdD4hoh':'给用户完整任务但不教操作，记录卡点、耗时与第二次使用；给教练审核计划匹配、替换及进阶规则。分别汇总使用问题和训练规则问题，再改原型。',
'doxcnIYIXnt2gdJ4NuatMuDS7hI':'请运营导出关键词表并附美国/英语、时间范围和查询日期截图；关键词分为找计划、找记录工具和找替代产品，再对应页面。广告竞争度与SEO难度分开记录。',
'doxcn8MxIRoaipgoclFVfGnTCSd':'每条素材绑定诉求、来源标记和承接页；先验证报名及后续事件能记录，再在约定预算内测试。汇总合格报名和实际开始试用人数，交产品回访。',
'doxcnNEzVP8vCh6hRXGdLeavwag':'研发列固定开发成本和每用户服务成本，教练/内容方报价，运营列获客费用；试用后加入实收和退款。按同批用户、同一周期计算贡献与回收，未知项不要填零。',
'doxcnskK0g4JNBdDlFTNa6CNaj4':'先按第八部分的分工收齐访谈记录、竞品录屏、试用行为、成本表和关键词导出；每份注明日期、对象与条件。外部市场缺口继续保留，不能用内部测试替代全国数据。'
}
def run(args):
 r=subprocess.run(['lark-cli','docs',*args,'--as','user'],capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stderr)
 j=json.loads(r.stdout);assert j.get('ok'),j
 if '+update' in args:assert j['data']['result']=='success',j
 return j
changes=[]
for el in root.iter('p'):
 if '【团队确认】' not in ''.join(el.itertext()):continue
 e=copy.deepcopy(el);bid=e.attrib.pop('id')
 for n in e.iter():
  if n.text:n.text=n.text.replace('【团队确认】','')
  if n.tail:n.tail=n.tail.replace('【团队确认】','')
 if bid=='doxcnVU0VI3PHP0dizkhyaDYCVf':
  content='<p>标记：<span text-color="orange">橙色＝外部依据仍不足</span>；<span text-color="purple">紫色＝需要你或团队验证、决定</span>；<span background-color="light-gray">灰底＝具体确认方法</span>。已核实内容用黑色，蓝色仅用于链接。</p>'
 else:
  assert bid in methods,bid
  content=E.tostring(e,encoding='unicode')+'<p><span background-color="light-gray">如何确认：'+escape(methods[bid])+'</span></p>'
 changes.append((bid,content))
assert len(changes)==len(methods)+1,(len(changes),len(methods))
for i,(bid,c) in enumerate(changes,1):
 if bid=='doxcnVU0VI3PHP0dizkhyaDYCVf':continue
 run(['+update','--doc',T,'--command','block_replace','--block-id',bid,'--content',c])
 if i%10==0:print('Updated',i,'of',len(changes),flush=True)
j=run(['+fetch','--doc',T,'--detail','full']);(P/'method-verified.json').write_text(json.dumps(j,ensure_ascii=False));c=j['data']['document']['content'];rr=E.fromstring('<r>'+c+'</r>')
assert '【团队确认】' not in c
assert c.count('如何确认：')==len(methods)
assert len(rr.findall('h1'))==9
print('Verified',len(methods),'instructions; removed all labels. Backgrounds:',{s.get('background-color') for s in rr.iter('span') if s.get('background-color')},flush=True)
