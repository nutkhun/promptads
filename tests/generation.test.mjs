import { test } from 'node:test'
import assert from 'node:assert/strict'
import worker, { checkCopy } from '../api/worker.mjs'
import { composePrompt, generate, suggestedTemplate, writeLocal, planLocal } from '../web/generate.mjs'
import { design } from '../web/templates.mjs'
const url = 'https://promptads.getworkdone.space/api/generate'
const request = (overrides = {}, headers = {}) =>
  new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({
      kind: 'poster',
      brief: composePrompt(design()),
      model: 'astra',
      ...overrides,
    }),
  })
test('matches a Thai sale to a relevant template without inventing offers', () => {
  const burger = planLocal({ ...design(), prompt: 'ลด 25% เบอร์เกอร์' })
  assert.equal(burger.template, 2)
  assert.equal(writeLocal(burger).price, 'ลด 25%')
  assert.equal(writeLocal({ ...burger, prompt: 'เบอร์เกอร์' }).price, '')
  assert.equal(suggestedTemplate('running shoes'), 4)
  assert.equal(suggestedTemplate('iced matcha'), 6)
  assert.equal(planLocal({ ...burger, prompt: 'iced matcha', lockScene: true }).template, 2)
})
test('local mode does not call the API and keeps quoted headlines', async (t) => {
  t.mock.method(globalThis, 'fetch', () => {
    throw Error('unexpected network request')
  })
  const { result } = await generate(
    'copy',
    { ...design(), prompt: 'Use "Coming soon" and $199' },
    { model: 'auto' },
  )
  assert.equal(result.headline, 'COMING SOON')
  assert.equal(result.price, '$199')
})
test('unsupported values are removed from generated offers', () => {
  assert.equal(checkCopy('{"headline":"Go now","price":"50% OFF"}', { brief: '10% off' }).price, '')
  assert.equal(
    checkCopy('{"headline":"Go now","price":"฿4,990"}', { brief: '4990 baht' }).price,
    '฿4,990',
  )
})
test('private workspace keys cannot be used without an access code', async () => {
  const env = { OPENAI_API_KEY: 'test' }
  assert.equal((await worker.fetch(request(), env)).status, 401)
  assert.equal((await worker.fetch(request(), { ...env, STUDIO_ACCESS_CODE: 'private' })).status, 401)
  assert.equal(
    (await worker.fetch(request({}, { Origin: 'https://cross-site.example' }), env)).status,
    403,
  )
  assert.equal((await worker.fetch(request({ references: ['https://example.com/'] }), env)).status, 400)
  assert.deepEqual(
    await (await worker.fetch(new Request(url.replace('generate', 'status')), env)).json(),
    { openai: false, anthropic: false },
  )
})
test('Astra Responses and image editing use preset references', async (t) => {
  const env = {
    OPENAI_API_KEY: 'server',
    STUDIO_ACCESS_CODE: 'private',
    ASSETS: {
      fetch: (r) => {
        assert.equal(new URL(r.url).pathname, '/images/model0.webp')
        return new Response('test')
      },
    },
  }
  const calls = t.mock.method(globalThis, 'fetch', async (uri, { headers, body }) => {
    assert.equal(headers.Authorization, 'Bearer server')
    if (uri.endsWith('images/edits')) {
      assert.equal(body.getAll('image[]').length, 1)
      assert.equal(body.get('size'), '1024x1536')
      return Response.json({ data: [{ b64_json: 'test' }] })
    }
    assert.equal(uri, 'https://api.openai.com/v1/responses')
    assert.equal(JSON.parse(body).model, 'gpt-6.3-astra')
    return Response.json({
      output: [{ content: [{ type: 'output_text', text: '{"headline":"Paradise"}' }] }],
    })
  })
  const res = await worker.fetch(
    request({ image: true, references: ['/images/model0.webp'] }, { 'X-Access-Code': 'private' }),
    env,
  )
  assert.equal(calls.mock.callCount(), 2)
  const data = await res.json()
  assert.equal(data.result.headline, 'Paradise')
  assert.equal(data.image, 'data:image/png;base64,test')
})
test('Claude messages API with user key and error redaction', async (t) => {
  const api = t.mock.method(globalThis, 'fetch', async (uri, { headers, body }) => {
    assert.equal(uri, 'https://api.anthropic.com/v1/messages')
    assert.equal(headers['x-api-key'], 'local')
    assert.match(JSON.parse(body).model, /^claude-sonnet/)
    return Response.json({ content: [{ type: 'text', text: '{"brief":"New brief"}' }] })
  })
  const make = () => request({ model: 'claude', kind: 'enhance' }, { 'X-Anthropic-Key': 'local' })
  const res = await worker.fetch(make(), {})
  assert.deepEqual(await res.json(), { result: 'New brief' })
  api.mock.mockImplementationOnce(() => new Response('private provider context', { status: 429 }))
  const failed = await worker.fetch(make(), {})
  assert.equal(failed.status, 502)
  assert.doesNotMatch(await failed.text(), /private provider/)
})
test('baht does not implicitly change English to Thai', async () => {
  const p = { ...design(6), prompt: 'Iced matcha for ฿120' }
  const { result } = await generate('variants', p, { model: 'auto' })
  assert.equal(new Set(result.map((c) => c.hook)).size, 3)
  assert.equal(result[0].headline, 'Matcha')
  assert.equal(result[0].price, '฿120')
  assert.equal(writeLocal(design(0)).sub, '4 DAYS • 3 NIGHTS')
})
test('copy picker decodes exactly three online variations', async (t) => {
  const options = ['One', 'Two', 'Three'].map((headline) => ({ headline }))
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ output_text: JSON.stringify({ options }) }),
  )
  const res = await worker.fetch(request({ kind: 'variants' }, { 'X-OpenAI-Key': 'local' }), {})
  assert.deepEqual(
    (await res.json()).result.map((c) => c.headline),
    ['One', 'Two', 'Three'],
  )
})
