import json,subprocess
from pathlib import Path
B='OKQXbovnZafOGisOkMGcQWc0nJf';tables=json.load(open('/tmp/research-base-tables.json'))
def call(cmd,table=None,view=None,payload=None,extra=[]):
 a=['lark-cli','base',cmd,'--base-token',B,'--as','user']
 if table:a+=['--table-id',table]
 if view:a+=['--view-id',view]
 if payload is not None:a+=['--json',json.dumps(payload,ensure_ascii=False)]
 a+=extra;r=subprocess.run(a,capture_output=True,text=True)
 if r.returncode:raise RuntimeError(r.stderr)
 x=json.loads(r.stdout);assert x['ok'],x;return x['data']
short={
'competitors':['竞品名称','对象类型','调研进度','本轮研究问题','国家与语言','采样时间窗口','计划采集平台','官网/商店/账号入口','最近核对日期','采集人'],
'users':['证据标题','关联竞品','平台','采集状态','原始链接/内容ID','中文摘要','触发场景','不满意的具体问题','用户行为','采集日期'],
'ads':['素材标题','关联竞品','平台','推广性质','采集状态','原始链接','开头文案/画面','核心卖点与承诺','素材形式','最近观察日期'],
'paths':['路径名称','关联竞品','关联广告/内容','采集状态','入口链接','体验日期','逐步路径记录','卡点与中断原因','实际已访问范围'],
'snapshots':['观察标题','关联素材','观察时间','本次观察状态','可见播放量','可见点赞数','可见评论数','平台其他指标原文','与上次相比的变化'],
'findings':['发现/需求标题','所属方向','结论状态','关联竞品','观察事实','解释与假设','本轮业务目标','测试卖点A/B','上线条件与待补事项','汇报重点']}
for k,cols in short.items():
 t=tables[k];v=t['default_view']
 call('+view-get-visible-fields',t['id'],v)
 call('+view-set-visible-fields',t['id'],v,{'visible_fields':cols})
 if t['views']:
  v=t['views'][0]['id']; call('+view-get-visible-fields',t['id'],v)
  card=['素材标题','关联竞品','平台','推广性质','核心卖点与承诺','采集状态'] if k=='ads' else ['发现/需求标题','所属方向','结论状态','观察事实','测试卖点A/B']
  call('+view-set-visible-fields',t['id'],v,{'visible_fields':card})
 print('Configured '+t['name'],flush=True)
# Remove only the empty automatically generated table in this newly created Base.
d=call('+record-list','tblO4SHryJ5AmgvN',extra=['--format','json','--limit','200'])
assert not d['has_more'] and all(all(v is None for v in row) for row in d['data'])
call('+table-delete','tblO4SHryJ5AmgvN',extra=['--yes'])
# Validate all table contents and relationship targets.
summary={}
for k,t in tables.items():
 d=call('+record-list',t['id'],extra=['--format','json','--limit','200'])
 expected=10 if k=='guide' else 4 if k=='competitors' else 0
 assert not d['has_more'] and len(d['data'])==expected,(k,d)
 fs=call('+field-list',t['id'])['fields']
 summary[k]={'records':expected,'fields':len(fs),'links':[f for f in fs if f['type']=='link']}
Path('/tmp/research-base-validation.json').write_text(json.dumps(summary,ensure_ascii=False))
print(json.dumps({'verified':True,'tables':len(tables),'guide_rows':10,'planned_competitors':4,'research_samples':0},ensure_ascii=False),flush=True)
