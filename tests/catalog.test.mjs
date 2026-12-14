import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { asset, templates, design, presets, getText } from '../web/templates.mjs'
import { arrange, suggestions, selectedItems } from '../web/scene.mjs'
import { generate, withCopy, composePrompt, styleProject, suggestedTemplate } from '../web/generate.mjs'
import { tastes } from '../web/campaigns.mjs'
test('70 distinct campaigns with valid imagery, layers and relevant presets', async () => {
  assert.equal(templates.length, 70)
  assert.equal(new Set(templates.map((t) => t.image)).size, 70)
  for (const [key, count] of Object.entries({ character: 30, wardrobe: 25, props: 33, location: 22 })) {
    assert.equal(presets[key].length, count)
    presets[key].forEach((name, i) => assert.ok(existsSync('public' + asset(key, i)), name))
  }
  for (const t of templates) {
    assert.ok(existsSync('public' + t.image))
    const p = design(t.id)
    assert.equal(new Set(p.layers.map((l) => l.id)).size, p.layers.length)
    for (const k of ['character', 'wardrobe', 'props']) assert.ok(suggestions(t, k).length >= 2)
    for (const taste of tastes) {
      const styled = styleProject(p, taste)
      const { target, result } = await generate('poster', styled, { model: 'local' })
      assert.equal(target.template, t.id, t.name)
      assert.ok(result.headline && result.cta, t.name)
      assert.equal(result.price, t.price, t.name)
      for (const l of withCopy(target, result).layers)
        if (l.fill) assert.notEqual(l.fill, l.color, t.name + ' ' + taste + ' ' + l.role)
    }
  }
})
test('English and Thai business categories', () => {
  for (const [q, id] of Object.entries({
    'dental clinic': 40,
    โรงพยาบาล: 41,
    โปรโมชั่นคอนโดหรู: 24,
    รับสมัครโรงเรียนอนุบาล: 43,
    'cosmetic lipstick': 12,
    restaurant: 30,
    factory: 21,
    โกดังคลังสินค้า: 22,
    'cat bed': 37,
    smartphone: 27,
    เชียงใหม่: 18,
  }))
    assert.equal(suggestedTemplate(q), id, q)
})
test('manual scene choices and goals survive new copy without carrying over example prices', async () => {
  const input = {
    ...design(30),
    prompt: 'โปรโมตร้านอาหาร "แซ่บนัว" ลด 15%',
    audience: 'คนรักอาหารไทย',
    goal: 8,
    business: 'ครัวบ้าน',
    lockScene: true,
  }
  const doc = arrange(
    input,
    [{ preset: 17 }, { preset: 18 }, { preset: 26 }],
    [{ preset: 21 }, { preset: 22 }],
  )
  const { target, result } = await generate('poster', doc, { model: 'auto' })
  const output = withCopy(target, result)
  assert.equal(getText(output, 'headline'), 'แซ่บนัว')
  assert.equal(getText(output, 'price'), 'ลด 15%')
  assert.equal(getText(output, 'cta'), 'สั่งเลย')
  assert.equal(getText(output, 'brand'), 'ครัวบ้าน')
  assert.equal(selectedItems(output, 'character').length, 3)
  assert.equal(selectedItems(output, 'props').length, 2)
  assert.match(composePrompt(output).scene, /Chef Lek.*Beam.*corgi.*Burger.*Cake/)
})
test('passes all selected photos and objective to the image request', async (t) => {
  let body
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    body = JSON.parse(opts.body)
    return Response.json({ result: { headline: 'Test' } })
  })
  const scene = arrange(
    { ...design(41), goal: 2, location: 14 },
    [{ preset: 15 }, { preset: 16 }],
    [{ preset: 24 }, { preset: 26 }],
  )
  await generate('poster', styleProject(scene, 'Professional'), {
    model: 'astra',
    openai: 'test',
    images: true,
  })
  assert.equal(body.references.length, 5)
  assert.equal(body.brief.objective, 'Book now')
  assert.match(body.brief.style, /Professional/)
})
