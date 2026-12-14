// Exercise the final typography across the whole catalog without inference calls.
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
  await page.waitForSelector('#prompt')
  const result = await page.evaluate(async () => {
    const { sizes, templates } = await import('/web/templates.mjs')
    const { paint, accentFor } = await import('/web/artwork.mjs')
    const { treatment } = await import('/web/brief.mjs')
    const c = document.createElement('canvas')
    const prior = CanvasRenderingContext2D.prototype.fillText
    let count = 0,
      issues = [],
      overlaps = [],
      current,
      rectangles = []
    CanvasRenderingContext2D.prototype.fillText = function (s, x, y) {
      const m = this.measureText(s),
        matrix = this.getTransform()
      const corners = []
      for (const left of [x - m.actualBoundingBoxLeft, x + m.actualBoundingBoxRight])
        for (const top of [y - m.actualBoundingBoxAscent, y + m.actualBoundingBoxDescent]) {
          const point = new DOMPoint(left, top).matrixTransform(matrix)
          corners.push(point)
          if (
            point.x < -1 ||
            point.y < -1 ||
            point.x > this.canvas.width + 1 ||
            point.y > this.canvas.height + 1
          )
            issues.push([current, s])
        }
      const xs = corners.map((p) => p.x),
        ys = corners.map((p) => p.y)
      const box = { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys), s }
      for (const prior of rectangles) {
        const dx = Math.min(prior.r, box.r) - Math.max(prior.l, box.l)
        const dy = Math.min(prior.b, box.b) - Math.max(prior.t, box.t)
        if (dx > 4 && dy > 2) overlaps.push([current, prior.s, s, Math.round(dy)])
      }
      rectangles.push(box)
      prior.call(this, s, x, y)
    }
    for (const t of templates) {
      const mode = treatment(t)
      for (const [size, [, ratio]] of sizes.entries()) {
        rectangles = []
        current = t.name + ' ' + ratio
        await paint(c, { size, mode, accent: accentFor(mode, t.accent), image: t.image, copy: t }, 350)
        count++
      }
    }
    return { count, issues, overlaps }
  })
  console.log(
    result.count,
    'posters,',
    result.issues.length,
    'clipped runs,',
    result.overlaps.length,
    'possible overlaps',
  )
  console.log(result.issues.slice(0, 6), result.overlaps.slice(0, 10))
  assert.equal(result.count, 490)
  assert.deepEqual(result.issues, [])
  assert.deepEqual(result.overlaps, [])
} finally {
  await browser.close()
}
