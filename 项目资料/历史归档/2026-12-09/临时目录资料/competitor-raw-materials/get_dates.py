import json,re,urllib.request,concurrent.futures,pathlib
p=pathlib.Path('/tmp/competitor-raw-materials');data=json.load(open(p/'materials.json'));urls=[r[4] for rows in data.values() for r in rows if r[0]=='YouTube']
def get(u):
 try:
  s=urllib.request.urlopen(u,timeout=25).read().decode();ds=re.findall(r'"publishDate"\s*:\s*"([^"]+)"',s)
  return u,{'date':ds[0][:10] if ds else '', 'source':'YouTube原页面publishDate','raw':ds[:1]}
 except Exception as e:return u,{'date':'','error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:out=dict(ex.map(get,urls))
json.dump(out,open(p/'publication-dates.json','w'),ensure_ascii=False,indent=2)
print('YouTube dates',sum(bool(v['date']) for v in out.values()),'/',len(out))
