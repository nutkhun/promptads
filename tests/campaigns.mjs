// Run against the Vite development server to exercise the actual canvas renderer.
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
  const result = await page.evaluate(async () => {
    const { templates, design, sizes } = await import('/web/templates.mjs')
    const { generate, withCopy } = await import('/web/generate.mjs')
    const { render } = await import('/web/render.mjs')
    const canvas = document.createElement('canvas'),
      issues = []
    let count = 0
    for (const t of templates) {
      const d = design(t.id)
      const { result, target } = await generate('poster', d, { model: 'local' })
      const project = withCopy(target, result)
      for (let size = 0; size < sizes.length; size++) {
        const boxes = await render(canvas, { ...project, size }, 350)
        count++
        for (const l of project.layers) {
          if (!l.text) continue
          const box = boxes.find((b) => b.id === l.id)
          if (
            !box ||
            !Number.isFinite(box.x + box.y + box.w + box.h) ||
            box.x < -0.01 ||
            box.x + box.w > 1.01 ||
            box.y < -0.01 ||
            box.y + box.h > 1.01
          )
            issues.push([t.name, size, l.role, box])
        }
      }
    }
    return { count, issues }
  })
  console.log('Rendered ' + result.count + ' generated posters')
  assert.equal(result.count, 490)
  assert.deepEqual(result.issues, [])
} finally {
  await browser.close()
}
