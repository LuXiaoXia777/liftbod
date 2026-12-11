import subprocess,json
B='OKQXbovnZafOGisOkMGcQWc0nJf';ts=json.load(open('/tmp/research-competitor-tables.json'));assert len(ts)==4
S='tbl0Kwot7B1rXVUc'
def call(cmd,**kw):
 a=['lark-cli','base',cmd,'--base-token',B,'--as','user']
 for k,v in kw.items():a+=['--'+k.replace('_','-'),json.dumps(v,ensure_ascii=False) if isinstance(v,(dict,list)) else str(v)]
 r=subprocess.run(a,capture_output=True,text=True,check=True);x=json.loads(r.stdout);assert x['ok'];return x.get('data') or {}
call('+field-list',table_id=S)
for brand,t in ts.items():
 call('+field-create',table_id=S,json={'name':brand+'调研证据','type':'link','link_table':t['id'],'description':'关联该竞品表中已核对的实际样本，不把采集清单算作证据。'})
 call('+base-block-move',block_id=t['id'],before_id=S)
call('+base-block-move',block_id='bflomfftVgMWbBXh',after_id=S)
for brand,t in ts.items():
 d=call('+record-list',table_id=t['id'],format='json',limit=200)
 assert not d['has_more'] and len(d['data'])==8
 rows=[dict(zip(d['fields'],r)) for r in d['data']]
 assert all(r['记录性质']==['采集清单'] and r['进度']==['待采集'] for r in rows)
 for v in t['views']:
  f=call('+view-get-filter',table_id=t['id'],view_id=v['id'])
  assert f['filter']['conditions']==[['平台','intersects',[v['name'][3:]]]],f
 print('Verified '+brand+': 8 platform views / 8 checklists',flush=True)
g=call('+record-list',table_id='tblznGhb2eNvhcm7',format='json',limit=200)
assert len(g['data'])==10 and not g['has_more']
assert any('先选Fitbod' in str(row) for row in g['data'])
b=call('+base-block-list');open('/tmp/research-final-structure.json','w').write(json.dumps(b,ensure_ascii=False))
for k in ['tblOceasUQrYjCsY','tbl8iuWW5AVaxrRd','tblz2FlLQ4KvFeLB','tbl0f5ABbvcsBirz']:
 assert next(x for x in b['blocks'] if x['id']==k)['parent_id']=='bflomfftVgMWbBXh'
print('Verified structure, guidance and evidence links',flush=True)
