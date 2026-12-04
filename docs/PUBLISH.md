# 发布到 GitHub

仓库已经整理成可直接发布的形态（README、LICENSE、CHANGELOG、截图、CI、`files`/`repository`/`publishConfig` 字段）。剩下的只是把目录变成 git 仓库并推上去——**这台机器目前没有安装 git，也没有配置 GitHub 凭据**，所以这一步需要在你本机完成。

## 1. 装 git（一次性）

任选一种：

- 下载安装：<https://git-scm.com/download/win>
- 或用 winget：

```powershell
winget install --id Git.Git -e --source winget
```

装完新开一个终端，配置身份：

```powershell
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

## 2. 把占位符换成你的账号

`YOUR_GITHUB_USER` 出现在 `package.json`（3 处）和 `README.md`（1 处）。在仓库目录里执行：

```powershell
Get-ChildItem -Recurse -File -Include *.json,*.md |
  ForEach-Object { (Get-Content $_ -Raw) -replace 'YOUR_GITHUB_USER','你的GitHub用户名' | Set-Content -NoNewline $_ }
```

## 3. 建仓库并推送

先在 GitHub 网页上新建一个空仓库（不要勾选 README / .gitignore），名字建议 `dsh-dashboard-board`，然后：

```powershell
cd C:\Users\TPX1\Documents\deepseek-harness\default-workspace\dsh-dashboard-board
git init -b main
git add .
git commit -m "feat: dashboard panel for DSH web GUI"
git remote add origin https://github.com/你的用户名/dsh-dashboard-board.git
git push -u origin main
```

## 4. 可选：发布到 npm

`package.json` 已经去掉 `private` 并设置 `publishConfig.access = public`，检查包名没被占用后：

```powershell
npm login
npm publish
```

发布后别人就能用 `dsh plugin --profile <profile> add dsh-dashboard-board` 安装。

## 不想装 git 的替代方案

GitHub 网页新建仓库后，直接把本目录里除 `.gitignore` 外的文件拖进网页上传；或者装一个 GitHub Desktop，它会帮你处理 git 和登录。
