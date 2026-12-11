"""One local MCP session batches environment/list/schema/preflight calls. Dry-run only."""
import argparse
import asyncio
from datetime import timedelta
import json
import os
from pathlib import Path
import sys
from engine import config,load,write


def preview(engine,request):
    cfg=config();source=Path(request['input']).resolve()
    if not source.is_file():raise ValueError('MCP plan missing')
    def execute(folder):
        req=folder/'request.json';write(req,request)
        _,result=engine.command(folder,[Path(cfg['mcp'])/'.venv/bin/python','-B',Path(__file__),req,'--result',folder/'mcp-result.json'],timeout=90,accepted=(0,3),env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1'))
        return result
    return engine.stage('mcp-preview',[source],request,execute,cache=False)


async def exercise(request,result_path):
    from mcp import ClientSession,StdioServerParameters
    from mcp.client.stdio import stdio_client
    cfg=config();source=load(request['input'])
    # Native publish, real create and edits are intentionally not part of this safe adapter.
    if request.get('apply') or request.get('dry_run') is False:raise ValueError('Live writes are not exposed by mcp.preview')
    workspace=Path(request['workspace']).expanduser().resolve()
    env=dict(os.environ,PYTHONPATH=cfg['mcp'],JIANYING_MCP_WORKSPACE=str(workspace),JIANYING_FFMPEG=cfg['ffmpeg'],PYTHONDONTWRITEBYTECODE='1')
    params=StdioServerParameters(command=str(Path(cfg['mcp'])/'.venv/bin/python'),args=['-B','-m','jianying_local_mcp','serve'],env=env,cwd=cfg['mcp'])
    calls=[]
    async with stdio_client(params) as (reader,writer):
        async with ClientSession(reader,writer,read_timeout_seconds=timedelta(seconds=30)) as session:
            await session.initialize()
            async def call(name,args):
                response=await session.call_tool(name,args);calls.append(name)
                if response.isError:raise ValueError('MCP '+name+' rejected request')
                value=response.structuredContent
                if value is None:value=json.loads(next(c.text for c in response.content if c.type=='text'))
                return value
            environment=await call('check_environment',{})
            inventory=await call('list_managed_projects',{})
            tools=await session.list_tools();schemas={t.name:t.inputSchema for t in tools.tools}
            if 'draft_template' in source:
                sys.path.insert(0,str(Path(cfg['video'])/'scripts'))
                from check_mcp_readiness import readiness
                from datetime import datetime,timezone
                gate=readiness(source['plan_path'],source,dict(observed_at=datetime.now(timezone.utc).isoformat(),result=inventory),cfg['ffprobe'])
                if not gate['allowed']:
                    write(result_path,dict(environment=environment,gate=gate,calls=calls))
                    return dict(status='blocked',blockers=[b['code'] for b in gate['blockers']],report=str(result_path),local_mcp_calls=len(calls),model_calls=0)
                args=source['draft_template']
            else:args=dict(plan=source,dry_run=True,include_plan=False)
            if args.get('dry_run') is not True:raise ValueError('Dry-run required')
            from jsonschema import Draft202012Validator
            Draft202012Validator(schemas['create_draft']).validate(args)
            args=dict(args,include_plan=False)
            result=await call('create_draft',args)
            if result.get('dry_run') is not True:raise ValueError('Unexpected MCP write result')
            write(result_path,dict(environment=environment,inventory=inventory,result=result,calls=calls))
            return dict(status='completed',report=str(result_path),local_mcp_calls=len(calls),model_calls=0,dry_run=True,summary=result.get('summary'))


if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('request',type=Path);ap.add_argument('--result',required=True,type=Path);a=ap.parse_args()
    try:
        r=asyncio.run(asyncio.wait_for(exercise(load(a.request),a.result),timeout=80));print(json.dumps(r,ensure_ascii=False));sys.exit(0 if r['status']=='completed' else 3)
    except Exception as error:print(json.dumps(dict(status='blocked',error=str(error)[-1000:]),ensure_ascii=False));sys.exit(3)
