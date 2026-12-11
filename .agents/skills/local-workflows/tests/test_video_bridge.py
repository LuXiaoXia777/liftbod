import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from engine import config,load,write
from run import execute_request

class BridgeTests(unittest.TestCase):
    def setUp(self):self.tmp=tempfile.TemporaryDirectory();self.root=Path(self.tmp.name).resolve();self.cfg=config()
    def tearDown(self):self.tmp.cleanup()
    def test_real_stdio_preview_three_local_calls_no_project_write(self):
        plan=self.root/'plan.json';write(plan,dict(name='synthetic-preview',clips=[dict(kind='text',text='Test only',track='text',start=0,duration=2)]))
        workspace=self.root/'managed'
        r=execute_request(dict(operation='mcp.preview',input=str(plan),workspace=str(workspace)),self.root/'state','codex')
        self.assertEqual(r['status'],'completed',r);self.assertEqual(r['results'][0]['local_mcp_calls'],3)
        self.assertFalse(workspace.exists());self.assertEqual(r['model_calls'],0)
    def test_live_mcp_write_refused(self):
        p=self.root/'plan.json';write(p,{})
        r=execute_request(dict(operation='mcp.preview',input=str(p),workspace=str(self.root/'managed'),apply=True),self.root/'state')
        self.assertEqual(r['status'],'blocked');self.assertFalse((self.root/'managed').exists())
    def test_video_synthetic_transcript_cache_and_approval_preservation(self):
        # Run in the existing video dependency environment, importing only its synthetic fixture builder.
        script='''
import json,sys
from pathlib import Path
sys.path.insert(0,VIDEO_TESTS)
from test_v11_audio import AudioV11
sys.path.insert(0,NEW_SCRIPTS)
from video import process
from engine import digest
f=AudioV11();f.setUp()
try:
 tr=f.transcript();before={n:digest(f.p/n) for n in ['task.json','status.json','storyboard.json']}
 req={'project':str(f.p),'transcript':str(tr)}
 a=process(req,STATE);b=process(req,STATE)
 assert a['status']=='blocked' and b['status']=='blocked'
 assert 'srt' in b['artifacts'],b
 assert before=={n:digest(f.p/n) for n in before}
 events=[json.loads(l) for l in (Path(STATE)/'events.jsonl').read_text().splitlines()]
 assert any(e['stage']=='align' and e['status']=='cached' for e in events),events
 assert any(e['stage']=='subtitles' and e['status']=='cached' for e in events),events
 assert 'PLAN_EXECUTION_DISABLED' in b['blockers']
 print(json.dumps({'ok':True,'cached':['align','subtitles'],'manual_reviews_unchanged':True}))
finally:f.tearDown()
'''
        script='VIDEO_TESTS='+repr(str(Path(self.cfg['video'])/'tests'))+'\nNEW_SCRIPTS='+repr(str(Path(__file__).resolve().parents[1]/'scripts'))+'\nSTATE='+repr(str(self.root/'pipeline'))+'\n'+script
        result=subprocess.run([str(Path(self.cfg['mcp'])/'.venv/bin/python'),'-B','-c',script],capture_output=True,text=True,timeout=120)
        self.assertEqual(result.returncode,0,result.stderr[-4000:]);self.assertTrue(json.loads(result.stdout)['ok'])

if __name__=='__main__':unittest.main()
