import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { chromium } from 'playwright-core'

test('Aria opens offline on new tabs and shares settings between them', async test => {
  const folder = resolve('extension')
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    args: ['--disable-extensions-except=' + folder, '--load-extension=' + folder],
    offline: true,
    reducedMotion: 'reduce',
  })
  test.after(() => context.close())
  context.setDefaultTimeout(5000)
  const errors: string[] = []
  context.on('weberror', error => errors.push(error.error().message))
  const page = context.pages()[0]
  await page.goto('chrome://newtab/')
  // Changing this ID would disconnect unpacked installs from their saved settings.
  assert.equal(page.url(), 'chrome-extension://eidfdafimhkfjhladpmblmbncedgkcgb/index.html')
  assert.equal(await page.title(), 'Aria')
  assert.equal(await page.locator('script:not([src])').count(), 0)
  assert.ok(await page.isVisible('#intro'))
  await page.fill('#query', 'gem hello')
  assert.equal(await page.innerText('#copy'), 'Copy & open')
  await page.click('#mode')
  await page.click('#gear')
  await page.check('#focus')
  await page.uncheck('#tips')
  await page.getByRole('button', { name: 'Sites', exact: true }).click()
  await page.getByRole('button', { name: 'Edit YouTube' }).waitFor()

  const next = await context.newPage()
  await next.goto('chrome://newtab/')
  await next.waitForURL('**/index.html?focus')
  assert.equal(await next.getAttribute('html', 'data-theme'), 'light')
  await next.keyboard.type('gem hello')
  assert.equal(await next.inputValue('#query'), 'gem hello')
  assert.ok(await next.isHidden('#copy'))
  assert.equal(await next.textContent('#message'), '')

  // Suggestions without access turn off, but an unsaved shortcut stays open.
  await page.bringToFront()
  await page.getByRole('button', { name: 'Edit YouTube' }).click()
  await page.fill('[name=key]', 'draft')
  await next.evaluate(() => {
    localStorage.aria = JSON.stringify({ ...JSON.parse(localStorage.aria), remote: true })
  })
  await page.waitForFunction(() => !JSON.parse(localStorage.aria).remote, null, { polling: 50 })
  assert.equal(await page.inputValue('[name=key]'), 'draft')
  assert.ok(await page.isVisible('#add'))

  await next.bringToFront()
  await next.click('#gear')
  next.once('dialog', dialog => dialog.accept())
  const settings = JSON.stringify({ app: 'aria', version: 1, settings: { remote: true } })
  await next.setInputFiles('#file', { name: 'Aria.json', mimeType: 'application/json', buffer: Buffer.from(settings) })
  await next.getByText('Settings imported. Turn on Google suggestions again under Privacy.').waitFor()
  await next.waitForFunction(() => !JSON.parse(localStorage.aria).remote, null, { polling: 50 })

  // Access left over while suggestions are off is removed.
  const last = await context.newPage()
  await last.addInitScript(() => {
    const { permissions } = (window as any).chrome
    permissions.getAll = async () => ({ origins: ['https://suggestqueries.google.com/*'] })
    permissions.remove = async () => document.documentElement.classList.add('removed')
  })
  await last.goto('chrome://newtab/')
  await last.locator('html.removed').waitFor({ state: 'attached' })
  assert.deepEqual(errors, [])
})
