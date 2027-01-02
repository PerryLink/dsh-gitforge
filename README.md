<div align="center">

# dsh-forge-git

**面向 DSH 的 GitLab / Gitee 统一代码托管桥：企业自建 CA 证书支持、受控 Diff 截断、`dsh-keyseam` 认证与三层只读写保护**

> 适配 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心特性

- **GitLab 与 Gitee 统一只读桥接**：一套工具覆盖仓库搜索、MR/PR 列表、变更 Diff、议题查询、CI 流水线状态与远端文件读取。
- **企业自建实例与自定义 CA 支持**：原生 `fetch` 配合 `allowedHosts` 白名单与自定义 CA PEM，安全接入私有 GitLab 实例并默认拦截未放行的 SSRF 内网目标。
- **三层默认只读保护**：默认 `readOnly: true` 仅暴露 6 个只读工具；开启写模式后，`gitforge_post_review` 与 `gitforge_update_issue` 仍须经 Fail-Closed `ctx.approval` 审批。
- **受控 Diff 截断与零明文认证**：`gitforge_get_mr_diff` 按 `maxDiffBytes`（`8192` 字节）有界截断输出并兼容 `dsh-auto-review`，令牌由 `dsh-keyseam`（`perrylinkSecret`）宿主侧注入。

## 快速开始

将插件安装到你的 DSH Profile：

```bash
dsh plugin --profile <name> add dsh-forge-git
```

安装后即可在默认只读模式下使用 `gitforge_search_repos`、`gitforge_list_mrs` 与 `gitforge_get_mr_diff`。

## 内置工具

| 工具 | 默认可见性（`readOnly: true`） | 用途 |
| --- | --- | --- |
| `gitforge_search_repos` | 默认暴露（只读） | 在已配置的 GitLab 与 Gitee 实例中搜索代码仓库。 |
| `gitforge_list_mrs` | 默认暴露（只读） | 列出指定仓库的 Merge Request / Pull Request。 |
| `gitforge_get_mr_diff` | 默认暴露（只读） | 获取受 `maxDiffBytes` 约束的 MR/PR Diff，适配 `dsh-auto-review`。 |
| `gitforge_list_issues` | 默认暴露（只读） | 列出指定仓库的议题列表。 |
| `gitforge_get_pipeline` | 默认暴露（只读） | 查看 CI/CD 流水线状态与作业元数据。 |
| `gitforge_get_file` | 默认暴露（只读） | 按分支或提交引用只读读取远端仓库文件。 |
| `gitforge_post_review` | 默认隐藏（写模式 + 审批） | 经 Fail-Closed `ctx.approval` 批准后发布代码评审评论。 |
| `gitforge_update_issue` | 默认隐藏（写模式 + 审批） | 经 Fail-Closed `ctx.approval` 批准后更新议题状态、标签或评论。 |

## 配置说明

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 启用或停用 `dsh-forge-git` 统一代码托管桥。 |
| `readOnly` | `boolean` | `true` | 三层只读开关；为 `true` 时仅暴露 6 个只读工具并隐藏写工具。 |
| `maxDiffBytes` | `number` | `8192` | 返回给模型的 MR/PR Diff 最大字节预算。 |
| `perPage` | `number` | `20` | 仓库、MR/PR 与议题分页列表的默认每页条数。 |
| `allowedHosts` | `string[]` | `[]` | 可选的 GitLab/Gitee 主机白名单（含自建企业实例）；未放行的内网/SSRF 地址保持阻断。 |

完整配置说明见 [docs/configuration.md](docs/configuration.md)。

## 生态集成与安全边界

- **凭据隔离与 SSRF 守卫**：访问令牌由 `dsh-keyseam`（`perrylinkSecret`）在宿主侧解析注入，永不进入提示词或日志，出站请求受 SSRF 规则保护。
- **Fail-Closed 写审批**：任何审批不可用或被拒将立即中止远端评审评论或议题变更；可与 `dsh-issues`、`dsh-auto-review` 联动。

## 开发与许可

```bash
pnpm run check
```

运行类型检查、构建、单元测试、`G1–G8` 安全门禁及 11 语 README 同步校验。市场介绍见 [docs/MARKET-zh.md](docs/MARKET-zh.md)，许可条款见 [LICENSE](LICENSE)。
