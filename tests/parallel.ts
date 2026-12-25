import { describe } from 'node:test'

// Browser tests mostly wait, so run a few at once.
describe('browser', { concurrency: 4 }, async () => { await import('./browser.ts') })
