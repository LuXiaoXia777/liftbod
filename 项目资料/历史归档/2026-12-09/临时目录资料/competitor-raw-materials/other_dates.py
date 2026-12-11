import json,re,urllib.request,concurrent.futures,pathlib
p=pathlib.Path('/tmp/competitor-raw-materials');data=json.load(open(p/'materials.json'));urls=[r[4] for rows in data.values() for r in rows if r[0] not in ['YouTube','Meta广告资料库','Instagram']]
def get(u):
 try:
  s=urllib.request.urlopen(u,timeout=18).read().decode();ds=re.findall(r'"datePublished"\s*:\s*"([^"]+)"',s); meta=re.findall(r'<meta[^>]+(?:article:published_time|datePublished)[^>]*>',s); times=re.findall(r'<time[^>]*datetime="([^"]+)"',s)
  return u,{'datePublished':ds[:3],'meta':meta[:2],'times':times[:3]}
 except Exception as e:return u,{'error':str(e)}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:out=dict(ex.map(get,urls))
json.dump(out,open(p/'other-date-evidence.json','w'),ensure_ascii=False,indent=2);print(json.dumps(out,ensure_ascii=False,indent=2))
