import json,xml.etree.ElementTree as E,subprocess
from pathlib import Path
from html import escape
D='KWUJdGZVQo4mGZxDbrccevjzn5c'
r=E.fromstring('<r>'+json.load(open('product/prd-before-pro-review.json'))['data']['document']['content']+'</r>')
u={
'doxcnsfurPFl7lIe3JpTptD2Ujc':'6. 商业化建议：免费与 Pro 均待确定',
'doxcnpr9ZL8QyG88EaXCdsFTOQd':'当前决策：免费与Pro的全部规则尚未确定，待产品功能和内容定型后再确认。此前的“一套免费官方组合、12个个人计划、Pro订阅、到期锁定官方组合”均撤回为讨论方案，不作为已确认需求、开发约束或上线验收标准。本节及其他章节涉及权限、付费页、数量上限和到期的演示，只用于比较方案。',
'doxcnQqlZwlrHQHTQVbaxqJAURf':'官方计划是一套系统推荐的单次动作组合，用户也可从动作库创建个人计划。日历记录打卡与历史；人体图体现长期肌群训练积累，颜色标准需人工确定；训练结束后可写心得。免费范围、个人计划上限、Pro权益、收费方式和到期规则均待产品定型后确定。',
'doxcncHBkDSSYEMMxjg8AHZvkvc':'收费方式暂不定案。若核心价值只是固定动作组合，可比较内容包买断；若能提供持续更新、符合训练反馈的组合调整等长期价值，再验证订阅。价格、周期、试用、优惠均待确定，不在原型中使用真实报价或扣款。',
'doxcnUPAi2MWHofvCrVAGw3Icrg':'下一步先验证付费理由：让目标用户完成训练，比较自行选动作与官方组合是否确实节省时间、减少选择困难，再用清晰的权益方案询问购买选择和原因。不能用“表示喜欢”代替付费证据。产品定型后再补最终权益矩阵、触发时机、价格、试用、取消与到期规则。',
'doxcncHBkDSSYEMMxjg8AHZvkvc':'收费方式暂不定案。固定模板内容可比较买断内容包；持续更新和适配服务才是订阅的候选理由，仍需验证。价格、周期、试用与优惠均待确定。原型不接真实支付，默认完整体验核心流程；商业化分支通过独立演示开关查看，不把候选规则强加给所有原型用户。',
'doxcnVVHrz79rHOOxGfS6MTW0GR':'个人计划：创建时只需命名并选动作，动作按选择顺序直接加入并保存，不要求设置顺序、组次、重量或休息，不再跳二次参数编辑。已有计划可添加或移除动作、改名、复制；执行参数在开始训练后调整。个人计划数量、动作库免费范围和官方组合是否计入限额均待确定；核心原型不设12个硬上限。',
'doxcnpHz2Q1ot1i1xEGC2n0YTKe':'页面状态：首次无个人计划、已有计划、训练中断；日历和统计无记录时显示空态，不填模拟真实数据。保存失败保留草稿并可重试。数量达上限、Pro到期及付费返回仅作为可选商业化分支，待规则确定后再纳入正式验收。',
'doxcnRdIUZ7yrqKd0tGtxPbYlJc':'产品定型后确认免费范围和Pro权益：官方组合、个人计划、动作库、统计分别如何开放；先验证付费理由，再决定额度。',
'doxcny521q7g5jZwgirkILwRZFg':'商业化边界待确定：是否限制个人计划数量、如何计数、是否锁定到期内容、进行中的训练如何处理。12个不是已确认上限。',
'doxcnYOhIgp92C5NL2mqdzviYJd':'产品定型后确定收费方式（订阅或其他）、价格、周期、试用、取消和退款说明；暂不形成正式付费规则。',
'doxcn7eARaau4qWmVX6NDC5Obab':'个人计划上限（待确定）',
'doxcnZFxaVjLbYsGv1lRSFSrMGh':'是否设上限、具体数量、计数范围及删除后是否释放名额均待确定。此前12个仅保留为可选限额演示样例，默认核心原型不拦截第13个。',
'doxcnMgZYrtz38CmMH4ryAIZ3rf':'收费与到期处理（待确定）',
'doxcnQ5QeOUkDf3g84b6Aynygwe':'独立原型演示入口默认提供新用户、有个人计划、有训练草稿、有历史四类状态。会员、到期、限额及购买结果仅置于可选商业化方案演示中，标明待确定，不混入正式产品导航。价格不用真实报价；重置演示数据前确认。',
'doxcn4O5faapiQdyRM9NHlCzl1g':'交付时附页面索引和核心验收结果，展示选择组合到保存、日历、统计及中断恢复。商业化相关验收列为待定，不要求默认触发付费拦截；素材、账号和内容审核未完成处如实标注。'
}
# Remaining monetization behaviors must explicitly be discussion scenarios, not confirmed requirements.
keys=['免费','付费','Pro','订阅','会员','12个','第12','第13']
for x in r.iter():
 if x.tag not in ['p','checkbox']:continue
 t=''.join(x.itertext());bid=x.get('id')
 if bid in u or not any(k in t for k in keys):continue
 if any(k in t for k in ['需要验证','尚未验证','首轮验证','最小记录事件','不自动加入付费','单选：']):continue
 if x.tag=='checkbox':continue
 # Do not change titles or short table labels; qualify executable rules and page specifications.
 if len(t)>30:u[bid]='商业化尚未定案，以下仅用于方案讨论与可选原型演示：'+t.replace('已确认＋','').replace('已确定要求','功能要求')
# replace section table with recommendations rather than settled tiers
rows=[('基础体验','建议让用户完整完成选动作、训练、保存和回看；免费覆盖范围待定。','先验证是否愿意反复使用，不靠中途截断训练制造购买。'),('官方组合','建议比较一套固定免费、按目标提供体验组合、限时体验等方案，不预选唯一答案。','单次肩背组合无法覆盖完整轮换需求；只给一套可能不足以体验价值。'),('个人计划与动作库','建议先不把12个计划上限作为主要付费理由；开放程度与限额均待定。','需要观察真实创建与复用情况，避免任意数字妨碍核心习惯。'),('Pro候选价值','更合适的组合选择、持续内容更新与基于反馈的调整值得验证。','不是已承诺功能；验证价值和制作成本后再决定纳入MVP或后续版本。'),('历史与到期','建议保留用户历史与训练心得，不用删除数据推动续费；新训练权限待定。','区分用户已产生的数据与付费内容使用权，最终规则另行确认。')]
xml='<table><thead><tr><th>讨论项</th><th>建议方向</th><th>理由</th></tr></thead><tbody>'+''.join('<tr>'+''.join('<td><p>'+escape(c)+'</p></td>' for c in row)+'</tr>' for row in rows)+'</tbody></table>'
# Skip children of replaced table
oldtable=r.find("table[@id='doxcn62X5X9dDG7eVVXx9UmOEuc']");excluded={x.get('id') for x in oldtable.iter()}
def put(bid,xml,i):
 p=Path(f'product/prd-patches/pro-review-{i}.xml');p.write_text(xml)
 j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout)
 assert j.get('data',{}).get('result')=='success',j
for i,(bid,t) in enumerate(u.items()):
 if bid in excluded:continue
 x=next(x for x in r.iter() if x.get('id')==bid);tag=x.tag;attrs=' done="false"' if tag=='checkbox' else ''
 put(bid,'<'+tag+attrs+'>'+escape(t)+'</'+tag+'>',i)
put(oldtable.get('id'),xml,'table');print('updated',len(u),'blocks and recommendation table')
