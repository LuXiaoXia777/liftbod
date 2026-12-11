import json,xml.etree.ElementTree as E,subprocess
from pathlib import Path
from html import escape
r=E.fromstring('<r>'+json.load(open('product/prd-before-official-calendar.json'))['data']['document']['content']+'</r>')
u={
'doxcncNSjRFv1QA24St0sCAqnsf':'官方计划入口设分类菜单，例如力量专攻训练、刷脂增肌、力量举；这些为当前分类示例，具体内容需编排审核。选择分类后浏览计划卡片，点击进入具体计划详情。所有用户可查看完整动作列表、目标肌群、器械和建议时长；不提供“加入我的计划”，底部直接显示“开始训练”。成功打卡过至少一次的计划，其列表卡片显示打卡标识。',
'doxcnyb2cOfrgXqhqKpxCFpwho5':'统一定义：官方计划是可直接进入训练的官方动作组合，并具有独立的计划打卡进度；个人计划是用户从动作库创建的组合。官方计划不加入个人计划列表，不占个人计划名额。当前新增计划打卡目标，不据此自动推定每天动作不同、连续天数挑战或必须在指定周期练完；总打卡天数及安排方式待确认。',
'doxcna5Tvk1KzVbxlJnsib0DIqb':'开始规则：官方计划没有加入步骤。固定免费的全身基础组合可直接开始；其他官方组合在点击“开始训练”时检查Pro权限，无权限则展示付费页。关闭后回到原计划详情并保留位置；购买成功后开始原计划，不创建个人计划副本。',
'doxcnqqt6ADa3I7WDcwOhCRqYfg':'首页保留我的个人训练计划、目标摘要与独立动作库入口；官方计划区提供分类菜单及推荐卡片。我的个人计划只展示用户创建的组合，官方计划不加入其中。官方训练中断时仍可显示继续训练卡，恢复的是本次训练草稿，不是加入官方模板。',
'doxcnD26f7jnF5xD7OMgv1cMGUg':'官方详情从上到下：计划名称与目标肌群、器械、建议时长；“已打卡天数 / 需要打卡总天数”；仅属于本计划的打卡日历；完整动作列表及详情入口；底部固定“开始训练”。总天数来源待确认，原型不擅自写成7/21/30天。个人计划详情保持名称、动作列表、默认5组或最近记录摘要及管理入口。',
'doxcnJmWKkJMGVDr95u9O0YSR79':'官方：点击分类中的卡片→查看本计划日历与动作详情→开始训练→权限检查→P07；付费受限→P14。没有“加入我的计划”或“已加入”按钮。个人：编辑→P04，开始→P07。',
'doxcnCPBxfCqJUUM96sXeUgkeCc':'官方详情免费完整可见，浏览不产生训练记录或打卡。开始训练才检查付费权限；成功打卡后更新本计划日历、进度与卡片标识。其他计划的打卡不累计到本计划。',
'doxcn6ln0ptkpMNdiZBzWDmVQud':'底部日历Tab汇总全部官方计划和个人计划的训练打卡；默认当月，点击日期查看当天全部训练及来源计划。具体官方计划详情内的日历只显示该计划打卡，上方显示已打卡天数/需要打卡总天数。训练次数与训练天数分开：建议天数按日期去重；总目标天数、同日重复训练及成功打卡条件待确认。',
'doxcnMuwNF6Gh8yIiXDpnJojpTb':'免费组合可直接开始并反复训练；其他官方计划可查看完整详情，但点击开始训练需要Pro。所有官方计划均没有加入我的计划步骤。',
'doxcnVmXoxBp9OKaHGmooQDddJS':'有效期内可从官方计划详情直接开始所有已发布官方计划，不需加入个人计划。',
'doxcnBpNZ2T3ccx16aV4j5GMkah':'到期后仍可查看完整官方详情、个人历史和计划打卡进度，但不能开始或继续付费官方组合；正在训练时可保留已完成内容并保存结束。续订后恢复训练权限。',
'doxcn59PPW0F7Fu2DUiCbJD6Z1b':'能从分类找到固定免费全身组合，查看完整详情并直接开始训练；保存产生训练历史，日历与统计更新。计划成功打卡的计入条件另行确认。',
'doxcnLjDK3TXdeLWb3CkZHi2NUc':'开始Pro官方计划',
'doxcnPkTYEvoFkmau4gJkHWrJXb':'免费可查看完整详情；点击开始时未购买则进入付费页，关闭返回原详情，购买成功直接开始原计划，不创建个人计划副本。',
'doxcnUrBoSXi1SVsvupSqOtr5yg':'最小记录事件：切换官方分类、查看计划、点击开始、创建个人计划、保存训练、计划成功打卡、查看统计、查看付费页、购买成功/失败。观察查看到开始的转化、重复训练和付费原因；官方不记录“加入计划”事件。',
'doxcncwJDvjEdwlKt0bM09Se9Ge':'待确认：官方分类最终清单与内容；各计划需要打卡总天数、成功打卡条件、同日重复训练如何计数。固定免费计划已确定为全身基础组合，具体动作仍需审核。',
'doxcno3h4BlpPGR6Og0qZ38i1me':'模拟购买成功/取消/失败；从官方开始入口购买成功后进入原计划训练，取消或失败返回原详情；从设置进入则回设置。没有购买后加入计划的动作。',
'doxcn3ghdWwxDOBnZHe5hn7LHaf':'官方组合完整详情可免费查看；开始训练时检查权限，不提供加入我的计划或转为个人模板的入口。训练参数调整保留官方来源；动作库创建个人组合的流程独立保留。',
'doxcnPyXi6SIYB04h5AJNGAeukM':'首页官方分类→免费全身组合→查看计划日历与动作→开始→完成组→保存→跳过心得。',
'doxcnieLWN6Ir9kVQruKQoTPSpe':'只产生一条历史，统计记录实际完成内容，不在我的个人计划创建官方副本。满足后续确认的打卡条件时，更新本计划日历与天数、全部日历及卡片打卡标识；其他官方计划进度不变。',
'doxcnbqgkbg6m7OJvMayaTlqepc':'免费用户打开Pro官方详情，检查完整内容可见，再点击开始，分别模拟购买取消、失败和成功。',
'doxcnKtNwS2a7L4MUIPGoVcArSc':'取消/失败返回原详情且不解锁；成功进入对应训练，不误跳首页，不创建个人计划。',
'doxcnXtKVa5ytGX4gVh1KgYRTLh':'有效Pro浏览官方详情后到期再开始；训练中到期；仍有效时超过建议时长；续订恢复权限。',
}
for x in r.iter('p'):
 t=''.join(x.itertext());new=t
 new=new.replace('已加入的付费官方计划','付费官方计划').replace('已加入的付费官方组合','付费官方组合').replace('无需重新加入官方计划','可直接再次开始官方计划').replace('官方加入列表','官方计划').replace('不自动加入付费组合','不自动开始付费组合')
 if new!=t and x.get('id') not in u:u[x.get('id')]=new
for i,(bid,t) in enumerate(u.items()):
 x=next(x for x in r.iter() if x.get('id')==bid);tag=x.tag;attrs=' done="false"' if tag=='checkbox' else ''
 p=Path(f'product/prd-patches/official-calendar-{i}.xml');p.write_text('<'+tag+attrs+'>'+escape(t)+'</'+tag+'>')
 j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc','KWUJdGZVQo4mGZxDbrccevjzn5c','--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('updated',len(u))
