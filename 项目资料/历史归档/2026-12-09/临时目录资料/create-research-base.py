import subprocess,json
from pathlib import Path
B='OKQXbovnZafOGisOkMGcQWc0nJf';result={}
def call(cmd,**kw):
 args=['lark-cli','base',cmd,'--base-token',B,'--as','user']
 for k,v in kw.items(): args+=['--'+k.replace('_','-'),json.dumps(v,ensure_ascii=False) if isinstance(v,(dict,list)) else str(v)]
 r=subprocess.run(args,capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stderr)
 x=json.loads(r.stdout);assert x.get('ok'),x
 return x['data']
def text(n,desc=None):
 d={'name':n,'type':'text'}
 if desc:d['description']=desc
 return d
def texts(*ns):return [text(n) for n in ns]
def sel(n,opts):return {'name':n,'type':'select','options':[{'name':s} for s in opts.split('|')]}
def date(n):return {'name':n,'type':'datetime','style':{'format':'yyyy-MM-dd'}}
def num(n):return {'name':n,'type':'number','style':{'type':'plain','precision':0},'description':'未显示或未采集时留空；只有明确为零才填0。'}
def rel(n,key):return {'name':n,'type':'link','link_table':result[key]['id']}
def create(key,name,fields,records=None,gallery=False):
 kw={'name':name,'fields':fields}
 if gallery:kw['view']={'name':'卡片浏览','type':'gallery'}
 d=call('+table-create',**kw);t=d['table'];result[key]={'id':t['id'],'name':name,'views':d.get('views',[]),'default_view':t['views'][0]['id']}
 call('+field-list',table_id=t['id'])
 if records:call('+record-batch-create',table_id=t['id'],json={'create_records':records})
 Path('/tmp/research-base-tables.json').write_text(json.dumps(result,ensure_ascii=False));print('Created '+name,flush=True)
platform=lambda:sel('平台','App Store|Reddit|Meta广告资料库|Instagram|TikTok|TikTok Creative Center|YouTube|Google广告透明度中心|Google Trends|竞品官网|实际App|其他')
status=lambda:sel('采集状态','待采集|已采集待核对|已核对|无法访问|需补充')
owner=lambda:text('采集人','填写实际采集人，不预先分配任务。')
create('guide','00 使用说明',texts('事项','怎么填写','完成标准'),[
{'事项':'从哪里开始','怎么填写':'先在01确定竞品、国家、时间窗口与调研问题，再采集02用户证据、03素材、04转化路径；05保留每次复查，06汇总成投放需求。','完成标准':'首批4个竞品仅为待调研名单，不代表已采集。'},
{'事项':'一行代表什么','怎么填写':'02一条原评论/讨论证据；03一条可识别广告或内容；04同一版本的一条体验路径；05一次观察快照；06一个有依据的发现或测试需求。','完成标准':'同一内容用平台ID或原链接去重。'},
{'事项':'快速填哪些列','怎么填写':'先填标题、竞品关联、平台、原链接、日期、原文/画面、事实和状态；详细标签核对后再补。','完成标准':'不为填满而猜测用户属性或效果。'},
{'事项':'未知怎么填','怎么填写':'数字和日期未知留空；在缺失说明中写不可见、未采集或无法访问。文字可写未知。','完成标准':'空值不等于0；国家、年龄与定向不能由画面推断。'},
{'事项':'时间与版本','怎么填写':'区分原内容发布日期、平台显示广告开始日、自己首次/最近观察日。研究窗口填写所查内容时间范围。','完成标准':'价格带币种、周期、国家及采集日期；评论尽量记录App版本。'},
{'事项':'证据保存','怎么填写':'原链接和短摘录必留；截图/录屏可上传附件。用户原文与中文摘要分开。只收调研所需公开信息。','完成标准':'任何结论都能打开对应证据；不可见内容标未读取。'},
{'事项':'推广和效果判断','怎么填写':'自然内容、确认广告、确认商业合作、疑似推广、无法判断分开。平台排名或区间按原文记录。','完成标准':'广告长期可见不等于盈利；不能从点赞推算花费、转化率或收入。'},
{'事项':'怎样复查','怎么填写':'03保存素材主记录；每次复查在05新建一行，关联原素材，记录时间、状态和可见指标。','完成标准':'不覆盖旧快照；下架或找不到仅记本次观察结果。'},
{'事项':'怎样形成汇报','怎么填写':'06先写观察事实，再写推测；关联02/03/04的证据，核对产品能否兑现，最后填目标、人群、卖点、素材、路径和指标。','完成标准':'事实、假设、拟测试需求分开；预算周期由产品和运营对齐。'},
{'事项':'与产品知识卡片的关系','怎么填写':'原始样本留在本表；经核验的产品结论可链接回产品知识卡片。方法论：https://my.feishu.cn/wiki/MhVawGEvlim5mDkXiCecAk1Bnhd','完成标准':'不要把未验证的样本判断写成产品已确认能力。'}])
create('competitors','01 竞品与采集计划',[
text('竞品名称'),sel('对象类型','直接竞品|替代方案|获客参考'),sel('调研进度','待调研|采集中|待核对|本轮完成'),*texts('本轮研究问题','国家与语言','采样时间窗口','计划采集平台','官网/商店/账号入口','目标用户原文','主推产品与卖点','价格/币种/周期/条件','免费与付费边界','版本与证据说明'),date('最近核对日期'),owner()],
[{'竞品名称':n,'对象类型':'直接竞品','调研进度':'待调研','国家与语言':'计划：美国／英语；实际页面地区采集时核对。','本轮研究问题':q,'计划采集平台':'App Store、Reddit、Meta广告资料库、官网与实际App；其他按可获取情况补充。','版本与证据说明':'仅预设待调研对象，尚未采集；不是竞争能力结论。'} for n,q in [('Fitbod','用户为何选择或放弃推荐训练计划？广告如何证明计划适合用户？'),('Hevy','用户为何选择训练记录工具？愿意为哪些能力付费？'),('LADDER','教练计划如何建立信任？广告到首次训练如何衔接？'),('Boostcamp','免费计划与付费能力如何区分？用户如何选择合适计划？')]])
create('users','02 用户需求证据',[
text('证据标题'),rel('关联竞品','competitors'),platform(),status(),*texts('原始链接/内容ID','用户原文短摘录','中文摘要','本人明确的背景','触发场景','当前解决办法','不满意的具体问题','满意/留下的原因'),sel('用户行为','已付费|已取消|已降级|计划取消|考虑购买|询问比较|继续使用|未明确'),*texts('行为依据','替代去向','国家/年龄/版本及依据'),date('内容发布日期'),date('采集日期'),*texts('搜索词与排序方式','采样时间窗口','观察事实','推测与待验证问题','缺失信息说明'),{'name':'截图与附件','type':'attachment'},owner()])
create('ads','03 广告与内容素材',[
text('素材标题'),rel('关联竞品','competitors'),platform(),sel('推广性质','确认广告|确认商业合作|疑似推广|普通内容未见推广证据|无法判断'),status(),*texts('广告主/账号','原始链接','平台广告或内容ID','素材方向/去重说明','搜索词与筛选条件','查询国家与语言','推广证据说明','表达面向的人群','使用场景与痛点','开头文案/画面','核心卖点与承诺','信任证明'),sel('素材形式','真人口播|体验分享|App录屏|训练演示|图片|轮播|混合|其他'),num('视频秒数'),*texts('行动引导','优惠及限制','跳转链接'),date('内容发布日期'),date('平台显示开始日期'),date('首次采集日期'),date('最近观察日期'),*texts('可借鉴点','产品能否兑现','缺失信息说明'),{'name':'截图与录屏','type':'attachment'},owner()],gallery=True)
create('paths','04 点击后与产品体验',[
text('路径名称'),rel('关联竞品','competitors'),rel('关联广告/内容','ads'),status(),*texts('入口链接','入口类型','国家/语言/设备/App版本'),date('体验日期'),*texts('逐步路径记录','广告承诺','落地页首屏信息','商店介绍与截图','引导问题与必填项','登录与权限门槛','免费体验边界','付费墙出现时机','价格/币种/订阅周期','试用与取消条件','到首次价值的步骤','卡点与中断原因','承诺与体验是否一致','实际已访问范围','未访问与缺失说明'),{'name':'关键页面与录屏','type':'attachment'},owner()])
create('snapshots','05 素材观察快照',[
text('观察标题'),rel('关联素材','ads'),{'name':'观察时间','type':'datetime','style':{'format':'yyyy-MM-dd HH:mm'}},sel('本次观察状态','显示活跃|显示停止|内容可访问|本次未找到|无法访问|平台未显示'),*texts('观察国家/筛选/排序','证据链接'),num('可见播放量'),num('可见点赞数'),num('可见评论数'),num('可见收藏数'),num('可见分享数'),*texts('平台其他指标原文','指标是绝对数/区间/相对值','评论中的购买意图','与上次相比的变化','缺失或不可比说明'),{'name':'本次截图','type':'attachment'},owner()])
create('findings','06 发现与投放需求',[
text('发现/需求标题'),sel('所属方向','产品调研|运营投放|功能交互'),sel('结论状态','待分析|观察事实已核对|假设待验证|需求待对齐|准备测试|测试中|结果待复核|已复盘'),rel('关联竞品','competitors'),rel('用户证据','users'),rel('素材证据','ads'),rel('路径证据','paths'),*texts('样本范围与数量','观察事实','解释与假设','反例和证据限制','产品能力核对','本轮业务目标','目标人群与场景','测试卖点A/B','需要的素材与证明','权益/价格/适用条件','承接页面与用户动作','主要指标定义','过程指标与来源识别','建议渠道及依据','预算/周期/目标值','继续调整停止标准','上线条件与待补事项','实际结果与下一步'),text('产品/运营协作人'),date('计划复盘日期'),{'name':'汇报重点','type':'checkbox'}],gallery=True)
print('All schemas created',flush=True)
