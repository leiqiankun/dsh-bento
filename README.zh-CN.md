# dsh-bento

[English](README.md) · **简体中文**

[![license](https://img.shields.io/badge/license-MIT-4c6ef5.svg)](#许可)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.2--rc.1-4c6ef5.svg)](#兼容性)
[![platform](https://img.shields.io/badge/platform-web-4c6ef5.svg)](#)

DeepSeek Harness（DSH）Web GUI 的「便当盒」面板：把 DSH 当前的运行状态、用量数据和专注工具放进同一个页面 —— 一眼看到今天花了多少、用的是哪个模型，然后开一个番茄钟干活。

![便当盒](docs/preview.png)

## 功能

### DSH 状态

| 卡片 | 内容 | 数据来源 |
|---|---|---|
| 今日 Tokens | 输入 / 输出 token 总数 | `/api/dsh-usage/overview` |
| 今日花费 | 当日费用与调用次数 | 同上 |
| 缓存命中 | 从 prompt cache 读取的 token 数 | 同上 |
| 账户余额 | DeepSeek 账户余额 | 同上（`providers[].balance`） |
| 近 7 天花费 | 柱状图，今天高亮，可手动刷新 | 同上（`usage.days`） |
| 系统状态 | 当前模型、供应商、皮肤、接口状态、日期 | 同上 + `/api/skin-center/v2/active` |

- 60 秒自动刷新，接口不可用时显示「不可用」而不是空白。
- 所有接口都是同源只读请求，失败只是降级，不影响面板打开。

### 番茄钟

- 25 分钟专注 / 5 分钟休息，环形进度。
- 开始 / 暂停 / 重置 / 跳过，完成轮数计数。
- 一轮结束会响一声提示音，并提示「专注完成，休息 5 分钟吧」。
- 状态写入 `localStorage`：刷新页面、切走再回来都不丢。

### 便签

- 自动保存到本机浏览器，带字数统计和一键清空。

### 外观

- 全部使用 DSH 主题变量（`--dsw-alias-*`），浅色 / 深色 / 第三方皮肤下自动适配。
- 侧边栏图标是自绘 SVG，随面板选中态变色。

## 安装

### 1. 本地目录（开发或自用）

```sh
dsh plugin --profile <profile> add /path/to/dsh-bento
```

或在 GUI 的 **设置 → 插件 → 添加插件** 里选择这个目录。

### 2. 从 GitHub

```sh
dsh plugin --profile <profile> add github:leiqiankun/dsh-bento
```

### 3. 从 npm（发布后）

```sh
dsh plugin --profile <profile> add dsh-bento
```

安装后需要重启宿主：命令行版重新起一次 `dsh web`，桌面端把整个应用退出再打开（只刷新页面不够，插件包是在启动时解析的）。重启后左侧栏「任务看板」下方会出现 **便当盒**。

## 数据与隐私

插件只做两件事：

1. 对同源接口发只读请求：`/api/dsh-usage/overview`、`/api/skin-center/v2/active`。
2. 在浏览器 `localStorage` 里保存两项本地偏好：`dsh-bento:pomodoro`、`dsh-bento:note`（旧版 `dsh-dashboard:*` 里的数据会在首次加载时自动读入）。

没有遥测、没有外部网络请求、不读凭据、不落盘到 DSH Home。

## 兼容性

| 项 | 要求 |
|---|---|
| DSH | `>=0.2.2-rc.1` |
| 平台 | Web（`dsh.client.platform = "web"`） |
| 宿主半区 | 无（`apply()` 空实现，纯客户端渲染） |
| 依赖 | 仅 React 18（由 DSH 浏览器运行时提供） |

## 目录结构

```
.
├── package.json           # 包清单与 dsh 声明（bundle patch + client）
├── cordis.patch.yml       # 插入一行 dsh-bento 把包挂上
├── index.js               # 宿主半区（空实现）
├── client.js              # 浏览器半区：侧边栏行 + 面板页面
├── locale/{zh,en}.json    # 插件列表里的标题与描述
├── icon.svg               # 插件图标
└── docs/
    ├── DETAIL.md          # 插件详情页文档
    └── preview.png        # 截图
```

## 开发

没有构建步骤：`client.js` 就是最终产物，用 `window.__ModuleLoader__.load({ id, factory })` 注册，React 通过 `require('react')` 从 DSH 的浏览器模块表取。

```sh
node --check client.js
node --check index.js
```

本地 link 安装时，改完 `client.js` 刷新页面即可生效，不需要重新安装。

## 许可

[MIT](LICENSE)
