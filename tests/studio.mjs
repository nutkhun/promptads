import { chromium } from 'playwright'
import { existsSync, readFileSync } from 'node:fs'
import { unzipSync } from 'fflate'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const url = process.env.PROMPTADS_URL || 'http://localhost:3000'
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => errors.push(e.message))
  const checkbox = (name) => page.getByRole('checkbox', { name, exact: true })
  const button = (name) => page.getByRole('button', { name, exact: true })
  const click = async (name) => button(name).click()
  await page.goto(url)
  await checkbox('Rose Glow').waitFor()
  assert.equal(await page.locator('.tile').count(), 70)
  await click('Generate poster')
  await page.getByRole('alert').waitFor()
  await checkbox('Brew Bar').click()
  await checkbox('Rose Glow').click()
  for (const [tab, names] of [
    ['Characters', ['Beam', 'Mint']],
    ['Wardrobe', ['Barista apron', 'Silk blouse']],
    ['Locations', ['Shopping mall', 'Paris café']],
    ['Props', ['Iced coffee', 'Gift box']],
  ]) {
    await click(tab)
    await page.locator('.reco').first().waitFor()
    for (const n of names) {
      await checkbox(n).click()
      assert.equal(await checkbox(n).getAttribute('aria-checked'), 'true')
    }
  }
  await click('Uploads')
  await page
    .locator('input[type="file"]')
    .setInputFiles(['public/images/item7.webp', 'public/images/prop6.webp'])
  await checkbox('prop6.webp').waitFor()
  await checkbox('prop6.webp').click()
  await checkbox('prop6.webp').click()
  await click('Review')
  await page.getByLabel('Gift box image type').selectOption('Graphic')
  await page.getByLabel('Use prop6.webp as').first().selectOption('Style')
  await click('Done')
  await checkbox('Graphic').click()
  await page.getByRole('button', { name: /Output size/ }).click()
  for (const c of (await page.locator('dialog .list button').all()).slice(1)) await c.click()
  await click('Use 7 sizes')
  await page.getByRole('button', { name: /Art direction/ }).click()
  await click('Editorial')
  await click('Luxury')
  await page.locator('dialog').getByRole('button', { name: 'Branding' }).click()
  await page.locator('input[name="offer"]').fill('฿79')
  await click('Done')
  await page.locator('#prompt').fill('ร้านกาแฟกลางห้าง บาริสต้าส่งกาแฟให้ลูกค้า')
  assert.equal(await page.locator('canvas').count(), 0)
  let calls = []
  await page.route('**/api/create', (route) => {
    const data = route.request().postDataJSON()
    calls.push(data)
    if (calls.length === 1)
      return route.fulfill({ status: 502, json: { error: 'Image provider failed' } })
    const image =
      'data:image/webp;base64,' + readFileSync('public/images/Photorealistic.webp').toString('base64')
    return route.fulfill({
      status: 200,
      json: {
        image,
        copy: {
          brand: 'Mellow',
          headline: 'หอมเข้มเต็มแก้ว',
          sub: 'กาแฟเย็น',
          price: '฿79',
          cta: 'แวะมาลอง',
          hook: 'กาแฟใหม่',
        },
      },
    })
  })
  await click('Generate poster')
  await page.getByText('Image provider failed').waitFor()
  assert.equal(await page.locator('.tray button').count(), 12)
  assert.equal(await page.locator('canvas').count(), 0)
  await click('Generate poster')
  await page.locator('canvas[width="950"]').waitFor()
  const { brief, references } = calls.at(-1)
  assert.equal(brief.language, 'Thai')
  assert.match(brief.medium, /Graphic/)
  assert.match(
    brief.scene,
    /Barista apron.*Mint.*Silk blouse.*Shopping mall.*Paris café.*Iced coffee.*Gift box/,
  )
  assert.match(brief.appearance, /Gift box as Graphic/)
  assert.match(brief.inspiration, /Brew Bar.*Rose Glow/)
  assert.match(brief.style, /Editorial.*Luxury/)
  assert.equal(references.length, 4)
  for (const ref of references) assert.equal(Buffer.from(ref, 'base64').readUInt16BE(0), 0xffd8)
  await page.getByLabel('Headline', { exact: true }).fill('พิเศษสำหรับคุณ')
  await click('Luxury')
  await click('16:9')
  await page.getByLabel('Text placement').selectOption('bottom')
  await page.waitForTimeout(200)
  await page.screenshot({ path: '/tmp/layout-result.jpg' })
  const dl = async (btn = 'Download') => {
    const [d] = await Promise.all([page.waitForEvent('download', { timeout: 45000 }), click(btn)])
    return readFileSync(await d.path())
  }
  const png = await dl()
  assert.equal(png.readUInt32BE(16), 1920)
  assert.equal(png.readUInt32BE(20), 1080)
  await click('4:5')
  await page.getByLabel('Text placement').selectOption('clean')
  await page.getByLabel('File format').selectOption('JPG')
  assert.equal((await dl()).readUInt16BE(0), 0xffd8)
  await page.getByLabel('Text placement').selectOption('top')
  await page.getByLabel('File format').selectOption('PDF')
  assert.equal((await dl()).subarray(0, 4).toString(), '%PDF')
  const zip = unzipSync(await dl('Download all 7 sizes as ZIP'))
  assert.equal(Object.keys(zip).length, 7)
  for (const [k, d] of Object.entries(zip)) {
    const img = Buffer.from(d)
    assert.ok(k.includes(img.readUInt32BE(16) + 'x' + img.readUInt32BE(20)))
  }
  assert.equal(calls.length, 2)
  await click('Edit brief')
  assert.equal(await page.locator('.tray button').count(), 12)
  await page.reload()
  await page.locator('.tray').waitFor()
  assert.equal(await page.locator('.tray button').count(), 12)
  await click('My posters')
  await page.locator('.saved button').first().click()
  assert.equal(await page.getByLabel('Headline', { exact: true }).inputValue(), 'พิเศษสำหรับคุณ')
  await click('New poster')
  await checkbox('Rose Glow').waitFor()
  assert.equal(await page.locator('.tray button').count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    'Passed all selections, two uploads, retry, scene, all 7 sizes, edits, PNG/JPG/PDF/ZIP and saved projects.',
  )
} finally {
  await browser.close()
}
