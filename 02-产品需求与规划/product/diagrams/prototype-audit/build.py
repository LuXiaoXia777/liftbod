from pathlib import Path
from html import escape
P=Path('product/diagrams/prototype-audit')
def svg(title,subtitle,columns):
 w=1600;h=260+max(len(a[1]) for a in columns)*78;out=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><rect width="{w}" height="{h}" fill="#f5f7fb"/><rect x="36" y="30" width="12" height="78" rx="6" fill="#2f63da"/><text x="70" y="65" font-size="32" font-weight="bold" fill="#14284d">{escape(title)}</text><text x="70" y="102" font-size="20" fill="#52627c">{escape(subtitle)}</text>']
 n=len(columns); cw=(w-100-(n-1)*18)/n
 for i,(header,items) in enumerate(columns):
  x=50+i*(cw+18);out.append(f'<rect x="{x}" y="140" width="{cw}" height="58" rx="12" fill="#2859b7"/><text x="{x+18}" y="177" font-size="22" font-weight="bold" fill="white">{escape(header)}</text>')
  for k,s in enumerate(items):
   y=214+k*78;out.append(f'<rect x="{x}" y="{y}" width="{cw}" height="62" rx="10" fill="white" stroke="#d7dfeb"/><text x="{x+15}" y="{y+38}" font-size="18" fill="#243a5b">{escape(s)}</text>')
 out.append('</svg>');return ''.join(out)
(P/'architecture.svg').write_text(svg('MVP 功能架构｜新版','首版 iPhone · 官方计划统一列表 · 原型范围', [('首次引导',['训练目标、每周频次','年龄、身高体重','体脂率可稍后填写']),('训练首页',['我的训练计划与继续入口','我的目标：内容待定','动作库：动画、要点、肌群图','官方计划分类与列表','详情：日历、进度、动作','训练：逐组记录、添加动作']),('日历与历史',['总日历：全部已保存训练','历史查看、修改、删除、补录','私人心得：可写或跳过','计划内日历：仅该计划打卡']),('统计与账号',['长期肌群图：色阶待定','肌群详情、训练概览','动作重量与次数趋势','体重、体脂记录','首次保存引导登录','Apple / 邮箱；账号找回'])]))
(P/'flow.svg').write_text(svg('MVP 核心流程｜新版','沿列从左到右理解；细节规则以正文为准', [('01 进入产品',['首次引导 5 题，可跳过','首页查看统一官方列表','浏览动作库或个人计划']),('02 选择并训练',['官方：分类 → 详情 → 开始','付费计划开始时检查 Pro','个人：选动作并创建计划','训练中逐组填写、勾选','可追加动作，允许部分结束']),('03 保存与打卡',['首次保存：Apple / 邮箱登录','保存实际完成的训练记录','全部规定动作及组数完成','才增加该官方计划打卡天数','未完成可保存，不增加打卡']),('04 查看与继续',['可写仅自己可见的心得','总日历与统计更新','个人计划可再次开始训练','Pro 到期停止付费官方训练','已完成内容可保存并结束'])]))
