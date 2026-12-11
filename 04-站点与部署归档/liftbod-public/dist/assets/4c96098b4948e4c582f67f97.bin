# Liftbod · 力量训练交互原型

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
- index.html：沿用Skill模板的交付工作台、页面地图与93状态画廊。
- artifacts/overview.png：三屏总览。
- artifacts/screen-*.png：当前93个独立状态视口截图；artifacts/boards/为分组图。
- artifacts/long-pages/：关键长页面完整展开图，补充视口截图以下内容。
- SCREEN-MANIFEST.csv：状态ID、入口出口、来源和对应图。
- PRD.md：读取时的完整需求只读快照。
- DESIGN.md：视觉规范、业务规则、原型暂定与未接入范围。
- ACCEPTANCE.md / verification/：实际测试及校验。
- source/：可编辑React与CSS、逻辑、测试及打包脚本。

## 修改源码

在source目录运行 npm ci，再运行 npm test 和 npm run build。常规浏览无需这些命令。
app/main.jsx负责页面与交互，engine.js负责业务数据，visuals.jsx提供矢量图与演示动画，scenarios.js定义93状态种子，styles.css定义样式。
生成离线文件使用本项目Skill提供的build-standalone.mjs。导出使用export-boards.mjs；导出环境需Playwright浏览器或系统Chrome。具体命令见source/scripts和package.json。

Liftbod 为用户确认的产品名。素材与业务限制见DESIGN.md。没有部署或发布，已将飞书 PRD 产品名称更新为 Liftbod。
