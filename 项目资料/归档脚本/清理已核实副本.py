from pathlib import Path
import json,hashlib,shutil,uuid
R=Path(__file__).resolve().parents[2];O=R/'项目资料/清理核查'
rs=json.loads((O/'线上图片比对结果.json').read_text());assert len(rs)==392
files={}
for r in rs:
 for f in r.get('local_matches',[]):
  p=R/f;assert p.is_file() and not p.is_symlink();assert hashlib.sha256(p.read_bytes()).hexdigest()==r['sha256']
  files[f]={'path':f,'bytes':p.stat().st_size,'sha256':r['sha256'],'reason':'与当前飞书嵌入图片SHA256完全一致','locations':r['locations']}
for p in (R/'项目资料/历史归档').rglob('console-*.log'):
 if '.playwright-cli' not in p.parts:continue
 f=str(p.relative_to(R));files[f]={'path':f,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'reason':'历史浏览器控制台临时日志；非研究正文或原始素材'}
for p in R.rglob('.DS_Store'):
 if p.is_file() and not p.is_symlink():
  f=str(p.relative_to(R));files[f]={'path':f,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'reason':'macOS目录显示缓存'}
trash=Path.home()/'.Trash'/('健身app-已核实副本-2026-12-09-'+uuid.uuid4().hex[:6]);trash.mkdir(parents=True)
report={'date':'2026-12-09','action':'moved_to_trash','trash_path':str(trash),'files':[]}
for f,record in files.items():
 p=R/f;dest=trash/f;dest.parent.mkdir(parents=True,exist_ok=True);shutil.move(str(p),str(dest));report['files'].append(record)
 (O/'清理记录.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
# Leave a small lookup in every affected evidence-image directory.
bydir={}
for item in report['files']:
 if 'locations' in item:bydir.setdefault(str(Path(item['path']).parent),[]).append(item)
for dirname,items in bydir.items():
 lines=['# 图片已保存在飞书','', '这些本地副本已于2026-12-09清理；清理前已与飞书当前图片进行文件哈希比对。','', '| 原文件名 | 飞书位置 |','|---|---|']
 for item in items:
  links=[]
  for loc in item['locations']:
   url=loc['url'];anchor=loc['location'];url+=('&range='+anchor if '?sheet=' in url else '#'+anchor)
   links.append('['+loc['title']+' '+anchor+']('+url+')')
  lines.append('| '+Path(item['path']).name+' | '+'<br>'.join(links)+' |')
 (R/dirname/'图片查看位置.md').write_text('\n'.join(lines))
images=[f for f in report['files'] if 'locations' in f];logs=[f for f in report['files'] if f['path'].endswith('.log')];cache=[f for f in report['files'] if f['path'].endswith('.DS_Store')]
summary={'image_files':len(images),'console_logs':len(logs),'finder_cache':len(cache),'project_bytes_removed':sum(f['bytes'] for f in report['files']),'trash_path':str(trash)}
report['summary']=summary;(O/'清理记录.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
lines=['# 本地副本清理结果','', '日期：2026-12-09。仅将核实为飞书相同图片的本地副本、浏览器控制台日志及Finder缓存移入系统废纸篓，没有永久销毁。','',f'- 图片副本：{len(images)}个。',f'- 浏览器控制台日志：{len(logs)}个。',f'- Finder缓存：{len(cache)}个。',f'- 项目目录减少：{summary["project_bytes_removed"]/1048576:.2f} MiB。','', '源码、原型运行素材、视频／音轨、未匹配截图、文字调研与文档快照保留。视频只在飞书有外部链接时，不视为已经保存视频文件。','', '完整文件名、原位置、SHA256、线上位置与废纸篓目录见[清理记录.json](清理记录.json)。被清理截图所在目录均已留下“图片查看位置.md”。','', '最初“归集清单.json”保留作为迁入时记录；当前缺失文件请先对照本次清理记录，不再把它们误判为意外丢失。']
(O/'清理结果.md').write_text('\n'.join(lines))
for item in report['files']:
 assert not (R/item['path']).exists()
 assert hashlib.sha256((trash/item['path']).read_bytes()).hexdigest()==item['sha256']
# Avoid restoring cleaned files by blindly running initial archive script.
p=R/'项目资料/归集验收.json';j=json.loads(p.read_text());j['subsequent_cleanup']='清理核查/清理记录.json';j['post_cleanup_verified']=True;p.write_text(json.dumps(j,ensure_ascii=False,indent=2))
print(json.dumps(summary,ensure_ascii=False))
