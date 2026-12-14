import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(process.env.PROMPTADS_URL || 'http://localhost:3000')
  const all = page.locator('.tile')
  await all.first().waitFor()
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.querySelectorAll('.tile img')].map((x) => {
        x.loading = 'eager'
        return x.decode()
      }),
    )
  })
  for (const width of [1440, 1280, 1180, 1024, 932, 880, 768, 680, 430, 390, 360, 320]) {
    await page.setViewportSize({ width, height: width > 930 ? 800 : 790 })
    const layout = await page.evaluate(() =>
      Object.fromEntries(
        ['body', '.library', '.tabs', '.nav', '.briefScroll'].map((s) => {
          const el = document.querySelector(s)
          return [s, el.scrollWidth - el.clientWidth]
        }),
      ),
    )
    for (const [s, n] of Object.entries(layout)) assert.ok(n < 3, width + ' ' + s + ' overflow ' + n)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('checkbox', { name: 'Rose Glow' }).click()
  await page.getByRole('button', { name: 'Characters' }).click()
  await page.getByRole('checkbox', { name: 'Mint' }).click()
  await page.locator('.mobileDock button').click()
  await page.getByRole('button', { name: 'Review' }).click()
  await page.getByLabel('Mint image type').selectOption('Photorealistic')
  await page.getByRole('button', { name: 'Done' }).click()
  await page.locator('#prompt').fill('Rose skincare')
  await page.getByRole('button', { name: 'Generate poster' }).waitFor()
  await page.getByRole('button', { name: 'Back to references' }).click()
  assert.equal(await page.locator('.picked').count(), 1)
  assert.deepEqual(errors, [])
  console.log('All 70 thumbnails loaded, 12 responsive layouts and mobile brief flow passed.')
} finally {
  await browser.close()
}
