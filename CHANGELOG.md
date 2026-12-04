# Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 风格。

## [1.1.0] — 2026-12-05

### 变更

- 项目更名为 **dsh-bento**（便当盒）：包名、仓库地址、面板 id、模块 id、侧边栏标题与图标数据属性全部随之调整。
- `localStorage` 前缀由 `dsh-dashboard:` 改为 `dsh-bento:`；旧键仍会作为兜底读入，番茄钟轮数与便签内容不会丢失。

### 迁移

- 从旧版升级：先移除旧插件（`dsh plugin --profile <profile> remove dsh-dashboard-board`），再安装 `dsh-bento`，然后重启宿主。
- 面板 id 由 `dsh-dashboard` 变为 `dsh-bento`，若此前把面板固定在侧边栏，需要重新固定一次。

## [1.0.0] — 2026-12-04

### 新增

- 侧边栏「看板」入口（`sidebar.panellist`）与主栏页面（`main`）注册。
- DSH 状态卡：今日 Tokens、今日花费与调用次数、缓存命中、账户余额。
- 近 7 天花费柱状图，今天高亮，支持手动刷新。
- 系统状态：当前模型、供应商、当前皮肤、用量接口状态、日期。
- 番茄钟：25/5 循环、环形进度、开始/暂停/重置/跳过、完成轮数与提示音、`localStorage` 持久化。
- 便签：自动保存、字数统计、一键清空。
- 主题变量适配与自绘图标。
