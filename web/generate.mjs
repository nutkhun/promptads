import { selectedItems, group, presets } from './scene.mjs'
import { colors, fitMedical } from './campaigns.mjs'
import { design, types } from './templates.mjs'
import { asset, templates, applyTemplate, sceneName, getText, sizes, updateCopy } from './templates.mjs'
export const goals = [
  ['Match the brief', ''],
  ['Shop now', 'ช้อปเลย'],
  ['Book now', 'จองเลย'],
  ['Visit store', 'แวะที่ร้าน'],
  ['Sign up', 'สมัครเลย'],
  ['Message us', 'ทักแชต'],
  ['Learn more', 'ดูเพิ่มเติม'],
  ['Get a quote', 'ขอใบเสนอราคา'],
  ['Order now', 'สั่งเลย'],
  ['Book a visit', 'นัดเยี่ยมชม'],
]
const terms = [
  /phuket|island|sea(side)?\b|beach|tropical|ภูเก็ต|ทะเล/i,
  /glow|beauty|skin|serum|cosmetic|moisturi|ผิว|เซรั่ม|ครีม/i,
  /burger|diner|เบอร์เกอร์|อาหาร/i,
  /\b(ev|car|auto|suv|electric|motor|sedan|driv\w*)\b|รถยนต์|รถไฟฟ้า/i,
  /sneaker|shoes?|run(ning)?\b|รองเท้า/i,
  /fashion|leather|apparel|clothing|เสื้อผ้า|แฟชั่น/i,
  /matcha|green tea|มัทฉะ|ชาเขียว/i,
  /headphones?|wireless|audio|earbuds|หูฟัง/i,
  /japan|tokyo|fuji|sakura|ญี่ปุ่น/i,
  /\bmall\b|shopping|ห้าง|ช้อป/i,
  /paris|france|ปารีส/i,
  /sunset|bangkok|concert|festival|rooftop|กรุงเทพ|คอนเสิร์ต/i,
]
export const isThai = (p) => p.language === 'ไทย' || (p.language === 'Auto' && /[ก-ฮ]/.test(p.prompt))
export function suggestedTemplate(brief) {
  const lower = brief.toLowerCase()
  let score = 0,
    match = -1
  for (const t of templates) {
    if (t.prompt === brief) return t.id
    const words = t.terms || []
    for (const term of [...words, t.name.toLowerCase()]) {
      const index = lower.indexOf(term)
      if (index < 0) continue
      if (
        /^[a-z]+$/.test(term) &&
        (/[a-z]/.test(lower[index - 1] || '') ||
          (!term.endsWith('s') && /[a-rt-z]/.test(lower[index + term.length] || '')))
      )
        continue
      const weight = term.length - Math.min(1, index * 0.04)
      if (weight > score) {
        match = t.id
        score = weight
      }
    }
  }
  return match >= 0 ? match : terms.findIndex((re) => re.test(brief))
}
export function styleProject(p, taste) {
  const base = design(p.template),
    t = templates[p.template]
  const [tone, accent] = colors(t, taste)
  const heading = {
    Playful: ['Marker', 'Mitr', -4],
    Elegant: ['Elegant', 'Maitree', 0],
    Bold: ['Bold', 'Kanit', -2],
    Minimal: ['Modern', 'Thai', 0],
    Professional: ['Modern', 'Kanit', 0],
  }[taste]
  const light = [1, 4, 6, 7].includes(t.id)
  return {
    ...p,
    taste,
    layers: p.layers.map((l) => {
      const src = base.layers.find((b) => b.id === l.id)
      if (!src || (!src.text && src.role !== 'price' && src.role !== 'caption')) return l
      const reset = Object.fromEntries(
        [
          'color',
          'font',
          'thaiFace',
          'angle',
          'fill',
          'outline',
          'depth',
          'rim',
          'italic',
          'weight',
          'tracked',
          'size',
          'x',
          'y',
        ].map((k) => [k, src[k]]),
      )
      if (!heading) return { ...l, ...reset }
      const tint = (v) => (!v ? v : v === t.accent ? (light ? tone : accent) : v === t.tone ? tone : v)
      const next = {
        ...l,
        ...reset,
        color: tint(src.color),
        fill: tint(src.fill),
        outline: tint(src.outline),
        depth: tint(src.depth),
      }
      if (l.role === 'headline') {
        const [font, thaiFace, angle] = heading
        return {
          ...next,
          font,
          thaiFace,
          angle,
          italic: taste === 'Bold',
          weight: taste === 'Minimal' ? 500 : 800,
          size: src.size * (taste === 'Minimal' ? 0.78 : taste === 'Bold' ? 1.035 : 1),
          outline: taste === 'Playful' ? tone : undefined,
          rim: undefined,
          depth: taste === 'Playful' ? tone : undefined,
          color: taste === 'Playful' ? accent : light ? tone : next.color,
        }
      }
      if (l.role === 'cta') return { ...next, fill: accent, color: tone }
      if (l.role === 'hook' && taste !== 'Playful')
        return { ...next, angle: 0, font: taste === 'Elegant' ? 'Elegant' : 'Modern' }
      return next
    }),
  }
}
function tasteFromPrompt(p) {
  if (p.taste && p.taste !== 'Auto') return p.taste
  return (
    [
      ['Elegant', /luxur|elegant|premium|หรู/i],
      ['Bold', /bold|vivid|เข้ม|โดดเด่น/i],
      ['Minimal', /minimal|เรียบง่าย/i],
      ['Playful', /playful|cute|สดใส|น่ารัก/i],
      ['Professional', /corporate|professional|มืออาชีพ/i],
    ].find(([, re]) => re.test(p.prompt))?.[0] || 'Auto'
  )
}
function scenes(p) {
  const actors = selectedItems(p, 'character').filter((l) => !l.hidden)
  const props = selectedItems(p, 'props').filter((l) => !l.hidden)
  const names = actors.map(({ preset: n, wear }) =>
    [
      group(n),
      presets.character[n],
      n === 1 && wear === 0
        ? 'linen shirt'
        : presets.wardrobe[wear] ||
          ['golden retriever', 'corgi', 'pomeranian', 'grey cat', 'ginger cat'][n - 25],
    ].join(' '),
  )
  return {
    text: [
      ...names,
      p.location >= 0 ? sceneName(p, 'location') : '',
      ...props.map((l) => presets.props[l.preset]),
    ]
      .filter(Boolean)
      .join(', '),
    references: [
      ...actors.map((l) => asset('character', l.preset, l.wear)),
      asset('location', p.location),
      ...props.map((l) => asset('props', l.preset)),
    ].filter(Boolean),
  }
}
export function composePrompt(p) {
  const t = templates[p.template],
    [tone, accent] = colors(t, tasteFromPrompt(p))
  return {
    brief: p.prompt,
    language: isThai(p) ? 'Thai' : 'English',
    format: sizes[p.size][1],
    category: p.type,
    style: [tasteFromPrompt(p), t.category, t.layout || t.name, tone, accent].filter(Boolean).join(' '),
    scene: scenes(p).text,
    objective: goals[p.goal || 0][0],
    audience: p.audience || '',
    brand: p.business || getText(p, 'brand'),
    existingHeadline: getText(p, 'headline'),
  }
}
export function improveLocal(p) {
  const b = p.prompt.trim().replace(/[.。\s]+$/, '')
  const thai = isThai(p)
  const d = composePrompt(p)
  const style = [
    'bright colors and a clear offer',
    'directional lighting and fine product detail',
    'a restrained palette and consistent brand styling',
    'editorial typography and generous print margins',
    'lively lighting and a clear event invitation',
    'confident typography and a single focal point',
  ][['Promotion', 'Product showcase', 'Branding', 'Print ad', 'Event', 'Announcement'].indexOf(p.type)]
  return (
    thai
      ? b +
        ' ออกแบบโปสเตอร์สัดส่วน ' +
        d.format +
        ' ภาพถ่ายคมชัด แสงสวย เน้นจุดขายหลัก พาดหัวสั้น อ่านง่าย และปุ่มเชิญชวนที่ชัดเจน'
      : b +
        '. Create a ' +
        d.format +
        ' ' +
        p.type.toLowerCase() +
        ' with ' +
        tasteFromPrompt(p).replace('Auto', 'Natural') +
        ' styling, ' +
        style +
        '. ' +
        (d.scene ? 'Feature ' + d.scene + '. ' : '') +
        'Leave room for a short headline and one clear call to action.'
  ).slice(0, 500)
}
export function planLocal(p) {
  const idx = suggestedTemplate(p.prompt)
  const base =
    p.prompt.startsWith(templates[p.template].prompt) ||
    idx < 0 ||
    idx === p.template ||
    p.background ||
    p.lockScene
      ? p
      : { ...applyTemplate(p, idx), prompt: p.prompt, type: p.type, variant: p.variant }
  const style = tasteFromPrompt(base)
  return style !== 'Auto' && (base !== p || style !== p.taste) ? styleProject(base, style) : base
}
// Each template has two alternate campaign lines for the local copy picker.
const alternates = [
  ['ISLAND TIME', 'HELLO PHUKET', 'เกาะในฝัน', 'หลงรักภูเก็ต'],
  ['Rose Ritual', 'Glow Time', 'กุหลาบเผยผิว', 'ผิวสดใส'],
  ['STACKED', 'BITE IN', 'เต็มคำ', 'กัดเลย'],
  ['IN MOTION', 'GO ELECTRIC', 'ก้าวใหม่', 'พร้อมออกตัว'],
  ['KEEP PACE', 'RUN FREE', 'วิ่งสุดใจ', 'ไปให้ไกล'],
  ['THE EDIT', 'IN STYLE', 'สไตล์ใหม่', 'ลุคของคุณ'],
  ['Green Hour', 'Tea Break', 'พักจิบชา', 'เขียวละมุน'],
  ['In Tune.', 'Press Play.', 'ฟังชัด', 'เปิดเพลงเลย'],
  ['SAKURA', 'FUJI', 'ซากุระ', 'ฟูจิ'],
  ['SHOP NOW', 'THE EDIT', 'ดีลพิเศษ', 'ช้อปเลย'],
  ['BONJOUR', 'CITY BREAK', 'ทริปในฝัน', 'เสน่ห์ปารีส'],
  ['AFTERGLOW', 'GOLDEN HOUR', 'แสงสุดท้าย', 'ยามเย็น'],
]
function personalize(p, copy) {
  const t = templates[p.template],
    th = isThai(p)
  const offerPresent = !!copy.price
  let action = p.goal
  if (!action) {
    action = [
      /book a visit|นัดชม/i,
      /request a quote|ขอใบเสนอราคา/i,
      /sign up|register|ลงทะเบียน/i,
      /message us|ทักแชต/i,
      /order now|สั่งเลย/i,
      /book now|จองเลย/i,
    ]
      .map((pattern, i) => (pattern.test(p.prompt) ? [9, 7, 4, 5, 8, 2][i] : 0))
      .find(Boolean)
  }
  const result = { ...copy }
  if (action) result.cta = goals[action][Number(th)]
  if (p.business) result.brand = p.business
  if (p.audience && p.audience.trim()) result.hook = (th ? 'สำหรับ ' : 'For ') + p.audience.trim()
  if (!t.layout && (!p.prompt.startsWith(t.prompt) || th)) result.detail = ''
  if (!offerPresent) result.caption = ''
  return result
}
export function writeLocal(p) {
  return personalize(p, draftCopy(p))
}
function draftCopy(p) {
  const t = templates[p.template],
    b = p.prompt.trim(),
    th = isThai(p),
    v = p.variant % 3
  const quoted = b.match(/["“]([^"”\n]{1,50})["”]/)?.[1]
  const discount = b.match(/\d+(?:\.\d+)?\s?%/)?.[0],
    price = b.match(/(?:[฿$€£]\s?[\d,.]*\d|[\d,]+\s?(?:THB|บาท|USD))/i)?.[0]
  const relevant = suggestedTemplate(b) === t.id || b.startsWith(t.prompt)
  const custom = b
    .replace(
      /^(?:please\s+)?(?:(?:make|create|design|generate|showcase|promote)\s+)?(?:a |an )?(?:(?:new|social media|promotional|sales?|summer|print) )?(?:(?:ad|poster|promotion|campaign|advertisement)\s+(?:for\s+)?)?/i,
      '',
    )
    .split(/[.!?,;:\n%]/)[0]
    .trim()
    .replace(/\s+(with|at|in|on|featuring|and|using|for)\s+.+$/i, '')
    .replace(/[\d\s]+$/, '')
    .slice(0, 26)
  const thaiTitles = [
    'ภูเก็ต',
    'ผิวโกลว์',
    'เบอร์เกอร์',
    'พลังไฟฟ้า',
    'ก้าวไปอีกขั้น',
    'คอลเลกชันใหม่',
    'มัทฉะ',
    'โลกแห่งเสียง',
    'ญี่ปุ่น',
    'เซลใหญ่',
    'ปารีส',
    'ซันเซ็ต',
  ]
  const travel = t.category === 'Travel' && relevant,
    focus = p.type === 'Branding',
    event = p.type === 'Event'
  const offer = discount ? (th ? 'ลด ' + discount : discount + ' OFF') : price || ''
  if (t.layout) {
    const standard = b.startsWith(t.prompt)
    const alternate = tasteFromPrompt(p)
    const priceText = standard ? t.price : offer || b.match(/[\d.,]+\s?(?:ลบ\.|ล้านบาท)/)?.[0] || ''
    const topic = th ? t.headline : t.en
    const subject = quoted || (!standard && !relevant && custom ? custom : topic)
    const about = th ? t.sub : t.english
    const ctaEN = {
      Travel: 'Book a trip',
      Health: 'Book a visit',
      Education: 'Register',
      Property: 'Book a tour',
      Food: 'Order now',
      Services: 'Book now',
      Industry: 'Request a quote',
      Event: 'See details',
      Finance: 'Find out more',
      Automotive: 'Book now',
      Sports: 'Join the camp',
    }
    const action = event
      ? th
        ? 'ลงทะเบียน'
        : 'Register'
      : focus && p.type !== types[t.type]
        ? th
          ? 'รู้จักเรา'
          : 'Our story'
        : th
          ? t.cta
          : ctaEN[t.category] || 'Shop now'
    const mood = {
      Elegant: ['คอลเลกชันพิเศษ', 'The signature'],
      Professional: ['บริการของเรา', 'Expert service'],
      Minimal: ['แนะนำ', 'Introducing'],
      Playful: ['มาลองกัน', 'Hello there!'],
      Bold: ['ห้ามพลาด', 'Don’t miss it'],
    }[alternate]
    const hooks = th
      ? [
          mood?.[0] || getText(design(t.id), 'hook'),
          focus ? 'เรื่องราวของเรา' : event ? 'พบกันที่งาน' : 'เลือกสิ่งที่ใช่',
          travel ? 'ออกเดินทาง' : 'ชวนมาลอง',
        ]
      : [
          mood?.[1] || t.category.toUpperCase(),
          event ? 'SAVE THE DATE' : focus ? 'OUR STORY' : 'DISCOVER',
          'TAKE A LOOK',
        ]
    const briefLine = standard || relevant ? about : th ? 'ดูรายละเอียดเพิ่มเติม' : 'Explore the details'
    const prefix = th
      ? travel
        ? 'เที่ยว'
        : event
          ? 'พบกับ '
          : 'ลอง '
      : travel
        ? 'Explore '
        : event
          ? 'Meet '
          : 'Discover '
    const details =
      standard && th
        ? t.detail
        : b
            .split(/[•|·]/)
            .slice(1)
            .filter((str) => !/[0-9]/.test(str))
            .join(' • ')
            .trim()
            .slice(0, 72)
    return {
      headline: quoted || [subject, prefix + subject, briefLine.split(' ').slice(0, 3).join(' ')][v],
      sub: v === 2 && !quoted ? subject : briefLine,
      hook: hooks[v],
      price: priceText,
      caption: priceText ? (discount && !standard ? (th ? 'พิเศษ' : 'SAVE') : th ? 'เริ่มต้น' : 'From') : '',
      detail: details,
      cta: action,
      legal: standard && th ? getText(design(t.id), 'legal') : '',
      ...(standard || getText(p, 'brand') !== t.brand ? {} : { brand: '' }),
    }
  }
  const subject =
    quoted ||
    (!relevant && custom
      ? custom
      : v
        ? alternates[t.id][v - 1 + (th ? 2 : 0)]
        : th
          ? thaiTitles[t.id]
          : t.headline)
  const hook = th
    ? travel
      ? ['เที่ยวให้สุด', 'หนีไปพักใจ', 'ออกเดินทาง'][v]
      : ['มาแล้ว', 'ห้ามพลาด', 'สัมผัสใหม่'][v]
    : travel
      ? ['Discover', 'Hello,', 'Escape to'][v]
      : focus
        ? ['THE SIGNATURE', 'ORIGINAL BY DESIGN', 'MEET'][v]
        : ['THE SPOTLIGHT', 'JUST IN', 'DISCOVER'][v]
  const trip = b.match(/(\d+)[ -]?days?[, ]+(\d+)[ -]?nights?/i)
  const sub =
    trip && travel
      ? th
        ? trip[1] + ' วัน ' + trip[2] + ' คืน'
        : trip[1] + ' DAYS • ' + trip[2] + ' NIGHTS'
      : th
        ? travel
          ? 'วันพักผ่อนที่คุณรอคอย'
          : focus
            ? 'เอกลักษณ์ในแบบคุณ'
            : event
              ? 'มาสนุกไปด้วยกัน'
              : 'ค้นพบสิ่งที่ใช่สำหรับคุณ'
        : travel
          ? ['SUN, SEA & SAND', 'YOUR GETAWAY AWAITS', 'PACK YOUR BAGS'][v]
          : event
            ? 'JOIN US'
            : focus
              ? 'DESIGNED WITH PURPOSE'
              : relevant
                ? t.sub
                : 'MADE FOR YOU'
  return {
    hook,
    headline: th || [1, 6, 7].includes(t.id) ? subject : subject.toUpperCase(),
    sub,
    price: offer,
    caption: price && !discount ? (th ? 'เริ่มต้น' : 'Starting from') : '',
    cta: th
      ? travel
        ? 'จองเลย'
        : event
          ? 'ลงทะเบียน'
          : focus
            ? 'ดูเพิ่มเติม'
            : 'ช้อปเลย'
      : travel
        ? 'Book Now'
        : event
          ? 'Join Us'
          : focus
            ? 'Explore'
            : ['Shop Now', 'Discover', 'See More'][v],
  }
}
export function withCopy(p, copy) {
  let res = updateCopy(p, copy)
  if (copy.brand && !res.layers.some((l) => ['brand', 'logo'].includes(l.role))) {
    const ref = res.layers.find((l) => l.role === 'hook')
    if (ref) res.layers = res.layers.map((l) => (l === ref ? { ...l, text: copy.brand } : l))
  }
  const layout = templates[p.template].layout
  if (layout === 'medical' && !!copy.price !== !!getText(p, 'price'))
    res.layers = fitMedical(res.layers, !!copy.price)
  if (
    [
      'estate',
      'resort',
      'couture',
      'silk',
      'school',
      'editorial',
      'passport',
      'industrial',
      'blueprint',
    ].includes(layout) &&
    !!copy.price !== !!getText(p, 'price')
  ) {
    res.layers = res.layers.map((l) => (l.role === 'cta' ? { ...l, x: copy.price ? 0.748 : 0.5 } : l))
  }
  return {
    ...res,
    variant: p.variant + 1,
    layers: res.layers.map((l) =>
      l.role === 'cta' && !templates[p.template].layout
        ? { ...l, left: !!copy.price, x: copy.price ? 0.06 : 0.5 }
        : l,
    ),
  }
}
export const modelNames = {
  auto: 'Auto',
  local: 'Local studio',
  astra: 'GPT-6.3 Astra',
  claude: 'Claude Sonnet',
}
export function availableModels(config) {
  const open = !!(config.openai || (config.passcode && config.remoteOpen))
  const anth = !!(config.anthropic || (config.passcode && config.remoteClaude))
  return {
    open,
    anth,
    model: config.model === 'auto' ? (open ? 'astra' : anth ? 'claude' : 'local') : config.model,
  }
}
export async function generate(kind, p, config, signal) {
  const { open, model } = availableModels({ model: 'auto', ...config })
  const image = kind === 'poster' && config.images && open
  const target = kind === 'poster' ? planLocal(p) : p
  if (model === 'local') {
    return {
      local: true,
      result:
        kind === 'variants'
          ? [0, 1, 2].map((i) => writeLocal({ ...p, variant: p.variant + i }))
          : kind === 'enhance'
            ? improveLocal(p)
            : writeLocal(target),
      target,
    }
  }
  const refs = scenes(target).references
  if (image && refs.length > 16)
    throw Error(
      'GPT Image accepts up to 16 scene references. Choose fewer items or turn off new photos.',
    )
  const res = await fetch('/api/generate', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...((model === 'astra' || image) && config.openai && { 'X-OpenAI-Key': config.openai }),
      ...(model === 'claude' && config.anthropic && { 'X-Anthropic-Key': config.anthropic }),
      ...(config.passcode && { 'X-Access-Code': config.passcode }),
    },
    body: JSON.stringify({
      kind,
      brief: composePrompt(target),
      model,
      references: image ? refs : [],
      image,
    }),
  })
  const data = await res
    .json()
    .catch(() => ({ error: 'AI service unavailable. Check your connection settings.' }))
  if (!res.ok || data.error) throw Error(data.error || 'Could not generate this design.')
  const t = templates[target.template]
  if (t.layout && kind !== 'enhance' && (!target.prompt.startsWith(t.prompt) || !isThai(target))) {
    const clean = (copy) => ({
      ...copy,
      detail: '',
      legal: '',
      ...(getText(target, 'brand') === t.brand ? { brand: '' } : {}),
    })
    data.result = kind === 'variants' ? data.result.map(clean) : clean(data.result)
  }
  if (kind !== 'enhance') {
    const personalizeOnline = (copy) => ({
      ...copy,
      ...(target.goal ? { cta: goals[target.goal][Number(isThai(target))] } : {}),
      ...(target.business ? { brand: target.business } : {}),
    })
    data.result =
      kind === 'variants' ? data.result.map(personalizeOnline) : personalizeOnline(data.result)
  }
  return { ...data, target }
}
