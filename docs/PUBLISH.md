# 发布到 GitHub

本仓库本地部分已经就绪：git 已初始化、已提交、`origin` 已指向 `https://github.com/leiqiankun/dsh-dashboard-board.git`。剩下的只有两步。

## 1. 建一个空仓库

打开 <https://github.com/new?name=dsh-dashboard-board> ：

- Owner 选 `leiqiankun`
- Repository name 填 `dsh-dashboard-board`
- **不要**勾选 Add a README / .gitignore / license（本地已有，勾了会冲突）
- Public 或 Private 按需选择

## 2. 推送

在仓库目录执行：

```powershell
cd C:\Users\TPX1\Documents\deepseek-harness\default-workspace\dsh-dashboard-board
git push -u origin main
```

首次推送会弹出浏览器让你登录 GitHub（MinGit 自带 Git Credential Manager）；登录完成后会自动返回并完成推送。

## 可选：发布到 npm

`package.json` 已去掉 `private`、设了 `publishConfig.access = public`，并带 `prepublishOnly` 语法检查。先确认包名没被占用：

```powershell
npm view dsh-dashboard-board version
```

返回 404 说明可以用；然后：

```powershell
npm login
npm publish
```

发布后别人就能用 `dsh plugin --profile <profile> add dsh-dashboard-board` 安装。

## 常见问题

- **`Repository not found`**：仓库还没建，或远端地址拼错。
- **推送被拒（non-fast-forward）**：远端建仓时勾了 README，先 `git pull --rebase origin main` 再推。
- **想换远端**：`git remote set-url origin <新地址>`。
- **换提交作者**：`git config user.name/user.email` 后 `git commit --amend --reset-author --no-edit`。
