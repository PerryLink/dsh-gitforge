import { defineTool as baseDefineTool, type InferArgs, type ParameterSchemaSpec, type ToolDefinition, type ValueSchemaSpec } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
import {
  DEFAULT_GITFORGE_CONFIG,
  GitForgeError,
  type ApprovalGate,
  type GitForgeConfig,
} from './contracts.js'
import { GitForgeBridge } from './core.js'
import { truncateDiff } from './guards.js'
import { formatSetupHintText } from './internal/setup-hint.js'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-forge-git'
export const inject = ['tools'] as const

export interface GitForgeContext extends Context {
  approval?: ApprovalGate
}

const WRITE_TOOLS = new Set(['gitforge_post_review', 'gitforge_update_issue'])
const text = (v: string) => [{ type: 'text' as const, text: truncateDiff(v, 8192).text }]

export function createTools(bridge: GitForgeBridge, config: GitForgeConfig, approval?: ApprovalGate) {
  const searchRepos = defineTool({
    name: 'gitforge_search_repos',
    description: 'Search GitLab or Gitee repositories with bounded pagination.',
    parameters: { instanceId: { type: 'string', required: true }, query: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { endpoint: string }) => text(`Resolved ${v.endpoint}`) },
    async execute(args) { return bridge.resolveEndpoint(args.instanceId, 'repos', args.query) },
  })
  const listMrs = defineTool({
    name: 'gitforge_list_mrs',
    description: 'List open Merge Requests (GitLab) or Pull Requests (Gitee).',
    parameters: { instanceId: { type: 'string', required: true }, repo: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { endpoint: string }) => text(`MRs endpoint: ${v.endpoint}`) },
    async execute(args) { return bridge.resolveEndpoint(args.instanceId, 'mrs', args.repo) },
  })
  const getMrDiff = defineTool({
    name: 'gitforge_get_mr_diff',
    description: 'Fetch MR/PR diff truncated strictly to <=8 KB context budget.',
    parameters: { instanceId: { type: 'string', required: true }, repo: { type: 'string', required: true }, mrIid: { type: 'number', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { endpoint: string }) => text(`MR diff: ${v.endpoint}`) },
    async execute(args) { return bridge.resolveEndpoint(args.instanceId, 'mr_diff', args.repo, args.mrIid) },
  })
  const postReview = defineTool({
    name: 'gitforge_post_review',
    description: 'Post a review comment compatible with dsh-auto-review (requires readOnly=false and ctx.approval).',
    parameters: { instanceId: { type: 'string', required: true }, repo: { type: 'string', required: true }, mrIid: { type: 'number', required: true }, body: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { posted: boolean }) => text(`Review posted=${v.posted}`) },
    async execute(args) { return bridge.postReview(args, approval) },
  })
  const listIssues = defineTool({
    name: 'gitforge_list_issues',
    description: 'List issues for a GitLab or Gitee repository.',
    parameters: { instanceId: { type: 'string', required: true }, repo: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { endpoint: string }) => text(`Issues: ${v.endpoint}`) },
    async execute(args) { return bridge.resolveEndpoint(args.instanceId, 'issues', args.repo) },
  })
  const updateIssue = defineTool({
    name: 'gitforge_update_issue',
    description: 'Update issue state or labels (requires readOnly=false and ctx.approval).',
    parameters: { instanceId: { type: 'string', required: true }, repo: { type: 'string', required: true }, issueIid: { type: 'number', required: true }, state: { type: 'string' } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { updated: boolean }) => text(`Issue updated=${v.updated}`) },
    async execute(args) { return bridge.updateIssue({ ...args, state: args.state as 'open' | 'closed' | undefined }, approval) },
  })
  const getPipeline = defineTool({
    name: 'gitforge_get_pipeline',
    description: 'Inspect CI pipeline or commit status.',
    parameters: { instanceId: { type: 'string', required: true }, repo: { type: 'string', required: true }, pipelineId: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { endpoint: string }) => text(`Pipeline: ${v.endpoint}`) },
    async execute(args) { return bridge.resolveEndpoint(args.instanceId, 'pipeline', args.repo, args.pipelineId) },
  })
  const getFile = defineTool({
    name: 'gitforge_get_file',
    description: 'Fetch a single repository file metadata/content.',
    parameters: { instanceId: { type: 'string', required: true }, repo: { type: 'string', required: true }, filePath: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { endpoint: string }) => text(`File: ${v.endpoint}`) },
    async execute(args) { return bridge.resolveEndpoint(args.instanceId, 'file', args.repo, args.filePath) },
  })

  return config.readOnly
    ? [searchRepos, listMrs, getMrDiff, listIssues, getPipeline, getFile]
    : [searchRepos, listMrs, getMrDiff, postReview, listIssues, updateIssue, getPipeline, getFile]
}

export async function apply(ctx: GitForgeContext, rawConfig: Partial<GitForgeConfig> = {}): Promise<void> {
  const config: GitForgeConfig = { ...DEFAULT_GITFORGE_CONFIG, ...rawConfig }
  const bridge = new GitForgeBridge(config)
  if (!config.enabled) return

  ctx.on?.('tools/pre-execute', async (exec, next) => {
    if (exec.name && WRITE_TOOLS.has(exec.name) && config.readOnly) {
      throw new GitForgeError(
        'E_GITFORGE_PREEXEC_BLOCKED',
        formatSetupHintText({
          code: 'E_GITFORGE_PREEXEC_BLOCKED',
          summary: `tools/pre-execute blocked ${exec.name} in readOnly mode.`,
          nextAction: '在 dsh-forge-git 配置中设置 readOnly: false 并确认已配置 dsh-keyseam 凭据与审批网关。',
          yamlSnippet: 'config:\n  readOnly: false',
        }),
      )
    }
    return next()
  })

  const registerAll = (): (() => void) => {
    const disposers: Array<() => void> = []
    for (const tool of createTools(bridge, config, ctx.get('approval'))) {
      const dispose = ctx.tools.register(tool)
      if (typeof dispose === 'function') disposers.push(dispose)
    }
    return () => {
      for (const dispose of disposers.reverse()) dispose()
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerAll, 'dsh-forge-git: tools')
  else registerAll()
}
