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

## 常见问题

- **`Repository not found`**：仓库还没建，或远端地址拼错。
- **推送被拒（non-fast-forward）**：远端建仓时勾了 README，先 `git pull --rebase origin main` 再推。
- **想换远端**：`git remote set-url origin <新地址>`。
- **换提交作者**：`git config user.name/user.email` 后 `git commit --amend --reset-author --no-edit`。
