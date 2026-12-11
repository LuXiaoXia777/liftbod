from pathlib import Path
import json,hashlib,subprocess,concurrent.futures,threading
R=Path(__file__).resolve().parents[2];O=R/'项目资料/清理核查';T=O/'临时比对';T.mkdir(exist_ok=True)
loc=json.loads((O/'在线图片位置.json').read_text());remote={}
for i in loc:remote.setdefault(i['token'],[]).append(i)
local={}
for d in ['实操截图','迁移素材','项目资料/历史归档']:
 for p in (R/d).rglob('*'):
  if p.is_file() and not p.is_symlink() and p.suffix.lower() in ['.png','.jpg','.jpeg','.webp']:
   h=hashlib.sha256(p.read_bytes()).hexdigest();local.setdefault(h,[]).append(str(p.relative_to(R)))
results=[];lock=threading.Lock()
def check(token):
 r=subprocess.run(['lark-cli','docs','+media-preview','--token',token,'--output',str(T.relative_to(R)/token),'--as','user'],cwd=R,capture_output=True,text=True)
 try:
  j=json.loads(r.stdout);assert j.get('ok');p=Path(j['data']['saved_path']);b=p.read_bytes();h=hashlib.sha256(b).hexdigest()
  result={'token':token,'sha256':h,'bytes':len(b),'local_matches':local.get(h,[]),'locations':remote[token]};p.unlink()
 except Exception:result={'token':token,'status':'preview unavailable; no deletion','locations':remote[token]}
 with lock:
  results.append(result)
  (O/'线上图片比对结果.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
  if len(results)%40==0:print('Compared',len(results),'/',len(remote),'matching files',sum(len(x.get('local_matches',[])) for x in results),flush=True)
 return result
# Remove only the one previous preview created by this audit, before fresh comparison.
for p in T.iterdir():
 if p.is_file() and p.stem in remote:p.unlink()
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:list(pool.map(check,remote))
print('Finished',len(results),'matching files',len(set(p for r in results for p in r.get('local_matches',[]))),flush=True)
