# Liftbod · 健身 App

这里是 Liftbod 的项目仓库，包含前期调研、产品需求、可编辑的交互原型，以及站点归档。

| 分组 | 内容 |
| --- | --- |
| [01 前期调研](01-前期调研/) | 竞品研究、实操截图索引、竞品功能思维导图、调研备份 |
| [02 产品需求与规划](02-产品需求与规划/) | PRD V2 本地快照、需求变更记录、原型规划和早期流程方案 |
| [03 产品原型](prototype-v1/) | 当前设计规范、评审画板、全套交互源码、动作素材、构建与验收脚本 |
| [04 站点与部署归档](04-站点与部署归档/) | Liftbod 公开页与体重看板的代码和部署包 |
| [项目资料](项目资料/) | 飞书文档和截图入口、文档快照、历史归档与迁移记录 |

## 打开和接着改

1. 登录有仓库权限的 GitHub 账号，用 Codex 打开克隆后的 `liftbod` 根目录。
2. 先读 [项目入口](项目入口.md) 和 [接续说明](项目资料/接续说明.md)。根目录的 [AGENTS.md](AGENTS.md) 记录了设计与维护规则。
3. 用浏览器打开 [完整评审原型](prototype-v1/Liftbod-完整评审原型.html)。它可直接离线预览。
4. 修改原型前读 [设计规范](prototype-v1/Liftbod-设计规范.html)，进入 `prototype-v1` 维护源码。编辑后的画板和交互一起构建：

   ```bash
   cd prototype-v1
   npm ci
   npm run build
   npm test
   ```

重新构建需要 Node.js、npm 和 Python 3。浏览器自动验收需要 Chrome，命令见 [原型维护说明](prototype-v1/README.md)。

## 产品与设计依据

- 产品需求以 [飞书 PRD V2](https://my.feishu.cn/wiki/NOU3wjEj0i2rCOkrMZFczYujn5e) 为准。离线可查 [PRD V2 快照](02-产品需求与规划/product/prd-v2-questionnaire-verified.json)。
- 当前原型页面、状态和操作入口见 [页面清单](prototype-v1/app/inventory.json) 和 [功能架构图](prototype-v1/Liftbod-功能架构图.html)。
- [飞书资料目录](项目资料/飞书文档链接.md) 汇总产品定位、市场调研、竞品表和已上传截图。访问飞书或 Figma 时使用各自账号授权。
