import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
try {
  const page = await browser.newPage()
  await page.goto(process.env.PROMPTADS_URL || 'http://localhost:3000')
  await page.waitForSelector('.canvas canvas[width="1080"]')
  for (const [width, height] of [
    [1440, 900],
    [1280, 800],
    [1366, 768],
    [1024, 768],
    [820, 1180],
    [390, 844],
    [320, 600],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(250)
    const size = await page.locator('.canvas').boundingBox()
    assert(
      size.width > 228 &&
        size.x >= 0 &&
        size.y >= 0 &&
        size.x + size.width <= width &&
        size.y + size.height <= height,
    )
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert.equal(overflow, 0)
    await page.screenshot({ path: '/tmp/web' + width + '.jpg', quality: 92 })
    console.log('Checked', width, height)
  }
} finally {
  await browser.close()
}
