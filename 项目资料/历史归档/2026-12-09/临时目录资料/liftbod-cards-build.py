import json,subprocess
from pathlib import Path
B='BrxUbw8qAapYTtspp0McRLg3n5c'
def call(args):
 r=subprocess.run(['lark-cli','base',*args,'--as','user'],capture_output=True,text=True)
 if r.returncode: raise RuntimeError(r.stderr)
 x=json.loads(r.stdout); assert x.get('ok'),x
 return x['data']
fields=[{'name':'问题','type':'text'},{'name':'一句话回答','type':'text'}, {'name':'大标签','type':'select','options':[{'name':n,'hue':c} for n,c in [('产品调研','Blue'),('运营投放','Orange'),('功能交互','Purple')]]}, {'name':'主题','type':'text'}, {'name':'信息状态','type':'select','options':[{'name':n,'hue':c} for n,c in [('文档已明确','Green'),('方案待验证','Blue'),('规则待确认','Yellow'),('信息待补充','Gray'),('版本需对齐','Red')]],'description':'文档已明确仅代表需求有依据，不代表已开发、上线或验证有效。'}, {'name':'展开说明','type':'text'},{'name':'依据链接','type':'text'}, {'name':'来源章节','type':'text'}, {'name':'后续要确认什么','type':'text'}, {'name':'建议协作方','type':'text'}, {'name':'汇报重点','type':'checkbox'}, {'name':'排序','type':'number','style':{'type':'plain','precision':0}}, {'name':'资料核对日期','type':'text'}, {'name':'最近编辑','type':'updated_at'}]
views=[{'name':'01 知识卡片','type':'gallery'},{'name':'02 按大标签看','type':'kanban'},{'name':'03 汇报速览','type':'grid'},{'name':'04 待补充与待确认','type':'grid'},{'name':'05 全部问答与依据','type':'grid'}]
d=call(['+table-create','--base-token',B,'--name','产品知识问答','--fields',json.dumps(fields,ensure_ascii=False),'--view',json.dumps(views,ensure_ascii=False)])
Path('/tmp/liftbod-cards-table.json').write_text(json.dumps(d,ensure_ascii=False)); print(json.dumps(d,ensure_ascii=False))
