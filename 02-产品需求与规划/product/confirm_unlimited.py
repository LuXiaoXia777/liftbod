import json,xml.etree.ElementTree as E,subprocess
from pathlib import Path
from html import escape
r=E.fromstring('<r>'+json.load(open('product/prd-before-unlimited.json'))['data']['document']['content']+'</r>')
u={
'doxcnKJg2d9r3Yf7jdcL9CdCdOh':'动作库全部开放；Pro有效期间，个人计划数量不限。',
'doxcnCDgxxIilcIDUR9vQZ0NyEg':'待确认细节：删除是否释放免费用户的12个名额；Pro到期后超过12个的个人计划如何处理；会员训练进行中到期如何处理。',
'doxcnf3Q2yhBOB6cKtI2M3Se44c':'个人计划数量：免费12个，Pro不限（已确认；计数细则暂定）',
'doxcnOnWgQCw8kl4zwJLOSLtRmb':'已确认：免费用户最多12个个人计划，Pro有效期间不限数量。计数暂定包含保留的个人模板及复制件，不含官方加入列表、草稿、历史和已删除模板；删除释放名额仍待确认。Pro到期后已有超过12个个人计划时如何查看、训练、编辑和新建，待下一项确认，不自动删除或锁定。',
'doxcnxXhGAL2Lr2hn1JAr2QqnIe':'免费状态从11个创建第12个，再新建或复制第13个；切换有效Pro后创建第13个及更多计划。删除释放名额及到期超额场景待规则确认后补充。',
'doxcn8wamVrJfhrSDTqV4yxg3Ed':'免费用户第12个成功，第13个受限且草稿保留；有效Pro可继续创建和复制，不受12个上限限制。到期超额处理暂不作为已确认验收。'
}
for x in r.iter('p'):
 t=''.join(x.itertext());new=t
 new=new.replace('免费用户最多创建12个个人计划，动作库全部开放。','免费用户最多创建12个个人计划，Pro有效期间不限数量，动作库全部开放。')
 new=new.replace('免费用户最多12个个人计划，完整动作库开放；','免费用户最多12个个人计划，Pro有效期间不限数量，完整动作库开放；')
 new=new.replace('Pro个人计划上限待确认。','Pro有效期间个人计划不限数量。')
 new=new.replace('个人计划数量显示当前数量/12，官方组合独立标识。','免费用户显示当前数量/12；有效Pro显示当前数量，不显示12个上限。官方组合独立标识。')
 new=new.replace('第13个新计划不能创建，但仍可给已有计划加动作；','免费用户第13个新计划不能创建，但仍可给已有计划加动作；有效Pro创建数量不限；')
 if new!=t:u[x.get('id')]=new
for i,(bid,t) in enumerate(u.items()):
 x=next(x for x in r.iter() if x.get('id')==bid);tag=x.tag;attrs=' done="false"' if tag=='checkbox' else ''
 p=Path(f'product/prd-patches/unlimited-{i}.xml');p.write_text('<'+tag+attrs+'>'+escape(t)+'</'+tag+'>')
 j=json.loads(subprocess.run(['lark-cli','docs','+update','--as','user','--doc','KWUJdGZVQo4mGZxDbrccevjzn5c','--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True).stdout);assert j.get('data',{}).get('result')=='success',j
print('updated',len(u))
