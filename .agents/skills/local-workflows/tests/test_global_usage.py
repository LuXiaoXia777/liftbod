import json
from pathlib import Path
import sys
import tempfile
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from global_usage import parse_session

class UsageTests(unittest.TestCase):
    def parse(self,rows):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'log.jsonl';p.write_text('\n'.join(json.dumps(r) for r in rows));return parse_session(p)
    def event(self,n):return dict(type='event_msg',payload=dict(type='token_count',info=dict(total_token_usage=dict(input_tokens=n,cached_input_tokens=0,output_tokens=2))))
    def test_cumulative_not_summed_and_duplicates_not_requests(self):
        r=self.parse([self.event(10),self.event(20),self.event(20)])
        self.assertEqual(r['usage']['input_tokens'],20);self.assertEqual(r['usage_snapshot_changes'],2)
        self.assertIsNone(r['model_request_count']);self.assertEqual(r['usage']['cached_input_tokens'],0)
    def test_counter_reset_preserves_segments(self):
        r=self.parse([self.event(10),self.event(4),self.event(7)])
        self.assertEqual(r['usage']['input_tokens'],17);self.assertEqual(r['counter_resets'],1)
    def test_unknown_and_tool_id_dedup(self):
        tool=dict(type='response_item',payload=dict(type='function_call',name='exec',call_id='same',arguments='PRIVATE'))
        r=self.parse([tool,tool]);self.assertEqual(r['codex_tool_calls'],{'exec':1});self.assertIsNone(r['usage']['input_tokens']);self.assertNotIn('PRIVATE',str(r))

    def test_partial_fields_do_not_reset(self):
        rows=[self.event(10),self.event(20),self.event(20)]
        rows[1]['payload']['info']['total_token_usage']={'output_tokens':3}
        rows[2]['payload']['info']['total_token_usage']['output_tokens']=4
        r=self.parse(rows);self.assertEqual(r['counter_resets'],0);self.assertEqual(r['usage']['input_tokens'],20);self.assertEqual(r['usage']['output_tokens'],4)
    def test_unknown_reset_segment_stays_unknown(self):
        rows=[self.event(10),self.event(4)]
        del rows[0]['payload']['info']['total_token_usage']['output_tokens']
        r=self.parse(rows);self.assertIsNone(r['usage']['output_tokens'])

if __name__=='__main__':unittest.main()

class LocalStageTests(unittest.TestCase):
    def test_local_retry_and_cache_attribution(self):
        from global_usage import local_stage_usage
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'events.jsonl'
            p.write_text('\n'.join(json.dumps(dict(stage='render',input_key='same',status=s,origin='codex')) for s in ['failed','completed','cached']))
            r=local_stage_usage([d,d]);self.assertEqual(r['counts']['cache_hits'],1);self.assertEqual(r['counts']['attempts_after_prior_failure'],1);self.assertEqual(r['counts']['origin_codex'],3)
