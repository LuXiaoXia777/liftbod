from html import escape
from pathlib import Path
import xml.etree.ElementTree as ET
from sys import argv

parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="880" height="1082" viewBox="0 0 880 1082" role="img" aria-label="Liftbod 进展页线框图">']
ink = '#142923'
muted = '#4F645C'
line = '#CAD7D0'
panel = '#FFFFFF'
green = '#205542'
tint = '#EDF5EF'

def rect(x,y,w,h,fill=panel,stroke='none',radius=0,sw=1):
    parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')

def txt(x,y,content,size=16,color=ink,bold=False,align='start'):
    parts.append(f'<text x="{x}" y="{y}" font-family="PingFang SC, Noto Sans SC, sans-serif" font-size="{size}" font-weight="{700 if bold else 400}" fill="{color}" text-anchor="{align}">{escape(content)}</text>')

def rule(x1,y1,x2,y2,color=line,sw=1):
    parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{sw}"/>')

def circle(x,y,r,fill=green,stroke='none'):
    parts.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}"/>')

def path(d,stroke=green,width=2):
    parts.append(f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"/>')

def centered(x,y,content,size=16,color=ink,bold=False):
    txt(x,y,content,size,color,bold,'middle')

def pill(x,y,w,h,label,active=False,size=14):
    rect(x,y,w,h,green if active else tint,'none',h/2)
    centered(x+w/2,y+h/2+5,label,size,panel if active else ink,active)

rect(0,0,880,1082,'#F2F7F3')
txt(30,41,'进展页线框',29,bold=True)
txt(30,68,'iPhone · 首发页面结构与目标记录状态',16,muted)

x=30
rect(x,87,400,960,'#F5F8F6',ink,31,2)
rect(183,101,94,17,ink,'none',9)
txt(52,115,'9:41',13,bold=True)
path('M381 108h10 M381 112h14',ink,1.5)
rect(399,105,14,8,'none',ink,2)

txt(50,156,'进展',28,bold=True)

rect(50,174,360,160,panel,line,16)
txt(67,201,'目标进展',20,bold=True)
pill(315,184,77,25,'增肌')
txt(67,224,'体重',14,muted,bold=True)
txt(154,224,'起点 · 11月26日',13,muted)
txt(281,224,'最近 · 12月9日',13,muted)
txt(156,249,'63.8 kg',18,bold=True)
txt(283,249,'64.2 kg',18,bold=True)
rule(67,260,394,260)
txt(67,282,'体脂率',14,muted,bold=True)
txt(156,282,'—',15,muted)
txt(283,282,'22.1%',16,bold=True)
pill(67,295,110,27,'添加新记录',True)

rect(50,348,360,438,panel,line,16)
txt(67,376,'训练概览',20,bold=True)
pill(248,358,48,26,'周',True)
pill(301,358,43,26,'月')
pill(348,358,43,26,'年')
for xpos, value, label in [(103,'3 次','训练次数'),(230,'1 时 45 分','训练总时长'),(354,'28 组','完成组数')]:
    centered(xpos,407,value,18,ink,True)
    centered(xpos,429,label,14,muted)
rule(67,441,393,441)
txt(67,459,'训练时长',13,muted,bold=True)
rule(75,520,382,520)
for i,(label,hh) in enumerate(zip('一二三四五六日',[26,43,31,3,3,3,3])):
    cx=99+43*i
    rect(cx-10,520-hh,20,hh,green if i==1 else ('#83A694' if hh>3 else '#DCE6DF'),'none',2)
    centered(cx,540,label,13,muted)

rect(66,553,328,217,tint,line,14)
txt(82,582,'周期回顾',17,bold=True)
txt(82,611,'全身力量训练',16,bold=True)
rect(260,593,118,25,panel,line,13)
centered(319,611,'8/8 场 · 已达标',14,green,True)
rule(82,625,378,625)
txt(82,648,'代表动作 · 杠铃卧推',14,muted,bold=True)
txt(82,673,'40 kg × 8 次 → 45 kg × 8 次',16,bold=True)
txt(82,698,'同期体重  63.8 → 64.2 kg',14,muted)
pill(82,720,130,32,'继续这套计划',True,14)

rect(50,801,360,174,panel,line,16)
txt(67,830,'动作进步',20,bold=True)
rect(285,811,107,28,tint,'none',14)
centered(332,830,'杠铃卧推',14)
path('M365 821l4 4 4-4',muted,1.4)
txt(68,860,'12月7日',15,muted)
txt(161,860,'45 kg × 8 次',16,bold=True)
path('M384 851l5 5-5 5',muted,1.6)
rule(68,873,390,873)
txt(68,898,'11月29日',15,muted)
txt(161,898,'42.5 kg × 8 次',16,bold=True)
path('M384 889l5 5-5 5',muted,1.6)
rule(68,909,390,909)
txt(68,934,'11月26日',15,muted)
txt(161,934,'40 kg × 8 次',16,bold=True)
path('M384 925l5 5-5 5',muted,1.6)

rule(51,988,409,988)
centered(105,1011,'训练',15,muted)
centered(229,1011,'日历',15,muted)
centered(355,1011,'进展',15,green,True)
rect(183,1030,94,4,ink,'none',2)

txt(498,117,'目标进展的三种记录状态',22,bold=True)
txt(498,143,'身体记录一直对照起点与最近一次。',15,muted)
path('M431 233H458V195H484',green,1.4)
circle(458,233,3,green)
for y, title, message, label, detail in [
    (164,'还没有记录','先记一次体重，可同时填写体脂率。','记录起点',''),
    (284,'只有起点','显示起点日期与已填写的数值。','添加新记录','63.8 kg  ·  11月26日'),
    (404,'已有可对照记录','并排显示起点与最近一次。','添加新记录','63.8 kg  →  64.2 kg'),
]:
    rect(482,y,368,105,panel,line,14)
    txt(499,y+29,title,17,bold=True)
    txt(499,y+53,message,14,muted)
    pill(499,y+67,107,25,label,True,13)
    if detail: txt(621,y+84,detail,14,ink,True)

rect(482,529,368,119,tint,'#9CB5A6',14)
txt(499,557,'照片和围度对照 · 评审方案',17,bold=True)
txt(499,582,'后续可按目标选择同条件照片或同位置围度。',14,muted)
rect(500,598,143,33,panel,line,8)
rect(654,598,178,33,panel,line,8)
centered(571,620,'照片 · 起点／最近',14)
centered(743,620,'围度 · 起点／最近',14)

rect(482,668,368,128,panel,line,14)
txt(499,696,'页面联动',17,bold=True)
circle(506,721,4,green)
txt(519,725,'周／月／年只切换训练概览。',15)
circle(506,747,4,green)
txt(519,751,'点击柱子查看对应期间的训练时长。',15)
circle(506,773,4,green)
txt(519,777,'动作进步按所选动作回看已保存记录。',15)
rect(482,816,368,213,panel,line,14)
txt(499,847,'周期回顾 · 进行中',17,bold=True)
txt(499,878,'全身力量训练',16,bold=True)
pill(738,859,91,25,'5/8 场',False,14)
rule(499,891,832,891)
txt(499,917,'还有待练场次',14,muted)
pill(499,933,117,30,'调整训练日',True,14)
txt(499,994,'有同期身体记录时，展示已有数据。',14,muted)
parts.append('</svg>')

output = Path(argv[1])
output.write_text('\n'.join(parts),encoding='utf-8')
tree=ET.parse(output)
ns={'svg':'http://www.w3.org/2000/svg'}
ts=tree.findall('.//svg:text',ns)
shapes=tree.findall('.//svg:rect',ns)
assert len(ts)>45 and len(shapes)>22
labels=' '.join(t.text or '' for t in ts)
for required in ('目标进展','训练概览','动作进步','还没有记录','只有起点','已有可对照记录','评审方案','周／月／年只切换训练概览','进展','周期回顾','8/8 场','继续这套计划','调整训练日'):
    assert required in labels, required
assert '肌群' not in labels
