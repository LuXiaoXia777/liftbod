import json,subprocess,xml.etree.ElementTree as E
from pathlib import Path
from html import escape
r=E.fromstring('<r>'+json.load(open('product/prd-before-v05.json'))['data']['document']['content']+'</r>')
changes={
'doxcnLRsFtWxoX3ItlpahofQX5d':'个人计划：免费用户最多12个，动作库全部开放。创建时只需命名并选动作，动作按选择顺序直接加入并保存，不要求设置顺序、组次、重量或休息，不再跳二次参数编辑。已有计划可添加或移除动作、改名、复制；执行参数在开始训练后调整。官方组合独立存放，不占12个个人名额；Pro个人计划上限待确认。',
'doxcnxM2WYJzMOjszeqLWgwJMkd':'计划名称、已加入动作列表、添加/移除动作、复制。按选择顺序展示，不出现加入前排序、组次、重量、休息设置表单。动作参数仅显示默认5组或最近记录摘要。',
'doxcnSCeSiXC32bAdEDZndVYHGg':'计划名1–40字符；创建时确认名称并选择至少1个动作后直接创建。已存在计划点添加即保存，不再二次确认参数。第13个新计划不能创建，但仍可给已有计划加动作；失败保留选择并重试。取消尚未确认的选择不改变计划。',
'doxcnVwoIiO4DQXDkHAndcGIVun':'点动作卡→P06。首页进入：选动作→加入我的计划→选择已有计划并立即加入；若新建，仅填名称后直接加入并创建。编辑页进入：添加即保存并回计划列表；训练中进入：添加到本次训练→P07。均不插入参数编辑环节。',
'doxcn6Ua66Tvvik2Q76xbPafbLh':'动作库加入流程：首页 → 动作库 → 查看教程 → 选一个或多个动作 → 加入我的计划 → 选择目标计划 → 加入成功。已有计划直接保存，新建只需名称，不要求再次编辑顺序、组次、重量或休息。无历史动作默认5组，有历史则展示最近一次已保存的该动作训练数据；开始训练后再调整参数。取消目标选择回动作库并保留已选动作。',
'doxcnb9SqRrSW7qVKCoBitlnMdb':'免费用户搜索并选择动作后能直接加入个人计划，无排序和参数设置步骤；第12个计划可创建，第13个受限且选择不丢。已有计划仍可加动作，训练时再设置各组次数重量。',
'doxcnkX1tWflb312cN6mRHMUbKf':'官方组合展示编排动作及目标参数。个人计划展示名称、动作列表、默认5组或最近一次训练摘要、管理动作入口；不要求在详情设置参数，点击开始训练后操作。',
}
# Update cells with context-sensitive phrases to eliminate obsolete mandatory second edit.
for row in r.findall('.//tbody/tr'):
 label=''.join(row[0].itertext())
 if label.startswith('P04 '):
  changes[row[0].find('p').get('id')]='P04 个人计划管理：命名、添加或移除动作'
  changes[row[2].find('p').get('id')]='新建只填名称；添加动作→P05；确认选中动作后直接保存回P03，不弹参数编辑。改名、移除、复制各自独立操作。开始训练→P07后调整组数、次数和重量。'
 if label.startswith('A04 '):
  changes[row[1].find('p').get('id')]='从动作库选择动作加入已有计划；新建时输入名称并选动作；另测试取消目标选择。'
  changes[row[2].find('p').get('id')]='已有计划立即增加动作，新计划直接创建，不出现排序/参数表单；取消未确认选择不改计划。'
 if label.startswith('A05 '):changes[row[2].find('p').get('id')]='全库可用，无Pro锁；按选择顺序直接加入目标计划，不要求参数编辑，开始训练前所有组未完成。'
 if label.startswith('记录与结束'):
  changes[row[1].find('p').get('id')]='个人计划只保存动作组合，执行参数在开练时从该动作最近已保存记录带入；无历史默认5组。带入只预填，不算已完成。训练中可调整每组次数重量并增组，勾选才计完成；只保存实际完成组，未做完计划也能结束。临时加动作默认仅影响本次，保存训练不自动改变个人计划动作成员；重复重试只生成1条历史。'
for x in r.findall('p'):
 t=''.join(x.itertext())
 if t.startswith('版本：'):changes[x.get('id')]='版本：v0.5 · 2026年11月19日 · 个人计划选动作直接加入；无历史默认5组，有历史带入最近训练数据；开始训练后调整次数重量、添加组并逐组完成。'
 if t.startswith('训练内加入流程：'):changes[x.get('id')]='训练内加入流程：选择计划 → 开始训练 → 带入每个动作的最近已保存记录，无历史默认5组 → 调整本组次数和重量 → 逐组点击完成。可添加组或临时加动作，新组/新动作默认未完成；已有完成记录保留。加入计划和设置训练参数分开，建计划阶段不重复配置。'
for i,(bid,txt) in enumerate(changes.items()):
 p=Path(f'product/prd-patches/v05-{i}.xml');p.write_text('<p>'+escape(txt)+'</p>')
 a=subprocess.run(['lark-cli','docs','+update','--as','user','--doc','KWUJdGZVQo4mGZxDbrccevjzn5c','--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True)
 j=json.loads(a.stdout);print(i,j.get('data',{}).get('result'),flush=True)
 if j.get('data',{}).get('result')!='success':print(a.stdout);raise SystemExit(1)
