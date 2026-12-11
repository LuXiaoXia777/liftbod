import json,xml.etree.ElementTree as E,subprocess,re
from pathlib import Path
from html import escape
r=E.fromstring('<r>'+json.load(open('product/prd-format-before.json'))['data']['document']['content']+'</r>')
ids=['doxcnmPAReABjaKynSR5Z9rAxId','doxcnv7XvXUKEe2IcdXnBIPKV9c','doxcnztgISM8Xw8pZANiWSuKlPh','doxcnVej8SsS0yvPDNUKH6htvmb','doxcnFey6GXZr4a2cgnMnRy0tih','doxcnpT9eQNQbPvr3cHIBcVIyGh','doxcny4aZPWrUWHYRbxXN5OMnbl','doxcnRT1nNttflYWgcJK4T3nLLg']
for i,bid in enumerate(ids):
 x=next(x for x in r.iter() if x.get('id')==bid);t=''.join(x.itertext()).strip()
 if bid=='doxcnztgISM8Xw8pZANiWSuKlPh':lines=['公开社区','AI 聊天教练','饮食热量管理','照片测体脂','自动排课','手表独立应用']
 else:lines=[a.strip() for a in re.split(r'(?<=。)',t) if a.strip()]
 xml='<p>'+'<br/>'.join('• '+escape(a) for a in lines)+'</p>';p=Path(f'product/prd-patches/readable-{i}.xml');p.write_text(xml)
 j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc','KWUJdGZVQo4mGZxDbrccevjzn5c','--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('formatted',len(ids))
