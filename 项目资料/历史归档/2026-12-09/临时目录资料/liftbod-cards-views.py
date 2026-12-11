import json,subprocess
from pathlib import Path
B='BrxUbw8qAapYTtspp0McRLg3n5c';T='tblWyWYiT4Gbb1kA'
def run(cmd,v=None,payload=None):
 args=['lark-cli','base',cmd,'--base-token',B,'--table-id',T,'--as','user']
 if v:args+=['--view-id',v]
 if payload is not None:args+=['--json',json.dumps(payload,ensure_ascii=False)]
 r=subprocess.run(args,capture_output=True,text=True)
 if r.returncode: raise RuntimeError(r.stderr)
 x=json.loads(r.stdout);assert x['ok'],x
 return x['data']
vs=json.load(open('/tmp/liftbod-cards-table.json'))['views']
for v in vs:
 vid=v['id']; n=v['name']
 run('+view-get-visible-fields',vid)
 visible=['问题','一句话回答','大标签','信息状态']
 if n.startswith('03'):visible+=['后续要确认什么']
 if n.startswith('04'):visible+=['主题','后续要确认什么','建议协作方','依据链接']
 if n.startswith('05'):visible+=['主题','展开说明','依据链接','来源章节','后续要确认什么','建议协作方','汇报重点','排序','资料核对日期','最近编辑']
 run('+view-set-visible-fields',vid,{'visible_fields':visible})
 run('+view-get-sort',vid)
 run('+view-set-sort',vid,{'sort_config':[{'field':'排序','desc':False}]})
 if v['type'] in ['grid','kanban']:
  run('+view-get-group',vid)
  run('+view-set-group',vid,{'group_config':[{'field':'大标签','desc':False}]})
 if n.startswith(('03','04')):
  run('+view-get-filter',vid)
  cond=[['汇报重点','==',True]] if n.startswith('03') else [['信息状态','intersects',['方案待验证','规则待确认','信息待补充','版本需对齐']]]
  run('+view-set-filter',vid,{'logic':'and','conditions':cond})
 print('Configured '+n,flush=True)
Path('/tmp/liftbod-cards-views-done').write_text('ok')
