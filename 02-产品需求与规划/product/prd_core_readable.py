from pathlib import Path
import json,subprocess
from html import escape
D='KWUJdGZVQo4mGZxDbrccevjzn5c'
u={
'doxcnZbP7Q2VzJY4LLLQQruo1yh':('官方计划：浏览与详情',['首页切换至「官方计划」，按分类浏览计划；分类示例包括力量专攻、刷脂增肌和力量举，具体内容待编排审核。','点击卡片进入详情，所有用户均可查看完整动作列表、目标肌群、器械和建议时长。','详情底部直接显示「开始训练」，不需要加入个人计划。','某计划成功打卡至少一次后，该计划卡片显示打卡标识。']),
'doxcn5JLudzXRYFCUxHlgSPtlRh':('',[]),
'doxcn5JLudzXRYFCUxOlgSPtlRh':('官方计划：打卡目标',['官方计划是可直接开始的单次动作组合，具有独立打卡进度；总打卡天数由后台人工为每套计划配置。','官方计划不加入个人计划列表，也不占个人计划名额；个人计划没有总打卡天数要求。','总打卡天数不自动代表连续天数或指定周期；具体安排方式待确认。']),
'doxcnNNYa4VmYXaHSyEmDyCpz1g':('官方计划：开始与权限',['固定免费的全身基础组合可直接开始。','其他官方组合点击「开始训练」时检查 Pro 权限；无权限则显示付费页。','关闭付费页后返回原详情并保留位置；购买成功后开始原计划，不创建个人计划副本。']),
'doxcnNb5HGeNpG8q8EuhN0Dmbwc':('个人计划',['免费用户最多创建12个，Pro 有效期间不限数量；动作库全部开放。','创建时命名并选择动作，直接加入保存；无需预先设置顺序、组数、重量或休息。','已有计划可添加或移除动作、改名、复制；训练参数在开始训练后调整。','官方计划独立存放，不占个人计划名额。']),
'doxcnGAfHsrQ9yJKD5HMmKPIoog':('动作库',['首页、个人计划编辑页及训练页均可进入；支持名称搜索，以及肌群、器械筛选。','每个动作包含动画教程、动作要点，以及主要和辅助肌群解析图。','选中的动作可加入个人计划；训练中可追加到本次训练，不需要管理器材。']),
'doxcnv5uelenb5DEjGZCxr046lf':('开始训练',['从官方计划详情或个人计划进入训练，选择动作后逐组记录。','每组展示组号、目标次数、本组重量、上次记录和完成勾选；次数与重量可按实际调整，勾选后才计入完成。','动作显示未开始、部分完成或已完成；全部保留组完成后才显示动作完成，不能一键将未做的组算作完成。','训练中可添加动作、调整顺序或跳过动作；部分完成也可保存。官方计划打卡仍需完成全部规定动作及组数。']),
'doxcnQe2kkcRsjjJHrBwnQCnsWh':('中断与结束',['原型建议同一时间只保留一场进行中的训练；切后台或重启后可继续，输入及时保存。','结束前展示已完成内容，用户可继续训练或保存；没有完成组时不产生训练打卡。','主动放弃前需确认；已完成内容可选择保存，保存成功后更新历史和统计。']),
'doxcnGz0CGizurQg5UVMXhsIG2V':('继续或跳过',['未按原计划训练时，下次打开提供继续或跳过的选择。','原型建议：未开始的组合可继续打开；跳过不记为完成或打卡，也不删除计划模板。','已有训练草稿时，继续可恢复已填组数；跳过前可保存已完成部分或确认放弃。关闭提示时保留原状态。'])}
u.pop('doxcn5JLudzXRYFCUxHlgSPtlRh')
for i,(bid,(title,lines)) in enumerate(u.items()):
 xml='<p><b>'+escape(title)+'</b><br/>'+'<br/>'.join('• '+escape(line) for line in lines)+'</p>'
 p=Path(f'product/prd-patches/core-readable-{i}.xml');p.write_text(xml)
 j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('updated',len(u))
