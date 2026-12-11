import json,re,pathlib,subprocess
p=pathlib.Path('/tmp/competitor-raw-materials');data=json.load(open(p/'materials.json'));dates=json.load(open(p/'publication-dates.json'));token='NhPps7wJbhcbPUteGXic1Fe1nps'
dates['https://www.youtube.com/watch?v=X4OP4REgJAE']={'date':re.search(r'"publishDate"\s*:\s*"([^"]+)',open('/tmp/youtube-date-sample.html').read()).group(1)[:10]}
dates['https://fitbod.me/blog/fitbod-vs-hevy-9-reasons-fitbod-beats-hevy/']={'date':'2026-04-10'}
dates['https://podcasts.apple.com/gb/podcast/4-workout-programs-101-with-eric-helms/id1543740378?i=1000590329575']={'date':'2022-12-15'}
def run(a,inp=None):
 r=subprocess.run(['lark-cli']+a+['--as','user'],input=inp,capture_output=True,text=True);assert r.returncode==0,r.stderr;j=json.loads(r.stdout);assert j['ok'];return j['data']
cols=['平台','原标题／内容名称','发布账号','内容类型','原始内容链接（点击打开）','访问说明','发布日期'];sheets=[];styles=[];links=[];count=0
for b,old in data.items():
 current=json.load(open(p/(b+'-current-cells-get.json')))['data']['ranges'][0]['cells']; rows=[]
 for i,row in enumerate(old):
  row=[current[i+1][j].get('value','') for j in range(7)];row[4]=current[i+1][4]['rich_text'][0]['link'];date=dates.get(row[4],{}).get('date','');row[6]=date or None
  if date:count+=1
  else:
   note='发布日期未查到准确日期。'
   if row[0]=='Meta广告资料库':
    d={'1324156818652081':'2025-10-13','1547696619192601':'2025-03-08','1287937086852147':'2026-05-15'}[row[4].split('=')[-1]];note='素材原始发布日期未知；广告显示开始投放日期：'+d+'。'
   elif row[0]=='Instagram':note='公开索引显示日期为'+('2026-10-26' if 'De9t' in row[4] else '2026-02-10')+'，原站未核验，发布日期栏留空。'
   elif 'boostcamp.app/programs/' in row[4]:note='页面仅显示2026年10月，未见准确发布日期。'
   row[5]+=' '+note
  rows.append(row)
 n=len(rows)+1;sheets.append({'name':b,'columns':cols,'data':rows,'dtypes':{c:('datetime64[ns]' if c=='发布日期' else 'object') for c in cols},'formats':{'发布日期':'yyyy-mm-dd'}})
 styles.append({'name':b,'cell_styles':[{'range':f'A1:G{n}','font_size':10,'vertical_alignment':'middle','horizontal_alignment':'left','word_wrap':'auto-wrap'},{'range':'A1:G1','background_color':'#DDEBF7','font_weight':'bold','horizontal_alignment':'center'},{'range':f'E2:E{n}','font_color':'#1765C1','font_line':'underline'}],'col_sizes':[{'range':f'{chr(65+j)}:{chr(65+j)}','size':w,'type':'pixel'} for j,w in enumerate([135,380,240,160,220,380,140])],'row_sizes':[{'range':f'1:{n}','type':'auto'}]})
 links.append({'shortcut':'+cells-set','input':{'sheet_name':b,'range':f'E2:E{n}','cells':[[{'rich_text':[{'type':'link','text':'打开原始内容','link':r[4]}]}] for r in rows]}})
assert sum(len(s['data']) for s in sheets)==59
json.dump(sheets,open(p/'merged-payload.json','w'),ensure_ascii=False,indent=2)
run(['sheets','+table-put','--spreadsheet-token',token,'--sheets','-','--styles',json.dumps({'styles':styles},ensure_ascii=False)],json.dumps({'sheets':sheets},ensure_ascii=False));print('4 sheets written; exact dates',count,flush=True)
run(['sheets','+batch-update','--spreadsheet-token',token,'--operations','-','--yes'],json.dumps(links,ensure_ascii=False));print('Clickable links written',flush=True)
info=run(['sheets','+workbook-info','--spreadsheet-token',token]);json.dump(info,open(p/'unified-info.json','w'),ensure_ascii=False)
for sh in info['sheets']:
 b=sh['sheet_name'];n=len(data[b])+1
 verify=run(['sheets','+cells-get','--spreadsheet-token',token,'--sheet-id',sh['sheet_id'],'--range',f'A1:G{n}','--include','value,style']);json.dump(verify,open(p/(b+'-merged-verify.json'),'w'),ensure_ascii=False)
 layout=run(['sheets','+sheet-info','--spreadsheet-token',token,'--sheet-id',sh['sheet_id'],'--include','row_heights','--range',f'A1:G{n}']);json.dump(layout,open(p/(b+'-merged-layout.json'),'w'),ensure_ascii=False);print(b,'read back',flush=True)
