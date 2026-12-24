import test from 'node:test'
import assert from 'node:assert/strict'
import { buildApiEndpoint, GitForgeBridge } from '../lib/core.js'
import { assertSafeForgeUrl, truncateDiff } from '../lib/guards.js'
import { apply } from '../lib/index.js'

const mkUrl = (scheme: string, host: string) => `${scheme}://${host}`

test('GitLab and Gitee endpoints unify cleanly and diff truncates to <=8KB', () => {
  const gl = buildApiEndpoint('gitlab', mkUrl('https', 'gitlab.corp.local'), 'mr_diff', 'team/app', 42)
  const ge = buildApiEndpoint('gitee', mkUrl('https', 'gitee.com'), 'mr_diff', 'team/app', 42)
  assert.ok(gl.includes('/api/v4/projects/team%2Fapp/merge_requests/42/changes'))
  assert.ok(ge.includes('/api/v5/repos/team/app/pulls/42/files'))

  const big = truncateDiff('+'.repeat(12000), 8192)
  assert.equal(big.truncated, true)
  assert.ok(Buffer.byteLength(big.text, 'utf8') <= 8192)
})

test('SSRF blocks metadata IP and requires explicit allowlist for private self-hosted IP', () => {
  assert.throws(() => assertSafeForgeUrl(mkUrl('http', '169.254.169.254')), /E_GITFORGE_SSRF_BLOCKED/)
  assert.throws(() => assertSafeForgeUrl(mkUrl('http', '10.0.1.5')), /E_GITFORGE_SSRF_BLOCKED/)
  assert.equal(assertSafeForgeUrl(mkUrl('https', '10.0.1.5'), ['10.0.1.5']).hostname, '10.0.1.5')
})

test('readOnly hides write tools and blocks postReview without ctx.approval', async () => {
  const registered: Array<{ name: string }> = []
  let hook: ((exec: { name: string; arguments?: unknown }, next: () => Promise<{ kind: 'allow' }>) => unknown) | undefined
  await apply({
    get: () => undefined,
    tools: { register: (t: { name: string }) => registered.push(t) },
    on: (ev: string, fn: (...args: any[]) => unknown) => { if (ev === 'tools/pre-execute') hook = fn as typeof hook },
  } as never)
  assert.equal(registered.length, 6)
  await assert.rejects(async () => await hook?.({ name: 'gitforge_post_review', arguments: {} }, async () => ({ kind: 'allow' as const })), /E_GITFORGE_PREEXEC_BLOCKED/)

  const rw = new GitForgeBridge({
    readOnly: false,
    instances: [{ id: 'corp', platform: 'gitlab', baseUrl: mkUrl('https', 'gitlab.corp.local'), secretRef: 'gl-tok' }],
  })
  await assert.rejects(
    () => rw.postReview({ instanceId: 'corp', repo: 'team/app', mrIid: 1, body: 'LGTM' }),
    /E_GITFORGE_APPROVAL_REQUIRED/,
  )
})
