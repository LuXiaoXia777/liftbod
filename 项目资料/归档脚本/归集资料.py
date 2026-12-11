from pathlib import Path
import shutil,json,hashlib,re
ROOT=Path(__file__).resolve().parents[2]
DEST=ROOT/'项目资料'/'历史归档'/'2026-12-09'
DEST.mkdir(parents=True,exist_ok=True)
patterns=['ads-*','boost-channel.txt','boost-snapshot.txt','competitor-*','complete-ads-report.py','configure-research-base.py','create-research-base.py','fitbod-*','hevy-channel-snapshot.txt','hevy-thumbnails','integrate-special.py','ladder-channel-snapshot.txt','lift-open-art','lift-open-data','liftbod-*','market-target-context.json','method-handoff-*','pm-research-docs','publish-ads-complete.py','qa-*','research-*.json','research-*.py','review-research.py','special-*.json','two-target-*','unify-users.py','update-handoff-method.py','update-qa.py','users-*.json','verify-research-competitors.py','verify-special-*.json','weight-target-blocks.json']
paths=set()
for pat in patterns:paths.update(Path('/tmp').glob(pat))
manifest=[];skips=[]
def copy(src,dst):
 if src.is_symlink():skips.append({'source':str(src),'reason':'symlink, not followed'});return
 if not src.is_file():return
 if src.name in ['.DS_Store'] or any(x in src.parts for x in ['node_modules','__pycache__','.git']):return
 if src.name in ['.env','credentials.json','auth.json'] or src.suffix in ['.pem','.key']:
  skips.append({'source':str(src),'reason':'credential filename'});return
 b=src.read_bytes()
 if src.suffix in ['.json','.py','.txt','.md','.sh'] and (re.search(rb'(?:sk-proj-|sk-ant-)[A-Za-z0-9_-]{20,}',b) or re.search(rb'"(?:access_token|refresh_token|app_secret|appSecret)"\s*:\s*"[^"\s]{8,}"',b)):
  skips.append({'source':str(src),'reason':'potential credential content; excluded'});return
 sha=hashlib.sha256(b).hexdigest()
 if dst.exists():assert hashlib.sha256(dst.read_bytes()).hexdigest()==sha, f'Conflict: {dst}'
 else:dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dst)
 manifest.append({'source':str(src),'path':str(dst.relative_to(ROOT)),'bytes':len(b),'sha256':sha})
for src in sorted(paths):
 if src.is_dir():
  for f in sorted(src.rglob('*')):copy(f,DEST/'临时目录资料'/src.name/f.relative_to(src))
 else:copy(src,DEST/'临时目录资料'/src.name)
# User-supplied screenshots from this conversation.
clip=Path('/var/folders/_4/gkyvm5t124jfxq8wlyxhg0cr0000gp/T')
for n in ['703a4c4e-a0f8-4e2f-a247-019a413e80e2','b9086230-3faa-4bca-82cf-ecef672a010e','7a32f34a-c1d4-419c-a56d-27a7de8649ba','8cbd8d6a-6350-4eb1-a057-12713460e98d']:
 f=clip/('codex-clipboard-'+n+'.png')
 if f.exists():copy(f,DEST/'用户截图'/f.name)
 else:skips.append({'source':str(f),'reason':'no longer available'})
for base,name in [(Path('/Users/design/.codex/skills'),'local-workflows')]+[(Path('/Users/design/.agents/skills'),x) for x in ['lark-shared','lark-doc','lark-wiki','lark-sheets','lark-drive']]:
 src=base/name
 for f in sorted(src.rglob('*')):copy(f,ROOT/'.agents'/'skills'/name/f.relative_to(src))
(DEST/'归集清单.json').write_text(json.dumps({'date':'2026-12-09','files':manifest,'excluded':skips},ensure_ascii=False,indent=2))
print(json.dumps({'files':len(manifest),'MB':round(sum(i['bytes'] for i in manifest)/1048576,1),'excluded':skips},ensure_ascii=False))
