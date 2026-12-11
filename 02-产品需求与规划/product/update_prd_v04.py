import json,subprocess,xml.etree.ElementTree as E
from pathlib import Path
from html import escape
r=E.fromstring('<r>'+json.load(open('product/prd-before-v04.json'))['data']['document']['content']+'</r>')
changes={
'doxcnDCGEZbhHpOhQNNQzzpP5Lc':'版本：v0.4 · 2026年11月19日 · 补齐首次引导题、首页我的计划与目标、独立动作库及动作教程、逐组训练和训练中加动作。原型暂定规则与已确认要求分开记录。',
'doxcntkAhJ7eL0uzpvk6XYBJiBg':'动作库是独立的大功能，首页设固定入口，个人计划编辑和训练执行页也能进入。支持名称搜索、肌群及器械筛选；每个动作都需动画教程，详情包含动作动画、动作要点、主要及辅助训练肌群解析图。选动作后可加入我的个人计划；训练中可将动作直接追加到本次训练。这里只新增训练动作，不另做训练中器材管理。',
'doxcnvhHseO2pMJX1K2w14Ltwqc':'开始训练：先在我的计划中选一个计划组合，再进入动作列表，选择动作后逐组训练。每组清楚展示组号、目标次数、本组重量、上次记录和完成勾选，可修改为实际次数和重量。只有勾选的组计入完成。动作支持未开始、部分完成、已完成三种状态；只有该动作当前保留的全部组完成后才显示整动作勾选，不能一键把未做的组算为完成。训练中可添加新动作、调整顺序或跳过动作，不必完成整套计划才能保存。',
'doxcnbPTmTsJWAiLmEBRVw2j5ad':'首页从上到下：我的训练计划（含待继续卡、最近计划、查看全部、新建）；我的目标摘要与修改入口；固定动作库入口；系统推荐官方组合。我的计划区分已加入官方组合与自己创建的计划，不混用12个个人计划名额。',
'doxcnFkli1cPqPJzmDs3784X9md':'我的计划卡→P03并开始；查看全部展开计划列表；新建→P04；继续→P07；修改目标→P01对应题目；动作库→P05。个人计划数量显示当前数量/12，官方组合独立标识。',
'doxcnW9VSZHbcKhkmsOJhSszlaf':'P05 动作库：首页、计划编辑或训练中进入',
'doxcnqsxoF7foh7b4RktbNoXszc':'完整动作库，免费开放；名称搜索、肌群和器械筛选；动作卡展示名称、器械及动画预览入口；多选与已选数量。',
'doxcnovvdfRzq5e06l5qauZQaeg':'点动作卡→P06。首页进入：选动作→加入我的计划→选择已有个人计划或新建→P04确认保存。编辑页进入：添加后回P04。训练中进入：添加到本次训练→P07，不再要求选模板。',
'doxcnmX3q9XEZewWfNMLjumwlBe':'无结果可清空筛选；取消不添加。无个人计划时可新建，达到12个仍能加入已有计划。相同动作已存在时定位该动作并允许加组，不悄悄重复创建；操作后保留原搜索条件。',
'doxcneI7xfLlp0KWju9hxSjz2Kd':'每个动作有可播放/暂停/重播的动画教程；动作名称、器械、动作要点；人体正背面肌群解析图，区分主要与辅助肌群并标名称。训练中可查看上次记录。解析图说明动作练哪里，不沿用统计页的训练量红色色阶。',
'doxcnwAsn1AKs24U215I6NfK1Rb':'首页动作库进入：加入我的计划并选目标个人计划；编辑入口：加入当前编辑计划；训练入口：添加到本次训练，或在明确的替换操作中替换原动作。返回保留来源页面状态。',
'doxcn3tBSFBIDdegK0afhltmaLb':'所有正式动作都必须配动画、要点和肌群图。原型可用明确标注的占位，但至少1个代表动作须能演示播放/暂停，不把静态图写成已完成动画。加载失败提供重试，返回不丢选择；替换只作用于未完成部分。',
'doxcn2jePWmEj7U6FWdBRP1PTbc':'计划内动作列表及动作状态；当前动作动画入口；每组独立一行：组号、目标次数、实际次数、本组重量、上次记录、完成勾选；休息计时、训练已用时、添加动作、结束。示例第1组10次×10kg、第2组8次×12kg，重量不能只在动作层设置。',
'doxcnWrnQd1Z133uXHROjygaj8g':'可选择任意动作开始，逐组填写并勾选；完成一组启动休息，可跳过或±15秒。添加动作→P05→返回本次动作列表，新动作默认未开始。支持增减未完成组、换动作、调整顺序、备注和跳过动作；结束→P08。',
'doxcnQtLBmpPc9a82lpKNQbkHxh':'只有一场进行中训练。离开保存草稿；开始另一计划先处理原草稿。未做完所有动作也能结束；至少1个有效完成组才可保存。新增动作默认只影响本次，不自动改模板。次数/时长未填有效值不能勾选，重量可0但不能负数。',
'doxcn51P07r8F8O8lVsE6SH2e3c':'展示已完成组数、参与训练的动作数、全部组完成的动作数、时长；未完成动作单列提醒，不强制补完。保存只收录勾选组，未做的动作和组不计入成绩；随后可写私人心得。',
'doxcnf5FJ6ZuAjAchz9ol5NuIyd':'首次进入首页前按第13节的题目草案收集目标、经验、每次时长、常用器械及重量单位。目标同步首页，其他答案用于推荐和训练输入设置；不在原型阶段加入无用途的长问卷。',
'doxcnOIwHvgSto3gY0zJt5U8kLe':'逐题继续/返回，进度可见；可跳过并进入P02通用组合；完成后P02显示我的目标与推荐理由。首页改目标或P15改偏好时仅打开对应字段，不重做整套问卷。',
}
# Replace selected table cell paragraphs by labels, keeping unaffected cells intact.
for row in r.findall('.//tbody/tr'):
 label=''.join(row[0].itertext())
 if label=='训练 Tab':changes[row[1].find('p').get('id')]='首页顶部我的训练计划、目标摘要；独立动作库入口；系统推荐官方组合。进入组合详情、计划编辑、动作动画与肌群解析、逐组训练和完成心得。'
 if label.startswith('记录与结束'):
  changes[row[1].find('p').get('id')]='目标与实际记录分开，每组独立次数和重量，勾选后才计完成。动作可未开始、部分完成、全部组完成；跳过不算完成。可临时加动作，不要求练完整套计划。保存只收录已勾选组；至少完成1组即可保存。临时修改默认仅影响本次，另选保存回个人模板才更新模板；官方来源及权限不改变。重复重试只生成1条历史。'
for i,(bid,txt) in enumerate(changes.items()):
 p=Path(f'product/prd-patches/v04-{i}.xml');p.write_text('<p>'+escape(txt)+'</p>')
 res=subprocess.run(['lark-cli','docs','+update','--as','user','--doc','KWUJdGZVQo4mGZxDbrccevjzn5c','--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True)
 j=json.loads(res.stdout);print(i,j.get('data',{}).get('result'),flush=True)
 if j.get('data',{}).get('result')!='success':print(res.stdout);raise SystemExit(1)
