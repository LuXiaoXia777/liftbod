import concurrent.futures,urllib.request,re,json,pathlib
p=pathlib.Path('/tmp/competitor-expanded');data=json.load(open(p/'links.json'));old=json.load(open('/tmp/competitor-raw-materials/publication-dates.json'));urls=[x['url'] for d in data.values() for x in d.values()];out={}
def get(u):
 if old.get(u,{}).get('date'):return u,old[u]
 try:
  s=urllib.request.urlopen(u,timeout=15).read().decode();v=re.findall(r'"publishDate"\s*:\s*"([^"]+)"',s);return u,{'date':v[0][:10] if v else '', 'source':'YouTube公开页面publishDate'}
 except Exception as e:return u,{'date':'','error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
 for i,(u,r) in enumerate(ex.map(get,urls)):
  out[u]=r
  if i%30==0:json.dump(out,open(p/'dates.json','w'));print(i,'checked',flush=True)
json.dump(out,open(p/'dates.json','w'));print('dates',len(out),sum(bool(x['date']) for x in out.values()),flush=True)
