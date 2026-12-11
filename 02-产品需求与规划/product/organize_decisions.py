import json,xml.etree.ElementTree as E,subprocess
from pathlib import Path
from html import escape
D='KWUJdGZVQo4mGZxDbrccevjzn5c'
major=[
('01 推荐能力','第一版只匹配已有官方组合，还是根据训练历史自动调整下一次内容？','建议首版依据目标、经验、近期状态和时长筛选人工编排组合；不做自动生成、自动加重量或多周排课。','优先讨论'),
('02 动作库与教学内容','首发动作覆盖范围、动画呈现方式、内容制作与审核方式。','动作动画、要点和肌群图已确定；接下来确定首批覆盖哪些常用动作，以及素材如何获得。','大项待确认'),
('03 统计页范围','除已确定的长期人体肌群图，第一版需要哪些统计模块？','建议先提供训练次数/天数、完成组数、单动作重量与次数趋势；体重和体脂记录是否需要趋势图另作范围选择。肌群颜色标准继续保留人工待定。','大项待确认'),
('04 账号与数据保存','什么时候登录，以及是否需要账号云端保存、换机恢复。','建议允许先浏览，开始积累个人记录时提供账号保存；是否允许游客完整训练需要确认。不涉及接口或数据库选型。','大项待确认'),
('05 首发平台','第一版只做iPhone，还是同时覆盖Android。','建议先确定一个首发平台，再按对应交互规范做原型；Apple Watch和健康平台接入不默认纳入。','大项待确认'),
('06 发布前收口','订阅价格、周期、试用、官方分类与具体内容配置。','按你的要求，在主要产品内容定型后统一确认；现有已确认免费与Pro规则继续有效。','最后讨论')]
minor=[
('打卡计数','同一官方计划同一天完成多次如何计天数。','建议最多计1天，所有训练记录和实际训练量均保留。','待定，不阻塞主流程设计'),
('计划目标完成后','达到总天数后如何继续训练、是否重开进度。','建议先保留历史和完成状态，继续训练的进度展示待定，不自动清空。','待定'),
('官方动作替换','替换或临时新增动作后如何判断官方打卡。','既定动作和规定组数必须完成；替换动作能否等价满足要求仍需明确。','待定'),
('记录修改与补录','修改或删除历史后，计划进度与标识如何变化；是否支持手动补录。','建议相关数据一致重算；补录是否算官方成功打卡单独标记待定。','待定'),
('训练操作边界','休息计时、新增组默认值、删除已完成组、重复保存、退出恢复。','原型可采用可撤销、保留输入、不重复记账的默认交互；不把默认方案写成用户已确认。','原型建议'),
('输入与引导','数值校验、跳过、返回、单位换算和问卷中断恢复。','沿用文档已列建议，发现影响主要流程或健康表述的问题时再单独提出。','原型建议'),
('肌群颜色阈值','各肌群长期积累达到什么条件显示什么颜色。','保持人工待定，不用单次组数推断真实肌肉增长，也不随意指定科学阈值。','上线前需人工确定'),
('日期与保存异常','跨日、时区、离线、保存失败后计入哪一天。','建议按实际训练日期记录，失败保留草稿；完整规则放细节阶段确认。','待定')]
def table(rows,heads):return '<table><thead><tr>'+''.join('<th>'+escape(v)+'</th>' for v in heads)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td><p>'+escape(v)+'</p></td>' for v in row)+'</tr>' for row in rows)+'</tbody></table>'
xml='<p>讨论方式：先确认影响MVP范围、主要页面与核心能力的大项。小的边界问题集中记录在下表，原型可使用明确标注的建议方案，不逐项打断讨论。只有影响主要方向、费用、数据安全或导致流程无法成立的问题，才提前单独确认。已有确认继续有效，不因出现新建议而撤回；建议须与正式规则区分。</p><h2>先过大项</h2>'+table(major,['项目','需要确定什么','当前建议','状态'])+'<h2>细节问题集中记录</h2>'+table(minor,['事项','疑问','建议或现状','处理方式'])
p=Path('product/prd-decision-tables.xml');p.write_text(xml)
j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_insert_after','--block-id','doxcn1D9oCn69ga0zhfsRWaC1fd','--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
ids='doxcn93CL8GoBINPRydR8qTuSBb,doxcnBPy5DdxLOc7VqmAXbghfEf,doxcnUEM5x5mSBreTM0KALtMVNh,doxcn7LZB3c54QqzAUNZ3OdhDIb,doxcnSUXdhQnVRAotOzbl9vaSWb,doxcnIAyJKmuTX12L2oE6lp4Q8g'
j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_delete','--block-id',ids],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('Inserted major and detail decision tables; removed duplicate checklist, confirmed rules remain in body')
