# dsh-gitforge（GitLab + Gitee 统一代码托管连接器）

> **npm 包名**：`dsh-gitforge` · **Cordis Row ID**：`perrylink-gitlab-bot` · **Wave 2 (P1)**

## 能力边界与安全模型
- 统一抽象 GitLab（含企业自建实例自定义 CA PEM）与 Gitee API，基于 Node 24 原生 `fetch` 零重型依赖。
- Diff 自动截断至 `<=8 KB`（G8），与 `dsh-auto-review` 评审格式兼容。
- 默认 `readOnly: true` 隐藏 `gitforge_post_review` / `gitforge_update_issue`，开启写模式后强制触发 Fail-Closed `ctx.approval`。

## 工具清单（8 个，只读默认暴露 6 个）
`gitforge_search_repos` · `gitforge_list_mrs` · `gitforge_get_mr_diff` · `gitforge_post_review` · `gitforge_list_issues` · `gitforge_update_issue` · `gitforge_get_pipeline` · `gitforge_get_file`
