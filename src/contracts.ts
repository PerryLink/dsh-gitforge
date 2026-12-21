export type ForgePlatform = 'gitlab' | 'gitee'

export interface ForgeInstanceConfig {
  id: string
  platform: ForgePlatform
  baseUrl: string
  secretRef: string
  caCertPath?: string
}

export interface ApprovalGate {
  request(params: {
    action: string
    summary: string
    details: Record<string, unknown>
  }): Promise<{ approved: boolean; reason?: string }>
}

export interface GitForgeConfig {
  enabled: boolean
  readOnly: boolean
  maxDiffBytes: number
  perPage: number
  allowedHosts: string[]
  instances: ForgeInstanceConfig[]
}

export const DEFAULT_GITFORGE_CONFIG: GitForgeConfig = {
  enabled: true,
  readOnly: true,
  maxDiffBytes: 8192,
  perPage: 20,
  allowedHosts: [],
  instances: [],
}

export class GitForgeError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(`${code}: ${message}`)
    this.name = 'GitForgeError'
    this.code = code
  }
}
