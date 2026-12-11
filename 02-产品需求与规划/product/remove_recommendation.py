import json,xml.etree.ElementTree as E,subprocess
from pathlib import Path
from html import escape
r=E.fromstring('<r>'+json.load(open('product/prd-before-no-recommend.json'))['data']['document']['content']+'</r>')
u={
'doxcnvVE2kThCNIskB58I13vuDb':'原型补充：统一官方列表与页面状态',
'doxcn6pEceXOg1tPhB3Eqnii3yh':'已确认：第一版不做推荐。所有用户看到相同的官方分类、计划列表及排序，按分类自行浏览选择；不根据目标、训练经验、近期状态、时长或历史记录筛选、排序、隐藏或生成计划。用户自身的打卡标识与会员权限状态可以不同，官方内容列表本身一致。',
'doxcn3xkEtgMF0wF6vPn0igSklb':'浏览与待练分开。仅查看官方列表或详情不产生待练；用户明确选择下次待练或实际开始训练后才产生对应状态。首页优先展示自己的未完成训练，官方列表始终使用统一内容与排序。',
'doxcnSIXGaMq0prqIxUVKnDwkde':'首次引导放在进入训练首页之前，用于填写目标、训练与身体资料，不用于个性化推荐。原型暂允许跳过，以后从目标或设置修改对应答案；不在每次启动重复出现。取消推荐后，问卷哪些题仍有必要保留列入后续范围审查，不擅自删除已讨论题目。',
'doxcnaDVMQSpSj2T0EizZvtiZ5d':'同步首页目标摘要，仅记录用户意向，不影响官方计划列表或排序，不生成推荐理由；不自动加入减重、饮食或目标体重模块。跳过显示待设置。',
'doxcn5N4SghxWMVWFnOfeFSVNZd':'与累计年限分开记录近期训练状态，不据此调整官方内容、排序或训练强度。取消推荐后，该题是否保留在首轮问卷中待统一审查。',
'doxcnAZ10lH7WNIafOeYWLakSvg':'保存个人资料供用户查看，不按年龄推荐计划、改变肌肉等级或推算训练重量。',
'doxcnHCXSXzQUUMKt3fm4CTrohb':'仅记录可用时间，不按该答案筛选或排序官方列表，不设置强制训练时长；该题是否继续保留在首次引导中待统一审查。',
'doxcnoGaXjjDzpZ6jHMIUq1pyWg':'01 官方列表展示',
'doxcnlYK1a2YtT6o7YSt6rXNV0d':'已确认不做推荐，所有用户浏览同一套官方计划列表。',
'doxcnTXFq6HaOJTV0ywLQK78ngd':'统一分类与排序，用户自行选择；引导答案和训练历史不改变列表内容。个人打卡标识及权限状态单独显示。',
'doxcng4xC15XgGfiLXrIrN8M3md':'已确认',
'doxcnjGvCjxNXHYszYMXoFVCqCd':'逐题继续/返回，进度可见；可跳过进入P02统一官方列表。完成后首页显示已填目标，不显示推荐理由。修改资料不改变官方列表或排序，不重做整份问卷。',
'doxcn2hUIR3XIGMJkyWuJiCDpjd':'修改资料更新对应显示，不影响官方计划列表；改单位更新数值显示；会员入口→P14。',
'doxcnbkuV4JV2aty37p8jaWZXTc':'统一官方列表（已确认）',
'doxcnWaxWlJ3i6T7Y61yiGNW3eT':'所有用户使用相同官方分类、计划列表与排序；不按问卷答案、身体资料、训练历史或付费状态个性化重排。免费与Pro均可查看完整官方详情，开始训练时按既定规则检查权限。打卡标识和个人进度只反映该用户记录，不改变官方列表本身。不增加“为你推荐”区域。',
'doxcno48skR7UBU6kQrn7ExDGtg':'A02 官方列表一致性',
'doxcnkX93CJ77qy2bxgiJP0f4xh':'用不同目标、年限、近期状态、可用时长及不同会员状态的账号查看官方列表；修改资料，再次查看。',
'doxcnGOJaIYcKCG3fFz6moRp99b':'各账号的官方分类、计划内容和排序一致；修改引导资料不会触发重排、隐藏计划或生成推荐理由。各账号打卡标识、进度和训练权限可不同。缺失体脂不填0，不阻断查看列表。'
}
for x in r.iter('p'):
 t=''.join(x.itertext());new=t
 new=new.replace('通过系统推荐的单次动作组合或个人计划','通过自行选择官方动作组合或创建个人计划').replace('由系统推荐；','由用户从统一列表选择；').replace('系统推荐官方组合','统一官方分类与计划列表').replace('官方推荐区','官方分类与计划列表').replace('分类菜单及推荐卡片','分类菜单及统一计划卡片').replace('免费官方组合及推荐列表','免费官方组合及统一官方列表').replace('返回推荐列表','返回官方列表').replace('下次推荐不自动加入待练','浏览官方列表不自动加入待练').replace('目标显示和推荐随答案变化','目标摘要随答案变化，官方列表及排序保持一致')
 new=new.replace('推荐先采用明确规则，不自动生成未经审核的动作组合。','官方计划采用人工编排与审核，所有用户浏览相同列表，不做个性化推荐或自动生成。')
 if new!=t and x.get('id') not in u:u[x.get('id')]=new
for i,(bid,t) in enumerate(u.items()):
 x=next(x for x in r.iter() if x.get('id')==bid);tag=x.tag
 p=Path(f'product/prd-patches/no-recommend-{i}.xml');p.write_text('<'+tag+'>'+escape(t)+'</'+tag+'>')
 j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc','KWUJdGZVQo4mGZxDbrccevjzn5c','--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('updated',len(u))
