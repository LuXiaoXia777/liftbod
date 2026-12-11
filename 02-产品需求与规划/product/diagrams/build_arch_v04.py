from html import escape
from pathlib import Path
s=['<svg xmlns="http://www.w3.org/2000/svg" width="1640" height="1180" viewBox="0 0 1640 1180">','<rect width="1640" height="1180" fill="#ffffff"/>']
def text(x,y,v,size=20,color='#202632',weight='400'):
 s.append(f'<text x="{x}" y="{y}" font-family="Noto Sans SC, sans-serif" font-size="{size}" font-weight="{weight}" fill="{color}">{escape(v)}</text>')
def line(points,col='#c8d2dd'):
 s.append(f'<polyline points="{points}" fill="none" stroke="{col}" stroke-width="2"/>')
text(48,55,'力量训练 MVP · 功能架构',30,weight='700')
text(48,91,'选择组合 → 逐组训练 → 保存实际完成内容 → 查看训练分布',19,'#637083')
s.append('<rect x="650" y="119" width="340" height="48" rx="24" fill="#eef2f6"/>')
text(683,151,'首次引导／训练偏好 *',22)
line('820,167 820,191')
s.append('<rect x="650" y="191" width="340" height="62" rx="31" fill="#152c42"/>')
text(697,230,'力量训练 App',25,'#ffffff','700')
line('820,253 820,280 278,280 278,308');line('820,280 706,280 706,308');line('820,280 1070,280 1070,308');line('820,280 1434,280 1434,308')
cols=[(48,460,'01','训练 Tab'),(538,336,'02','日历 Tab'),(902,336,'03','统计 Tab'),(1266,326,'⚙','全局设置 *')]
for x,w,n,title in cols:
 s.append(f'<rect x="{x}" y="308" width="{w}" height="64" rx="14" fill="#e9f0f6"/>')
 s.append(f'<circle cx="{x+34}" cy="340" r="19" fill="#183b57"/>')
 text(x+23,347,n,17,'#ffffff','700');text(x+66,347,title,23,weight='700')
# Main training tree with focused sub-functions.
line('74,372 74,1020')
items=[(408,'首页顶部：我的计划／目标摘要',[]),(454,'系统推荐 → 官方组合详情',[]),(500,'个人计划 → 创建／编辑',[]),(546,'动作库（独立入口）',[(584,'动作动画教程与要点'),(622,'主要／辅助肌群解析图'),(660,'选动作 → 加入个人计划')]),(716,'训练执行',[(754,'逐组填写重量与次数'),(792,'完成勾选／休息计时'),(830,'新增动作（无器材管理）'),(868,'完成部分组也可结束保存')]),(924,'完成与私人心得',[(962,'仅统计实际完成的组'),(1000,'保存后同步日历与统计')])]
for y,title,subs in items:
 line(f'74,{y} 94,{y}');s.append(f'<circle cx="74" cy="{y}" r="4" fill="#7d97ab"/>');text(104,y+7,title,20,weight='500')
 if subs:
  line(f'118,{y+15} 118,{subs[-1][0]}')
  for sy,st in subs:
   line(f'118,{sy} 138,{sy}');text(146,sy+7,st,18,'#526579')
for x,arr in [(538,['月历与打卡','当天训练列表','历史详情','编辑／删除／补录 *']),(902,['时间范围选择 *','正面／背面肌群图','部位训练详情','动作进步趋势 *']),(1266,['训练偏好 *','kg／lb 单位 *','账号 *','Pro 订阅／恢复购买 *'])]:
 line(f'{x+26},372 {x+26},570')
 for i,item in enumerate(arr):
  y=408+i*54;line(f'{x+26},{y} {x+47},{y}');s.append(f'<circle cx="{x+26}" cy="{y}" r="4" fill="#7d97ab"/>');text(x+57,y+7,item,20)
text(48,1080,'阅读说明',19,weight='700')
text(48,1116,'官方计划 = 一次训练的动作组合。带 * 的功能为原型暂定方案；连接线表示功能归属，不表示操作顺序。',18,'#637083')
text(48,1148,'动作库可从首页直接进入，也可从计划编辑或训练中进入；器材筛选不等于器材管理。',18,'#637083')
s.append('</svg>')
Path('product/diagrams/prd-architecture-v04.svg').write_text(''.join(s))
