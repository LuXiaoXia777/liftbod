import json,xml.etree.ElementTree as E,subprocess
from pathlib import Path
from html import escape
r=E.fromstring('<r>'+json.load(open('product/prd-before-expiry-limit.json'))['data']['document']['content']+'</r>')
rule='Pro到期后，已有个人计划全部保留，可训练、编辑和删除；当前个人计划数量达到或超过12个时，不可新建或复制。删除到不足12个后可创建，新增后仍不得超过12个；复制按新增一个计划计数。'
u={
'doxcnty5ri4FI2ULIn8YHM8WnBd':'待确认：会员训练进行中到期如何处理。个人计划到期后的保留、使用、删除及新增限额规则已确认，见第6节与第10节。',
'doxcnkoNS4yuGa8ouUXWZfjp4hb':'已确认：免费用户最多12个个人计划，Pro有效期间不限数量。'+rule+' 删除计划释放名额，不删除已保存的训练历史。计数包含当前保留的个人计划及复制件；官方加入列表、草稿与历史记录不占个人计划名额。',
'doxcnZ3zOrt9f91hfKc25Fvib2b':'有效Pro创建20个个人计划后模拟到期；检查训练、编辑和删除；分别在20个、12个、11个时尝试新建和复制，再创建到12个。',
'doxcnQFsEIZYYIlPApQxfjkVGvf':'到期后20个计划全部保留，可训练、编辑和删除；20个或12个时新建与复制均受限，保留已输入内容；删到11个后可新增一个，达到12个再次受限。删除计划不改变已保存历史。有效Pro不受数量限制。'
}
for bid in ['doxcnpb4Xuegtym0SEvVIl0BrFg','doxcnp8OZGmpY13WmDDXfYZ8lhe']:
 x=next(x for x in r.iter() if x.get('id')==bid);t=''.join(x.itertext());u[bid]=t.replace('Pro到期后，已有个人计划全部保留，仍可训练和编辑；新建、复制权限待确定。',rule)
for i,(bid,t) in enumerate(u.items()):
 x=next(x for x in r.iter() if x.get('id')==bid);tag=x.tag;attrs=' done="false"' if tag=='checkbox' else ''
 p=Path(f'product/prd-patches/expiry-limit-{i}.xml');p.write_text('<'+tag+attrs+'>'+escape(t)+'</'+tag+'>')
 j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc','KWUJdGZVQo4mGZxDbrccevjzn5c','--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('updated',len(u))
