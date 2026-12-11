"""Use existing video modules in their installed dependency environment."""
import argparse
import json
import os
from pathlib import Path
import sys
from engine import Engine,code_files,config,digest,key,load,write


def pipeline(engine,request):
    cfg=config();project=Path(request['project']).resolve()
    if not (project/'task.json').is_file():raise ValueError('Video task.json missing')
    python=Path(cfg['mcp'])/'.venv/bin/python'
    def execute(folder):
        req=folder/'request.json';write(req,dict(request,origin=engine.origin))
        state=engine.root/'video'/key(str(project))
        _,result=engine.command(folder,[python,'-B',Path(__file__),req,'--state',state],timeout=1800,accepted=(0,3),env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1'))
        if not isinstance(result,dict):raise ValueError('Invalid video summary')
        return result
    return engine.stage('video-pipeline',[project/'task.json'],request,execute,cache=False)


def process(request,state):
    cfg=config();video=Path(cfg['video']);sys.path.insert(0,str(video/'scripts'))
    from validate_project import validate
    from audio_common import context,validate_transcript,srt_text
    from transcribe_audio import transcribe
    from align_narration import align
    from generate_subtitles import generate
    from edit_plan_common import build
    from jianying_adapter import adapt
    from check_mcp_readiness import readiness
    p=Path(request['project']).resolve();engine=Engine(state,request.get('origin','local'))
    code=code_files(video)+[Path(__file__),Path(__file__).with_name('engine.py'),Path(cfg['mcp'])/'.venv/bin/python',cfg['ffprobe'],cfg['ffmpeg']]
    inputs=[p/n for n in ('task.json','status.json','assets.json','storyboard.json','asset_requirements.json','audio_pipeline.json')]
    artifacts={};blocks=[]
    def report_stage(folder):
        result=validate(p,cfg['ffprobe'],record=False);target=folder/'validation.json';write(target,result)
        return dict(status='completed',report=str(target),_artifacts=[target])
    validation=engine.stage('validation',inputs+code,{},report_stage,cache=False);artifacts['validation']=validation['report']
    task=load(p/'task.json');subtitles=request.get('subtitles')
    if request.get('audio',True) and task.get('narration_path'):
        try:
            t,board,script,voice,binding=context(p)
            if request.get('transcript'):
                transcript=Path(request['transcript']).resolve();raw=validate_transcript(load(transcript))
                if raw['audio']['sha256']!=digest(voice):raise ValueError('Transcript belongs to another recording')
            else:
                model=Path(request.get('model_path',str(Path.home()/'.cache/whisper/base.pt'))).expanduser().resolve()
                if not model.is_file():raise ValueError('Whisper checkpoint missing; no automatic download')
                import importlib.util
                if importlib.util.find_spec('whisper') is None:raise ValueError('WHISPER_UNAVAILABLE: installed video Python has no Whisper; provide a matching transcript or a trusted configured environment')
                import importlib.metadata
                whisper_version=importlib.metadata.version('openai-whisper')
                def asr(folder):
                    raw=transcribe(voice,model,language=request.get('language','zh'),ffprobe=cfg['ffprobe'],ffmpeg=cfg['ffmpeg'])
                    target=folder/'transcript.json';write(target,raw)
                    return dict(status='completed',transcript=str(target),_artifacts=[target])
                tr=engine.stage('transcribe',[voice,model]+code,{'language':request.get('language','zh'),'whisper_version':whisper_version},asr)
                transcript=Path(tr['transcript'])
            artifacts['transcript']=str(transcript)
            def alignment(folder):
                value=align(p,transcript,request.get('script_lines'));target=folder/'alignment.json';write(target,value)
                return dict(status='completed',alignment=str(target),_artifacts=[target])
            al=engine.stage('align',[script,voice,transcript]+inputs+code,{'script_lines':request.get('script_lines')},alignment)
            artifacts['alignment']=al['alignment']
            def captions(folder):
                value,errors=generate(p,al['alignment']);target=folder/'subtitles.json';write(target,value)
                files=[target];result=dict(status='completed' if not errors else 'blocked',subtitles=str(target),errors=errors)
                if not errors:
                    srt=folder/'captions.srt';srt.write_text(srt_text(value));files.append(srt);result['srt']=str(srt)
                return dict(result,_artifacts=files)
            sub=engine.stage('subtitles',[script,voice,transcript,al['alignment']]+inputs+code,{},captions)
            artifacts.update({k:sub[k] for k in ('subtitles','srt') if k in sub})
            subtitles=subtitles or sub['subtitles']
            if sub['status']=='blocked':blocks.append('Subtitle alignment requires correction; unmatched sentences preserved')
        except (ValueError,OSError,ImportError,KeyError) as error:blocks.append(str(error)[:500])
    elif request.get('audio',True):blocks.append('Narration missing; audio steps not run')
    # Always freshly validate plans and gates; do not cache human approval decisions.
    def planning(folder):
        plan=build(p,cfg['ffprobe'],subtitles);target=folder/'edit-plan.json';write(target,plan)
        operations=adapt(target,cfg['ffprobe'],request.get('name'));ops=folder/'mcp-operations.json';write(ops,operations)
        gate=readiness(target,operations,None,cfg['ffprobe']);gate_file=folder/'gate.json';write(gate_file,gate)
        return dict(status='completed',plan=str(target),operations=str(ops),gate=str(gate_file),_artifacts=[target,ops,gate_file])
    try:
        planning_result=engine.stage('plan-and-adapt',inputs+code+([subtitles] if subtitles else []),{},planning,cache=False)
        artifacts.update({k:planning_result[k] for k in ('plan','operations','gate')})
        gate=load(artifacts['gate']);blocks += [b['code'] for b in gate['blockers']]
    except (ValueError,OSError,KeyError,TypeError) as error:blocks.append('Planning: '+str(error)[:500])
    return dict(status='blocked' if blocks else 'completed',artifacts=artifacts,blockers=list(dict.fromkeys(blocks))[:20],
                model_calls=0,manual_reviews_unchanged=True,native_app_verified=False,
                note='Artifacts prepared locally. Existing production gates are not overridden; no native registration or publishing.')


if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('request',type=Path);ap.add_argument('--state',required=True,type=Path);a=ap.parse_args()
    try:
        result=process(load(a.request),a.state);print(json.dumps(result,ensure_ascii=False));sys.exit(0 if result['status']=='completed' else 3)
    except Exception as error:print(json.dumps(dict(status='blocked',error=str(error)[-1000:]),ensure_ascii=False));sys.exit(3)
