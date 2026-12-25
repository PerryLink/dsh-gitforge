# Configuration — dsh-gitforge (`perrylink-gitlab-bot`)

This document describes the configuration schema and registered tools for `dsh-gitforge` (Cordis Row ID: `perrylink-gitlab-bot`).

## Profile Configuration (`cordis.patch.yml`)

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

## Parameters

| Key | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Enable or disable the unified GitLab and Gitee connector. |
| `readOnly` | `boolean` | `true` | Exposes only the 6 read-only tools and hides `gitforge_post_review` and `gitforge_update_issue` with `tools/pre-execute` enforcement. |
| `maxDiffBytes` | `number` | `8192` | Maximum byte budget for merge/pull request diffs returned to the model. |
| `perPage` | `number` | `20` | Default page size for repository, MR/PR, and issue listing calls. |
| `allowedHosts` | `string[]` | `[]` | Optional allowlist of GitLab/Gitee hostnames (including self-hosted enterprise instances with custom CA PEM). Private/SSRF targets remain blocked unless explicitly permitted. |

## Registered Tools

| Tool | Default Visibility (`readOnly: true`) | Purpose |
|---|---|---|
| `gitforge_search_repos` | Exposed | Search repositories across configured GitLab and Gitee instances. |
| `gitforge_list_mrs` | Exposed | List merge requests / pull requests for a repository. |
| `gitforge_get_mr_diff` | Exposed | Fetch bounded MR/PR diffs (`<= maxDiffBytes`) compatible with `dsh-auto-review`. |
| `gitforge_list_issues` | Exposed | List issues for a repository. |
| `gitforge_get_pipeline` | Exposed | Inspect CI/CD pipeline status and job metadata. |
| `gitforge_get_file` | Exposed | Read a file at a specific ref from the remote repository. |
| `gitforge_post_review` | Hidden (write mode + approval) | Post a code review comment after Fail-Closed `ctx.approval`. |
| `gitforge_update_issue` | Hidden (write mode + approval) | Update an issue's state, labels, or comments after Fail-Closed `ctx.approval`. |
