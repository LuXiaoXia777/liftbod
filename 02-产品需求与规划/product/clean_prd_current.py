# -*- coding: utf-8 -*-
import json,xml.etree.ElementTree as E,subprocess
from html import escape
from pathlib import Path
r=E.fromstring('<r>'+json.load(open('product/prd-clean-before.json'))['data']['document']['content']+'</r>')
u={'doxcnOitsRz3ISPWY5d0AlkP4Tb':'首次引导在训练首页之前，共5题，收集目标、每周频次、年龄、身高体重和体脂；不用于个性化推荐。引导原型可跳过，答案以后可修改，不在每次启动重复出现。','doxcnJP5FjgxW2181ltNKR7fMYe':'竞品研究曾参考 Boostcamp、Fitbod 和 JuggernautAI 的引导方式；本产品现已确定不按答案推荐，训练年限和近期状态不再纳入首次引导。','doxcnqLA33UGjUiXesjGmM09Z9e':'记录用户训练目标，不影响官方列表。首页“我的目标”区域具体展示内容和交互待确定，原型使用标注清楚的占位。','doxcnlYp0gQe9Mwk9zGmuW7IsIe':'逐题继续/返回，进度可见；可跳过进入首页。首页“我的目标”区域具体展示内容待确定，原型以标注占位展示。修改资料不改变官方列表或排序，不重做整份问卷。','doxcnlmCxjunzWMri1jLYezWQDd':'首页顺序已确认：我的训练计划 → 我的目标 → 动作库入口 → 官方计划分类与列表。未完成训练的继续入口优先显示在我的训练计划区域；“我的目标”具体内容待确认，原型标注占位；无个人计划时可创建，动作库无需先创建计划即可浏览。','doxcn2hFBX8W4tXsVIjlonzniAd':'用不同训练目标、每周频次及会员状态的账号查看官方列表；修改资料后再次查看。','doxcnomgI9G6Y0g0TV1mUOaRUQe':'先按功能架构、首次引导和首页与动作库交互说明制作 P01—P15 页面，再按流程图接通跳转。共用训练模板、草稿、历史、心得、引导答案、身体数据及会员模拟状态；相关页面联动。返回保留上下文，确认弹窗有取消路径，表单有校验。','doxcn1ExtLSKoY7rhiMU3h0oaBh':'交付时附页面索引和全部适用验收结果；展示选择官方组合到保存、日历、统计的完整演示，以及一次付费拦截、首次保存登录和训练中断恢复。素材、价格、账号、实际内容审核尚未完成的部分标注为演示，不虚构完成状态。','doxcnUGRInQoFl6wEw1Q0vG6Pkl':'新增验收：A17 首页无计划也能进动作库看教程并选动作加入已有／新计划；A18 训练中追加动作后原记录不丢、新动作未勾选且原模板不变；A19 计划5个动作只做2个也能保存，另外3个不被自动打勾；A20 同一动作不同组可用不同重量；A21 首次引导完成或跳过后进入首页，官方列表及排序保持一致。首页我的目标展示内容待定，用标注占位。'}
heads=['1. 产品目标与范围','2. 功能架构与页面结构','3. 核心流程与训练执行','4. 首次引导：题目与交互','5. 日历与历史','6. 统计与人体肌群图','7. 免费与 Pro 规则','8. 第一版验收与验证','9. 下一轮需要确定的内容','10. 逐页说明：原型需要画哪些页面','11. 统一业务规则与状态变化','12. 原型验收场景','13. 交给AI生成交互原型的要求','14. 首页与动作库交互补充']
for x,t in zip([x for x in r if x.tag=='h1'],heads):
 if ''.join(x.itertext())!=t:u[x.get('id')]=t
for i,(bid,t) in enumerate(u.items()):
 x=next(x for x in r.iter() if x.get('id')==bid);tag=x.tag;p=Path(f'product/prd-patches/cleanup-{i}.xml');p.write_text('<'+tag+'>'+escape(t)+'</'+tag+'>')
 j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc','KWUJdGZVQo4mGZxDbrccevjzn5c','--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('updated',len(u))
