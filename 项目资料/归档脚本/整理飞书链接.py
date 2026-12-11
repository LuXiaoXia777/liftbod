from pathlib import Path
import json,subprocess,concurrent.futures
root=Path(__file__).resolve().parents[2];links=json.loads((root/'项目资料/飞书链接来源.json').read_text());links['https://my.feishu.cn/wiki/CyphwyobyixymqkCdW1c9egSnuc']=['投放调研文件夹']
def resolve(u):
 r=subprocess.run(['lark-cli','wiki','+node-get','--node-token',u,'--as','user'],capture_output=True,text=True)
 try:
  j=json.loads(r.stdout)
  if j.get('ok'):return u,{'title':j['data'].get('title','未命名'),'status':'已核对','obj_type':j['data'].get('obj_type')}
 except Exception:pass
 return u,{'title':'历史引用','status':'当前未解析，可能已删除或无权限'}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:info=dict(pool.map(resolve,links))
(root/'项目资料/飞书链接核对.json').write_text(json.dumps(info,ensure_ascii=False,indent=2))
lines=['# 飞书文档与表格链接','', '核对日期：2026-12-09。在线内容以飞书当前版本为准，本地快照用于离线查阅。历史引用不代表仍应继续编辑。','', '| 文档／表格 | 链接 | 当前状态 |','|---|---|---|']
for u,i in info.items():lines.append('| '+i['title']+' | [打开飞书]('+u+') | '+i['status']+' |')
lines+=['','本地快照：[2026-12-09](飞书快照/2026-12-09/)。','所有链接对应的本地来源文件见[飞书链接来源.json](飞书链接来源.json)。未解析的链接保留作追溯，不重新创建同名文档。']
(root/'项目资料/飞书文档链接.md').write_text('\n'.join(lines))
print(json.dumps(info,ensure_ascii=False,indent=2))
