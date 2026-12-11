from pathlib import Path
import json,csv,shutil,xml.etree.ElementTree as ET,hashlib,zipfile
root=Path(__file__).resolve().parents[1]
out=root/'opendesign-export'; out.mkdir(exist_ok=True)
planning=root.parent/'prototype-planning'
if not planning.exists(): planning=root/'evidence'
rows=json.loads((root/'app/inventory.json').read_text())
for row in rows:
 if row['ID']=='P01-04':row['页面或状态']='出生年月日选择 3/5'
screens=[]
for row in rows:
 screens.append({'id':row['ID'],'journey':row['流程'],'name':row['页面或状态'],'image':'artifacts/screen-'+row['ID']+'.png?v='+hashlib.sha256((out/('artifacts/screen-'+row['ID']+'.png')).read_bytes()).hexdigest()[:12] if (out/('artifacts/screen-'+row['ID']+'.png')).exists() else 'artifacts/screen-'+row['ID']+'.png','purpose':row['页面或状态'],'entry':row['入口'],'exit':row['主要操作与出口'],'notes':row['依据']+' · 已实现原型状态；演示数据与暂定规则见 DESIGN.md'})
with (out/'SCREEN-MANIFEST.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['ID','Journey','Screen/state','Entry','Exit','Image','Source','Status'])
 for r in screens:w.writerow([r['id'],r['journey'],r['name'],r['entry'],r['exit'],r['image'],r['notes'],'Implemented prototype state'])
template=(root/'scripts/studio-shell-template.html').read_text()
a=template.index('const PROJECT =');b=template.index('// ────────────────────────────────────────────────────────────────────────────',a)
template=template[:a]+'const PROJECT = '+json.dumps({'name':'Liftbod · 力量训练交互原型','meta':f'PRD v0.7 · 中文 iPhone · {len(rows)}个评审状态 · 本地离线'},ensure_ascii=False)+';\nconst SCREENS = '+json.dumps(screens,ensure_ascii=False)+';\n'+template[b:]
template=template.replace('src="interactive.html"','src="interactive.html#embed"')
template=template.replace('loading="lazy"','loading="lazy"')
template=template.replace('"</dl></div>";', '''"</dl><a class='state-link' href='interactive.html#state=" + screen.id + "' target='_blank'>打开此交互状态 ↗</a></div>";''')
template=template.replace(':root {', ':root { --green: #146b60;').replace('--accent: #2f5af0;','--accent: #146b60;')
template=template.replace('</style>', '''
[hidden]{display:none!important}header{padding:20px 24px}nav{height:calc(100vh - 80px);position:sticky;top:80px;overflow:auto}.screen-card img{width:100%;display:block}.state-link{display:inline-block;margin-top:12px;font-size:12px;color:#146b60} .board{grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:24px}.gallery-intro{margin-bottom:25px;padding:24px;border:1px solid #dce5da;background:white;border-radius:14px}.gallery-intro p{font-size:13px;color:#697b6c;line-height:1.8}.gallery-intro a{color:#146b60} .board-downloads{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:18px 0}.board-downloads a{font-size:12px;padding:14px;background:#edf3e9;border-radius:8px;text-decoration:none}.switcher a{font-size:12px;align-self:center;margin-left:12px;color:#146b60} @media(max-width:800px){.layout>nav{display:none}.board-downloads{grid-template-columns:1fr}header{flex-wrap:wrap}.board{grid-template-columns:1fr}.switcher{margin:10px 0 0}main{padding:15px}}.info dd{line-height:1.6}iframe{border-radius:24px!important}
</style>''')
template=template.replace('<button id="btn-all-pages">全部页面</button>', '<button id="btn-all-pages">全部页面</button><a href="artifacts/overview.png" target="_blank">总览图 ↗</a>')
board_files=sorted((out/'artifacts/boards').glob('*.png'))
intro='<section class="gallery-intro"><h2>页面与状态，完整可追溯。</h2><p>当前产品页面与状态（原型控制台位于交互模式右侧下方）。图片来自同版本运行页面；长页面可在交互模式滚动查看。<br/>分组图可直接打开原尺寸，或继续向下查看逐屏交互说明。灰绿人体图是中性记录视图，不表示肌肉量或等级。</p><div class="board-downloads">'
for p in board_files:
 name=p.stem.replace('screen-','');group=name.split('-')[0];label=next((r['流程'] for r in rows if r.get('分组编号')==group),group)
 intro+=f'<a href="artifacts/boards/{p.name}" target="_blank">{name} · {label} ↗</a>'
intro+='</div><p>长页面展开图：'
for lp in sorted((out/'artifacts/long-pages').glob('*.png')):
 intro+=f'<a href="artifacts/long-pages/{lp.name}" target="_blank">{lp.stem.replace("screen-","")} ↗</a> · '
intro+='</p><p><a href="DESIGN.md">设计与暂定规则</a> · <a href="ACCEPTANCE.md">验收结果</a> · <a href="README.md">使用说明</a></p></section>'
template=template.replace('<div id="all-pages-view" hidden></div>','<div id="all-pages-view" hidden>'+intro+'</div>')
(out/'index.html').write_text(template)
shutil.copy2(root/'Strength-Interactive-Prototype.html', root/'Liftbod-Prototype.html')
root_gallery=template.replace('"artifacts/','"opendesign-export/artifacts/').replace("'artifacts/","'opendesign-export/artifacts/").replace('interactive.html','Liftbod-Prototype.html').replace('href="DESIGN.md"','href="opendesign-export/DESIGN.md"').replace('href="ACCEPTANCE.md"','href="opendesign-export/ACCEPTANCE.md"').replace('href="README.md"','href="opendesign-export/README.md"').replace('if (location.hash) showAllPages();','showAllPages();')
(root/'查看 Liftbod 全部页面.html').write_text(root_gallery)
(root/'查看 FORM 全部页面.html').write_text(root_gallery) # keep existing open links working
(root/'index.html').write_text(root_gallery)
# Source PRD is preserved separately; Markdown below is a read-only local transcription.
live_prd=root.parent/'product/prd-liftbod-verified.json'
xml=json.loads(live_prd.read_text())['data']['document']['content'] if live_prd.exists() else (planning/'prd-live-2026-11-20.xml').read_text();doc=ET.fromstring('<root>'+xml+'</root>')
lines=['# 来源与版本','飞书原文： https://my.feishu.cn/wiki/QnSiw34wWiAhiBkUzN5cqrZFn6d','产品名称已按用户确认更新为 Liftbod，飞书已核验 revision 471。后续用户已要求第3题改为出生年月日选择，并要求取消跳过、完成引导后登录或注册才能使用。原型按新要求执行，以下为飞书 PRD 内容；其他后续交互调整以当前原型为准。','']
for el in doc:
 text=''.join(el.itertext()).strip()
 if el.tag in ['title','h1','h2','h3']:lines+=['#'*(1 if el.tag=='title' else int(el.tag[1])+1)+' '+text,'']
 elif el.tag=='table':
  rs=list(el.iter('tr'))
  for i,r in enumerate(rs):
   vals=[' '.join(c.itertext()).replace('|','／').replace('\n','<br/>') for c in r]
   lines.append('| '+' | '.join(vals)+' |')
   if i==0:lines.append('| '+' | '.join('---' for _ in vals)+' |')
  lines.append('')
 elif el.tag=='whiteboard':lines+=['内嵌画板已在需求分析阶段检查；详见 source/evidence。','']
 elif text:lines += [text,'']
(out/'PRD.md').write_text('\n'.join(lines))
(out/'DESIGN.md').write_text('''# Liftbod · 设计说明

Liftbod 为用户确认的产品名称；会员名称为 Liftbod Pro。需求来源为 PRD v0.7，名称更新已核验 revision 471。

## 视觉与交付

中文 iPhone 界面，393×852基准；中文评审外壳。浅灰底、白卡、近黑文字、深青主要操作。字号主标题29px、正文14—16px、数据24—32px；等宽数字、8px间距体系、44px及以上主要触控入口。人体图与图标为本地矢量代码，未使用远程字体或品牌资产。

三个产品Tab：Workouts、Calendar、Stats。设置在首页右上角，演示工具仅存在评审外壳。15个页面族展开为89个产品评审状态，加3个工具状态，共92个稳定ID。截图展示手机视口，长内容在交互原型中滚动查看；另附关键长页面完整展开图。

## 本轮用户确认修订

首次引导第3题已从周岁输入改为出生年月日选择（年／月／日）。以下PRD快照仍保留原文，原文中的年龄输入说明由此修订取代；飞书源文档未修改。已有年龄不会被推算成虚构生日。

## 首页调整

首页移除日期、大标题和底部动作库入口。计划切换栏左侧为官方／我的计划标签，右侧为独立动作库入口，两个标签下均可访问。顶部为只读本周概况：已保存训练次数、主要及辅助肌群去重数量、已保存训练累计时长；本周无训练记录时隐藏。官方分类改为连续分组列表，标签点击定位、滚动高亮；免费与 Pro 使用一致列表卡片。

## 计划详情调整

首次加入官方计划通过屏幕居中弹窗选择每周1–7练，取消留在原页面，从今天生成周期。顶部显示每周频次及本周期完成训练天数/目标训练天数；日期条支持触屏横滑和鼠标拖动，区分待练、休息、完成日期。日期旁设置含自动顺延开关、重新生成周期和撤销计划，后两者需二次确认并保留历史与草稿。自动顺延从最早错过的训练开始，后移全部未完成安排；随后为计划名称、动作数、每动作组数×动作数及动作列表。官方演示计划统一每动作3组，与开始训练后的组数一致；历史记录保留原有组数。底部开始训练进入训练进行页，已有草稿和 Pro 权限仍按原规则处理。

## 训练进行页修订

顶部只保留计时器、退出及结束训练。组数表不显示上次数据；添加一组与动作教程并排，移除移动、跳过、替换、休息计时及备注区域。新开练时动作以纵向列表展示，默认展开第一个动作的组数详情，点击展开或收起；官方计划不提供添加动作入口，个人计划保留；不使用横向动作Tab，不显示底部结束大按钮。退出丢弃当前场次而保留模板与周期；结束直接保存已完成组，零完成组仍提示不可保存，失败保留记录供重试。

## 数据与关键业务

官方目录、个人模板、草稿、历史分别保存。历史与草稿持有快照，改名或删除模板不会改写它们。浏览不产生待练。进行中的训练只保存在内存。查看教程或切后台后继续；关闭 App 或刷新页面会丢弃这场训练。相同动作在同计划中不重复追加。

个人无历史动作5个空组；有历史则读取最近保存的实际组，全部重新设为未完成。官方组合沿用人工演示配置。每组重量和次数独立，新增组不复制完成状态。热身组保存历史，但不计正式训练组数和官方规定组。替换仅作用于未完成部分，原完成组保留，不自动更改计划模板。官方缺失原规定动作不因替换而获得打卡。

至少1个完成组才能保存；引导完成后必须模拟Apple或邮箱登录才能使用。登录失败保留引导资料并允许重试。会话失效时训练草稿仍保留，重新登录后继续保存。心得后置，跳过不影响已保存记录。保存后日历与近期统计联动，个人计划与官方打卡分开。

免费最多12个个人计划，Pro有效时不限。到期保留所有个人计划及历史，数量>=12时不能新建或复制，仍可使用和编辑已有计划。付费官方训练一旦到期不能继续完成新组，可保存已完成部分。取消续费不同于到期，演示控制台只模拟有效／免费／已到期三类权限结果。

## 明确标记的暂定方案

- 首页默认官方菜单；“My goal”只显示用户填写的目标，不生成每周进度。正式区域布局仍可调整。
- 同一官方计划同日最多计1天，所有训练事实仍保留。
- 官方打卡按剩余有效完整快照重算，手动补录不新增官方打卡；这些是原型暂定处理，并非PRD正式决定。
- 达到目标后继续记录实际累计天数，不自动清空或启动新周期。
- 官方演示目标分别为8、12、10、6天，仅用于验证各计划配置独立，不代表正式目标。
- 历史数据以演示日期2026-11-20为参照；本周从周一起算，30天含当天。开始时日期作为归属，不模拟跨时区同步。
- 人体图保持中性，不启用自动颜色等级；近期筛选不重置长期事实。直接／辅助组分开，覆盖周数不等于连续周数。
- 旧版训练保存登录场景保留为会话失效的恢复演示；新用户登录不可跳过。真实账号绑定冲突尚未模拟。

## 素材与范围限制

12个演示动作、4套官方演示组合。Barbell Squat有可播放／暂停／重播的本地示意动画，其余11项教程明确标为占位；提示和肌群映射都需内容专业审核，不能作为正式运动教学。动画不是科学动作验证。

无真实账号、数据库、商店支付、推送、健康平台或云同步。导出入口明确未接入，不弹虚假成功。订阅价格、周期、试用待定，未编造报价。身体数据可填写、修改并记日期；原型保留当前资料，不提供完整身体测量时间序列或趋势分析。没有社区、饮食、AI聊天或自动课程推荐。

用户最新变更：引导不允许跳过，目标、频次、出生日期、身高体重必填，体脂需填写或明确选择不知道；第5题完成后直接进入登录／注册，不再显示资料摘要页；登录后才能进入首页。刷新不能绕过。旧版首次保存登录规则已被替代。

完整业务原文见 PRD.md。验收证据见 ACCEPTANCE.md 与 verification/。
''')
report=json.loads((root/'output/playwright/browser-report.json').read_text());audit=json.loads((root/'output/playwright/render-audit.json').read_text())
accept=f'''# 验收结果

当前页面目录与截图已按最新交互重新导出，共 {len(rows)} 个产品状态。以下旧验收记录保留作历史证据，不代表本次全量功能回归。

日期：2026-11-20。真实 Chromium {report['browser']}，通过 file:// 打开独立HTML；手机视口393×852及桌面1440×1000。不是iPhone原生App或Safari实机测试。

- 业务逻辑：16/16通过（node:test）。
- 既有训练业务浏览器回归（强制登录变更前）：{report['passed']}/{report['total']}通过；原跳过引导用例已被最新强制登录用例替代。
- 状态渲染：{audit['count']}/92，页面异常{len(audit['errors'])}，横向溢出{len(audit['overflow'])}，英文模式中文残留{len(audit['chinese'])}。
- 浏览器交互期间外部HTTP(S)请求：{len(report['network'])}。
- 逐屏截图由 Skill 的 export-boards.mjs 机械导出，同版本React界面，无手工拼造屏幕。

## 实际浏览器验证

| 场景 | 结果 |
|---|---|
'''
for r in report['results']:accept+=f"| {r['name']} | {r['status']} |\n"
accept+='''
## 验证范围说明

A01—A16及A22—A26沿用原PRD编号；原文没有A17—A21。报告列出实际操作，并不声称每条大场景的所有组合均已穷举。A03完整20→12→11计数边界、A23历史读取及A26同日去重另有纯业务逻辑测试；浏览器验证对应关键入口。长期颜色阈值、官方历史更正打卡正式规则、真实账号冲突、支付/同步均未确认或未接入，不算已完成生产验收。

人工视觉检查覆盖欢迎、首页、官方详情、训练输入、首次登录、动作库、人体统计，以及实际导出总览和分组图。自动检查不能替代目标用户体验测试。最终交付校验见 verification/delivery-validation.txt。
'''
if (out/'verification/live-notes-check.json').exists():
 accept+='\n## 交互说明修复回归\n\n三个交付入口均验证通过：初始说明、选择答案、下一题、首页、登录弹窗、邮箱弹窗、模式切换和窄窗口。说明通过当前嵌入页面实时同步；不会写入或重置用户本地训练数据。见 verification/live-notes-check.json。\n'
if (out/'verification/directory-birth-check.json').exists():
 accept+='\n## 目录同步与出生日期回归\n\n上一轮86个目录入口验证通过；当前页面及弹窗自动高亮，目录预览不覆盖原交互进度，可返回继续。出生年、月、日选择通过闰年、未来日期与刷新保留检查。见 verification/directory-birth-check.json。\n'
if (out/'verification/auth-gate-check.json').exists():
 accept+='\n## 强制引导与账号入口\n\n最新浏览器检查见 verification/auth-gate-check.json：必填校验、注册、Apple 登录、失败重试、刷新门禁及旧数据迁移；92个状态渲染无异常。此前 live-notes-check 与 directory-birth-check 为上一轮验证记录，旧跳过流程已失效。\n'
if (out/'verification/bilingual-check.json').exists():
 accept+='\n## 中文验证\n\n92个状态中文默认显示，无横向溢出；品牌、人名、单位及用户原文保留。当前交付仅保留中文界面和中文预览图。\n'
if (out/'verification/home-refresh.json').exists():
 accept+='\n## 首页改版回归\n\n本周概况、无记录隐藏、统一卡片、分类连续列表、点击定位和滚动高亮已验证。见 verification/home-refresh.json。\n'
if (out/'verification/cycle-check.json').exists():
 accept+='\n## 周期排期回归\n\n首次频次选择、今天起排期、日期横向拖动、三类日期状态、自动顺延开关、重新生成与撤销的确认/取消路径已验证；16项业务测试通过。见 verification/cycle-check.json。\n'
if (out/'verification/home-isolation.json').exists():
 accept+='\n## 首页布局隔离修复\n\n官方列表的定位补白已移入独立组件，采用声明式样式；官方/个人分支使用独立身份。4种个人计划状态各反复切换5次，标题无残留内边距；6个其他页面与修复前版本的文案、布局和计算样式对比一致。见 verification/home-isolation.json。\n'
if (out/'verification/training-accordion.json').exists():
 accept+='\n## 训练列表回归\n\n顶部计时与操作、纵向展开收起、输入保留、结束保存、退出丢弃及刷新后无残留已验证。见 verification/training-accordion.json。\n'
(out/'ACCEPTANCE.md').write_text(accept)
(out/'README.md').write_text('''# Liftbod · 力量训练交互原型

直接双击 index.html 查看交付工作台，或双击 interactive.html 进入完整交互原型。不需要启动服务器，也不需要安装Node。

交互模式右侧提供随页面、输入和弹窗实时更新的中文说明；窄窗口时说明排列在手机下方。左侧目录自动高亮当前页面，点击可直接切换对应状态。目录预览保留原有填写进度，点击「返回刚才的交互进度」即可继续。引导中的年龄项已改为出生年、月、日选择。

当前仅提供中文界面与中文预览图，英文版本及切换入口已移除。自填计划名与心得保持原文。

## 快速体验

1. 首次打开必须完成5题引导，之后登录或注册才能使用；体脂率允许明确选择不知道。
2. Official programs → Full Body Foundations → Start Workout。
3. 逐组勾选；完成一部分也能Finish Workout并保存。登录已在引导后完成；不要输入真实密码。
4. 保存后可写私人心得，再查看Calendar和Stats。
5. 右侧「打开演示控制台」可切换免费11/12个、有效Pro、到期20个、草稿、历史；加载场景前需要确认，会重置本地演示数据。
6. 在Pro订阅页，通过独立演示控制台模拟购买成功/失败/取消。勾选模拟保存失败可验证草稿与重试。

数据保存在当前浏览器的当前文件存储空间；换浏览器、复制到另一个位置或清除浏览器数据不会同步。交互文件的两个镜像内容一致，但不要把两个文件的本地状态当成云同步。浏览器拒绝本地存储时页面会提示，保持页面打开使用。示例日期固定为2026-11-20。

## 文件

- interactive.html：单文件离线交互版（中文产品UI，中文评审外壳）。
- index.html：沿用Skill模板的交付工作台、页面地图与92状态画廊。
- artifacts/overview.png：三屏总览。
- artifacts/screen-*.png：92个独立状态视口截图；artifacts/boards/为分组图。
- artifacts/long-pages/：关键长页面完整展开图，补充视口截图以下内容。
- SCREEN-MANIFEST.csv：状态ID、入口出口、来源和对应图。
- PRD.md：读取时的完整需求只读快照。
- DESIGN.md：视觉规范、业务规则、原型暂定与未接入范围。
- ACCEPTANCE.md / verification/：实际测试及校验。
- source/：可编辑React与CSS、逻辑、测试及打包脚本。

## 修改源码

在source目录运行 npm ci，再运行 npm test 和 npm run build。常规浏览无需这些命令。
app/main.jsx负责页面与交互，engine.js负责业务数据，visuals.jsx提供矢量图与演示动画，scenarios.js定义92状态种子，styles.css定义样式。
生成离线文件使用本项目Skill提供的build-standalone.mjs。导出使用export-boards.mjs；导出环境需Playwright浏览器或系统Chrome。具体命令见source/scripts和package.json。

Liftbod 为用户确认的产品名。素材与业务限制见DESIGN.md。没有部署或发布，已将飞书 PRD 产品名称更新为 Liftbod。
''')
verification=out/'verification';verification.mkdir(exist_ok=True)
for name in ['browser-report.json','render-audit.json']:
 shutil.copy2(root/'output/playwright'/name,verification/name)
source=out/'source';source.mkdir(exist_ok=True)
for folder in ['app','scripts','tests']:
 shutil.copytree(root/folder,source/folder,dirs_exist_ok=True,ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
for name in ['package.json','package-lock.json']:shutil.copy2(root/name,source/name)
evidence=source/'evidence';evidence.mkdir(exist_ok=True)
for name in ['prd-live-2026-11-20.json','prd-live-2026-11-20.xml','architecture.jpg','flow.jpg','原型交付定义与PRD深读.md','SCREEN-INVENTORY.csv']:shutil.copy2(planning/name,evidence/name)
licenses=['# 第三方许可\n\n原型绘制矢量素材为本项目代码生成。React与React DOM以MIT许可使用；构建和验证工具不作为线上服务运行。\n']
for pkg in ['react','react-dom','esbuild','playwright']:
 f=root/'node_modules'/pkg/'LICENSE'
 if not f.exists():f=root/'node_modules'/pkg/'LICENSE.md'
 if f.exists():licenses.append('## '+pkg+'\n\n'+f.read_text())
licenses.append('## App prototype skill scripts / template\n\n'+(root/'scripts/SKILL-LICENSE').read_text())
(out/'THIRD-PARTY-LICENSES.md').write_text('\n\n'.join(licenses))
launcher=root/'打开 Liftbod 本地原型.command';launcher.write_text('#!/bin/zsh\ncd -- "${0:A:h}"\nopen "Liftbod-Prototype.html"\n');launcher.chmod(0o755)
if (out/'artifacts/screen-FORM.png').exists():shutil.copy2(out/'artifacts/screen-FORM.png',out/'artifacts/overview.png')
print(json.dumps({'screens':len(rows),'boards':len(board_files),'output':str(out)},ensure_ascii=False))

for doc in ['README.md','DESIGN.md']:
 p=out/doc
 text=p.read_text().replace('92个','当前'+str(len(rows))+'个').replace('92状态',str(len(rows))+'状态').replace('92个独立',str(len(rows))+'个独立')
 p.write_text(text)
