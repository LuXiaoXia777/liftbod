import json,pathlib,datetime,subprocess,copy
p=pathlib.Path('/tmp/competitor-expanded');rows=json.load(open(p/'new-rows.json'));ops=[];expected={'Fitbod':122,'Hevy':113,'LADDER':180,'Boostcamp':372};counts={}
for b,rs in rows.items():
 assert len(rs)==expected[b],(b,len(rs))
 old=json.load(open(p/(b+'+cells-get.json')))['data']['ranges'][0]['cells'];start=len(old)+1;end=start+len(rs)-1;counts[b]=end-1
 if end>200:ops.append({'shortcut':'+dim-insert','input':{'sheet_name':b,'position':'200','count':end-200,'inherit_style':'before'}})
 cells=[]
 for r in rs:
  line=[]
  for i,v in enumerate(r):
   c={k:copy.deepcopy(old[-1][i][k]) for k in ['cell_styles','border_styles'] if k in old[-1][i]}
   if i==4:c['rich_text']=[{'type':'link','text':'打开原始内容','link':v}]
   elif i==6 and v:c['value']=(datetime.date.fromisoformat(v)-datetime.date(1899,12,30)).days
   else:c['value']=v
   line.append(c)
  cells.append(line)
 ops.append({'shortcut':'+cells-set','input':{'sheet_name':b,'range':f'A{start}:G{end}','cells':cells}})
 ops.append({'shortcut':'+rows-resize','input':{'sheet_name':b,'range':f'{start}:{end}','type':'auto'}})
 note='采集范围：YouTube公开视频和Shorts历史列表；Instagram公开首屏；TikTok当前可加载作品；Facebook公开首屏和美国在投广告关键词结果；官网文章目录抽样。不是全部历史内容。普通帖子未确认付费投放。Google SEO仅收集官网文章，未核验搜索排名/流量。'
 if b=='Boostcamp':note+='本轮未确认TikTok、Facebook官方账号；Meta关键词结果是他牌广告提及，未归为Boostcamp广告。'
 if b=='Hevy':note+='Meta本轮关键词结果未确认Hevy广告主，不能据此认定无广告。'
 ops.append({'shortcut':'+cells-set','input':{'sheet_name':b,'range':'F1','cells':[[{'note':note}]]}})
json.dump(ops,open(p/'append-operations.json','w'),ensure_ascii=False);json.dump(counts,open(p/'final-counts.json','w'));print(counts,'new',sum(expected.values()))
r=subprocess.run(['lark-cli','sheets','+batch-update','--spreadsheet-token','NhPps7wJbhcbPUteGXic1Fe1nps','--operations','-','--yes','--as','user'],input=json.dumps(ops,ensure_ascii=False),text=True,capture_output=True);(p/'write-result.json').write_text(r.stdout);print(r.returncode,r.stdout[:1500],r.stderr[:1000]);assert r.returncode==0
