"""Incremental read-only aggregation of Codex session usage and CLI job usage."""
from collections import Counter
import json
from pathlib import Path
import sys
from engine import load,write,key

FIELDS=('input_tokens','cached_input_tokens','output_tokens','reasoning_output_tokens','cache_write_input_tokens')

def parse_session(path):
    session_id=None;model=None;latest={};segments=[];tools=Counter();seen=set();updates=0;last_serial=None;resets=0;missing=False
    with path.open(encoding='utf-8',errors='replace') as f:
        for line in f:
            try:event=json.loads(line)
            except ValueError:continue
            payload=event.get('payload') or {}
            if event.get('type')=='session_meta':session_id=payload.get('id',session_id)
            if event.get('type')=='turn_context':model=payload.get('model',model)
            if event.get('type')=='response_item' and payload.get('type') in ('function_call','custom_tool_call','web_search_call'):
                identity=payload.get('call_id') or payload.get('id')
                if identity and identity in seen:continue
                if identity:seen.add(identity)
                tools[payload.get('name',payload['type'])]+=1
            if event.get('type')!='event_msg' or payload.get('type')!='token_count':continue
            info=payload.get('info') or {};total=info.get('total_token_usage')
            if not isinstance(total,dict):missing=True;continue
            serial=json.dumps(total,sort_keys=True)
            if serial==last_serial:continue
            updates+=1;last_serial=serial
            if type(total.get('input_tokens'))==int and type(latest.get('input_tokens'))==int and total['input_tokens']<latest['input_tokens']:
                segments.append(latest);latest={};resets+=1
            latest.update({k:v for k,v in total.items() if k in FIELDS and type(v)==int and v>=0})
    segments.append(latest)
    usage={k:sum(segment[k] for segment in segments) if all(type(segment.get(k))==int for segment in segments) else None for k in FIELDS}
    return dict(id=session_id or key(str(path)),source='session',model=model,usage=usage,
                usage_snapshot_changes=updates,counter_resets=resets,usage_gaps_observed=missing,
                codex_tool_calls=dict(tools),model_request_count=None,
                repeated_file_reads=None,repeated_context_loads=None,
                coverage='last recorded cumulative usage; request count/read tracking/internal context unknown')


def collect(cfg,cache_path):
    cache=load(cache_path) if Path(cache_path).is_file() else {};records=[];new_cache={};reused=0
    for root in (cfg['sessions'],cfg['archive_sessions']):
        for path in sorted(Path(root).rglob('*.jsonl')):
            stat=path.stat();signature=[2,stat.st_dev,stat.st_ino,stat.st_size,stat.st_mtime_ns,stat.st_ctime_ns];k=str(path)
            if cache.get(k,{}).get('signature')==signature:
                value=cache[k]['record'];reused+=1
            else:value=parse_session(path)
            new_cache[k]=dict(signature=signature,record=value);records.append(value)
    # Same task may appear in active and archived session directories. Do not sum snapshots twice.
    tasks={}
    for value in records:
        previous=tasks.get(value['id'])
        if previous is None or (value['usage']['input_tokens'] or 0)>(previous['usage']['input_tokens'] or 0):tasks[value['id']]=value
    sys.path.insert(0,str(Path(cfg['skills'])/'topic-library/scripts'))
    from usage_report import task_report,events
    cli=[]
    for folder in sorted((Path(cfg['skills'])/'topic-library/data/generation').glob('*')):
        if not folder.is_dir() or not (folder/'job.json').is_file():continue
        identifiers=set()
        for path in folder.glob('*.jsonl'):
            if path.name=='telemetry.jsonl':continue
            for e in events(path):
                if e.get('type')=='thread.started' and e.get('thread_id'):identifiers.add(e['thread_id'])
        report=task_report(folder)
        # Mixed coverage cannot be safely apportioned; retain source totals separately.
        report['session_overlap']=sorted(identifiers & tasks.keys())
        cli.append(report)
    known={k:sum(t['usage'][k] for t in tasks.values() if t['usage'][k] is not None) for k in FIELDS}
    known={k:v if any(t['usage'][k] is not None for t in tasks.values()) else None for k,v in known.items()}
    summary=dict(session_tasks=len(tasks),cli_tasks=len(cli),known_session_usage=known,
                 tasks_without_usage=sum(t['usage']['input_tokens'] is None for t in tasks.values()),
                 files_reused_without_reparse=reused,model_request_count=None,
                 total_account_usage=None,token_savings=None)
    write(cache_path,new_cache)
    return dict(schema_version=1,summary=summary,sessions=list(tasks.values()),cli_tasks=cli,
                note='Local observed counters only; inherited fork histories may overlap and are not an account total. CLI and session totals are NOT added together. Fields are separate, reasoning is not added again to output. No billing or subscription inference. Unlogged providers, cloud/plugin model calls and missing events are unknown.')


def local_stage_usage(roots):
    counters=Counter();stages={};failed=set();seen=set()
    for root in roots:
        base=Path(root).expanduser().resolve()
        paths=[base/'events.jsonl']+list((base/'video').glob('*/events.jsonl'))
        for path in paths:
            if not path.is_file() or str(path.resolve()) in seen:continue
            seen.add(str(path.resolve()))
            with path.open() as stream:
                for line in stream:
                    try:e=json.loads(line)
                    except ValueError:continue
                    name=e.get('stage','unknown');row=stages.setdefault(name,Counter());status=e.get('status','unknown')
                    row[status]+=1;counters['stage_events']+=1
                    counters['origin_'+e.get('origin','unknown')]+=1
                    if status=='cached':counters['cache_hits']+=1
                    identity=(str(path),name,e.get('input_key'))
                    if identity in failed:counters['attempts_after_prior_failure']+=1
                    if status=='failed':failed.add(identity)
                    elif status in ('completed','cached'):failed.discard(identity)
    return dict(observed_state_roots=len(roots),event_files=len(seen),counts=dict(counters),stages={k:dict(v) for k,v in stages.items()},repeated_file_reads=None,repeated_context_loads=None,note='Nested pipeline and child events are separate stages, not independent user tasks. Only explicit state roots included; missing reads/context telemetry unknown.')
