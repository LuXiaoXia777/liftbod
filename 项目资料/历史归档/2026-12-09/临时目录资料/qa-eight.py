import json,subprocess,xml.etree.ElementTree as E
from html import escape
D='SMzZdnfPCoW74fxDOoach5qYnTd'
r=E.fromstring(json.load(open('/tmp/qa-eight-before.json'))['data']['document']['content'])
assert len(r.findall('table'))==1
old=r.find('table').attrib['id']
def a(u,t):return '<a href="'+u+'">'+t+'</a>'
def o(t):return '<span text-color="orange">'+t+'</span>'
lad=a('https://www.joinladder.com/pricing','LADDER服务与价格')
fit=a('https://fitbod.me/faqs/','Fitbod服务与价格')
case=a('https://www.reddit.com/r/fitbod/comments/1x47yx6/previously_satisfied_customer/','Fitbod用户反馈')
rows=[
('1. 这个市场有值得做的付费需求吗？',[
'<b>有。用户已在为省去训练编排、获得指导和持续调整付费。</b>',
'2026年1月的LADDER访谈披露超过30万付费会员，说明这类服务已有实际购买规模；它证明品类有生意，不代表我们的产品已经有客户。',
a('https://colossus.com/episode/building-the-worlds-best-fitness-app/','依据：LADDER创始人与CEO访谈')]),
('2. 我们主要赚谁的钱？',[
'<b>建议优先服务：已经持续训练、买过训练指导、不想自己编排，却经常需要修改现有计划的人。</b>',
'用户阶段：已开始并持续执行训练，仍需要计划和进阶指导；不以年龄划分，也不把所有新手都作为主要客户。',
'付费筛选：仍愿为指导付钱，因体验不适配寻找替代；因预算不足而只用免费工具的人不列为主要对象。',
o('这一人群是当前优先切入建议，尚未证明其付费率最高。'),case]),
('3. 这类客户够多吗？',[
'<b>品类已有规模，但这类目标客户的具体人数尚不能确认。</b>',
'LADDER超过30万付费会员可作为品类规模参照；其中有多少位于美国、对现有计划不满意并愿意换产品，不能从总数推算。',
o('目前缺少目标细分人群人数与可获得客户数，不能据此判断足够支撑我们的收入目标。')]),
('4. 他们最值得花钱解决的问题是什么？',[
'<b>付了计划的钱，却仍要反复研究和修改，省心价值没有兑现。</b>',
'典型场景：开练前调整动作、组次或重量；时间和器械变化后重新安排。问题反复发生，才可能形成持续购买理由。',
'Fitbod一位记录124周的用户因反复自行调整而取消；这支持问题存在，但不能据个案认定所有用户都有同样问题。',case]),
('5. 竞品为什么没有让他们满意？',[
'<b>对部分用户而言，竞品有计划和调整功能，但默认安排仍不够贴合实际训练。</b>',
'Fitbod已有个性化与动态调整，LADDER已有教练计划和跟练；机会在实际适配和执行体验，而不是“别人没有训练计划”。',
'也有长期满意用户，因此主要争取有明确适配问题的人，而非所有竞品用户。',fit+'<br/>'+lad+'<br/>'+case]),
('6. 我们凭什么让他们选择？',[
'<b>候选竞争价值：少改就能开练，条件变化后能接着练，下一次怎么调整看得懂。</b>',
'只有这些改善明显强于原方案，并足以抵消迁移记录和习惯的成本，才可能形成切换理由。AI标签、更多功能或低价本身不够。',
o('目前尚无我方与竞品的实际对比及用户迁移付费结果，不能宣称优势已成立。')]),
('7. 我们怎么从中赚钱？',[
'<b>收费内容：持续适配的训练安排与进阶指导；若只交付固定计划，则更适合一次性阶段包。</b>',
'价格参考：Fitbod官网15.99美元/月、95.99美元/年；LADDER官网29.99美元/月、179.99美元/年。服务不同，这些标价不能直接作为我方定价。',
'续费理由：训练持续变化，仍需要后续安排。盈利要求：收入扣除获客、平台、内容与教练、技术和客服成本后，仍有剩余。',
o('我方可成交价格、续费率和单客利润尚未确定。'),fit+'<br/>'+lad]),
('8. 最后判断：这个机会值得做吗？',[
'<b>值得优先评估这一具体切入点，但尚不足以认定可以规模化赚钱。</b>',
'已有支持：品类有实际付费；部分已付费用户仍有计划适配问题；这与我们“减少编排负担、持续安排训练”的方向相符。',
'建议聚焦上述客户，与Fitbod、LADDER竞争执行体验，不扩成面向所有健身用户的通用App。',
o('决定是否值得投入的关键缺口：目标客户够不够多、我们是否明显更好、用户是否愿意换并付钱、收入能否覆盖成本。')])]
t='<table><colgroup><col width="240"/><col width="600"/></colgroup><thead><tr><th>Q：核心问题</th><th>A：结论与关键依据</th></tr></thead><tbody>'
for q,ps in rows:t+='<tr><td vertical-align="top"><p>'+escape(q)+'</p></td><td vertical-align="top">'+''.join('<p>'+s+'</p>' for s in ps)+'</td></tr>'
t+='</tbody></table>'
E.fromstring(t)
p=subprocess.run(['lark-cli','docs','+update','--doc',D,'--command','block_replace','--block-id',old,'--content',t,'--as','user'],text=True,capture_output=True)
j=json.loads(p.stdout);assert j.get('ok') and j['data']['result']=='success',(p.stdout,p.stderr)
print('Replaced existing table with 8 QA rows.')
