import json,subprocess
from pathlib import Path
from html import escape
D='KWUJdGZVQo4mGZxDbrccevjzn5c'
u={'doxcn5KZTWVGSeuXvcwNfsA9Kvb':'阅读顺序：第1—9节说明方向、架构、流程、规则与待定项；第10节为逐页说明，第11节为业务规则，第12节为验收场景，第13节为生成原型要求。未确认的交互仅为原型建议，不代表上线决策；页面编号不显示给用户。',
'doxcnZi6ZongDEUSEqbJa6bsu0e':'本节细化已确认规则；未确认的处理方式明确标注为原型暂定。待确认事项见第9节，不得将暂定方案当作正式规则。',
'doxcnEgf6DKanELTuNC8WiAuBA1':'历史删除后，总日历、训练次数和统计按剩余有效记录同步更新；同一天仍有其他记录时，总日历保留日期标记。官方计划打卡进度和卡片标识如何随历史修改、删除或补录变化仍待确认，原型不视为已确定。长期肌群颜色仍不自动推算。',
'doxcnSrv0VX4c9DrcG3WfWMd2jg':'kg/lb切换只改变展示，保留原始重量。删除历史后，总日历与统计依据剩余记录更新；当天仍有其他训练时保留总日历标记。官方计划打卡进度与标识的变化规则待确认。删除个人计划不删除训练历史。',
'doxcnusy8SspWOHgPkFWgK6WVIf':'第一版不包含公开社区、AI聊天教练、饮食热量管理、照片测体脂、自动排课或手表独立应用。',
'doxcnPXRRCAiNqcsvUkF3t8MZAg':'产品范围',
'doxcncA8CcNMaSmWqVQ8sdNmAac':'视觉方向：专业、清晰、克制，男女通用；参考训记、Fitbod 和 Hevy。训练页突出重量、次数和完成勾选。人体图仅表达训练记录的长期积累，色阶规则待定，不表示真实肌肉量。',
'doxcnxNbB66yz8Ivhh2xzyNSHNh':'已确认规则用于原型；下表保留未定事项。标注为建议的内容只用于原型演示，不代表上线决定。',
'doxcnJikHTIwv5jwC2cIvmdkUng':'验证建议：邀请目标用户体验，观察训练完成、再次使用及付费意愿。样本与具体指标在测试前确定。',
'doxcnC0BQncsNJCvGwecMdNYZFg':'固定免费计划为一套全身基础组合，具体动作需人工编排和审核。其余官方组合需 Pro；详情免费可见，开始时检查权限。',
'doxcnFpfQTvcocxpjJ7WRPyXXkc':'补充验收：无个人计划时可进入动作库；训练中新增动作不影响已完成记录；部分完成可保存；同一动作各组重量可不同。引导完成或跳过后进入首页，官方列表保持一致；我的目标内容待定。',
}
for i,(bid,t) in enumerate(u.items()):
 p=Path(f'product/prd-patches/audit-clean-{i}.xml');p.write_text('<p>'+escape(t)+'</p>');j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('updated',len(u))
