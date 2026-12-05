# 发布到 GitHub

仓库已经上线：<https://github.com/leiqiankun/dsh-bento>，`origin` 指向 `https://github.com/leiqiankun/dsh-bento.git`，`main` 跟踪 `origin/main`。下面是首次发布与以后更新的流程记录。

## 首次发布（已完成）

1. 建仓库：打开 <https://github.com/new?name=dsh-bento>，Owner 选 `leiqiankun`，Repository name 填 `dsh-bento`，**不要**勾选 Add a README / .gitignore / license（本地已有，勾了会冲突）。
2. 推送：

```powershell
cd C:\Users\TPX1\Documents\deepseek-harness\default-workspace\dsh-bento
git push -u origin main
```

首次推送会弹出浏览器让你登录 GitHub（MinGit 自带 Git Credential Manager）；登录完成后会自动返回并完成推送。

> 已有一个旧仓库时，也可以直接在 **Settings → Repository name** 里改名，旧地址会自动 301 重定向，不必新建。改完记得 `git remote set-url origin <新地址>`。

## 以后更新

```powershell
# 1. 先自检
node --check client.js
node --check index.js

# 2. 改 CHANGELOG.md，然后把 package.json 的 version 往上加
git add -A
git commit -m "feat: 一句话说清这次改了什么"
git push

# 3. 打标签并发 Release
git tag -a v1.1.1 -m "dsh-bento v1.1.1"
git push origin v1.1.1
```

## 可选：发布到 npm

`package.json` 已去掉 `private`、设了 `publishConfig.access = public`，并带 `prepublishOnly` 语法检查。先确认包名没被占用：

```powershell
npm view dsh-bento version
```

返回 404 说明可以用；然后：

```powershell
npm login
npm publish
```

发布后别人就能用 `dsh plugin --profile <profile> add dsh-bento` 安装。

## 发布到 DSH 插件市场

插件市场（<https://dshmarket.com>）自己不收条目——它读的是精选列表 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)，所以「上架」= 在那边提一个 PR，通常一天内生效。本插件已于 2026-12-05 提过：<https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/21263>。

流程：

1. 先在自己仓库里备好三样东西（缺一样会被自动检查打回）：
   - `package.json` 里有 `dsh.bundle.patch`（不能只写 `dsh.client`），仓库根有 `cordis.patch.yml`。
   - GitHub topics 里有 `dsh-plugin`。
   - 仓库年龄 ≥ 1 天。
2. 商店图标：在仓库里放一张 **GitHub 托管的位图**（png/jpg/webp，方形、约 180px），本仓库是 `assets/icon-180.png`。SVG 和第三方图床一律不收。
3. 截图（可选但推荐）：在 `package.json` 旁边放 `screenshots.json`，列出 1–8 个相对路径，例如：

```json
[
  "docs/preview.png",
  "docs/preview-layout.png"
]
```

以后换截图直接推自己的仓库即可，不用再提 PR。
4. Fork `awesome-dsh-plugin/awesome-dsh-plugin`，新增**一个**文件 `data/plugins/<你的用户名>__<仓库名>.yml`（本插件是 `leiqiankun__dsh-bento.yml`）：

```yaml
url: https://github.com/leiqiankun/dsh-bento
name: leiqiankun/dsh-bento
category: ui
description:
  en: One line, ends with a period.
  zh: 一行中文。
icon: https://raw.githubusercontent.com/leiqiankun/dsh-bento/main/assets/icon-180.png
```

- `category` 只能取这 24 个之一：`agi` `ui` `usage` `theme` `model` `identity` `session` `memory` `tools` `wsl` `browser` `vision` `voice` `docs` `skill` `workflow` `git` `notify` `dev` `security` `remote` `market` `fun`。选得不贴切不会被打回，维护者会直接改。
- 描述里如果出现**半角冒号加空格**（`: `）必须整体加引号，否则 YAML 会把它当嵌套键解析；中文全角冒号没这个问题。
- 一个 PR 最多三个条目，只改 yml，**不要手动编辑 README**（那是脚本生成的）。
5. 提 PR，等 CI 跑完（`dsh.bundle` 检查、仓库年龄、`awesome-lint`、站点构建）。合并后市场次日自动收录。

## 常见问题

- **`Repository not found`**：仓库还没建，或远端地址拼错。
- **推送被拒（non-fast-forward）**：远端建仓时勾了 README，先 `git pull --rebase origin main` 再推。
- **想换远端**：`git remote set-url origin <新地址>`。
- **换提交作者**：`git config user.name/user.email` 后 `git commit --amend --reset-author --no-edit`。
