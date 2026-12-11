import subprocess,json
from pathlib import Path
B='OKQXbovnZafOGisOkMGcQWc0nJf';out={}
def call(cmd,**kw):
 a=['lark-cli','base',cmd,'--base-token',B,'--as','user']
 for k,v in kw.items():a+=['--'+k.replace('_','-'),json.dumps(v,ensure_ascii=False) if isinstance(v,(dict,list)) else str(v)]
 r=subprocess.run(a,capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stderr)
 x=json.loads(r.stdout);assert x.get('ok'),x;return x.get('data') or {}
def txt(n,d=None):
 x={'name':n,'type':'text'}
 if d:x['description']=d
 return x
def sel(n,opts):return {'name':n,'type':'select','options':[{'name':v} for v in opts]}
P=[('App Store','优先','市场与评价','记录美区商店定位、截图、版本、价格与订阅条件；采集近期好中差评，区分付费、取消与计划取消。','商店链接与截图、原评短摘录、日期、地区/版本、需求、满意点和退出原因。'),('Reddit','优先','用户讨论','搜索品牌评价、竞品比较、订阅取消及回归训练场景；同时保留正面反馈和反例。','讨论链接、本人明确背景、原话、触发场景、当前方案、行为证据和替代去向。'),('Meta广告资料库','优先','付费广告','按美国市场搜索品牌与广告主；查看不同素材方向及点击后页面。','广告ID、开始日期、状态、原文与画面、人群表达、卖点、证明、行动引导、落地链接。'),('Instagram','补充','账号与合作','查看官方账号、近期普通内容和热门内容；商业合作按可见标识记录。','账号、内容链接、发布日期、形式、开头、主题、合作标识、互动快照和评论顾虑。'),('TikTok','补充','短视频与广告','分别记录TikTok账号内容与Creative Center Top Ads；明确实际采集入口，不能把精选广告当完整投放清单。','视频链接、入口、秒数、开头、卖点、演示、行动引导、推广证据；平台指标原样保存。'),('YouTube','补充','长短视频与评论','区分官方演示、达人测评、Shorts和可确认广告，查看讲解过程与评论中的购买问题。','视频链接、作者类型、日期、时长、章节/时间点、优缺点、付费披露、可见播放与评论。'),('官网与实际App','优先','点击后体验','从推广入口走到商店、引导、免费体验或付费墙；仅记录实际访问的步骤。','地区/设备/版本、步骤截图、承诺、登录门槛、试用、价格币种周期、首次价值、卡点及未访问环节。'),('Google搜索与广告','补充','搜索需求与广告','区分Google广告透明度中心、搜索结果与Google Trends；记录广告来源或同地区同窗口的需求趋势。','关键词/广告主、入口链接、地区、日期窗口、广告创意、跳转页；Trends按相对指数记录，不当搜索人数。')]
fields=[txt('标题'),sel('记录性质',['采集清单','实际样本','复查快照']),sel('平台',[x[0] for x in P]),sel('优先级',['优先','补充']),sel('进度',['待采集','采集中','待核对','已核对','无法访问','需补充']),txt('这次要收集什么'),txt('需要保留的证据'),txt('实际采集入口'),txt('原始链接'),txt('平台内容或广告ID'),txt('关联原样本ID/链接','复查时填写，新增一行保留历史，不覆盖原采集。'),txt('账号/广告主/作者类型'),txt('国家/语言/设备/版本'),txt('搜索词/排序/筛选/采样窗口'),{'name':'发布日期','type':'datetime','style':{'format':'yyyy-MM-dd'}},{'name':'广告显示开始日期','type':'datetime','style':{'format':'yyyy-MM-dd'}},{'name':'采集或复查时间','type':'datetime','style':{'format':'yyyy-MM-dd HH:mm'}},sel('内容性质',['用户评价/讨论','官方普通内容','确认广告','确认商业合作','疑似推广','无法判断','商店/产品体验','搜索趋势']),txt('推广性质判断依据'),txt('原文短摘录/画面描述'),txt('中文摘要'),txt('用户背景与需求场景'),txt('满意点/不满点/购买顾虑'),txt('付费取消等行为与证据'),txt('替代方案与去向'),txt('开头与核心卖点'),txt('信任证明与素材形式'),txt('行动引导与优惠条件'),txt('落地链接与逐步路径'),txt('价格/币种/周期/试用条件'),txt('公开指标原始值','写明播放、点赞、评论等名称、数值及观察时间；平台区间和相对排名原样记录。未知写不可见，不填0。'),txt('本次可见状态与变化'),txt('观察事实'),txt('推测与待验证问题'),txt('Liftbod可借鉴与能力核对'),txt('缺失信息与未访问环节'),{'name':'截图与录屏','type':'attachment'},txt('采集人'),{'name':'汇报重点','type':'checkbox'}]
for index,brand in enumerate(['Fitbod','Hevy','LADDER','Boostcamp'],2):
 d=call('+table-create',name=f'{index:02d} {brand}｜分平台调研',fields=fields,view=[{'name':f'{i+1:02d} {p[0]}','type':'grid'} for i,p in enumerate(P)])
 t=d['table']['id'];views=d['views'];default=d['table']['views'][0]['id'];out[brand]={'id':t,'default':default,'views':views}
 Path('/tmp/research-competitor-tables.json').write_text(json.dumps(out,ensure_ascii=False))
 call('+field-list',table_id=t)
 rows=[{'标题':f'待采集｜{brand}｜{p[0]}','记录性质':'采集清单','平台':p[0],'优先级':p[1],'进度':'待采集','这次要收集什么':p[3],'需要保留的证据':p[4],'缺失信息与未访问环节':'这是待执行采集清单，不是已采集样本或研究结论。实际入口、账号与数据采集时核验。'} for p in P]
 call('+record-batch-create',table_id=t,json={'create_records':rows})
 cols=['标题','记录性质','平台','优先级','进度','这次要收集什么','需要保留的证据','中文摘要','原始链接','采集或复查时间']
 call('+view-get-visible-fields',table_id=t,view_id=default)
 call('+view-set-visible-fields',table_id=t,view_id=default,json={'visible_fields':cols})
 call('+view-get-group',table_id=t,view_id=default)
 call('+view-set-group',table_id=t,view_id=default,json={'group_config':[{'field':'平台','desc':False}]})
 for v,p in zip(views,P):
  call('+view-get-filter',table_id=t,view_id=v['id'])
  call('+view-set-filter',table_id=t,view_id=v['id'],json={'logic':'and','conditions':[['平台','intersects',[p[0]]]]})
  call('+view-get-visible-fields',table_id=t,view_id=v['id'])
  call('+view-set-visible-fields',table_id=t,view_id=v['id'],json={'visible_fields':cols})
 print('Ready '+brand,flush=True)
print('Competitor tables ready',flush=True)
