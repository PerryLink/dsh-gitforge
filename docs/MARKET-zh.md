# dsh-forge-git — GitLab / Gitee 统一代码托管桥

## 为什么需要它

研发团队同时维护 GitLab（含企业自建私有实例）与 Gitee 仓库时，在对话中查看 MR/PR 变更、流水线状态与议题往往需要反复切换浏览器；而直接把令牌写入配置或无上限拉取 Diff 又会带来凭据泄露与上下文爆窗风险。`dsh-forge-git` 以默认只读的方式提供统一的代码托管桥接，支持企业自定义 CA 证书、受控 Diff 截断与 `dsh-keyseam` 宿主侧认证。

## 核心能力

- **GitLab 与 Gitee 统一工具面**：通过 6 个默认只读工具（`gitforge_search_repos`、`gitforge_list_mrs`、`gitforge_get_mr_diff`、`gitforge_list_issues`、`gitforge_get_pipeline`、`gitforge_get_file`）完成仓库检索、变更评审与 CI 巡检。
- **企业自建实例与自定义 CA 支持**：原生 `fetch` 配合 `allowedHosts` 白名单与自定义 CA PEM，安全接入内网/自建 GitLab 实例，并默认阻断未显式放行的 SSRF 内网地址。
- **受控 Diff 截断与评审联动**：`gitforge_get_mr_diff` 按 `maxDiffBytes`（默认 `8192` 字节）有界截断输出，可直接衔接 `dsh-auto-review` 与 `dsh-issues`。
- **三层只读保护**：默认 `readOnly: true` 隐藏写工具；开启写模式后，`gitforge_post_review` 与 `gitforge_update_issue` 仍须通过 Fail-Closed `ctx.approval` 人工审批。

## 安全与边界

- **零明文凭据**：令牌仅在宿主侧由 `dsh-keyseam`（`perrylinkSecret`）解析注入，不落盘、不进入模型上下文或日志。
- **Fail-Closed 审批**：任何审批不可用或被拒将立即中止评论发布或议题修改，绝不静默写入远端仓库。
- **兼容范围**：适配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` 与 Node `^24.22.3 || >=26.13.1`。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-forge-git
```

更多配置细节见 [docs/configuration.md](configuration.md)。
