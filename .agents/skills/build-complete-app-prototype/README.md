# Complete App Prototype Delivery Skill

一个面向 Codex 的通用 App 原型交付 skill。它可以把 PRD、产品想法、竞品分析或已有的局部设计，整理成可评审、可点击、可编辑、无需服务器即可打开的完整移动端原型交付包。

## 可以做什么

- 在开始设计前建立完整的页面与状态清单；
- 设计高保真移动端页面和关键交互流程；
- 覆盖空状态、成功、校验错误、可恢复失败和删除确认等重要状态；
- 提供交互模式、全部页面模式、页面编号和实现说明；
- 生成中英文等本地化版本；
- 生成内联 CSS 与 JavaScript 的单文件离线原型；
- 交付 PRD、设计规范、页面清单、页面图、可编辑源码和 ZIP；
- 校验本地文件、离线依赖、文件一致性和交付完整性。

这个 skill 是通用原型工作流，不包含健康、医疗、金融等特定行业规范。具体产品的业务规则、合规要求和文案，应由每个项目自己的 PRD 或产品资料提供。

## 安装

通过 SSH 克隆到 Codex skills 目录：

```bash
git clone git@github.com:ClaudeStack/app-prototype-skill.git \
  ~/.codex/skills/build-complete-app-prototype
```

也可以通过 HTTPS：

```bash
git clone https://github.com/ClaudeStack/app-prototype-skill.git \
  ~/.codex/skills/build-complete-app-prototype
```

如果同名目录已经存在，请先自行备份或选择其他安装目录，不要直接覆盖已有内容。安装后重新打开 Codex 会话，使 skill 被重新发现。

## 调用

明确调用：

```text
使用 $build-complete-app-prototype，根据这份 PRD 设计完整 iOS App 原型。
需要包含全部页面、关键状态、可点击交互、中英文版本、全部页面图、离线 HTML、源码和 ZIP。
```

也可以直接描述需求；当任务明确要求完整 App 原型或 OpenDesign 风格交付时，Codex 可以自动选择这个 skill。

更多示例：

```text
使用 $build-complete-app-prototype，把这个产品想法整理成 Android 高保真交互原型，使用中文，并交付本地可打开的完整文件。
```

```text
使用 $build-complete-app-prototype，补全现有原型缺失的空状态、错误状态、订阅页和删除确认，并重新生成全部页面图与离线 ZIP。
```

## 标准交付内容

典型项目会包含：

```text
AppName-Interactive-Prototype.html
打开 AppName 本地原型.command
查看 AppName 全部页面.html
AppName-OpenDesign.zip
opendesign-export/
  index.html
  interactive.html
  README.md
  PRD.md
  DESIGN.md
  SCREEN-MANIFEST.csv
  artifacts/
  source/
```

实际文件名可以根据项目语言和平台调整，但必须保持交付入口清楚、离线文件可用、清单与实现一致。

## 仓库结构

```text
SKILL.md
agents/openai.yaml
references/delivery-standard.md
references/studio-shell-template.html
scripts/build-standalone.mjs
scripts/export-boards.mjs
scripts/validate-delivery.mjs
tests/
.github/workflows/ci.yml
```

- `SKILL.md`：skill 的入口和完整工作流；
- `agents/openai.yaml`：Codex 中显示的名称、简介和默认调用语句；
- `references/delivery-standard.md`：页面清单、视觉、交互、文件和验证标准；
- `references/studio-shell-template.html`：交付页(studio shell)的参考模板,含页面地图、交互/全部页面模式和注释面板;
- `scripts/build-standalone.mjs`：把 React 原型打包为离线单文件 HTML,支持 Tailwind 编译与本地资源内联;
- `scripts/export-boards.mjs`：用 Playwright 把全部页面视图里标了 `data-screen-id` 的页面批量截成板图和总览图;
- `scripts/validate-delivery.mjs`：检查交付文件、离线 HTML、页面清单一致性、ZIP 完整性和启动器可执行位;
- `tests/` + `.github/workflows/ci.yml`：脚本的自动化测试(`node --test tests/*.test.mjs`)和 GitHub Actions CI。

## 使用辅助脚本

目标原型项目需已安装 `esbuild`;若 CSS 使用 Tailwind,还需安装 `@tailwindcss/cli`(v4)或 `tailwindcss`(v3),脚本会自动编译,缺失时会直接报错而不是产出无样式文件。示例：

```bash
node scripts/build-standalone.mjs \
  --root /path/to/project \
  --entry standalone-entry.tsx \
  --css app/globals.css \
  --out AppName-Interactive-Prototype.html \
  --out opendesign-export/interactive.html \
  --title "AppName — Offline Interactive Prototype" \
  --lang zh-CN
```

导出全部页面板图(目标项目需装 `playwright`,或 `playwright-core` + 本机 Chrome;页面根元素需标 `data-screen-id`)：

```bash
node scripts/export-boards.mjs \
  --root /path/to/project \
  --html "查看 AppName 全部页面.html" \
  --out-dir opendesign-export/artifacts \
  --overview opendesign-export/artifacts/overview.png
```

验证交付包：

```bash
node scripts/validate-delivery.mjs \
  --root /path/to/project \
  --html AppName-Interactive-Prototype.html \
  --html opendesign-export/interactive.html \
  --lang zh-CN \
  --manifest opendesign-export/SCREEN-MANIFEST.csv \
  --zip AppName-OpenDesign.zip \
  --exec "打开 AppName 本地原型.command" \
  --require opendesign-export/index.html \
  --require opendesign-export/PRD.md \
  --require opendesign-export/DESIGN.md \
  --require opendesign-export/README.md
```

校验器会检查:离线 HTML 无外部脚本/样式/图片/iframe/媒体依赖、无 localhost/127.0.0.1、清单 ID 唯一且逐一对应存在的页面图、ZIP 完整性、`.command` 可执行位;网络 API 调用和残留远程 URL 会以 WARN 提示。

## 设计原则

- 完整性优先于只做一张漂亮的首页；
- 竞品只用于理解信息架构和功能预期，不复制竞品资产；
- 页面、状态、交互、页面图和清单必须对应同一个版本；
- 默认交付本地文件，不会在未经明确要求时部署到云端；
- 默认使用确定性的本地演示数据，不接入登录、分析或远程 API；
- 不把项目特有的行业规则固化成通用 skill。

## 验证 skill

使用 Codex 自带的 skill 校验器：

```bash
python3 ~/.codex/skills/.system/skill-creator/scripts/quick_validate.py .
```

## License

MIT,见 [LICENSE](LICENSE)。
