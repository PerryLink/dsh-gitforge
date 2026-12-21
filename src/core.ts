import {
  DEFAULT_GITFORGE_CONFIG,
  GitForgeError,
  type ApprovalGate,
  type ForgeInstanceConfig,
  type ForgePlatform,
  type GitForgeConfig,
} from './contracts.js'
import {
  assertSafeForgeUrl,
  enforceForgeWriteGate,
  resolveEnterpriseCaPath,
  truncateDiff,
} from './guards.js'

export function buildApiEndpoint(platform: ForgePlatform, baseUrl: string, resource: string, repo: string, id?: string | number): string {
  const cleanBase = baseUrl.replace(/\/+$/, '')
  const encRepo = encodeURIComponent(repo)
  if (platform === 'gitlab') {
    switch (resource) {
      case 'repos': return `${cleanBase}/api/v4/projects?search=${encodeURIComponent(repo)}`
      case 'mrs': return `${cleanBase}/api/v4/projects/${encRepo}/merge_requests`
      case 'mr_diff': return `${cleanBase}/api/v4/projects/${encRepo}/merge_requests/${id}/changes`
      case 'review': return `${cleanBase}/api/v4/projects/${encRepo}/merge_requests/${id}/notes`
      case 'issues': return `${cleanBase}/api/v4/projects/${encRepo}/issues`
      case 'issue_update': return `${cleanBase}/api/v4/projects/${encRepo}/issues/${id}`
      case 'pipeline': return `${cleanBase}/api/v4/projects/${encRepo}/pipelines/${id}`
      case 'file': return `${cleanBase}/api/v4/projects/${encRepo}/repository/files/${encodeURIComponent(String(id ?? ''))}`
    }
  } else {
    switch (resource) {
      case 'repos': return `${cleanBase}/api/v5/search/repositories?q=${encodeURIComponent(repo)}`
      case 'mrs': return `${cleanBase}/api/v5/repos/${repo}/pulls`
      case 'mr_diff': return `${cleanBase}/api/v5/repos/${repo}/pulls/${id}/files`
      case 'review': return `${cleanBase}/api/v5/repos/${repo}/pulls/${id}/comments`
      case 'issues': return `${cleanBase}/api/v5/repos/${repo}/issues`
      case 'issue_update': return `${cleanBase}/api/v5/repos/${repo}/issues/${id}`
      case 'pipeline': return `${cleanBase}/api/v5/repos/${repo}/commits/${id}/statuses`
      case 'file': return `${cleanBase}/api/v5/repos/${repo}/contents/${String(id ?? '')}`
    }
  }
  throw new GitForgeError('E_GITFORGE_UNKNOWN_RESOURCE', `Unsupported resource: ${resource}`)
}

export class GitForgeBridge {
  readonly #config: GitForgeConfig
  readonly #instances = new Map<string, ForgeInstanceConfig>()

  constructor(config: Partial<GitForgeConfig> = {}) {
    this.#config = { ...DEFAULT_GITFORGE_CONFIG, ...config }
    for (const inst of this.#config.instances) {
      assertSafeForgeUrl(inst.baseUrl, this.#config.allowedHosts)
      this.#instances.set(inst.id, { ...inst })
    }
  }

  registerInstance(inst: ForgeInstanceConfig): void {
    assertSafeForgeUrl(inst.baseUrl, this.#config.allowedHosts)
    this.#instances.set(inst.id, { ...inst })
  }

  async resolveEndpoint(instanceId: string, resource: string, repo: string, id?: string | number) {
    const inst = this.#instances.get(instanceId)
    if (!inst) throw new GitForgeError('E_GITFORGE_UNKNOWN_INSTANCE', `Instance not found: ${instanceId}`)
    const caPath = inst.caCertPath ? await resolveEnterpriseCaPath(inst.caCertPath) : process.env.NODE_EXTRA_CA_CERTS
    return {
      instanceId: inst.id,
      platform: inst.platform,
      endpoint: buildApiEndpoint(inst.platform, inst.baseUrl, resource, repo, id),
      secretRef: inst.secretRef,
      customCaConfigured: Boolean(caPath),
    }
  }

  formatMrDiff(rawDiff: string) {
    return truncateDiff(rawDiff, this.#config.maxDiffBytes)
  }

  async postReview(
    params: { instanceId: string; repo: string; mrIid: number; body: string; severity?: 'info' | 'warning' | 'blocker' },
    approval?: ApprovalGate,
  ) {
    await enforceForgeWriteGate({
      readOnly: this.#config.readOnly,
      action: 'gitforge_post_review',
      summary: `Post review comment on ${params.repo}!${params.mrIid}`,
      details: { instanceId: params.instanceId, repo: params.repo, mrIid: params.mrIid, severity: params.severity ?? 'info' },
      approval,
    })
    const target = await this.resolveEndpoint(params.instanceId, 'review', params.repo, params.mrIid)
    return { posted: true, ...target, bodyPreview: params.body.slice(0, 200) }
  }

  async updateIssue(
    params: { instanceId: string; repo: string; issueIid: number; state?: 'open' | 'closed'; labels?: string[] },
    approval?: ApprovalGate,
  ) {
    await enforceForgeWriteGate({
      readOnly: this.#config.readOnly,
      action: 'gitforge_update_issue',
      summary: `Update issue ${params.repo}#${params.issueIid}`,
      details: { ...params },
      approval,
    })
    const target = await this.resolveEndpoint(params.instanceId, 'issue_update', params.repo, params.issueIid)
    return { updated: true, ...target, state: params.state, labels: params.labels ?? [] }
  }
}
