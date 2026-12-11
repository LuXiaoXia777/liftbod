"""Small deterministic stage engine; no shell, model, downloads or approval writes."""
import fcntl
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
import time
import uuid


def load(path): return json.loads(Path(path).read_text(encoding='utf-8'))
def key(value): return hashlib.sha256(json.dumps(value,ensure_ascii=False,sort_keys=True).encode()).hexdigest()
def digest(path):
    h=hashlib.sha256()
    with Path(path).open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
    return h.hexdigest()
def signatures(paths):
    return {str(Path(p).resolve()):digest(p) if Path(p).is_file() else None for p in sorted(set(map(str,paths)))}
def safe_path(path):
    path=Path(path).absolute()
    if any(p.is_symlink() for p in (path,*path.parents)):raise ValueError("Symlinked state path refused")
    return path

def write(path,value):
    path=safe_path(path);path.parent.mkdir(parents=True,exist_ok=True)
    fd,temp=tempfile.mkstemp(dir=path.parent,prefix='.stage-')
    try:
        with os.fdopen(fd,'w') as f:json.dump(value,f,ensure_ascii=False,indent=2);f.flush();os.fsync(f.fileno())
        os.replace(temp,path)
    finally:
        if os.path.exists(temp):os.unlink(temp)
def config():return load(Path(__file__).resolve().parents[1]/'runtime.json')
def code_files(root):return [p for p in Path(root).rglob('*') if p.is_file() and p.suffix in ('.py','.json','.html','.md','.cjs') and not any(x in p.parts for x in ('data','.runtime','__pycache__','tests','.git','.venv'))]


class Engine:
    def __init__(self,root,origin='local'):
        self.root=Path(root).absolute()
        if any(p.is_symlink() for p in (self.root,*self.root.parents)):raise ValueError('Symlinked state root refused')
        self.root.mkdir(parents=True,exist_ok=True);self.origin=origin
        self.run_id=uuid.uuid4().hex;self.events=[]
    def stage(self,name,inputs,parameters,operation,cache=True):
        if not name.replace('-','').replace('_','').isalnum():raise ValueError('Invalid stage name')
        before=signatures(inputs);binding=key(dict(version=1,inputs=before,parameters=parameters))
        cache_path=safe_path(self.root/'cache'/name/(binding+'.json'));cache_path.parent.mkdir(parents=True,exist_ok=True)
        started=time.monotonic();event=dict(stage=name,origin=self.origin,executor='local',input_key=binding,model_calls=0)
        lock_path=safe_path(cache_path.parent/(binding+'.lock'))
        with os.fdopen(os.open(lock_path,os.O_WRONLY|os.O_CREAT|os.O_APPEND|os.O_NOFOLLOW,0o600),'a') as lock:
            fcntl.flock(lock,fcntl.LOCK_EX)
            if cache and cache_path.is_file():
                try:
                    prior=load(cache_path)
                    if prior['artifacts'] and signatures(prior['artifacts'])==prior['artifacts'] and all(prior['artifacts'].values()):
                        event.update(status='cached',elapsed_seconds=round(time.monotonic()-started,4));self.record(event)
                        return dict(prior['result'],cache_hit=True)
                except (OSError,ValueError,KeyError):pass
            folder=safe_path(self.root/'runs'/self.run_id/(name+'-'+uuid.uuid4().hex[:8]));folder.mkdir(parents=True)
            try:
                result=operation(folder)
                if signatures(inputs)!=before:raise ValueError('Inputs changed during execution; result not reusable')
                artifact_paths=result.pop('_artifacts',[])
                artifacts=signatures(artifact_paths)
                result_path=folder/'result.json';write(result_path,result)
                event.update(status=result.get('status','completed'),result_path=str(result_path),elapsed_seconds=round(time.monotonic()-started,4))
                if cache and event['status']=='completed' and artifacts and all(artifacts.values()):
                    write(cache_path,dict(result=result,artifacts=artifacts))
                self.record(event)
                return dict(result,cache_hit=False)
            except Exception as error:
                event.update(status='failed',error_type=type(error).__name__,elapsed_seconds=round(time.monotonic()-started,4));self.record(event)
                raise
    def record(self,event):
        self.events.append(event)
        path=safe_path(self.root/'events.jsonl')
        with os.fdopen(os.open(path,os.O_WRONLY|os.O_CREAT|os.O_APPEND|os.O_NOFOLLOW,0o600),'a') as f:
            fcntl.flock(f,fcntl.LOCK_EX);f.write(json.dumps(dict(event,run_id=self.run_id,at=time.time()),ensure_ascii=False)+'\n');f.flush()
    def command(self,folder,argv,timeout=120,accepted=(0,),env=None):
        # Complete stdout/stderr stay local and do not expand model context.
        with (folder/'stdout.log').open('w') as stdout,(folder/'stderr.log').open('w') as stderr:
            p=subprocess.run(list(map(str,argv)),stdin=subprocess.DEVNULL,stdout=stdout,stderr=stderr,timeout=timeout,env=env)
        if p.returncode not in accepted:
            error=(folder/'stderr.log').read_text(errors='replace')[-1200:]
            if not error:error=(folder/'stdout.log').read_text(errors='replace')[-1200:]
            raise RuntimeError(f'Local exit {p.returncode}: {error}')
        raw=(folder/'stdout.log').read_text(errors='replace')
        try:payload=json.loads(raw)
        except ValueError:payload=None
        return p.returncode,payload
