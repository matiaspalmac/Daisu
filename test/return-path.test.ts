import { expect, test } from 'bun:test'
import { returnPath } from '../src/lib/utils/return-path'

const from = (callback: string) => returnPath(`https://daisu.test/login?callbackUrl=${encodeURIComponent(callback)}`)

test('after signing in, only pages of this site are opened', () => {
  expect(from('/chat?room=3')).toBe('/chat?room=3')
  expect(returnPath('https://daisu.test/login')).toBe('/')
  for (const bad of ['https://evil.test/a', '//evil.test', '/.//evil.test', '/\\evil.test', 'javascript:alert(1)', 'http://[']) {
    const path = from(bad)
    expect(new URL(path, 'https://daisu.test').origin).toBe('https://daisu.test')
  }
})
