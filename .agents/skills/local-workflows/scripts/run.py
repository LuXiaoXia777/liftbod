#!/usr/bin/env python3
"""One JSON request runs registered local operations; only summaries reach stdout."""
import argparse
import json
import os
from pathlib import Path
import sys
from engine import Engine,config,load,code_files,write


def dispatch(engine,request):
    cfg=config();op=request['operation'];source=Path(request.get('input','')).expanduser().resolve()
    skills=Path(cfg['skills']);python=cfg['python'];environment=dict(os.environ,PYTHONDONTWRITEBYTECODE='1',NODE_PATH=cfg['node_modules'])
    specs={
      'content.render':('topic-library','build_content.py'),
      'titles.render':('title-library','render.py'),
      'display.render':('video-content-display','render.py'),
      'gzh.validate':('gzh-design-skill','validate_gzh_html.py'),
      'docx.extract':('gzh-design-skill','extract_docx.py'),
      'logo.audit':('logo-design','svg_audit.py'),
      'logo.export':('logo-design','export_variants.py'),
    }
    if op=='video.pipeline':
        from video import pipeline
        return pipeline(engine,request)
    if op=='mcp.preview':
        from mcp_bridge import preview
        return preview(engine,request)
    if op=='usage.report':
        from global_usage import collect,local_stage_usage
        result=collect(cfg,engine.root/'usage-cache.json');result['local_stages']=local_stage_usage(request.get('local_state_roots',[str(engine.root)]));target=engine.root/'usage-report.json';write(target,result)
        return dict(status='completed',report=str(target),summary=result['summary'])
    if op not in specs and op not in ('media.inspect','media.normalize','pdf.preview'):raise ValueError('Unregistered operation: '+op)
    if not source.is_file():raise ValueError('Input file missing')
    if op=='docx.extract' and request.get('destination'):raise ValueError('DOCX extraction keeps Markdown and images together; use its artifact directory')
    dependencies=[source,Path(__file__),Path(__file__).with_name('engine.py'),Path(__file__).resolve().parents[1]/'runtime.json']
    if op in specs:
        skill,script=specs[op];entry=skills/skill/'scripts'/script;dependencies+=code_files(skills/skill)+[python]
        if op=='content.render':dependencies+=code_files(skills/'ai-product-content')+[cfg['node']]
    else:
        entry=None;dependencies+=[cfg['ffprobe'],cfg['ffmpeg']]
    def execute(folder):
        artifact=None
        if op=='content.render':
            artifact=folder/'content.html';argv=[python,entry,source,'--output',artifact,'--node',cfg['node'],'--requirements',request.get('requirements','')]
        elif op=='titles.render':
            artifact=folder/'titles.html';argv=[python,entry,'--data',source,'--output',artifact]
        elif op=='display.render':
            artifact=folder/'display.html';argv=[python,entry,source,artifact]
        elif op=='gzh.validate':argv=[python,entry,source]
        elif op=='docx.extract':
            artifact=folder/'extracted.md';argv=[python,entry,source,'--out',artifact]
        elif op=='logo.audit':argv=[python,entry,source,'--json']
        elif op=='logo.export':
            argv=[python,entry,source,'--out-dir',folder/'variants']
        elif op=='media.inspect':argv=[cfg['ffprobe'],'-v','error','-show_format','-show_streams','-of','json',source]
        elif op=='media.normalize':
            artifact=folder/'audio.wav';argv=[cfg['ffmpeg'],'-nostdin','-v','error','-n','-i',source,'-map','0:a:0','-ac','1','-ar','16000',artifact]
        else:
            page=request.get('page',1)
            if type(page)!=int or page<1:raise ValueError('page must be a positive integer')
            poppler=Path(cfg['python']).parents[2]/'bin/override/pdftoppm'
            artifact=folder/'page.png';argv=[poppler,'-f',str(page),'-l',str(page),'-singlefile','-scale-to','1400','-png',source,folder/'page']
        _,result=engine.command(folder,argv,env=environment)
        if op=='logo.export':
            files=[p for p in (folder/'variants').rglob('*') if p.is_file()]
            if not files:raise ValueError('No exported variants')
            return dict(status='completed',directory=str(folder/'variants'),files=len(files),_artifacts=files)
        if artifact:
            if not artifact.is_file():raise ValueError('Expected artifact missing')
            files=[artifact]+([p for p in (folder/'images').rglob('*') if p.is_file()] if op=='docx.extract' else [])
            if request.get('destination'):
                destination=Path(request['destination']).expanduser().absolute()
                if any(p.is_symlink() for p in (destination,*destination.parents)):raise ValueError('Symlinked destination refused')
                destination.parent.mkdir(parents=True,exist_ok=True)
                with destination.open('xb') as f:f.write(artifact.read_bytes())
                files.append(destination)
                artifact=destination
            return dict(status='completed',artifact=str(artifact),_artifacts=files)
        report=folder/'check.json';write(report,result if result is not None else {'log':str(folder/'stdout.log')})
        return dict(status='completed',report=str(report),_artifacts=[report])
    return engine.stage(op.replace('.','-'),dependencies,request,execute,cache=op not in ('gzh.validate','logo.audit'))


def execute_request(request,state,origin='local'):
    engine=Engine(state,origin)
    steps=request.get('steps',[request]);results=[]
    if not isinstance(steps,list) or not 1<=len(steps)<=50:raise ValueError('Expected 1-50 steps')
    for index,step in enumerate(steps):
        try:
            result=dispatch(engine,step);results.append(dict(index=index,operation=step['operation'],**result))
            if result.get('status') not in ('completed','cached'):break
        except Exception as error:
            results.append(dict(index=index,status='failed',error=str(error)[-1200:]));break
    status='completed' if len(results)==len(steps) and all(r['status'] in ('completed','cached') for r in results) else 'blocked' if results[-1]['status']=='blocked' else 'failed'
    summary=dict(status=status,run_id=engine.run_id,results=results,executor='local',model_calls=0)
    write(engine.root/'runs'/engine.run_id/'summary.json',summary)
    return summary


def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('request',type=Path);parser.add_argument('--state',required=True,type=Path)
    parser.add_argument('--origin',choices=('local','codex'),default='local');args=parser.parse_args()
    try:
        result=execute_request(load(args.request),args.state,args.origin);print(json.dumps(result,ensure_ascii=False));return 0 if result['status']=='completed' else 3
    except Exception as error:print(json.dumps(dict(status='failed',error=str(error)[-1200:]),ensure_ascii=False));return 1

if __name__=='__main__':sys.exit(main())
