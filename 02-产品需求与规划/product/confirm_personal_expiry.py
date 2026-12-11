import json,xml.etree.ElementTree as E,subprocess
from pathlib import Path
from html import escape
r=E.fromstring('<r>'+json.load(open('product/prd-before-expiry-personal.json'))['data']['document']['content']+'</r>')
u={
'doxcn8rYsSKPL9QYU1moSxvlDEd':'待确认细节：删除是否释放免费用户的12个名额；Pro到期且个人计划超过12个时，能否新建和复制；会员训练进行中到期如何处理。已确认到期后现有个人计划全部保留，可继续训练和编辑。',
'doxcnTbvQ5i8EBz3GT0axzWgzrg':'已确认：免费用户最多12个个人计划，Pro有效期间不限数量。Pro到期后，已有个人计划全部保留，即使已有20个或更多，也仍可训练和编辑，不自动删除或锁定。到期后的新建与复制权限尚未确定。计数暂定包含保留的个人模板及复制件，不含官方加入列表、草稿、历史和已删除模板；删除是否释放名额仍待确认。',
'doxcnMxCDq6xMK4dzhifesTFpjc':'免费状态从11个创建第12个，再新建或复制第13个；切换有效Pro后创建20个计划，再模拟到期，打开原有计划进行训练与编辑。删除释放名额及到期后新建、复制场景待确认后补充。',
'doxcn7VCGn4aJLMMtUN83YC13tf':'免费用户第12个成功，第13个受限且草稿保留；有效Pro创建和复制不受12个上限限制。Pro到期后20个个人计划全部保留，仍可训练与编辑；到期后新建、复制权限不预设结论。'
}
for bid in ['doxcnDOw2BSC0rxLmNaOzspztyg','doxcnoubzoklL8EiF8hcZieCwCh']:
 x=next(x for x in r.iter() if x.get('id')==bid);u[bid]=''.join(x.itertext())+' Pro到期后，已有个人计划全部保留，仍可训练和编辑；新建、复制权限待确定。'
for i,(bid,t) in enumerate(u.items()):
 x=next(x for x in r.iter() if x.get('id')==bid);tag=x.tag;attrs=' done="false"' if tag=='checkbox' else ''
 p=Path(f'product/prd-patches/expiry-personal-{i}.xml');p.write_text('<'+tag+attrs+'>'+escape(t)+'</'+tag+'>')
 j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc','KWUJdGZVQo4mGZxDbrccevjzn5c','--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('updated',len(u))
