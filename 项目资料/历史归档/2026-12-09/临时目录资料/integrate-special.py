import json,subprocess,xml.etree.ElementTree as E
D='SMzZdnfPCoW74fxDOoach5qYnTd'
def link(u,s):return '<a href="'+u+'">'+s+'</a>'
def p(*ss):return ''.join('<p>'+s+'</p>' for s in ss)
def o(s):return '<span text-color="orange">'+s+'</span>'
rp=link('https://rpstrength.com/pages/hypertrophy-app','RP：重点肌群计划与订阅')
adapt=link('https://help.rpstrength.com/hc/en-us/articles/43864744488599-Hypertrophy-App-Progressions','RP：训练反馈与调整规则（2026年11月）')
boost=link('https://www.boostcamp.app/programs/silver-era-aesthetics-program','Boostcamp：免费倒三角目标计划')
lad=link('https://www.joinladder.com/help-center/teams','LADDER：体型与重点部位训练组')
focus=link('https://help.fitbod.me/hc/en-us/articles/35301260960663-Focus-Exercises','Fitbod：四周重点动作与进步反馈')
buy=link('https://www.reddit.com/r/RPHypertrophy/comments/1qcfv7y/tracking_progress_weekly_series_part_1_jan26/','2026年1月：RP专项训练年订阅购买自述')
goal=link('https://www.reddit.com/r/AllAboutBodybuilding/comments/1rfmmex/i_want_to_get_a_vtaper_which_muscles_should_i/','倒三角用户：练哪里、距离目标多远')
review=link('https://www.reddit.com/r/RPStrength/comments/1skii0c/feature_request_visual_growth_tracker_multimeso/','RP用户：希望获得跨周期进展解释')
confused=link('https://www.reddit.com/r/RPStrength/comments/1t7jzyt/rp_app_soreness_feedback/','RP用户：不知道怎样填写训练反馈')
negative=link('https://www.reddit.com/r/RPHypertrophy/comments/1o70d93/app_users_is_it_everything_you_hoped_for_pros_cons/','RP历史讨论：认可进阶，也有因价格转出者')
def upd(b,xml,cmd='block_replace'):
 a=['lark-cli','docs','+update','--doc',D,'--command',cmd,'--block-id',b,'--content',xml,'--as','user']
 z=subprocess.run(a,capture_output=True,text=True);j=json.loads(z.stdout);assert j.get('ok') and j['data']['result']=='success',(z.stdout,z.stderr)
 print('Updated',b,flush=True)
def clean(el):
 for node in el.iter():node.attrib.pop('id',None)
 return E.tostring(el,encoding='unicode')
def fill(cell,texts):
 for el in list(cell):cell.remove(el)
 for s in texts:cell.append(E.fromstring('<p>'+s+'</p>'))
def row(texts):
 r=E.Element('tr')
 for ss in texts:
  c=E.SubElement(r,'td',{'vertical-align':'top'});fill(c,ss if isinstance(ss,list) else [ss])
 return r
body=E.fromstring(json.load(open('/tmp/special-body.json'))['data']['document']['content'])
upd('doxcnlMsvsBDWNTPY05Nrl7RNxf',p('研究主题：美国英语市场成年力量训练用户的计划、记录与训练指导工具。资料截至2026年12月8日。报告基于公开行业资料、官方功能与价格，以及英语用户讨论；全球平台数据用于趋势参照，用户案例不作为美国代表性样本。'))
upd('doxcn13jB6mkGb3EGz9ThUBZryv',p('<b>5. 专项计划与自动调整已有供给，机会更可能在进展解释与后续服务。</b>RP已有重点肌群计划和反馈调整，Boostcamp提供免费倒三角计划；实际购买案例支持用户为安排与判断付费，但不能据此认定我方已有优势。'+rp+'<br/>'+boost+'<br/>'+buy))
upd('doxcn18mGlmdpZmIPLwGkna2M4r',p('重点比较Fitbod、Hevy、LADDER、Boostcamp，并纳入与专项训练直接重叠的RP Hypertrophy。Alpha Progression、Gravl用于核对相邻功能，Nike Training Club和Future用于比较免费内容与真人服务替代；名单不代表市场份额排名。'))
ct=next(t for t in body.findall('table') if t.get('id')=='doxcnvJ8PtZC1B6eoTTzNJ8gw0g')
ct.find('tbody').insert(1,row(['专项增肌与反馈调整',[rp,adapt],'可按重点肌群安排周期，并根据用户反馈调整；“专项计划＋反馈”已有直接收费竞争者。']))
upd(ct.attrib['id'],clean(ct))
t=next(t for t in body.findall('table') if t.get('id')=='doxcn98fODgbVhZhAesXOldiXIb')
rs=t.find('tbody').findall('tr')
fill(rs[0].findall('td')[2],['Focus Exercises提供四周重点动作周期，按表现调整重量次数，展示个人纪录及估算力量变化。不是体型变化测量。',focus])
fill(rs[2].findall('td')[1],['教练周计划与跟练；Ascend面向沙漏体型，Era、Evolve强调臀部训练。',lad])
fill(rs[3].findall('td')[1],['免费计划库中已有16周Silver Era Aesthetics倒三角目标计划，面向中高经验用户；专项名称本身不是收费壁垒。',boost])
t.find('tbody').append(row(['RP Hypertrophy',['选择重点肌群生成周期计划，包含部位专项模板。',rp],['根据泵感、酸痛及训练负担调整后续组数、重量和次数；属于用户反馈驱动的训练调整，不是直接测量肌肉增长。',adapt],['官网训练App月付$34.99；查阅页面年付$299.99方案包含Diet Coach，套餐不可直接等同比较。',rp]]))
upd(t.attrib['id'],clean(t))
upd('doxcnNVTT2tJ3MQPvuDMTxSsvVf',p('<b>市场机会判断：</b>专项计划和反馈调整已有直接竞品，不能作为独有卖点；用户提出的“看懂阶段进展、知道为什么调整”是可争取的体验机会。'+o('该机会尚无代表性规模或独立付费证据。')))
t=next(t for t in body.findall('table') if t.get('id')=='doxcnJPLAeKEKYvlAIxtITsE5Fg')
rs=t.find('tbody').findall('tr')
fill(rs[2].findall('td')[0],['围绕目标解释阶段进展'])
fill(rs[2].findall('td')[1],['倒三角用户询问重点与距离目标多远；RP用户希望跨周期解释进展，另有用户不知道怎样填写反馈。',goal+'<br/>'+review+'<br/>'+confused])
fill(rs[2].findall('td')[2],['RP已有反馈驱动调整；Fitbod已有周期表现统计。不能把“有反馈”当作空白。',adapt+'<br/>'+focus])
fill(rs[2].findall('td')[3],['候选优势是解释清楚练得怎样、下一步为何调整；不做肌群训练痕迹热力图，不把力量变化包装成倒三角完成度。',o('需求请求不是购买证据，尚不能证明额外付费或改善转化。')])
t.find('tbody').insert(2,row(['目标明确的专项服务',['RP用户自述为专项训练及组数调整购买年订阅。',buy],['RP直接竞争；Boostcamp已有免费倒三角计划。',rp+'<br/>'+boost],'专项目标可作为购买入口，持续安排与调整提供收费价值；只有计划名称或动作清单，难以对抗免费替代。']))
upd(t.attrib['id'],clean(t))
upd('doxcnaKnzrBQTbQpSYoby8FETVb',p('<b>竞争力判断：</b>候选方向是把专项目标、教练安排、阶段解释和后续调整连成清楚的服务；激励围绕真实完成与进步，而非额外展示图形。'+o('现有资料证明部分需求和购买存在，未证明我方优于竞品、专项细分足够大，或阶段解释能独立收费。')))
upd('doxcnZrknQCrHVKlXoVzUC89Lve',p(
'<b>专项付费依据：</b>2026年1月，TheRenaissanceM4n自述训练约两年后购买RP年订阅，当前周期重点是二头肌和前臂；他希望解决何时加组、何时加重量或次数的判断负担。折扣和长期关注RP内容也促成购买。'+buy,
'<b>尚未构成购买证据的需求：</b>倒三角用户询问练哪里与离目标多远；RP用户要求跨周期进展总结。两者支持目标反馈需求，但没有证明愿意为该反馈单独付费。'+goal+'<br/>'+review,
'<b>续费与替代：</b>较早RP讨论中既有人认可进阶服务，也有人一年后转向Hevy，认为价格与价值不匹配。历史反馈不能直接当作2026年产品缺陷；它提示持续收费不能只重复交付固定计划。'+negative,
o('本轮找到专项增肌安排与调整的购买自述，未找到明确为“倒三角进展反馈”付款的直接证据；不得把整款App的购买归因于某一个功能。')))
upd('doxcnoduIpSUZlGuIA8LRKX7zOe',p(o('各产品同口径的美国付费转化、续费、获客成本与利润未取得可靠公开数据；现有资料不能给出商业表现排名，也不能确定市场最优价格。')))
upd('doxcnABJIVnw2Wv6y9FIuiOEKqe','<h2>用户案例（公开讨论，非代表性调查）</h2>'+p('专项训练购买与需求：'+buy+'<br/>'+goal,'反馈解释与付费反例：'+review+'<br/>'+confused+'<br/>'+negative))
# Existing QA: same questions and count; revise answers and explanation cells only.
q=E.fromstring(json.load(open('/tmp/special-qa.json'))['data']['document']['content']);t=q.find('table');old=t.attrib['id'];rs=t.find('tbody').findall('tr');assert len(rs)==18
changes={
11:('除开练和现场调整，还要看用户选定体型目标、完成一个训练阶段、决定下一阶段怎样练的场景。',[
'目标入口：倒三角用户会同时问“练哪里”和“距离目标多远”，不只是找动作清单。',goal,
'阶段结束：RP用户希望汇总多个周期的表现与恢复数据，了解进展与调整方向。新手与已有基础者都可选择目标，但不能直接使用同样难度的专项安排。',review]),
12:('已有购买依据支持用户为专项训练安排和调整判断付费；阶段进展解释有需求，但尚未证明可单独收费。',[
'2026年1月，训练约两年的RP用户自述购买年订阅，目标是本周期重点练手臂，同时希望有人判断何时加组、加重量或次数。',
'年费折扣与长期关注RP也促成购买，不能把成交完全归因于专项功能。',buy,
o('倒三角进展反馈本身尚无直接成交证据。')]),
13:('专项训练直接竞争者应加入RP Hypertrophy；LADDER、Fitbod已有相关指导与反馈，Boostcamp提供免费专项替代。',[
'RP：重点肌群周期计划＋根据反馈调整后续训练。',rp+'<br/>'+adapt,
'LADDER：沙漏体型、臀部等目标训练组；Fitbod：四周重点动作与表现统计。',lad+'<br/>'+focus,
'Boostcamp：免费16周倒三角目标计划，说明仅出售同类动作清单缺少优势。',boost]),
14:('可争取的是让用户看懂阶段进展与调整理由，而不是再做一套“专项计划＋反馈”功能。',[
'RP用户明确要求跨周期进展解释，也有人不理解怎样填写反馈；这是具体的理解与使用障碍。',review+'<br/>'+confused,
'RP已有自动调整，Fitbod已有周期表现统计。需求帖不证明当前所有竞品都未解决，更不等于市场空白。',o('尚缺问题覆盖面与独立付费数据。')]),
15:('候选购买理由是：围绕我的目标安排训练，并清楚解释进展与下一步；只有实际做得更好，才能形成切换理由。',[
'针对倒三角等目标，将计划执行、可核实的训练表现与后续安排说明清楚，不只展示“练过哪个肌群”。',
'训练进步和外形变化分开呈现；不做肌群训练痕迹热力图，不编造倒三角完成度。',
'教练安排与激励仍是服务方向，但专业安排、可理解的反馈和持续交付才是比较重点。',o('未实测证明我方优于RP、LADDER或Fitbod，不能写成既有优势。')]),
16:('收费重点是专项安排与持续调整，续费价值来自新的阶段指导；单独一套专项计划面临免费替代。',[
'实际购买案例支持整套指导服务有人付钱；Boostcamp的免费倒三角计划限制了固定内容包的议价空间。',buy+'<br/>'+boost,
'RP官网训练App月付$34.99，展示的$299.99年付方案含Diet Coach；服务与套餐不同，不能直接照搬为我方价格。',rp,
o('阶段总结的额外付费价值、我方成交与续费仍未确认。')]),
18:('同时服务刚入门者和已有基础但仍需指导者，以明确目标吸引购买，以教练安排、清楚反馈和持续调整交付价值。',[
'两类目标用户不设主次；本次专项购买案例来自已有训练经验者，不据此宣称新手具有相同购买动机。',
'专项训练已有竞争，阶段解释存在需求线索；激励围绕真实训练进展，不恢复热力图。',
o('当前成立的是服务品类和个案购买，不是我方竞争优势或规模化盈利。')])}
for n,(ans,details) in changes.items():
 cells=rs[n-1].findall('td');fill(cells[1],[ans]);fill(cells[2],details)
upd(old,clean(t))
print('Integrated evidence; 18 existing questions retained unchanged.')
