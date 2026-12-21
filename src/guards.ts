import { realpath } from 'node:fs/promises'
import { isIP } from 'node:net'
import path from 'node:path'
import { GitForgeError, type ApprovalGate } from './contracts.js'

export function assertSafeForgeUrl(rawUrl: string, allowedHosts: readonly string[] = []): URL {
  const parsed = new URL(rawUrl)
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new GitForgeError('E_GITFORGE_BLOCKED_SCHEME', `Unsupported protocol: ${parsed.protocol}`)
  }
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (host === '169.254.169.254' || host === 'metadata.google.internal' || host === 'localhost' || host === '::1') {
    throw new GitForgeError('E_GITFORGE_SSRF_BLOCKED', `SSRF guard blocked host: ${host}`)
  }
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(host)?.[1]
  const ipv4 = mapped ?? (isIP(host) === 4 ? host : undefined)
  if (ipv4 && (/^(127\.|0\.|169\.254\.)/.test(ipv4))) {
    throw new GitForgeError('E_GITFORGE_SSRF_BLOCKED', `SSRF guard blocked IP: ${ipv4}`)
  }
  const isPrivateRfc1918 = Boolean(ipv4 && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ipv4))
  if (isPrivateRfc1918 && !allowedHosts.includes(host)) {
    throw new GitForgeError('E_GITFORGE_SSRF_BLOCKED', `Private IP "${host}" requires explicit allowedHosts entry`)
  }
  return parsed
}

export async function resolveEnterpriseCaPath(caCertPath: string): Promise<string> {
  const resolved = await realpath(path.resolve(caCertPath)).catch(() => {
    throw new GitForgeError('E_GITFORGE_CA_NOT_FOUND', `Enterprise CA PEM not found: ${caCertPath}`)
  })
  if (!resolved.toLowerCase().endsWith('.pem') && !resolved.toLowerCase().endsWith('.crt')) {
    throw new GitForgeError('E_GITFORGE_CA_INVALID', 'Enterprise CA file must be .pem or .crt')
  }
  return resolved
}

export async function enforceForgeWriteGate(params: {
  readOnly: boolean
  action: 'gitforge_post_review' | 'gitforge_update_issue'
  summary: string
  details: Record<string, unknown>
  approval?: ApprovalGate
}): Promise<void> {
  if (params.readOnly) {
    throw new GitForgeError('E_GITFORGE_READONLY_BLOCKED', `${params.action} is blocked in readOnly mode`)
  }
  if (!params.approval) {
    throw new GitForgeError('E_GITFORGE_APPROVAL_REQUIRED', `Fail-closed: ctx.approval required for ${params.action}`)
  }
  const decision = await params.approval.request({
    action: params.action,
    summary: params.summary,
    details: params.details,
  })
  if (!decision.approved) {
    throw new GitForgeError('E_GITFORGE_APPROVAL_REJECTED', decision.reason || 'Write action rejected by approval gate')
  }
}

export function truncateDiff(diffText: string, maxBytes = 8192): { text: string; truncated: boolean } {
  if (Buffer.byteLength(diffText, 'utf8') <= maxBytes) return { text: diffText, truncated: false }
  const suffix = '\n...[diff truncated to <=8 KB context budget]'
  const cut = Buffer.from(diffText, 'utf8').subarray(0, maxBytes - Buffer.byteLength(suffix, 'utf8')).toString('utf8')
  return { text: cut + suffix, truncated: true }
}
