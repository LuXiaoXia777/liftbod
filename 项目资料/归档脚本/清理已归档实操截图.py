from pathlib import Path
import json,shutil,hashlib,uuid
R=Path(__file__).resolve().parents[2];O=R/'项目资料/清理核查'
v=json.loads((O/'实操截图上传验收.json').read_text());assert v['verified'] and v['count']==139
items=json.loads((O/'实操截图上传清单.json').read_text());assert len(items)==139 and all(x.get('token') for x in items)
trash=Path.home()/'.Trash'/('健身app-已归档实操截图-2026-12-09-'+uuid.uuid4().hex[:6]);done=[]
for i in items:
 p=R/i['path'];assert hashlib.sha256(p.read_bytes()).hexdigest()==i['sha256']
 d=trash/i['path'];d.parent.mkdir(parents=True,exist_ok=True);shutil.move(str(p),str(d));done.append(dict(i,bytes=d.stat().st_size,url=v['url']+'&range=D'+str(i['row'])))
(O/'实操截图本地清理.json').write_text(json.dumps({'trash':str(trash),'files':done},ensure_ascii=False,indent=2))
bydir={}
for i in done:bydir.setdefault(str(Path(i['path']).parent),[]).append(i)
for dirname,rows in bydir.items():
 p=R/dirname/'图片查看位置.md'
 s=p.read_text() if p.exists() else '# 图片已保存在飞书\n'
 s+='\n\n## 补充归档（2026-12-09）\n\n| 原文件名 | 线上原图 |\n|---|---|\n'
 for i in rows:s+='| '+Path(i['path']).name+' | [点击查看]('+i['url']+') |\n'
 p.write_text(s)
p=R/'项目资料/飞书文档链接.md';s=p.read_text();s+='\n\n实操截图补充归档：[139张剩余截图与预览]('+v['url']+')。上传后已逐项回读核对图片token与文件名，本地副本已移至废纸篓。\n';p.write_text(s)
p=R/'项目资料/清理核查/清理结果.md';s=p.read_text();s+='\n\n## 后续清理\n\n按用户要求追加清理视频分析文件317个（约305MiB）；139张剩余实操截图已补存至[飞书归档Sheet]('+v['url']+')，回读验证后移除本地副本。原始视频链接与文字拆解保留。详见同目录的“视频分析文件清理.json”和“实操截图本地清理.json”。\n';p.write_text(s)
assert not any(p.is_file() and p.suffix.lower() in ['.png','.jpg','.jpeg'] for p in (R/'实操截图').rglob('*'))
print('Verified screenshot archive and removed',len(done),'local files;',round(sum(x['bytes'] for x in done)/1048576,2),'MiB')
