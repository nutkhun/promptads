import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { blank, direction, sheets, recommend } from '../web/brief.mjs'
import { templates } from '../web/templates.mjs'
import { createPoster, photoPrompt, readDirection, StudioQuota } from '../api/director.mjs'
const brief = {
  ...blank(),
  prompt: 'เปิดร้านกาแฟ "หอมเต็มแก้ว" วันนี้',
  template: [35, 19],
  character: [18, 12, 26],
  wardrobe: [18, 12],
  props: [4, 7],
  location: [1, 2],
  offer: '฿79',
  looks: { 'character-26': 'Graphic' },
}
const b = direction(brief, 'Ordered photos')
const description = {
  scene: 'A barista hands iced coffee to a smiling woman accompanied by her dog.',
  headline: 'Coffee',
  sub: '฿79',
  detail: '99 baht',
  cta: 'Book now',
}
test('All templates have previews and related subject, clothing and place recommendations', () => {
  for (const t of templates) {
    assert.ok(fs.statSync('public/templates/' + t.id + '.webp').size > 3000)
    for (const key of ['wardrobe', 'character', 'props', 'location'])
      assert.ok(recommend({ template: [t.id] }, key).length, t.name + ' ' + key)
  }
})
test('A mixed campaign preserves all references, identity and wardrobe pairing', () => {
  assert.equal(b.language, 'Thai')
  assert.match(b.scene, /Beam .*wearing Barista apron, Mint .* wearing Silk blouse/)
  assert.match(b.scene, /Mochi/)
  assert.match(b.appearance, /corgi.*Graphic/)
  assert.match(b.casting, /2 people and 1 pet/)
  assert.ok(b.inspiration.includes('Brew Bar') && b.inspiration.includes('Lagoon Villas'))
  for (const provider of ['studio', 'openai']) {
    const groups = sheets(brief, provider)
    assert.equal(groups.length, provider === 'studio' ? 4 : 9)
    assert.equal(groups.flat().length, 9)
  }
  assert.match(photoPrompt(b, description), /Mixed media/)
  assert.match(
    photoPrompt(direction({ ...brief, medium: ['Graphic'] }, 'Ordered photos'), description),
    /Fully illustrated/,
  )
  const cleaned = readDirection(JSON.stringify(description), b)
  assert.equal(cleaned.price, '฿79')
  assert.equal(cleaned.headline, 'หอมเต็มแก้ว')
  assert.equal(cleaned.detail, '')
  assert.equal(cleaned.sub, '')
})
const call = (body = {}, headers = {}, env = {}) =>
  createPoster(
    new Request('https://example.com/api/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({ brief: b, ...body }),
    }),
    env,
  )
const jpg = Buffer.from([255, 216, 255, 192, 0, 11, 8, 0, 100, 0, 50, 1, 1, 1, 1, 255, 217]).toString(
  'base64',
)
const env = {
  STUDIO_QUOTA: { get: () => ({ fetch: async () => new Response('') }), idFromName: (id) => id },
}
test('Studio requires a model result and submits four distinct reference fields for one image', async () => {
  const models = []
  const res = await call(
    { references: [jpg, jpg, jpg, jpg] },
    {},
    {
      ...env,
      AI: {
        run: async (name, args) => {
          models.push(name)
          if (args.messages) return { response: JSON.stringify(description) }
          const form = await new Response(args.multipart.body, {
            headers: { 'Content-Type': args.multipart.contentType },
          }).formData()
          for (let i = 0; i < 4; i++) assert.equal(form.get('input_image_' + i).type, 'image/jpeg')
          assert.match(form.get('prompt'), /Mochi/)
          assert.equal(form.get('height'), '1024')
          return { image: jpg }
        },
      },
    },
  )
  assert.equal(res.status, 200)
  assert.equal(models.length, 2)
  assert.deepEqual((await res.json()).image, 'data:image/jpeg;base64,' + jpg)
})
test('Invalid requests and failed inference return errors without generating a local replacement', async () => {
  assert.equal((await call({}, { origin: 'https://outside.example' })).status, 403)
  assert.equal((await call({ references: ['bad'] })).status, 400)
  assert.equal((await call({ references: Array(5).fill(jpg) })).status, 400)
  assert.equal((await call({ provider: 'claude' })).status, 401)
  assert.equal((await call()).status, 503)
  const res = await call(
    {},
    {},
    {
      ...env,
      AI: { run: async (_, args) => (args.messages ? { response: JSON.stringify(description) } : {}) },
    },
  )
  assert.equal(res.status, 502)
  assert.equal((await res.json()).image, undefined)
})
test('Cloudflare quota enforces per-client interval and a daily shared ceiling', async () => {
  let state
  const quota = new StudioQuota({
    storage: {
      transaction: async (cb) =>
        cb({
          get: () => state,
          put: (_, v) => {
            state = v
          },
        }),
    },
  })
  const tryCall = (client) => quota.fetch({ json: async () => ({ client }) })
  assert.equal((await tryCall('initial')).status, 200)
  assert.equal((await tryCall('initial')).status, 429)
  for (let i = 0; i < 23; i++) assert.equal((await tryCall(String(i))).status, 200)
  assert.equal((await tryCall('last')).status, 429)
  state.day = 'yesterday'
  assert.equal((await tryCall('last')).status, 200)
})
test('GPT, Astra and Claude use the original reference files for the OpenAI edit', async (t) => {
  const models = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.endsWith('/images/edits')) {
      assert.equal(init.body.getAll('image[]').length, 2)
      return Response.json({ data: [{ b64_json: 'iVBOR' }] })
    }
    const body = JSON.parse(init.body)
    models.push(body.model)
    const text = JSON.stringify(description)
    return Response.json(
      url.includes('anthropic') ? { content: [{ type: 'text', text }] } : { output_text: text },
    )
  })
  for (const provider of ['openai', 'astra', 'claude']) {
    const res = await call(
      { provider, references: [jpg, jpg] },
      { 'X-OpenAI-Key': 'test', 'X-Anthropic-Key': 'test' },
    )
    assert.equal(res.status, 200)
  }
  assert.deepEqual(models, ['gpt-4.1-mini', 'gpt-6.3-astra', 'claude-sonnet-4-6'])
})
test('Studio converts Thai scene directions to English and keeps the mixed cast styles separate', async () => {
  const inputs = []
  const res = await call(
    {},
    {},
    {
      ...env,
      AI: {
        run: async (_, args) => {
          if (args.messages) {
            inputs.push(args.messages)
            return {
              response:
                inputs.length === 1
                  ? JSON.stringify({ ...description, scene: 'บาริสต้าส่งกาแฟ' })
                  : 'A barista hands over iced coffee.',
            }
          }
          const form = await new Response(args.multipart.body, {
            headers: { 'Content-Type': args.multipart.contentType },
          }).formData()
          assert.match(form.get('prompt'), /A barista hands over iced coffee/)
          assert.match(form.get('prompt'), /Render Beam .*Photorealistic/)
          assert.match(form.get('prompt'), /Render Mochi .*Graphic/)
          return { image: jpg }
        },
      },
    },
  )
  assert.equal(inputs.length, 2)
  const submitted = JSON.parse(inputs[0][1].content)
  assert.doesNotMatch(submitted.scene, /Mint|Mochi|Beam/)
  assert.match(submitted.scene, /corgi/)
  assert.equal(submitted.presetNames, undefined)
  assert.equal(res.status, 200)
})
test('Preset names cannot leak into ad copy unless explicitly requested', () => {
  const result = readDirection(
    JSON.stringify({ ...description, sub: 'Happy hour with Mochi', detail: 'Take a break with Mint' }),
    b,
  )
  assert.equal(result.sub, '')
  assert.equal(result.detail, '')
})
