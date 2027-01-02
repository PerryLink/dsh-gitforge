# dsh-forge-git 市场实拍分镜草案（1440×900）

> 遵循零占位图红线：本文件仅用于规划实拍素材，在真实 `1440×900` 脱敏 PNG 落盘前，不在 11 语 README 中嵌入 `<img>` 标签。

## 计划拍摄 3 图清单（目标目录：`C:\dshcap\dsh-forge-git\`）

1. **`01-mr-diff-readonly.png`（主图：受控 MR Diff 巡检）**
   - 场景：在 DSH 会话中调用 `gitforge_list_mrs` 与 `gitforge_get_mr_diff`，展示 GitLab/Gitee 变更列表与 `<= maxDiffBytes` 有界截断后的评审视图。
   - 脱敏检查：仅使用合成仓库名（如 `demo-org/sample-service`），遮蔽真实域名、Token 与邮箱。
2. **`02-pipeline-and-issues.png`（CI 流水线与议题联动）**
   - 场景：展示 `gitforge_get_pipeline` 与 `gitforge_list_issues` 返回的结构化流水线状态、作业耗时与关联议题摘要。
   - 脱敏检查：隐藏真实 Runner 主机名与内网 IP。
3. **`03-write-approval-guard.png`（三层只读与 Fail-Closed 审批卡）**
   - 场景：展示写模式下调用 `gitforge_post_review` 触发的 `ctx.approval` 人工审批卡片及拒绝后零写入的审计提示。
   - 脱敏检查：确认无任何真实凭据句柄明文或个人账号信息。

## 本机采集与验收备忘

- 输出目录：`C:\dshcap\dsh-forge-git\`，分辨率固定 `1440×900` PNG。
- 实拍并人工核验无敏感信息后，再统一回填至仓库 `docs/assets/` 及 11 语 README。
