# Project Showcase

个人项目展示集合。

## 结构

- 每个子目录对应一个独立项目
- 各项目内的 `README.md` 说明用途与运行方式

## 使用

- [万课寻质公开版](https://xiaoxuanpeng0516-afk.github.io/project-showcase/wanke/)
- 网站文件位于 `docs/wanke/`。通过静态 HTTP 服务器打开此目录即可预览。

## 更新万课寻质

GitHub Pages 的发布来源为 `main` 分支的 `/docs`。更新公开版文件并推送到 `main` 后，GitHub 会自动部署。

在原项目工作区更新本地展览后，运行 `python publish-wanke-pages.py`。脚本将审核范围内的图片、脱敏图解和公开摘要导出至本仓库的 `docs/wanke/`。检查该目录的变更后提交并推送。原始调查材料、可辨认的人物照片、含个人信息的证明和账号后台截图保留在本地。
