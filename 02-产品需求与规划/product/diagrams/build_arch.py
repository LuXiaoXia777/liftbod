from html import escape
from pathlib import Path
s=['<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="860" viewBox="0 0 1400 860">','<rect width="1400" height="860" fill="#ffffff"/>']
def text(x,y,v,size=20,color='#202632',weight='400'):
 s.append(f'<text x="{x}" y="{y}" font-family="Noto Sans SC, sans-serif" font-size="{size}" font-weight="{weight}" fill="{color}">{escape(v)}</text>')
def line(points,col='#c8d2dd'):
 s.append(f'<polyline points="{points}" fill="none" stroke="{col}" stroke-width="2"/>')
text(48,55,'力量训练 MVP · 功能架构',30,weight='700')
text(48,91,'三个主要 Tab，围绕“选组合 → 训练 → 留下记录 → 看见训练分布”组织',19,'#637083')
s.append('<rect x="535" y="124" width="330" height="62" rx="31" fill="#152c42"/>')
text(578,163,'力量训练 App',25,'#ffffff','700')
line('700,186 700,215 202,215 202,243')
line('700,215 536,215 536,243')
line('700,215 870,215 870,243')
line('700,215 1204,215 1204,243')
cols=[(48,'01','训练 Tab',['系统推荐','官方组合详情','我的计划','计划编辑','动作库与动作详情','训练执行','完成与私人心得']), (382,'02','日历 Tab',['月历与打卡','当天训练列表','历史详情','编辑／删除／补录 *']), (716,'03','统计 Tab',['时间范围选择 *','正面／背面肌群图','部位训练详情','动作进步趋势 *']), (1050,'⚙','全局设置 *',['训练偏好 *','kg／lb 单位 *','账号 *','Pro 订阅／恢复购买 *'])]
for x,n,title,items in cols:
 s.append(f'<rect x="{x}" y="243" width="302" height="64" rx="14" fill="#e9f0f6"/>')
 s.append(f'<circle cx="{x+34}" cy="275" r="19" fill="#183b57"/>')
 text(x+23,282,n,17,'#ffffff','700');text(x+66,282,title,23,weight='700')
 end=343+(len(items)-1)*51
 line(f'{x+26},307 {x+26},{end}')
 for i,item in enumerate(items):
  y=343+i*51
  line(f'{x+26},{y} {x+47},{y}')
  s.append(f'<circle cx="{x+26}" cy="{y}" r="4" fill="#7d97ab"/>')
  text(x+57,y+7,item,20)
text(48,770,'阅读说明',19,weight='700')
text(48,805,'官方计划 = 一次训练的动作组合。带 * 的功能为原型暂定方案；图中连接线表示功能归属，不表示操作顺序。',18,'#637083')
s.append('</svg>')
Path('product/diagrams/prd-architecture.svg').write_text(''.join(s))
Path('product/diagrams/prd-architecture.xml').write_text('<whiteboard type="svg" path="@product/diagrams/prd-architecture.svg"></whiteboard>')
