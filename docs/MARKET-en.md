# dsh-forge-git — Unified GitLab & Gitee Code-Forge Connector

## Why It Matters

Engineering teams working across GitLab (including self-hosted enterprise instances) and Gitee often switch between browser tabs to inspect merge requests, CI pipelines, and issues. Putting tokens into plaintext configs or dumping unbounded diffs risks credential leaks and context overflow. `dsh-forge-git` provides a read-only-first unified bridge with enterprise custom CA support, bounded diff truncation, and host-side `dsh-keyseam` authentication.

## Key Capabilities

- **Unified GitLab & Gitee Toolset**: Exposes 6 read-only tools by default (`gitforge_search_repos`, `gitforge_list_mrs`, `gitforge_get_mr_diff`, `gitforge_list_issues`, `gitforge_get_pipeline`, `gitforge_get_file`) for code review and CI inspection.
- **Enterprise Self-Hosted & Custom CA Support**: Uses native `fetch` with `allowedHosts` allowlisting and custom CA PEM support while blocking unapproved SSRF targets.
- **Bounded Diff Truncation**: `gitforge_get_mr_diff` caps diff output to `maxDiffBytes` (default `8192` bytes) and integrates cleanly with `dsh-auto-review` and `dsh-issues`.
- **3-Layer Read-Only Protection**: Defaults to `readOnly: true`, hiding `gitforge_post_review` and `gitforge_update_issue`; in write mode, both still require Fail-Closed `ctx.approval`.

## Security Boundary

- **Zero-Plaintext Credentials**: Access tokens resolve host-side through `dsh-keyseam` (`perrylinkSecret`) and never enter model prompts or logs.
- **Fail-Closed Writes**: Any unavailable or rejected approval immediately aborts review posting or issue updates.
- **Compatibility**: Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` and Node `^24.22.3 || >=26.13.1`.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-forge-git
```

See [docs/configuration.md](configuration.md) for full configuration details.
