import { asset, templates, applyTemplate, sceneName, getText, sizes, updateCopy } from './templates.mjs'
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
  return terms.findIndex((re) => re.test(brief))
}
export function composePrompt(p) {
  const t = templates[p.template],
    details = ['character', 'wardrobe', 'location', 'props']
      .filter((k) => p[k] >= 0)
      .map((k) => sceneName(p, k))
  return {
    brief: p.prompt,
    language: isThai(p) ? 'Thai' : 'English',
    format: sizes[p.size][1],
    category: p.type,
    style: t.category,
    scene: details.join(', '),
    brand: getText(p, 'brand'),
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
        style +
        '. ' +
        (d.scene ? 'Feature ' + d.scene + '. ' : '') +
        'Leave room for a short headline and one clear call to action.'
  ).slice(0, 500)
}
export function planLocal(p) {
  const idx = suggestedTemplate(p.prompt)
  if (idx < 0 || idx === p.template || p.background || p.lockScene) return p
  return { ...applyTemplate(p, idx), prompt: p.prompt, type: p.type, variant: p.variant }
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
export function writeLocal(p) {
  const t = templates[p.template],
    b = p.prompt.trim(),
    th = isThai(p),
    v = p.variant % 3
  const quoted = b.match(/["“]([^"”\n]{1,50})["”]/)?.[1]
  const discount = b.match(/\d+(?:\.\d+)?\s?%/)?.[0],
    price = b.match(/(?:[฿$€£]\s?[\d,.]*\d|[\d,]+\s?(?:THB|บาท|USD))/i)?.[0]
  const relevant = suggestedTemplate(b) === t.id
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
  const res = updateCopy(p, copy)
  return {
    ...res,
    variant: p.variant + 1,
    layers: res.layers.map((l) =>
      l.role === 'cta' ? { ...l, left: !!copy.price, x: copy.price ? 0.06 : 0.5 } : l,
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
  const { open, model } = availableModels(config)
  const image = kind === 'poster' && config.images && open
  if (model === 'local') {
    const target = kind === 'poster' ? planLocal(p) : p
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
      brief: composePrompt(p),
      model,
      references: ['character', 'location', 'props']
        .map((k) => asset(k, p[k], p.wardrobe))
        .filter(Boolean),
      image,
    }),
  })
  const data = await res
    .json()
    .catch(() => ({ error: 'AI service unavailable. Check your connection settings.' }))
  if (!res.ok || data.error) throw Error(data.error || 'Could not generate this design.')
  return { ...data, target: p }
}
