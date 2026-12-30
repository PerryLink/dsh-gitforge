# dsh-forge-git

[简体中文](README.md) · [English](README-en.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)


**面向 DeepSeek Harness 的 GitLab + Gitee 统一代码托管连接器：基于 Node 24 原生 `fetch`、支持企业自建实例自定义 CA PEM、受控 Diff 截断、`dsh-keyseam` 认证与三层只读防护。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零运行时依赖
<!-- /automd:compat -->


### 装完后第一句试试

> 用 `gitforge_list_mrs` 列出我名下最近更新的 5 个 GitLab / Gitee MR，并用 `gitforge_get_mr_diff` 拉取受控截断补丁。

## 简介

`dsh-forge-git`将 GitLab（含企业自建实例及自定义 CA PEM 证书）与 Gitee API 统一抽象为零重型依赖连接器。基于 Node 24 原生 `fetch` 通信，自动将 MR/PR Diff 截断至 `<=8 KB` 并与 `dsh-auto-review` 评审格式兼容；令牌通过 `dsh-keyseam` 宿主侧注入，默认只读模式隐藏全部写入工具。

## 快速上手

安装插件并在 Profile 中引入 `cordis.patch.yml`：

```bash
dsh plugin --profile <name> add dsh-forge-git
```

```yaml
- insert:
    - id: perrylink-gitlab-bot
      name: 'dsh-forge-git'
      config:
        enabled: true
        readOnly: true
        maxDiffBytes: 8192
        perPage: 20
        allowedHosts: []
```

请先安装并配置 `dsh-keyseam` 注入 GitLab / Gitee Token。默认即可使用 6 个只读工具检索仓库、查看 MR/PR、读取受控 Diff、检查流水线和文件内容（例如直接发送：“列出我名下最近更新的 5 个 GitLab MR”）；仅在需要发表评审意见或更新 Issue 时再关闭只读并走审批流程。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **GitLab 与 Gitee 统一抽象**：一套工具覆盖公有云与企业自建 GitLab（支持自定义 CA PEM）及 Gitee，零重型 SDK 依赖。
- **受控 Diff 截断（`gitforge_get_mr_diff`）**：按 `maxDiffBytes`（默认 `8192` 字节）自动截断补丁，兼容 `dsh-auto-review` 评审格式。
- **零明文凭证注入**：通过 `dsh-keyseam`（`perrylinkSecret`）按目标主机绑定获取令牌，并执行 SSRF 校验。
- **三层只读防绕过**：默认 `readOnly: true` 仅暴露 6 个只读工具，隐藏 `gitforge_post_review` 与 `gitforge_update_issue`；开启写模式后仍强制触发 Fail-Closed `ctx.approval`。

## 工作原理

每次 API 调用先经 SSRF 规则与 `allowedHosts` 白名单校验，再向 `dsh-keyseam` 申请绑定目标主机的令牌句柄并通过原生 `fetch` 发起请求；返回结果按 `maxDiffBytes` 与 `perPage` 裁剪。开启写模式后，`gitforge_post_review` 与 `gitforge_update_issue` 均须通过 Fail-Closed `ctx.approval` 方可提交远端变更。

## 命令、工具与界面

| 工具 | 默认可见性（`readOnly: true`） | 用途 |
|---|---|---|
| `gitforge_search_repos` | 默认暴露 | 检索已配置 GitLab 与 Gitee 实例中的仓库 |
| `gitforge_list_mrs` | 默认暴露 | 列出合并请求 / 拉取请求 |
| `gitforge_get_mr_diff` | 默认暴露 | 获取受控截断的 MR/PR Diff（`<= maxDiffBytes`） |
| `gitforge_list_issues` | 默认暴露 | 列出仓库 Issue |
| `gitforge_get_pipeline` | 默认暴露 | 查看 CI/CD 流水线状态与作业详情 |
| `gitforge_get_file` | 默认暴露 | 读取指定分支、标签或提交中的远端文件 |
| `gitforge_post_review` | 隐藏（写模式 + 审批） | 经 Fail-Closed `ctx.approval` 后发表评审意见 |
| `gitforge_update_issue` | 隐藏（写模式 + 审批） | 经 Fail-Closed `ctx.approval` 后更新 Issue |

## 配置

支持 `enabled`（`true`）、`readOnly`（`true`）、`maxDiffBytes`（`8192`）、`perPage`（`20`）与 `allowedHosts`（`[]`）。完整配置说明见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **三层只读默认**：`readOnly: true` 下隐藏写入工具并在 `tools/pre-execute` 阻断绕过调用。
- **SSRF 与主机白名单**：默认拦截非授权内网主机，企业自建实例需显式加入 `allowedHosts` 并配置自定义 CA PEM。
- **零明文令牌**：凭证仅由 `dsh-keyseam`（`perrylinkSecret`）在宿主内存中注入。
- **上下文预算**：Diff 默认截断上限 `8192` 字节，避免超大补丁撑爆模型上下文。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **对等依赖**：`@deepseek-ai/cordis ^4.3.0`、`@deepseek-ai/dsh-tools >=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **运行时依赖**：无（零依赖）

## 扩展与进阶

- **联动 `dsh-auto-review`**：将 `gitforge_get_mr_diff` 的输出交给 `dsh-auto-review` 生成结构化评审清单，确认后再通过 `gitforge_post_review` 回写。
- **企业自建 GitLab**：将内网域名加入 `allowedHosts` 并挂载企业 CA PEM 证书即可接入。

## FAQ

**支持带企业内部自签证书的自建 GitLab 吗？**
支持。在 `allowedHosts` 中声明实例域名并配置自定义 CA PEM 即可。

**默认只读模式下暴露几个工具？**
默认暴露 6 个只读工具；`gitforge_post_review` 与 `gitforge_update_issue` 仅在关闭只读后可见，且每次写入仍强制触发 Fail-Closed `ctx.approval`。

**GitLab/Gitee 个人访问令牌存放在哪里？**
由 `dsh-keyseam`（`perrylinkSecret`）在宿主侧托管注入，绝不以明文暴露给模型。

## 生态与互操作

`dsh-forge-git`（`perrylink-gitlab-bot`）属于 PerryLink Wave 2 桥接套件，与 `dsh-keyseam`、`dsh-auto-review` 原生协作。完整插件家族见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
