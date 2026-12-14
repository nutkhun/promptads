import { asset, templates, sizes, fonts } from './templates.mjs'
const cache = new Map()
export function loadPhoto(url) {
  if (!url) return null
  if (!cache.has(url)) {
    const item = new Image()
    item.src = url
    cache.set(
      url,
      item.decode().then(() => item),
    )
    if (cache.size > 54) cache.delete(cache.keys().next().value)
  }
  return cache.get(url)
}
let fontPromise
function loadFonts() {
  if (!fontPromise)
    fontPromise = Promise.all([
      ...Object.values(fonts).map((f) => document.fonts.load('400 40px ' + f)),
      document.fonts.load('700 40px Prompt', 'ภาษาไทย'),
      document.fonts.load('500 40px Prompt', 'ภาษาไทย'),
      document.fonts.load('800 40px Prompt', 'ภาษาไทย'),
      document.fonts.load('800 40px "Inter Variable"'),
    ])
  return fontPromise
}
export function scene(p) {
  const pristine =
    p.template === 0 && p.character === 0 && p.wardrobe === 0 && p.props === 0 && p.location === 0
  const bg =
    p.rendered ||
    p.background ||
    (pristine ? '' : asset('location', p.location)) ||
    (p.template === 0 && !pristine ? '/images/scene0.webp' : templates[p.template].image)
  const flat = p.rendered || (pristine && !p.background)
  return [
    bg,
    flat ? '' : asset('character', p.character, p.wardrobe),
    flat ? '' : asset('props', p.props),
  ]
}
const paintGradient = (ctx, w, h, stops, horizontal = false) => {
  const g = ctx.createLinearGradient(0, 0, horizontal ? w : 0, horizontal ? 0 : h)
  for (const [point, color] of stops) g.addColorStop(point, color)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}
function cover(ctx, im, x, y, w, h, fx = 0.5, fy = 0.5) {
  const scale = Math.max(w / im.width, h / im.height),
    dw = w / scale,
    dh = h / scale
  ctx.drawImage(im, (im.width - dw) * fx, (im.height - dh) * fy, dw, dh, x, y, w, h)
}
function airplane(ctx, sz) {
  ctx.save()
  ctx.scale(sz / 120, sz / 120)
  ctx.lineWidth = 2
  ctx.strokeStyle = ctx.fillStyle
  ctx.setLineDash([5, 5])
  ctx.beginPath()
  ctx.moveTo(-56, 12)
  ctx.bezierCurveTo(-32, 21, -18, 1, 4, 4)
  ctx.bezierCurveTo(32, 10, 9, 23, 6, 11)
  ctx.quadraticCurveTo(3, 2, 28, -7)
  ctx.stroke()
  ctx.translate(43, -15)
  ctx.rotate(0.31)
  ctx.fill(
    new Path2D(
      'M-13 9 L-19 6 L-16 3 L-10 4 L-3 -4 L-16 -10 L-12 -14 L4 -10 L12 -18 Q21 -24 17 -13 L9 -4 L13 11 L9 15 L2 3 L-6 10 L-5 16 L-8 18 Z',
    ),
  )
  ctx.restore()
}
function mark(ctx, s) {
  ctx.save()
  ctx.translate(-s * 0.77, 0)
  ctx.scale(s / 40, s / 40)
  ctx.beginPath()
  ctx.arc(0, -5, 16, Math.PI, 2 * Math.PI)
  ctx.fill()
  ctx.strokeStyle = ctx.fillStyle
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  for (let i = 0; i < 2; i++) {
    ctx.translate(0, 8)
    ctx.beginPath()
    ctx.moveTo(-18, -6)
    ctx.bezierCurveTo(-6, -14, 4, 2, 17, -6)
    ctx.stroke()
  }
  ctx.restore()
}
function roundBox(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}
function drawLayer(ctx, l, im, W, H, landscape) {
  if (l.hidden) return
  const auto = landscape && !['extra', 'product', 'sticker'].includes(l.role)
  const w = auto ? H * 0.97 : W,
    scale = Math.min(1, H / w / 1.17)
  const x = l.x * w,
    y = l.y * H
  const s = l.size * w * scale
  let width = s,
    height = s
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(((l.angle || 0) * Math.PI) / 180)
  ctx.fillStyle = l.color || '#fff'
  if (l.role === 'plane') {
    airplane(ctx, s)
    height = s * 0.6
  } else if (im) {
    height = (s * im.height) / im.width
    ctx.drawImage(im, -s / 2, -height / 2, s, height)
  } else if (l.shape) {
    if (l.shape === 'circle') {
      ctx.beginPath()
      ctx.arc(0, 0, s / 2, 0, 2 * Math.PI)
      ctx.fill()
    }
    if (l.shape === 'box') roundBox(ctx, -s / 2, -s / 2, s, s, s * 0.1)
    if (l.shape === 'line') {
      height = s * 0.045
      ctx.fillRect(-s / 2, -height / 2, s, height)
    }
    if (l.shape === 'star') {
      ctx.beginPath()
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16,
          r = i % 2 ? s * 0.417 : s * 0.5
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      ctx.closePath()
      ctx.fill()
    }
  } else if (l.text?.trim()) {
    const thai = /[ก-ฮ]/.test(l.text)
    const face = thai ? 'Thai' : l.font
    let text = l.text.trim(),
      fs = thai ? Math.min(s, w * 0.165) : s
    const format = () => {
      ctx.font =
        (l.italic ? 'italic ' : '') +
        (['Modern', 'Thai', 'Soft'].includes(face) ? l.weight : 400) +
        ' ' +
        fs +
        'px ' +
        (fonts[face] || fonts.Modern) +
        ', Prompt, sans-serif'
      ctx.letterSpacing =
        (thai
          ? 0
          : l.tight
            ? -fs * 0.055
            : l.tracked
              ? fs * 0.12
              : l.role === 'brand'
                ? -0.045 * fs
                : 0) + 'px'
    }
    format()
    const lines = text.split('\n').slice(0, 4)
    const getWidth = () => Math.max(...lines.map((t) => ctx.measureText(t).width))
    const maxWidth = Math.min(w * (l.max || 0.9), l.fill ? w * 0.63 : w)
    fs *= Math.min(1, maxWidth / getWidth(), Math.max(0.5, 1 / lines.length ** 0.72))
    format()
    width = getWidth()
    height = fs * (thai ? 1.3 : 1.08) * lines.length
    if (l.shadow) {
      ctx.shadowColor = l.role === 'headline' ? '#0035503d' : '#012d483f'
      ctx.shadowBlur = fs * 0.085
      ctx.shadowOffsetY = fs * 0.035
    }
    if (l.fill) {
      height += fs
      width += 3.7 * fs
      ctx.fillStyle = l.fill
      roundBox(ctx, l.left ? 0 : -width / 2, -height / 2, width, height, height / 2)
      ctx.fillStyle = l.color
      ctx.save()
      ctx.translate((l.left ? width / 2 : 0) + width / 2 - 1.53 * fs, 0)
      ctx.strokeStyle = l.color
      ctx.lineWidth = fs * 0.115
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(-0.39 * fs, 0)
      ctx.lineTo(0.39 * fs, 0)
      ctx.moveTo(0.08 * fs, -0.31 * fs)
      ctx.lineTo(0.39 * fs, 0)
      ctx.lineTo(0.08 * fs, 0.31 * fs)
      ctx.stroke()
      ctx.restore()
    }
    if (l.lines && width < w * 0.68) {
      for (let sign of [1, -1])
        ctx.fillRect(sign * (width / 2 + 0.025 * w), -0.001 * w, sign * 0.08 * w, 0.002 * w)
    }
    if (l.icon) mark(ctx, fs)
    ctx.textAlign = l.left && !l.fill ? 'left' : 'center'
    lines.forEach((line, i) => {
      const box = ctx.measureText(line)
      const cy =
        (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2 +
        (i - (lines.length - 1) / 2) * fs * (thai ? 1.28 : 1.07)
      ctx.fillText(line, l.fill ? (l.left ? width / 2 : 0) - fs * 0.59 : 0, cy)
    })
  } else {
    ctx.restore()
    return
  }
  ctx.restore()
  return {
    id: l.id,
    x: (l.left ? x : x - width / 2) / W,
    y: (y - height / 2) / H,
    w: width / W,
    h: height / H,
    dx: W / w,
    angle: l.angle || 0,
  }
}
export async function render(canvas, p, outputWidth) {
  const [, , width, height] = sizes[p.size]
  const W = outputWidth || width,
    H = Math.round((W * height) / width),
    landscape = W / H > 1.2
  const [bg, person, prop, ...images] = await Promise.all(
    [...scene(p), ...p.layers.map((l) => l.src)].map(loadPhoto),
  )
  await loadFonts()
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  const light = [1, 4, 6, 7].includes(p.template)
  const travel = [0, 8, 9, 10, 11].includes(p.template)
  if (!p.background && !p.rendered && p.location === -1 && [0, 9, 10, 11].includes(p.template)) {
    paintGradient(ctx, W, H, [
      [0, '#0c659f'],
      [0.55, '#249ac6'],
      [1, '#9cd4db'],
    ])
  } else if (landscape) {
    const tone = [
      '#1379cf',
      '#f8b7bf',
      '#a61b0e',
      '#061333',
      '#baef0c',
      '#aa9289',
      '#cee3b7',
      '#d4bde4',
      '#739ada',
      '#429edf',
      '#588ecc',
      '#6e4982',
    ][p.template]
    ctx.fillStyle = tone
    ctx.fillRect(0, 0, W, H)
    cover(ctx, bg, H * 0.69, 0, W - H * 0.69, H, 0.55, 0.63)
    paintGradient(
      ctx,
      W,
      H,
      [
        [0, tone],
        [(0.69 * H) / W, tone],
        [(1.12 * H) / W, tone + '00'],
      ],
      true,
    )
  } else {
    cover(ctx, bg, 0, 0, W, H, p.template === 0 ? 0.635 : 0.5, travel ? 0.06 : 0.25)
    if (travel || p.background || p.rendered) {
      paintGradient(ctx, W, H, [
        [0, light ? '#ffffff56' : '#003a721a'],
        [0.37, light ? '#ffffff20' : '#0042770c'],
        [0.52, '#00244200'],
      ])
    }
  }
  if (person) {
    const dim = Math.min(W * 0.85, H * 0.68)
    ctx.drawImage(person, W - dim * 0.87, H - dim + 1, dim, dim)
  }
  if (prop) {
    const dim = Math.min(W * 0.29, H * 0.3)
    ctx.save()
    ctx.translate(W * 0.189, H * 0.558)
    ctx.rotate(-0.17)
    ctx.shadowColor = '#0003'
    ctx.shadowBlur = dim * 0.1
    ctx.shadowOffsetY = dim * 0.07
    ctx.drawImage(prop, -dim / 2, -dim / 2, dim, dim)
    ctx.restore()
  }
  const showPrice = p.layers.some((l) => l.role === 'price' && l.text)
  if (showPrice || (!light && !landscape)) {
    paintGradient(
      ctx,
      W,
      H,
      showPrice
        ? [
            [0, '#00193300'],
            [0.612, '#00193300'],
            [0.89, '#00192d91'],
            [1, '#001627a6'],
          ]
        : [
            [0, '#00000000'],
            [0.76, '#00000000'],
            [1, '#00000045'],
          ],
    )
  }
  return p.layers.map((l, i) => drawLayer(ctx, l, images[i], W, H, landscape)).filter(Boolean)
}
