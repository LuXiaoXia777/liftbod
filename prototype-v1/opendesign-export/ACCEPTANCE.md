# 验收结果

当前页面目录与截图已按最新交互重新导出，共 93 个产品状态。以下旧验收记录保留作历史证据，不代表本次全量功能回归。

日期：2026-11-20。真实 Chromium 157.0.8103.79，通过 file:// 打开独立HTML；手机视口393×852及桌面1440×1000。不是iPhone原生App或Safari实机测试。

- 业务逻辑：16/16通过（node:test）。
- 既有训练业务浏览器回归（强制登录变更前）：29/29通过；原跳过引导用例已被最新强制登录用例替代。
- 状态渲染：92/92，页面异常0，横向溢出0，英文模式中文残留0。
- 浏览器交互期间外部HTTP(S)请求：0。
- 逐屏截图由 Skill 的 export-boards.mjs 机械导出，同版本React界面，无手工拼造屏幕。

## 实际浏览器验证

| 场景 | 结果 |
|---|---|
| A01 complete official program → first login → save → calendar | PASS |
| A01 partial official workout saves without check-in | PASS |
| A02 profile and subscription do not reorder official list | PASS |
| A03 12-plan limit preserves attempted name and selected movements | PASS |
| A04/A05 library creates plan directly and cancellation retains selection | PASS |
| A06/A25 draft persists inputs and completion across file reload | PASS |
| A07 pending skip and draft discard do not delete templates | PASS |
| A08 invalid input cannot complete; rest starts and undo removes completion | PASS |
| A09 paywall cancel and success return to the original program | PASS |
| A10 expiry disables set entry but permits save | PASS |
| A11 save failure and retry create exactly one history record | PASS |
| A12 private note edits without altering completed sets | PASS |
| A13 deleting one of same-day records keeps remaining day | PASS |
| A14/A15 neutral muscle map remains unchanged across period filters | PASS |
| A15 units change display without modifying recorded kilograms | PASS |
| A16 deleting personal template keeps draft and history snapshots | PASS |
| A22 new personal exercise starts with five empty sets | PASS |
| A23 recent three sets retain per-set values but no completion | PASS |
| A24 adding a sixth set preserves earlier values and completion | PASS |
| A26 different targets and program calendars are independent | PASS |
| Extra tutorial genuinely pauses and resumes local animation | PASS |
| Extra manual history validation and save update calendar | PASS |
| Extra first login cancellation retains draft and no history | PASS |
| Extra phone-sized view keeps core controls in viewport | PASS |
| Extra editor selection creates directly with no parameter form | PASS |
| Extra replacing unfinished movement keeps completed work and template | PASS |
| Extra onboarding answers resume at same question after refresh | PASS |
| Extra paywall cancellation restores detail scroll position | PASS |
| Extra mobile demo purchase and reset controls remain usable | PASS |

## 验证范围说明

A01—A16及A22—A26沿用原PRD编号；原文没有A17—A21。报告列出实际操作，并不声称每条大场景的所有组合均已穷举。A03完整20→12→11计数边界、A23历史读取及A26同日去重另有纯业务逻辑测试；浏览器验证对应关键入口。长期颜色阈值、官方历史更正打卡正式规则、真实账号冲突、支付/同步均未确认或未接入，不算已完成生产验收。

人工视觉检查覆盖欢迎、首页、官方详情、训练输入、首次登录、动作库、人体统计，以及实际导出总览和分组图。自动检查不能替代目标用户体验测试。最终交付校验见 verification/delivery-validation.txt。

## 交互说明修复回归

三个交付入口均验证通过：初始说明、选择答案、下一题、首页、登录弹窗、邮箱弹窗、模式切换和窄窗口。说明通过当前嵌入页面实时同步；不会写入或重置用户本地训练数据。见 verification/live-notes-check.json。

## 目录同步与出生日期回归

上一轮86个目录入口验证通过；当前页面及弹窗自动高亮，目录预览不覆盖原交互进度，可返回继续。出生年、月、日选择通过闰年、未来日期与刷新保留检查。见 verification/directory-birth-check.json。

## 强制引导与账号入口

最新浏览器检查见 verification/auth-gate-check.json：必填校验、注册、Apple 登录、失败重试、刷新门禁及旧数据迁移；92个状态渲染无异常。此前 live-notes-check 与 directory-birth-check 为上一轮验证记录，旧跳过流程已失效。

## 中文验证

92个状态中文默认显示，无横向溢出；品牌、人名、单位及用户原文保留。当前交付仅保留中文界面和中文预览图。

## 首页改版回归

本周概况、无记录隐藏、统一卡片、分类连续列表、点击定位和滚动高亮已验证。见 verification/home-refresh.json。

## 周期排期回归

首次频次选择、今天起排期、日期横向拖动、三类日期状态、自动顺延开关、重新生成与撤销的确认/取消路径已验证；16项业务测试通过。见 verification/cycle-check.json。

## 首页布局隔离修复

官方列表的定位补白已移入独立组件，采用声明式样式；官方/个人分支使用独立身份。4种个人计划状态各反复切换5次，标题无残留内边距；6个其他页面与修复前版本的文案、布局和计算样式对比一致。见 verification/home-isolation.json。

## 训练列表回归

顶部计时与操作、纵向展开收起、输入保留、结束保存、退出丢弃及刷新后无残留已验证。见 verification/training-accordion.json。
