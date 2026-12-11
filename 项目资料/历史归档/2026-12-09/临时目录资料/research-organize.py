import json,subprocess
B='OKQXbovnZafOGisOkMGcQWc0nJf'
def call(cmd,**kw):
 a=['lark-cli','base',cmd,'--base-token',B,'--as','user']
 for k,v in kw.items():a+=['--'+k.replace('_','-'),json.dumps(v,ensure_ascii=False) if isinstance(v,(dict,list)) else str(v)]
 r=subprocess.run(a,capture_output=True,text=True,check=True);x=json.loads(r.stdout);assert x['ok'];return x.get('data')
for t in ['tblOceasUQrYjCsY','tbl8iuWW5AVaxrRd','tblz2FlLQ4KvFeLB','tbl0f5ABbvcsBirz','blkzzbVys34BlZhQ']:
 call('+base-block-move',block_id=t,parent_id='bflomfftVgMWbBXh')
call('+table-update',table_id='tbl0Kwot7B1rXVUc',name='07 跨竞品结论与投放需求')
x=json.load(open('/tmp/research-guide-current.json'))['data'];updates={}
changes={
'从哪里开始':('先选Fitbod、Hevy、LADDER或Boostcamp表，再切换App Store、Reddit、Meta、Instagram、TikTok、YouTube、官网与App、Google平台视图。所有平台视图共用本竞品数据。','竞品是一级入口，平台是二级视图；不用跨资料类型表拼接一个竞品。'),
'一行代表什么':('记录性质分为采集清单、实际样本、复查快照。每家预设8条待采集清单；真实内容另新增一行并标实际样本，同一平台可以有很多行。','清单不是样本，不能计入研究样本数；用平台ID或原链接去重。'),
'快速填哪些列':('先填标题、记录性质、平台、进度、原链接、采集时间、原文与中文摘要。展开记录填写用户反馈、广告、价格和路径等详细字段；不适用项留空。','本平台视图新增记录时核对平台标签，确保归类正确。'),
'怎样复查':('在对应竞品表新增一行，记录性质选复查快照，填写平台和关联原样本ID/链接；记录观察时间、可见状态、指标原值及变化。','不覆盖旧样本或旧快照；同一广告可有多次观察。'),
'怎样形成汇报':('在07跨竞品结论与投放需求写观察事实、假设、产品能力核对与测试需求；通过各竞品证据关联引用样本。清单和未核对内容不作为事实依据。','先按竞品看全貌，再跨竞品找共性；样本数需排除采集清单。'),
'与产品知识卡片的关系':('原始证据保留在各竞品表，经核验的结论汇总到07，再用于产品知识卡片。备用文件夹保留原按资料类型模板，日常无需重复填写。','方法论：https://my.feishu.cn/wiki/MhVawGEvlim5mDkXiCecAk1Bnhd')}
for rid,vals in zip(x['record_id_list'],x['data']):
 r=dict(zip(x['fields'],vals))
 if r['事项'] in changes:
  a,b=changes[r['事项']];updates[rid]={'怎么填写':a,'完成标准':b}
call('+record-batch-update',table_id='tblznGhb2eNvhcm7',json={'update_records':updates})
print('Moved previous templates into backup folder and updated guidance')
