# 执行契约

入口：
```sh
python3 /Users/design/.codex/skills/local-workflows/scripts/run.py /absolute/request.json --state /absolute/persistent-state --origin codex
```
正常 stdout 只有 JSON 摘要；退出码 0 完成，3 阻断/步骤失败，1 请求错误。批处理遇失败/阻断停止；修正后同状态目录重试，已完成且有效的步骤复用。脚本不调用模型。状态目录不得包含符号链接，应使用独立新目录；不要把原始资料目录当作状态目录。保留 runs 历史、events.jsonl 与缓存，不自动清理。

最小请求：`{"operation":"media.inspect","input":"/absolute/video.mp4"}`。
批量：`{"steps":[{"operation":"media.inspect","input":"/absolute/video.mp4"},{"operation":"media.normalize","input":"/absolute/audio.m4a"}]}`。
不支持隐式跨步骤变量替换；视频阶段依赖由 video.pipeline 内部连接。

| operation | 输入/可选参数 | 本地行为 |
|---|---|---|
| content.render | input=标准双平台 JSON，requirements 可选 | 现有内容模板渲染、结构与浏览器检查；契约见 ai-product-content/references/content-contract.md |
| titles.render | input=原 title-library JSON | 原标题库渲染器 |
| display.render | input=原 video-content-display JSON | 原展示渲染器；不补写内容 |
| gzh.validate | input=已排版 HTML | 原公众号 HTML 检查；不是 Markdown 排版或主题组件检查 |
| docx.extract | input=DOCX | 原文档提取器 |
| logo.audit | input=SVG | 原 SVG 检查；不代替视觉判断 |
| logo.export | input=SVG | 原默认变体导出；不额外安装渲染器 |
| media.inspect | input=媒体文件 | FFprobe 完整结果落盘，返回路径 |
| media.normalize | input=含音轨媒体 | FFmpeg 16kHz 单声道 WAV，用于 ASR，不修改源媒体 |
| pdf.preview | input=PDF，page=正整数默认1 | 本地单页 PNG 预览；仍需视觉检查 |
| video.pipeline | project=已有 app-video-production 项目，transcript 可选，audio 默认 true，model_path/language 可选，subtitles 可选 | 现有素材校验、音频/原稿绑定、ASR、对齐、字幕、计划、MCP 参数和门禁。audio=false 可只准备计划。不同视频 Skill 的项目格式不能混用 |
| mcp.preview | input=原 MCP plan 或适配 operations，workspace=绝对路径 | 一个真实 stdio 会话完成环境/列表/模式检查及 dry-run；apply 被拒绝，现有生产门禁保持 |
| usage.report | 无 input | 增量扫描本机 Codex 会话与选题库 CLI 统计，不读回对话正文 |

docx.extract 保留 Markdown 与 images 在同一产物目录，不支持单文件 destination。其他会生成单一 artifact 的操作支持 destination=新文件绝对路径；已有文件不覆盖。未给 destination 时，产物保留在状态目录，审核后再由既有交付流程归档。索引归档仍由原有交付流程在审核后执行。结构化内容输入必须先满足原 Skill 的内容和证据要求。

runtime.json 固定本机已核实的工具路径。更换 Python/模型/渲染依赖时先审查并更新运行时，不能偷偷下载。Whisper 当前缺失时可提供来源匹配的 transcript；脚本核对录音哈希，人工转写审核仍保留。ASR 原始 transcript、输出字幕、人工修订文件互不覆盖。

用量语义：session 使用已记录累计值，不累加每个快照；active/archive 同 ID 去重。CLI 与 session 不叠加，fork 继承历史仍可能重叠，因此观察计数不是账号账单总量。没有输入/缓存/输出字段则 null，模型请求数、内部上下文重复、未记录云端用量保持未知。统计扫描自身是本地计算；Codex 调用工具和读取摘要仍消耗模型 Token。日志中 origin=codex/local 与 executor=local 区分入口和内部执行。重复运行/cache_hit 可以验证本地复用，不等于真实 Token 节省。

生产门禁、原生剪映写入/导出/实机验收、远端 SaaS 操作、生成式图片/视频服务仍使用原有授权与技能。不得通过此入口绕过。

usage.report 可提供 local_state_roots=[绝对状态目录路径] 汇总本地阶段、cache hit、入口来源及失败后的重试次数；不擅自扫描所有磁盘状态目录，未提供的本地执行不算入统计。模型内部重复文件读取和上下文加载仍未知。
