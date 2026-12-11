import json,subprocess,xml.etree.ElementTree as E
D='JSrHdJKQfourzTxyfG5cFFDon1v'
x=E.fromstring(json.load(open('/tmp/method-handoff-current.json'))['data']['document']['content'])
assert any(e.get('id')=='doxcnFdQAvZWdimFAfHPdQT7LVc' for e in x.iter())
def p(s):return '<p>'+s+'</p>'
def link(u,t):return '<a href="'+u+'">'+t+'</a>'
def tbl(head,rows):return '<table><thead><tr>'+''.join('<th background-color="light-gray">'+p(c)+'</th>' for c in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td vertical-align="top">'+''.join(p(t) for t in (c if isinstance(c,list) else [c]))+'</td>' for c in row)+'</tr>' for row in rows)+'</tbody></table>'
intro=p('<b>最终交付三样东西：</b>填好的产品投放需求单、逐项关联的竞品依据与我方真实产品素材、运营补充的执行方案。可合并在一份《首轮投放需求与执行方案》中，不必拆成三份文档。需求单回答“为什么做、做什么”，执行方案回答“在哪里做、怎么做、花多少、何时做”。')+p('调研报告用于支持判断，方法论用于说明怎么做；两者都不能代替实际交接。列出“需要截图、预算、排期”不等于已经交付这些内容，空白模板也不算完成。')
content=p('<b>交接文档按“产品需求→依据与素材→运营执行”排列。</b>每份需求只设一个主要目标；已知内容直接填入，未知项标出缺少什么、由哪个角色补充，不能用建议值冒充已确定方案。')+tbl(['交付项','必须包含','完成标准'],[
['产品填写的投放需求单',['本轮目的、目标用户与具体场景、推广功能或服务、用户利益及承诺边界。','主要转化动作、承接页面、有效结果定义、启动依赖。'],'运营无需重新猜测为什么做、面向谁、要推广什么。影响执行的未定项明确列出，不留无说明的空格。'],
['支撑需求的依据与真实素材',['每条需求对应的竞品原始链接，以及具体借鉴点。','同一需求对应我方截图、录屏或可访问演示；注明版本、可用功能与未实现部分。'],'链接可打开，素材可使用，能看出产品如何兑现承诺。竞品素材不能代替我方素材，概念稿不能标为已上线功能。'],
['运营补充的执行方案',['对应需求的渠道与方式、素材版本和制作安排、承接路径。','预算及估算依据、负责人、起止时间、目标口径、复盘与继续／调整／停止条件。'],'Ads＋SEO、Meta分别补充自己负责的执行内容，再与产品对齐承诺和目标；预算、时间未定时只能标为草案，不能称为可启动方案。']
])+p('<b>当前交付核查（2026年12月9日）：尚未交齐。</b>文件夹中的报告与素材库可以作为输入，但还不是完整的运营交接包。')+tbl(['交付项','已有内容','尚缺内容'],[
['产品需求单',link('https://my.feishu.cn/wiki/XFGbwxLXAirvLpk8FcKcQLaan6d#doxcnCmE421A5d7CP9xq3TBZqi5','投放报告第八部分')+'已有入门、专项及激励方向；下方表格仍是填写模板。','将草案收敛为具体一轮需求，填清主要目标、承接动作和有效结果，不仅写方向。'],
['依据与我方素材',link('https://my.feishu.cn/wiki/VzjYwlqzviLt2bkiX6wcZc8UnIX','竞品原始投放与运营素材')+'已有链接；报告有代表素材拆解。','将竞品依据逐项挂到需求，并附我方真实截图／录屏／演示链接；目前“需要提供演示”只是要求。'],
['运营执行方案','报告已有渠道、素材数量与测试建议；下方有运营补充项。','形成对应需求的渠道安排、具体素材清单、预算、负责人、起止时间和调整规则；不能把建议当已确定执行方案。']
])+p('<b>下表为产品需求填写模板，不代表已完成交付。</b>正式需求应在交接文档中填好；一条需求使用同一名称或编号贯穿竞品依据、我方素材和运营方案。价格、功能可用日期与预算等缺失项，标明确认角色，确定排期后再补截止时间。')
ops=[('doxcnSQZ8f82FI9RXlyt2G7XdDe',intro),('doxcnFdQAvZWdimFAfHPdQT7LVc',content),('doxcnr84wMW9HeXtM3EbsPBlm7d',p('<b>运营执行方案填写说明：</b>下表列出运营应补充的内容，不是现成执行方案。Ads＋SEO和Meta按产品需求分别填写渠道、素材、预算与排期；预算及预计效果写明估算依据。产品复核功能承诺与业务目标，相关负责人确认预算和启动时间后，才能标记为可执行。'))]
for bid,c in ops:
 E.fromstring('<root>'+c+'</root>')
 r=subprocess.run(['lark-cli','docs','+update','--doc',D,'--command','block_replace','--block-id',bid,'--content',c,'--as','user'],capture_output=True,text=True)
 j=json.loads(r.stdout);assert j.get('ok') and j['data']['result']=='success',(r.stdout,r.stderr)
 print('Updated',bid)
