# dsh-gitforge

[简体中文](README.md) · [English](README-en.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

English | [简体中文](README-zh.md)

**Unified GitLab and Gitee code-forge connector for DeepSeek Harness — native `fetch`, enterprise custom CA PEM support, bounded diff truncation, `dsh-keyseam` auth, and 3-layer read-only protection.**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

## Overview

`dsh-gitforge` unifies GitLab (including self-hosted enterprise instances with custom CA PEM certificates) and Gitee APIs behind a single zero-dependency connector built on Node 24 native `fetch`. Diffs are automatically bounded to `<=8 KB` for context safety and formatted to interoperate with `dsh-auto-review`, while authentication flows through `dsh-keyseam` and write tools remain hidden by default.

## Quick Start

> **Before You Start**: Store your GitLab / Gitee personal access token in `dsh-keyseam` (`perrylinkSecret`) first, and add your forge hostname to `allowedHosts`. Defaults to `readOnly: true` (write tools stay hidden until `readOnly: false`).

Install the plugin and add its profile patch (`cordis.patch.yml`):

```bash
dsh plugin --profile <name> add @perrylink/dsh-gitforge
# Replace <name> with `desktop` (DSH Desktop) or `web` (CLI/Web)
```

```yaml
- insert:
    - id: perrylink-gitlab-bot
      name: '@perrylink/dsh-gitforge'
      config:
        enabled: true
        readOnly: true
        maxDiffBytes: 8192
        perPage: 20
        allowedHosts: []
```

**First prompt to try**: `List open merge/pull requests in my configured GitLab/Gitee repository` (uses the 6 read-only tools immediately; set `readOnly: false` only when you want approval-gated review posting or issue updates).

## Core Capabilities

- **Unified GitLab & Gitee abstraction**: Covers both GitLab (cloud and self-hosted enterprise instances with custom CA PEM) and Gitee with zero heavy SDK dependencies.
- **Bounded diff retrieval (`gitforge_get_mr_diff`)**: Automatically truncates diffs to `<= maxDiffBytes` (`8192` bytes by default) in a format compatible with `dsh-auto-review`.
- **Zero-plaintext authentication**: Injects API tokens in host memory via `dsh-keyseam` (`perrylinkSecret`) with SSRF host validation.
- **Three-layer read-only protection**: Defaults to `readOnly: true`, exposing 6 read-only tools and hiding `gitforge_post_review` and `gitforge_update_issue`; write mode enforces Fail-Closed `ctx.approval`.

## How It Works

Each API call checks the destination host against SSRF rules and `allowedHosts`, acquires a host-bound token lease from `dsh-keyseam`, and issues a native Node 24 `fetch` request. Diffs and lists are bounded by `maxDiffBytes` and `perPage`. When `readOnly` is `false`, `gitforge_post_review` and `gitforge_update_issue` require explicit Fail-Closed `ctx.approval` before mutating remote state.

## Commands, Tools & UI

| Tool | Default Visibility (`readOnly: true`) | Purpose |
|---|---|---|
| `gitforge_search_repos` | Exposed | Search repositories across configured GitLab and Gitee hosts |
| `gitforge_list_mrs` | Exposed | List merge requests / pull requests |
| `gitforge_get_mr_diff` | Exposed | Fetch bounded MR/PR diff (`<= maxDiffBytes`) |
| `gitforge_list_issues` | Exposed | List repository issues |
| `gitforge_get_pipeline` | Exposed | Inspect CI/CD pipeline status and jobs |
| `gitforge_get_file` | Exposed | Read a file at a specific branch, tag, or commit |
| `gitforge_post_review` | Hidden (write mode + approval) | Post review comments after Fail-Closed `ctx.approval` |
| `gitforge_update_issue` | Hidden (write mode + approval) | Update issue state, labels, or comments after Fail-Closed `ctx.approval` |

## Configuration

Configurable options are `enabled` (`true`), `readOnly` (`true`), `maxDiffBytes` (`8192`), `perPage` (`20`), and `allowedHosts` (`[]`). See [docs/configuration.md](docs/configuration.md) for the complete schema.

## Security Boundaries, Permissions & Known Limitations

- **Three-layer read-only default**: Hides `gitforge_post_review` and `gitforge_update_issue` when `readOnly: true` and blocks bypass attempts at `tools/pre-execute`.
- **SSRF & host allowlist**: Protects against unintended internal host traversal while supporting explicit enterprise hosts via `allowedHosts` and custom CA PEM.
- **Zero-plaintext tokens**: Credentials come exclusively from `dsh-keyseam` (`perrylinkSecret`).
- **Context budget**: Diffs are capped at `maxDiffBytes` (`8192` bytes by default) to prevent oversized patches from flooding the prompt.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Peer dependencies**: `@deepseek-ai/cordis ^4.2.1`, `@deepseek-ai/dsh-tools >=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **Runtime dependencies**: None (zero dependencies)

## Extensions & Advanced Usage

- **Pair with `dsh-auto-review`**: Pipe `gitforge_get_mr_diff` output directly into `dsh-auto-review` for structured code review checklists before posting via `gitforge_post_review`.
- **Self-hosted enterprise GitLab**: Add your internal GitLab hostname to `allowedHosts` and supply your enterprise CA PEM.

## FAQ

**Does `dsh-gitforge` support self-hosted GitLab with an internal CA certificate?**
Yes. Configure `allowedHosts` for your enterprise instance and provide the custom CA PEM.

**How many tools are exposed in default read-only mode?**
6 read-only tools are exposed; `gitforge_post_review` and `gitforge_update_issue` stay hidden unless `readOnly: false` is set, and still require Fail-Closed `ctx.approval`.

**Where are GitLab/Gitee personal access tokens stored?**
They are resolved in host memory via `dsh-keyseam` (`perrylinkSecret`) and never exposed in plain text to the model.

## Ecosystem & Interoperability

`dsh-gitforge` (`perrylink-gitlab-bot`) interoperates with `dsh-keyseam` and `dsh-auto-review` as part of the PerryLink Wave 2 bridge suite. Browse the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the [Apache-2.0](LICENSE) license.

<!-- automd:footer -->
<!-- /automd:footer -->
