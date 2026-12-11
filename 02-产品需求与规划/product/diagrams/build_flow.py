from html import escape
from pathlib import Path
s=['<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1320" viewBox="0 0 1440 1320">','<rect width="1440" height="1320" fill="#ffffff"/>']
def text(x,y,t,size=22,color='#172033',weight='400'):
 s.append(f'<text x="{x}" y="{y}" font-family="Noto Sans SC, sans-serif" font-size="{size}" font-weight="{weight}" fill="{color}">{escape(t)}</text>')
def box(x,y,w,h,lines,fill='#f4f7fb',stroke='#b8c5d7'):
 s.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="15" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
 for i,t in enumerate(lines):text(x+18,y+32+i*29,t)
def arrow(points,color='#63778e'):
 s.append(f'<polyline points="{points}" fill="none" stroke="{color}" stroke-width="2.5"/>')
 pts=[list(map(float,p.split(','))) for p in points.split()];(x0,y0),(x,y)=pts[-2:]
 if x>x0: p=f'{x-10},{y-6} {x},{y} {x-10},{y+6}'
 elif x<x0:p=f'{x+10},{y-6} {x},{y} {x+10},{y+6}'
 elif y>y0:p=f'{x-6},{y-10} {x},{y} {x+6},{y-10}'
 else:p=f'{x-6},{y+10} {x},{y} {x+6},{y+10}'
 s.append(f'<polyline points="{p}" fill="none" stroke="{color}" stroke-width="2.5"/>')
def band(y,num,title):
 s.append(f'<circle cx="48" cy="{y}" r="20" fill="#173b64"/>');text(41,y+7,num,20,'#fff','600');text(84,y+8,title,25,'#173b64','600')
text(30,44,'一次训练，从选择到记录',32,weight='700')
text(30,82,'官方组合与个人计划汇入同一个训练执行流程；组合不是多日课表。',22,'#5d6b7b')
band(135,'1','官方组合：先判断权益，再加入或开始')
box(30,180,230,85,['查看推荐组合','打开详情预览'])
box(310,180,250,85,['点击加入／开始','检查组合与Pro权益'])
box(650,180,300,85,['免费组合／有效Pro','加入成功或进入训练'])
arrow('260,222 310,222');arrow('560,222 650,222')
text(578,202,'有权限',18)
box(310,330,250,85,['付费组合且无Pro','打开订阅页'],'#fff7e8','#d4b779')
arrow('435,265 435,330');text(450,305,'无权限',18)
box(650,330,300,85,['模拟订阅成功','返回并继续原操作'],'#fff7e8','#d4b779')
arrow('560,372 650,372');arrow('800,330 800,265')
box(1040,330,360,85,['取消／失败：不解锁','回原详情或留页重试'])
arrow('435,415 435,445 1220,445 1220,415');text(1050,300,'支付仅原型模拟，不真实扣款',19,'#8b6220')
arrow('950,222 1410,222 1410,760 175,760 175,785')
band(480,'2','个人计划：完整动作库开放，免费最多12个')
box(30,520,230,85,['新建个人计划','输入名称'])
box(310,520,250,85,['动作库选动作','设置顺序、组次休息'])
box(650,520,300,85,['保存前检查数量','未满12个：保存成功'])
box(1040,520,360,85,['计划详情','点击开始训练'])
arrow('260,562 310,562');arrow('560,562 650,562');arrow('950,562 1040,562')
text(650,646,'已满：保留草稿，返回管理计划；删除后可再保存。',21,'#5d6b7b')
text(650,680,'Pro上限未定：原型暂同12个，不宣传无限。',21,'#8b6220')
arrow('1220,605 1220,760')
band(735,'3','训练与保存：勾选完成的组，保存后才更新统计')
box(30,785,290,100,['开始／恢复训练','填重量次数并勾选完成','组间休息、可替换动作'])
box(390,785,250,100,['结束前核对','至少完成1组才可保存','失败保留草稿并重试'])
box(710,785,300,100,['保存训练成功','可选填写私人心得','跳过心得不影响保存'])
box(1080,785,320,100,['日历与统计同步更新','进入日历当天记录','可返回首页选择组合'])
arrow('320,833 390,833');arrow('640,833 710,833');arrow('1010,833 1080,833')
band(965,'4','中断与下次打开：继续或跳过，不能自动记为完成')
box(30,1010,290,100,['退出／切后台','保存进行中草稿','未开始的待练组合仅1条'])
box(390,1010,250,100,['下次打开','选择：继续／跳过','关闭提示保留原状态'])
arrow('320,1055 390,1055');arrow('515,1010 515,935 175,935 175,885');text(210,923,'继续：恢复草稿或打开原组合',19);arrow('30,835 15,835 15,985 175,985 175,1010')
box(710,1010,300,100,['选择跳过','已有完成组：保存部分','或确认放弃草稿'])
box(1080,1010,320,100,['返回首页推荐','未开始或放弃不打卡','模板仍保留'])
arrow('640,1055 710,1055');text(648,1038,'跳过',18);arrow('1010,1055 1080,1055')
text(30,1185,'到期规则：Pro到期后，已加入的付费官方组合不能再开始训练；历史记录保留。',22)
text(30,1225,'图中保存、跳过细节与Pro个人计划上限均为原型暂定；正式规则以第10节为准。',21,'#5d6b7b')
text(30,1265,'跨到期时刻已在训练：原型暂允许完成本次并保存，正式产品仍待确认。',21,'#5d6b7b')
s.append('</svg>')
Path('product/diagrams/training-flow.svg').write_text(''.join(s))
Path('product/diagrams/training-flow.xml').write_text('<whiteboard type="svg" path="@product/diagrams/training-flow.svg"></whiteboard>')
