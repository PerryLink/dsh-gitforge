import test from 'node:test'
import assert from 'node:assert/strict'
import { apply } from '../lib/index.js'

test('readOnly pre-execute block includes setup-hint remediation alongside E_GITFORGE_PREEXEC_BLOCKED', async () => {
  let hook: ((exec: { name: string; arguments?: unknown }, next: () => Promise<{ kind: 'allow' }>) => unknown) | undefined
  await apply({
    get: () => undefined,
    tools: { register: () => undefined },
    on: (ev: string, fn: (...args: any[]) => unknown) => { if (ev === 'tools/pre-execute') hook = fn as typeof hook },
  } as never)

  await assert.rejects(
    async () => await hook?.({ name: 'gitforge_post_review', arguments: {} }, async () => ({ kind: 'allow' as const })),
    (err: unknown) => err instanceof Error && /E_GITFORGE_PREEXEC_BLOCKED/.test(err.message) && /readOnly/.test(err.message),
  )
})
