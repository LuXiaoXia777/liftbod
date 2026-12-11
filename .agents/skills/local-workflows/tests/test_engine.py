import json
from pathlib import Path
import sys
import tempfile
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from engine import Engine,write
from run import execute_request

class Tests(unittest.TestCase):
    def setUp(self):self.temp=tempfile.TemporaryDirectory();self.root=Path(self.temp.name).resolve()
    def tearDown(self):self.temp.cleanup()
    def test_cache_invalidation_output_integrity_and_history(self):
        source=self.root/'input';source.write_text('first');engine=Engine(self.root/'state');calls=[]
        def op(folder):
            calls.append(1);p=folder/'result.txt';p.write_text(source.read_text());return dict(status='completed',artifact=str(p),_artifacts=[p])
        first=engine.stage('test',[source],{},op);second=engine.stage('test',[source],{},op)
        self.assertTrue(second['cache_hit']);self.assertEqual(len(calls),1)
        source.write_text('changed');third=engine.stage('test',[source],{},op)
        self.assertFalse(third['cache_hit']);self.assertEqual(Path(first['artifact']).read_text(),'first')
        Path(third['artifact']).write_text('manual');self.assertFalse(engine.stage('test',[source],{},op)['cache_hit'])
        self.assertEqual(Path(third['artifact']).read_text(),'manual')
    def test_failed_stage_not_cached(self):
        engine=Engine(self.root/'state')
        def fail(folder):raise ValueError('failure')
        for _ in range(2):
            with self.assertRaises(ValueError):engine.stage('failure',[],{},fail)
        self.assertEqual(len(engine.events),2)
    def test_changed_input_during_run_not_cached(self):
        p=self.root/'input';p.write_text('a');engine=Engine(self.root/'state')
        def change(folder):p.write_text('b');return dict(status='completed',_artifacts=[p])
        with self.assertRaisesRegex(ValueError,'changed'):engine.stage('change',[p],{},change)
    def test_registered_render_reuses_existing_template(self):
        p=self.root/'display.json';write(p,dict(title='合成测试',article='保留内容',sourceRecords=[]))
        request={'operation':'display.render','input':str(p)}
        one=execute_request(request,self.root/'state','codex');two=execute_request(request,self.root/'state','codex')
        self.assertEqual(one['status'],'completed');self.assertTrue(two['results'][0]['cache_hit'])
        self.assertIn('保留内容',Path(one['results'][0]['artifact']).read_text())
    def test_unknown_operation_does_not_execute(self):
        r=execute_request({'operation':'shell','command':'rm -rf anything'},self.root/'state')
        self.assertEqual(r['status'],'failed')
    def test_symlink_state_refused(self):
        (self.root/'link').symlink_to(self.root)
        with self.assertRaises(ValueError):Engine(self.root/'link/state')

if __name__=='__main__':unittest.main()

class DescendantSafetyTests(unittest.TestCase):
    def test_descendant_symlinks_refused(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d).resolve();original=root/'original';original.write_text('human')
            state=root/'state';state.mkdir();(state/'events.jsonl').symlink_to(original)
            with self.assertRaises(ValueError):Engine(state).record({'status':'test'})
            self.assertEqual(original.read_text(),'human')
            (state/'cache').symlink_to(root,target_is_directory=True)
            with self.assertRaises(ValueError):Engine(state).stage('test',[],{},lambda p:{})
