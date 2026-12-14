import { asset, presets, group, suggestions } from './scene.mjs'
import { templates, types, sizes } from './templates.mjs'

export const modes = ['Modern', 'Luxury', 'Playful', 'Editorial', 'Bold', 'Natural']
const mood = {
  Modern: 'crisp studio lighting, clean graphic contrast, rich gradients',
  Luxury: 'cinematic rim light, deep shadows, polished materials, jewel tones',
  Playful: 'bright high-key light, exuberant motion and saturated color',
  Editorial: 'soft directional window light, restrained palette and fine textures',
  Bold: 'dynamic low perspective, kinetic energy, high contrast lighting',
  Natural: 'candid expression, sunlit atmosphere and organic detail',
}
export function treatment(t) {
  if (!t) return 'Modern'
  if (t.id === 35) return 'Editorial'
  if (t.id === 43) return 'Natural'
  if (t.id === 66 || t.id === 30) return 'Bold'
  return (
    {
      couture: 'Luxury',
      estate: 'Luxury',
      editorial: 'Editorial',
      silk: 'Editorial',
      pop: 'Playful',
      school: 'Playful',
      feast: 'Playful',
      market: 'Playful',
      industrial: 'Bold',
      blueprint: 'Bold',
      passport: 'Natural',
      resort: 'Natural',
    }[t.layout] ||
    [
      'Natural',
      'Editorial',
      'Bold',
      'Modern',
      'Bold',
      'Editorial',
      'Editorial',
      'Modern',
      'Natural',
      'Playful',
      'Natural',
      'Bold',
    ][t.id] ||
    'Modern'
  )
}
const cast = [
  'Thai woman with long wavy hair',
  'Thai man with tousled hair',
  'Black woman with curly hair',
  'Thai boy',
  'Thai girl with pigtails',
  'Thai girl with short hair',
  'Black boy with curls',
  'Thai teen girl',
  'Thai teen boy',
  'Thai teen boy with glasses',
  'Thai teen girl in ponytail',
  'Thai woman with straw hat',
  'Thai woman with long hair',
  'Thai male engineer',
  'Thai factory worker woman',
  'Thai male doctor',
  'Thai female nurse',
  'Thai male chef',
  'Thai male barista',
  'Thai professional woman',
  'Thai businessman',
  'elderly Thai woman',
  'elderly Thai man with glasses',
  'elderly Thai woman with wavy hair',
  'elderly Thai man',
  'golden retriever',
  'corgi',
  'white Pomeranian',
  'gray shorthair cat',
  'ginger tabby cat',
]
export const blank = () => ({
  medium: ['Photorealistic'],
  looks: {},
  template: [],
  character: [],
  wardrobe: [],
  location: [],
  props: [],
  upload: [],
  styles: [],
  goals: [],
  prompt: '',
  brand: '',
  offer: '',
  action: '',
  audience: '',
  sizes: [0],
  language: 'Auto',
  position: 'top',
})
export const source = (key, n) =>
  key === 'template' ? '/templates/' + n + '.webp' : key === 'upload' ? n.url : asset(key, n)
export const title = (key, n) =>
  key === 'template' ? templates[n].name : key === 'upload' ? n.name : presets[key][n]
export const feature = [
  0, 1, 2, 3, 6, 12, 24, 5, 35, 7, 43, 19, 21, 30, 41, 69, 39, 27, 42, 14, 45, 10, 33, 56, 36, 58,
]
export const keys = ['template', 'character', 'wardrobe', 'location', 'props', 'upload']
export const picks = (b) => keys.flatMap((k) => b[k].map((n) => ({ k, n })))
const locations = {
  Travel: [0, 4, 5, 2, 6],
  Health: [12, 13, 14],
  Industry: [7, 8],
  Food: [2, 1, 3],
  Property: [9, 10, 11],
  Beauty: [19, 12, 2],
  Education: [15, 16],
  Pets: [10, 0],
  Sports: [17],
  Automotive: [3, 8],
  Home: [10, 11],
  Fashion: [1, 2, 3],
  Finance: [9, 1],
  Services: [8, 1],
  Event: [20, 21, 3],
  Tech: [3, 10],
  Retail: [1, 3],
}
export function recommend(b, k) {
  if (!presets[k]) return []
  return Array.from(
    new Set(
      b.template.flatMap((i) => {
        const t = templates[i]
        if (k === 'location')
          return [
            {
              0: 0,
              10: 2,
              18: 4,
              19: 5,
              20: 6,
              21: 7,
              22: 8,
              24: 9,
              25: 10,
              26: 11,
              39: 12,
              40: 13,
              41: 14,
              43: 15,
              45: 16,
              47: 17,
              52: 18,
              55: 19,
              56: 20,
              68: 21,
            }[i],
            ...(locations[t.category] || []),
          ].filter((n) => n >= 0)
        return suggestions(t, k)
      }),
    ),
  )
}
export const itemId = (k, n) => k + '-' + (k === 'upload' ? n.id : n)
export function direction(b, guide) {
  const themes = b.template.map((i) => templates[i])
  const treatments = [...new Set([...b.styles, ...themes.map(treatment)])]
  const style =
    treatments.map((x) => x + ' — ' + mood[x]).join('. ') ||
    'Art direct lighting and palette to fit the brief'
  let person = 0
  const characters = b.character.map((n) => {
    const garment = n < 25 ? presets.wardrobe[b.wardrobe[person++]] : null
    return (
      presets.character[n] +
      ' (' +
      group(n) +
      ', ' +
      cast[n] +
      ')' +
      (garment ? ' wearing ' + garment : '')
    )
  })
  const humans = person + b.upload.filter((v) => v.role === 'Character').length
  const pets = b.character.length - person
  const selected = picks(b).filter((v) => v.k !== 'template')
  const hasOverride = selected.some(({ k, n }) => b.looks[itemId(k, n)] === 'Graphic')
  const appearance = ({ k, n }) =>
    b.looks[itemId(k, n)] ||
    (hasOverride &&
    b.medium.includes('Photorealistic') &&
    (k === 'character' || (k === 'upload' && n.role === 'Character'))
      ? 'Photorealistic'
      : '')
  const fields = [
    ['Cast', characters],
    ['Clothing', b.wardrobe.map((n) => presets.wardrobe[n])],
    ['Setting', b.location.map((n) => presets.location[n])],
    ['Include', b.props.map((n) => presets.props[n])],
    ['Uploads', b.upload.map((o) => o.role)],
  ]
  return {
    medium: b.medium.join(' + '),
    presetNames: b.character.map((n) => presets.character[n]).join('|'),
    casting: [
      humans ? humans + (humans === 1 ? ' person' : ' people') : '',
      pets ? pets + (pets === 1 ? ' pet' : ' pets') : '',
    ]
      .filter(Boolean)
      .map(
        (v, i, all) =>
          (i ? '' : 'Exactly ') + v + (i === all.length - 1 ? ', each appearing once.' : ''),
      )
      .join(' and '),
    appearance: selected
      .filter(appearance)
      .map(
        ({ k, n }) =>
          'Render ' +
          (k === 'upload'
            ? n.role + ' ' + (b.upload.indexOf(n) + 1)
            : k === 'character'
              ? title(k, n) + ' (' + cast[n] + ')'
              : title(k, n)) +
          ' as ' +
          appearance({ k, n }),
      )
      .join('. '),
    prompt: b.prompt.trim(),
    brand: b.brand.trim(),
    offer: b.offer.trim(),
    action: b.action.trim(),
    audience: b.audience.trim(),
    language: b.language === 'Auto' ? (/[ก-ฮ]/u.test(b.prompt) ? 'Thai' : 'English') : b.language,
    format: sizes[b.sizes[0]][1],
    position: b.position,
    goals: b.goals.join(', '),
    inspiration: themes
      .map((t) =>
        themes.length > 12
          ? t.name
          : t.name +
            ' / ' +
            types[t.type] +
            ' / ' +
            t.category +
            ' / ' +
            (t.layout || treatment(t)) +
            ' / accents ' +
            t.accent,
      )
      .join(', '),
    scene: fields
      .filter(([, v]) => v.length)
      .map(([name, v]) => name + ': ' + v.join(', ') + '.')
      .join(' '),
    style,
    guide,
  }
}
export async function photo(url) {
  const img = new Image()
  img.src = url
  await img.decode()
  return img
}
// Related references share a contact sheet only when the image model has fewer input slots.
// These images are exclusively inference inputs and never reach the poster renderer.
export function sheets(b, provider) {
  let groups = picks(b)
    .filter((x) => x.k !== 'template')
    .map((x) => [x])
  const limit = provider === 'studio' ? 4 : 16
  while (groups.length > limit) {
    let best = Infinity,
      i = 0
    for (let n = 0; n < groups.length - 1; n++) {
      const a = groups[n],
        c = groups[n + 1]
      const cost =
        (a.length + c.length) ** 2 +
        (a[0].k === 'character' &&
        c[0].k === 'character' &&
        b.looks[itemId('character', a[0].n)] !== b.looks[itemId('character', c[0].n)]
          ? 20
          : 0) +
        (a[0].k !== c[0].k ? (a[0].k === 'character' ? 22 : 6) : 0) +
        (c[0].k === 'upload' ? 6 : 0)
      if (cost < best) {
        best = cost
        i = n
      }
    }
    groups.splice(i, 2, [...groups[i], ...groups[i + 1]])
  }
  return groups
}
function drawFit(ctx, img, x, y, w, h, crop = false) {
  const sy = crop ? img.height * 0.56 : 0
  const s = Math.min(w / img.width, h / (img.height - sy))
  const iw = img.width * s,
    ih = (img.height - sy) * s
  ctx.drawImage(img, 0, sy, img.width, img.height - sy, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih)
}
function surface(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#f6f5f1'
  ctx.fillRect(0, 0, w + 1, h + 1)
  ctx.imageSmoothingQuality = 'high'
  return ctx
}
export async function uploadFile(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 16000000)
    throw Error('Choose JPG, PNG or WebP files up to 16 MB each.')
  const url = URL.createObjectURL(file)
  try {
    const img = await photo(url)
    const s = Math.min(1, 1400 / Math.max(img.width, img.height))
    const ctx = surface(img.width * s, img.height * s)
    drawFit(ctx, img, 0, 0, ctx.canvas.width, ctx.canvas.height)
    return {
      id: crypto.randomUUID(),
      name: file.name.slice(0, 60),
      role: 'Product',
      url: ctx.canvas.toDataURL('image/jpeg', 0.93),
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}
// A photographic reference can pull the entire generation toward photography.
// Explicit graphic subjects get an ink and color study for the model input only.
// The output renderer never consumes this or any of the reference sheets.
function inkStudy(img) {
  const scale = 400 / Math.max(img.width, img.height)
  const ctx = surface(img.width * scale, img.height * scale)
  const { width: w, height: h } = ctx.canvas
  ctx.filter = 'blur(1.5px) saturate(140%) contrast(108%)'
  ctx.drawImage(img, 0, 0, w, h)
  const pixels = ctx.getImageData(0, 0, w, h)
  const d = pixels.data
  const luma = new Float32Array(w * h)
  for (let i = 0; i < luma.length; i++)
    luma[i] = 0.24 * d[4 * i] + 0.66 * d[4 * i + 1] + 0.1 * d[4 * i + 2]
  for (let y = 2; y < h - 2; y++)
    for (let x = 2; x < w - 2; x++) {
      const i = y * w + x
      const edge = Math.hypot(luma[i - 2] - luma[i + 2], luma[i - 2 * w] - luma[i + 2 * w])
      const ink = Math.min(1, Math.max(0, (edge - 42) / 34))
      const f = Math.round(luma[i] / 46) * 46 - luma[i]
      for (let k = 0; k < 3; k++) {
        const color = 32 * Math.round((d[4 * i + k] + f * 0.65) / 32)
        d[4 * i + k] = color * (1 - ink) + [33, 29, 37][k] * ink
      }
    }
  ctx.putImageData(pixels, 0, 0)
  return ctx.canvas
}

export async function payload(b, provider) {
  const guide = [],
    references = [],
    small = provider === 'studio',
    max = small ? 504 : 1160
  const groups = sheets(b, provider)
  for (const [i, g] of groups.entries()) {
    const cells = await Promise.all(
      g.map(async ({ k, n }) => {
        const original = await photo(source(k, n))
        const graphic = b.looks[itemId(k, n)] === 'Graphic'
        return { img: graphic ? inkStudy(original) : original, crop: k === 'wardrobe' && n >= 3 }
      }),
    )
    const cols = Math.ceil(Math.sqrt(g.length)),
      rows = Math.ceil(g.length / cols)
    let w = max,
      h = max
    if (g.length === 1) {
      const [{ img, crop }] = cells
      const ratio = img.width / (img.height * (crop ? 0.44 : 1))
      w *= Math.min(1, ratio)
      h *= Math.min(1, 1 / ratio)
    }
    const ctx = surface(w, h)
    cells.forEach(({ img, crop }, j) =>
      drawFit(
        ctx,
        img,
        ((j % cols) * w) / cols,
        (Math.floor(j / cols) * h) / rows,
        w / cols,
        h / rows,
        crop,
      ),
    )
    let quality = 0.9,
      jpg
    do {
      jpg = ctx.canvas.toDataURL('image/jpeg', quality).split(',')[1]
      quality -= 0.1
    } while (jpg.length > (small ? 440000 : Math.min(1300000, 6200000 / groups.length)) && quality > 0.1)
    references.push(jpg)
    guide.push(
      'Photo ' +
        i +
        (g.length > 1 ? ' in reading order' : '') +
        ' = ' +
        g
          .map(({ k, n }) => {
            const subject =
              k === 'upload'
                ? n.role
                : k === 'wardrobe'
                  ? 'garment only ' + title(k, n)
                  : k + ' ' + title(k, n)
            const look = b.looks[itemId(k, n)]
            return look === 'Graphic'
              ? 'ink cartoon ' + subject
              : look === 'Photorealistic'
                ? 'photographic ' + subject
                : subject
          })
          .join(', '),
    )
  }
  return { provider, brief: direction(b, guide.join('. ')), references }
}
