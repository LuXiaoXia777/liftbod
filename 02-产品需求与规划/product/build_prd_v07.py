from pathlib import Path
from html import escape as e
import subprocess,json,xml.etree.ElementTree as E
D='KWUJdGZVQo4mGZxDbrccevjzn5c'
rows=[
('1/9 你最希望通过训练获得什么？\nWhat is your main training goal?','单选：增加肌肉体积 Build muscle；提升力量 Get stronger；改善肌肉线条 Improve muscle definition；维持肌肉与日常体能 Maintain muscle and fitness。','同步首页目标并匹配官方组合的内容标签。线条目标不承诺减脂速度，不自动加入减重、饮食或目标体重模块。跳过显示待设置。'),
('2/9 你累计进行了多久的规律力量训练？\nHow much consistent strength-training experience do you have?','单选：从未规律练过／刚开始；有经验但不足1年；1年至不足2年；2年至不足3年；3年及以上。','区间不重叠；不是注册健身房多久，而是实际训练经历。仅作为经验参考，不凭年限认定动作技术或指定重量。跳过则不声称已适配经验。'),
('3/9 最近你的训练状态怎么样？\nHow consistent has your training been recently?','单选：刚准备开始；有练但不规律；中断后重新开始；一直规律训练。','与累计年限分开，保留“练过多年但刚回归”的情况。回归状态优先推荐已审核的回归标签组合，不直接按年限匹配最高难度。'),
('4/9 你希望每周训练几天？\nHow many days a week would you like to train?','单选：2天；3天；4天；5天及以上；还没确定。','同步首页每周训练目标和日历进度；只作为目标频次，不自动创建多日课表或安排提醒。尚未确定则不显示完成比例。'),
('5/9 你通常每次能练多久？\nHow much time do you usually have per workout?','单选：约30分钟；约45分钟；约60分钟；约90分钟。','筛选组合预计时长；首页可临时修改本次时长。跳过不按时长排除组合，实际训练不强制计时结束。'),
('6/9 你现在多少岁？\nHow old are you?','输入周岁整数，不要求完整生日；提供稍后填写。','保存个人资料，便于后续查看与经审核的年龄适用性匹配。首版没有验证的年龄算法时只记录，不凭年龄改变肌肉等级或推算训练重量。'),
('7/9 你的身高是多少？\nWhat is your height?','数值输入；cm / ft+in切换；提供稍后填写。','保存身体资料基线。单位切换保持实际数值含义，不据此估算肌肉量或自动计算动作负重。'),
('8/9 你目前的体重是多少？\nWhat is your current weight?','数值输入；kg / lb切换；可有1位小数；提供稍后填写。','记录值、单位与记录日期。首次所选重量单位作为训练显示初始单位，之后可在设置独立修改；不自动创建减重目标。'),
('9/9 你知道当前体脂率吗？\nDo you know your current body fat percentage?','知道：输入百分比；不知道／以后再记录：直接跳过。可选填测量日期，未填默认今天并允许修改。','记录用户提供值，未知保存为空而不是0%。设置→身体数据可补填；不通过身高体重、照片或训练组数猜测体脂率。')]
xml='<table><thead><tr><th>题目</th><th>题型与选项</th><th>用途与缺失处理</th></tr></thead><tbody>'+''.join('<tr>'+''.join('<td><p>'+e(v).replace('\n','<br/>')+'</p></td>' for v in row)+'</tr>' for row in rows)+'</tbody></table>'
Path('product/prd-v07-questions.xml').write_text(xml)
updates={
'doxcn9FJQOoCGXb9tLXsYipvAOe':'版本：v0.7 · 2026年11月19日 · 引导移至核心流程下方；参考竞品实操改为9题，加入年龄、身高、体重、可跳过的体脂率，移除器械题；训练年限与近期状态分开询问。',
'doxcnD51xBpt6q0yxV1TqA4i29f':'推荐方式：从已审核的官方单次组合中筛选，使用训练目标、累计年限、近期训练状态与可用时长匹配；每周频次用于首页目标，不自动多日排课。引导不问器械；组合仍明示所需器械，用户可在动作库筛选或训练中换动作。身体资料未有经审核的规则前只记录，不伪称已据此精确推荐重量。',
'doxcnb7FWYWt5SHVmbCHPCWFjAc':'身体数据纳入第一版：首次引导询问年龄、身高、体重和体脂率；体脂率未知可跳过，后续在设置→身体数据补录。体重与体脂率保留数值、单位及日期，未知为缺失值而非0；不通过人体图、组数或身高体重自动推算真实肌肉量与体脂。',
'doxcnRtCp5PntJQyJlrfta7NXyc':'推荐映射待确认：将9题答案对应到官方组合的目标、经验和回归训练标签；确定内容差异与推荐优先级。引导不采集器械；身体数据在规则未验证前只记录，不生成精确处方。',
'doxcnq9tft6tiisJQArNe1TaYrg':'首次引导共9题，见第3.1节：主要目标、累计训练年限、近期训练状态、每周频次、单次时长、年龄、身高、体重、体脂率。无器械题；单位合并到身体数值输入，体脂率不知道可稍后填写。',
'doxcnX8ovbLaso2XIqfiuEkKvth':'按目标匹配官方组合内容标签，再参考训练年限、近期状态与时长筛选排序；同分按固定内容顺序。年限长但中断后回归不能直接归为最高强度。频次只用于目标进度。引导不采集器械，不假定用户拥有全套器械；卡片与详情显示需求，允许筛选或替换动作。年龄、身高、体重、体脂未有验证规则前只记录，不凭答案估算训练重量或肌肉颜色。',
'doxcnoGlwLb6phRwOkHYPFZP1Dg':'先按功能架构、第3.1节引导和第13节交互补充制作P01—P15页面，再按流程图接通跳转。共用训练模板、草稿、历史、心得、引导答案、身体数据及会员模拟状态；相关页面联动。返回保留上下文，确认弹窗有取消路径，表单有校验。',
'doxcn5CkzuMYntmvYhGawn9GAsc':'首版引导方案：共9题，分为训练需求5题和身体资料4题。欢迎页及结果摘要不计入题数；具体文案是基于竞品研究后为本产品拟定的方案，不将竞品做法当作科学标准。删除器械题；重量及长度单位放在数值题里，不再单独占页。',
'doxcn9Xfg9sqBJxbHRKWtpdMCic':'引导交互：逐题1/9—9/9，点选后继续；返回保留答案，中途离开恢复原题。体脂题明确提供不知道／以后再记录；其他题允许稍后设置。跳过只保留为空，不填默认年龄/身高/体重/体脂。完成后摘要展示目标、年限、当前状态、频次、时长及已填身体资料，可单项修改；不自动加入付费组合、不重置现有训练。身体数据入口位于设置，体重和体脂保留带日期记录；改单位需正确换算，百分比输入要求0到100之间且不含端点，非法值不保存。',
}
root=E.fromstring('<r>'+json.load(open('product/prd-before-v07.json'))['data']['document']['content']+'</r>')
for row in root.findall('.//tbody/tr'):
 label=''.join(row[0].itertext())
 if label.startswith('P15 '):updates[row[1].find('p').get('id')]='训练偏好、训练重量单位、身体数据（年龄、身高、体重与体脂记录）；会员状态、管理订阅、恢复购买。未知体脂可在此补填；账号与导出待接入。'
 if label.startswith('A02 '):
  updates[row[1].find('p').get('id')]='选择增加肌肉、训练不足1年、近期不规律、30分钟，再更改目标或时长；分别测试多年经验但中断回归、体脂未知。'
  updates[row[2].find('p').get('id')]='推荐理由只使用已填且有内容映射的答案，不显示已匹配器械；回归状态不直接推荐最高难度；缺失体脂不填0或阻断使用。'
for i,(bid,t) in enumerate(updates.items()):
 tag='checkbox done="false"' if bid=='doxcnRtCp5PntJQyJlrfta7NXyc' else 'p'
 p=Path(f'product/prd-patches/v07-{i}.xml');p.write_text('<'+tag+'>'+e(t)+'</'+tag.split()[0]+'>')
 z=subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_replace','--block-id',bid,'--content','@'+str(p)],capture_output=True,text=True);j=json.loads(z.stdout);print(i,j.get('data',{}).get('result'),flush=True)
 if j.get('data',{}).get('result')!='success':print(z.stdout);raise SystemExit(1)
z=subprocess.run(['lark-cli','docs','+update','--as','user','--doc',D,'--command','block_replace','--block-id','doxcnxrJKc1BkY7jIXp4vumFtEf','--content','@product/prd-v07-questions.xml'],capture_output=True,text=True);print(z.stdout)
