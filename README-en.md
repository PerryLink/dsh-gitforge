<div align="center">

# dsh-forge-git

**Unified GitLab and Gitee code-forge connector for DSH: enterprise custom CA support, bounded diff truncation, `dsh-keyseam` auth, and 3-layer read-only write protection**

> Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-gitlab-bot`

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Highlights

- **Unified GitLab & Gitee Read-Only Bridge**: Covers repository search, MR/PR listing, diff inspection, issue browsing, CI pipelines, and remote file reads with one consistent toolset.
- **Enterprise Self-Hosted & Custom CA Support**: Uses native `fetch` with `allowedHosts` allowlisting and custom CA PEM while blocking unapproved SSRF targets by default.
- **3-Layer Read-Only Default**: Defaults to `readOnly: true`, exposing only 6 read-only tools; in write mode, `gitforge_post_review` and `gitforge_update_issue` still require Fail-Closed `ctx.approval`.
- **Bounded Diffs & Zero-Plaintext Auth**: `gitforge_get_mr_diff` caps output at `maxDiffBytes` (`8192` bytes) for `dsh-auto-review`, and tokens resolve host-side via `dsh-keyseam` (`perrylinkSecret`).

## Quick Start

Install the plugin into your DSH profile:

```bash
dsh plugin --profile <name> add dsh-forge-git
```

Start immediately in read-only mode with `gitforge_search_repos`, `gitforge_list_mrs`, and `gitforge_get_mr_diff`.

## Built-in Tools

| Tool | Default (`readOnly: true`) | Purpose |
| --- | --- | --- |
| `gitforge_search_repos` | Exposed (read-only) | Search repositories across configured GitLab and Gitee instances. |
| `gitforge_list_mrs` | Exposed (read-only) | List merge requests / pull requests for a repository. |
| `gitforge_get_mr_diff` | Exposed (read-only) | Fetch bounded MR/PR diffs (`<= maxDiffBytes`) compatible with `dsh-auto-review`. |
| `gitforge_list_issues` | Exposed (read-only) | List issues for a repository. |
| `gitforge_get_pipeline` | Exposed (read-only) | Inspect CI/CD pipeline status and job metadata. |
| `gitforge_get_file` | Exposed (read-only) | Read a file at a specific ref from the remote repository. |
| `gitforge_post_review` | Hidden (write mode + approval) | Post a code review comment after Fail-Closed `ctx.approval`. |
| `gitforge_update_issue` | Hidden (write mode + approval) | Update an issue's state, labels, or comments after Fail-Closed `ctx.approval`. |

## Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Enable or disable the unified GitLab and Gitee connector. |
| `readOnly` | `boolean` | `true` | 3-layer read-only default; exposes only the 6 read-only tools when `true`. |
| `maxDiffBytes` | `number` | `8192` | Maximum byte budget for MR/PR diffs returned to the model. |
| `perPage` | `number` | `20` | Default page size for repository, MR/PR, and issue listing calls. |
| `allowedHosts` | `string[]` | `[]` | Optional allowlist of GitLab/Gitee hostnames (including self-hosted enterprise instances); private/SSRF targets remain blocked unless explicitly permitted. |

See [docs/configuration.md](docs/configuration.md) for full details.

## Ecosystem & Security Boundary

- **Credential Isolation & SSRF Guard**: Tokens resolve host-side via `dsh-keyseam` (`perrylinkSecret`) and never appear in prompts or logs; network egress enforces SSRF rules.
- **Fail-Closed Writes**: Any unavailable or rejected approval immediately aborts review posting or issue updates; interoperates with `dsh-issues` and `dsh-auto-review`.

## Development & License

```bash
pnpm run check
```

Runs typecheck, build, unit tests, `G1–G8` gates, and 11-language README sync checks. See [docs/MARKET-en.md](docs/MARKET-en.md) and [LICENSE](LICENSE).
