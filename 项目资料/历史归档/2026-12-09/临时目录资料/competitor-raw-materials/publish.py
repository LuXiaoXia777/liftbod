import json,subprocess,pathlib
root=pathlib.Path('/tmp/competitor-raw-materials');data=json.load(open(root/'materials.json'))
expected={'Fitbod':12,'Hevy':14,'LADDER':18,'Boostcamp':15}
def run(args,stdin=None):
 p=subprocess.run(['lark-cli']+args+['--as','user'],input=stdin,capture_output=True,text=True)
 if p.returncode:raise RuntimeError(p.stderr)
 r=json.loads(p.stdout);assert r.get('ok'),r;return r['data']
cols=['平台','原标题／内容名称','发布账号','内容类型','原始内容链接（点击打开）','访问说明','采集日期']
nodes={}
for b,rows in data.items():
 assert len(rows)==expected[b]
 if b=='Fitbod':node={'node_token':'OiJrwhcbfim2G7kG2WVczA82nxh','obj_token':'WyvksYscuhqrPNtRW3OcXptXnQA','url':'https://my.feishu.cn/wiki/OiJrwhcbfim2G7kG2WVczA82nxh'}
 else:node=run(['wiki','+node-create','--parent-node-token','CyphwyobyixymqkCdW1c9egSnuc','--obj-type','sheet','--title',b+'｜原始投放与运营素材'])
 nodes[b]=node;json.dump(nodes,open(root/'nodes.json','w'),ensure_ascii=False,indent=2)
 info=run(['sheets','+workbook-info','--spreadsheet-token',node['obj_token']]); sh=info['sheets'][0];name=sh['sheet_name'];sid=sh['sheet_id'];node['sheet_id']=sid;node['sheet_name']=name
 n=len(rows)+1
 payload={'sheets':[{'name':name,'columns':cols,'data':rows,'dtypes':{c:('datetime64[ns]' if c=='采集日期' else 'object') for c in cols},'formats':{'采集日期':'yyyy-mm-dd'}}]}
 widths=[]
 for j,c in enumerate(cols):
  def px(s):return sum(15 if ord(x)>127 else 7 for x in s)+20
  w=min(380,max(100,max(px(str(r[j])) for r in [cols]+rows)));widths.append({'range':chr(65+j)+':'+chr(65+j),'type':'pixel','size':w})
 styles={'styles':[{'name':name,'cell_styles':[{'range':f'A1:G{n}','font_size':12,'vertical_alignment':'middle','horizontal_alignment':'left','word_wrap':'auto-wrap'},{'range':'A1:G1','background_color':'#DDEBF7','font_weight':'bold','horizontal_alignment':'center'},{'range':f'E2:E{n}','font_color':'#1765C1','font_line':'underline'}],'col_sizes':widths,'row_sizes':[{'range':'1:1','type':'pixel','size':36},{'range':f'2:{n}','type':'pixel','size':76}]}]}
 res=run(['sheets','+table-put','--spreadsheet-token',node['obj_token'],'--sheets','-','--styles',json.dumps(styles,ensure_ascii=False)],json.dumps(payload,ensure_ascii=False));json.dump(res,open(root/(b+'-write.json'),'w'),ensure_ascii=False)
 links=[[{'rich_text':[{'type':'link','text':'打开原始内容','link':r[4]}]}] for r in rows]
 run(['sheets','+cells-set','--spreadsheet-token',node['obj_token'],'--sheet-id',sid,'--range',f'E2:E{n}','--cells','-'],json.dumps(links,ensure_ascii=False))
 verify=run(['sheets','+cells-get','--spreadsheet-token',node['obj_token'],'--sheet-id',sid,'--range',f'A1:G{n}','--include','value'])
 json.dump(verify,open(root/(b+'-verify.json'),'w'),ensure_ascii=False,indent=2)
 print(b,'written',len(rows),'url',node['url'],flush=True)
 json.dump(nodes,open(root/'nodes.json','w'),ensure_ascii=False,indent=2)
