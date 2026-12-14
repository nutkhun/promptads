import { sizes } from './templates.mjs'
import { photo } from './brief.mjs'

const typefaces = {
  Modern: '850 1px "Inter Variable", Prompt',
  Luxury: '400 1px "DM Serif Display", Maitree',
  Playful: '900 1px "Inter Variable", Mitr',
  Bold: '400 1px Anton, Kanit',
  Editorial: '400 1px "DM Serif Display", Maitree',
  Natural: '400 1px "Kaushan Script", Kanit',
  Body: '500 1px "Inter Variable", Prompt',
  Strong: '750 1px "Inter Variable", Prompt',
}
let fonts
async function ready() {
  fonts ??= Promise.all(
    [
      '800 Prompt',
      '700 Prompt',
      '500 Prompt',
      '800 Kanit',
      '700 Mitr',
      '700 Maitree',
      '400 "DM Serif Display"',
      '400 Anton',
      '400 "Kaushan Script"',
      '850 "Inter Variable"',
      '500 "Inter Variable"',
    ].map((f) => document.fonts.load(f.replace(' ', ' 48px '), 'ภาษาไทยAa')),
  )
  return fonts
}
const tone = {
  Modern: '#10253a',
  Luxury: '#221511',
  Playful: '#122866',
  Bold: '#16111b',
  Editorial: '#fff4ea',
  Natural: '#072f38',
}
const bright = {
  Modern: '#83faff',
  Luxury: '#ffdc9d',
  Playful: '#ffe338',
  Bold: '#d5ff36',
  Editorial: '#973e35',
  Natural: '#ffdf65',
}
export function accentFor(style, value) {
  const rgb = String(value).match(/^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i)
  if (!rgb) return bright[style]
  const [r, g, b] = rgb.slice(1).map((x) => parseInt(x, 16))
  const y = r * 0.28 + g * 0.6 + b * 0.12
  return style === 'Editorial' ? (y < 148 ? value : bright[style]) : y > 145 ? value : bright[style]
}
const lineSegments = (s, mode) =>
  Array.from(new Intl.Segmenter('th', { granularity: mode }).segment(s), (o) => o.segment)
function balance(ctx, s, max, n = 2) {
  if (n === 1 || ctx.measureText(s).width <= max * 1.55) return [s]
  let parts = lineSegments(s, 'word')
  if (parts.length === 1) return [s]
  let best = Infinity,
    lines = [s]
  for (let k = 1; k < parts.length; k++) {
    const a = parts.slice(0, k).join('').trim(),
      b = parts.slice(k).join('').trim()
    if (!a || !b || /^[,.:!?%]/.test(b)) continue
    const score = Math.abs(ctx.measureText(a).width - ctx.measureText(b).width)
    if (score < best) {
      lines = [a, b]
      best = score
    }
  }
  return lines
}
function fade(ctx, w, h, where, extent, color, alpha) {
  const g = ctx.createLinearGradient(
    0,
    where === 'bottom' ? h : 0,
    where === 'left' ? w * extent : 0,
    where === 'bottom' ? h * (1 - extent) : where === 'top' ? h * extent : 0,
  )
  for (const [x, y] of [
    [0, 1],
    [0.32, 0.94],
    [0.6, 0.69],
    [0.85, 0.2],
    [1, 0],
  ])
    g.addColorStop(
      x,
      color +
        Math.round(y * alpha * 255)
          .toString(16)
          .padStart(2, '0'),
    )
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}
// Extend ambient color for alternate aspect ratios, keeping the generated scene intact.
function frame(ctx, img, w, h, wide, bottom, clean, right, shift) {
  const r = img.width / img.height,
    target = w / h
  const matched = Math.abs(target / r - 1) < 0.13
  if (clean || (matched && !shift)) {
    const s = Math.max(w / img.width, h / img.height)
    const iw = img.width * s,
      ih = img.height * s
    ctx.drawImage(img, (w - iw) / 2, (h - ih) * 0.48, iw, ih)
    return
  }
  const ambient = document.createElement('canvas')
  ambient.width = 90
  ambient.height = Math.round((90 * h) / w)
  const a = ambient.getContext('2d')
  a.filter = 'blur(5px)'
  a.drawImage(img, -12, -12, ambient.width + 24, ambient.height + 24)
  ctx.drawImage(ambient, 0, 0, w, h)
  const s = matched ? Math.max(w / img.width, h / img.height) : Math.min(w / img.width, h / img.height)
  let iw = img.width * s,
    ih = img.height * s
  const x = wide ? (right ? 0 : w - iw) : (w - iw) / 2,
    y =
      (h - ih) * (bottom ? 0.37 : 0.63) +
      (matched
        ? shift * h
        : !wide && ih < h
          ? Math.min(0.3 * (h - ih), Math.max(-0.3 * (h - ih), shift * h))
          : 0)
  const paper = document.createElement('canvas')
  paper.width = Math.round(iw)
  paper.height = Math.round(ih)
  const p = paper.getContext('2d')
  p.drawImage(img, 0, 0, iw, ih)
  const g = p.createLinearGradient(0, 0, iw < w - 1 ? iw : 0, iw < w - 1 ? 0 : ih)
  g.addColorStop(0, right ? 'black' : 'transparent')
  g.addColorStop(0.095, 'black')
  g.addColorStop(0.91, 'black')
  g.addColorStop(1, wide && !right ? 'black' : 'transparent')
  p.globalCompositeOperation = 'destination-in'
  p.fillStyle = g
  p.fillRect(0, 0, iw, ih)
  ctx.drawImage(paper, x, y, iw, ih)
}
// A quiet top margin needs no extension. Estimate where fine detail begins in the center
// of the image so close-ups get more room than a wide shot with empty sky.
function headroom(img) {
  const c = document.createElement('canvas')
  c.width = 84
  c.height = 100
  const a = c.getContext('2d')
  a.drawImage(img, 0, 0, 84, 100)
  const { data } = a.getImageData(0, 0, 84, 48)
  let run = 0
  for (let y = 3; y < 48; y++) {
    let hits = 0
    for (let x = 16; x < 68; x++) {
      const i = (y * 84 + x) * 4
      if (Math.abs(data[i + 1] - data[i - 3]) + Math.abs(data[i + 1] - data[i - 335]) > 52) hits++
    }
    run = hits > 5 ? run + 1 : 0
    if (run >= 3) return Math.max(0, Math.min(0.117, 0.365 - y / 100))
  }
  return 0
}
export async function paint(canvas, p, outputWidth) {
  const [, , W, H] = sizes[p.size]
  const [img] = await Promise.all([photo(p.image), ready()])
  const w = 1080,
    h = (w * H) / W,
    wide = w / h > 1.25,
    unit = wide ? h * 1.14 : w
  const scale = (outputWidth || W) / w
  const temp = document.createElement('canvas')
  temp.width = outputWidth || W
  temp.height = Math.round(h * scale)
  const ctx = temp.getContext('2d')
  ctx.scale(scale, scale)
  ctx.imageSmoothingQuality = 'high'
  const mode = p.mode || 'Modern',
    lux = mode === 'Luxury',
    bold = mode === 'Bold',
    pop = mode === 'Playful',
    light = mode === 'Editorial',
    natural = mode === 'Natural'
  const base = tone[mode],
    ink = light ? '#361f20' : '#ffffff',
    accent = p.accent || bright[mode]
  const bottom = p.position === 'bottom' && !wide,
    center = !wide && (lux || pop || natural || mode === 'Modern')
  const c = p.copy
  const right = p.position === 'bottom' && wide
  const hasCast = p.brief?.character?.length || p.brief?.upload?.some((o) => o.role === 'Character')
  const shift = wide
    ? 0
    : Math.min(
        0.23,
        Math.max(-0.18, (p.framing || 0) + (hasCast ? (bottom ? -0.045 : headroom(img)) : 0)),
      )
  frame(ctx, img, w, h, wide, bottom, p.clean, right, shift)
  if (!p.clean) {
    const priceOn = !!c.price,
      detailOn = !!c.detail
    const band = wide ? 0.7 : Math.min(0.54, (unit * 0.52) / h)
    ctx.save()
    if (right) {
      ctx.translate(w, 0)
      ctx.scale(-1, 1)
    }
    fade(ctx, w, h, wide ? 'left' : bottom ? 'bottom' : 'top', band, base, light ? 0.99 : 0.94)
    ctx.restore()
    if (!wide && (c.cta || priceOn || detailOn))
      fade(
        ctx,
        w,
        h,
        bottom ? 'top' : 'bottom',
        Math.min(0.36, (unit * (detailOn ? 0.36 : 0.27)) / h),
        base,
        0.94,
      )
    const pad = (right ? 0.476 : 0.059) * w,
      space = wide ? w * 0.465 : w - 2 * pad
    const left = center ? w / 2 : pad
    const align = center ? 'center' : 'left'
    ctx.lineJoin = 'round'
    function rule(x1, y1, x2, y2, color, width = 1.6) {
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke()
    }
    function box(x, y, width, height, r, fill) {
      ctx.beginPath()
      ctx.roundRect(x, y, width, height, r)
      ctx.fillStyle = fill
      ctx.fill()
    }
    function label(text, x, y, max, size, face, color, how = 'left', opts = {}) {
      if (!text) return 0
      const thai = /[ก-๙]/.test(text)
      ctx.save()
      ctx.translate(x, y)
      if (opts.italic) ctx.transform(1, 0, -0.135, 1, 0, 0)
      if (opts.rotate) ctx.rotate(opts.rotate)
      const font = (v) => {
        ctx.font = typefaces[face].replace('1px', v + 'px')
        ctx.letterSpacing = (opts.track && !thai ? v * opts.track : 0) + 'px'
      }
      font(size)
      const lines = balance(ctx, text, max, opts.wrap ? 2 : 1)
      const factor = thai ? 1.21 : 1.04
      let fs = Math.min(
        size,
        (size * max) / Math.max(1, ...lines.map((l) => ctx.measureText(l).width)),
        (opts.height || Infinity) / (lines.length * factor),
      )
      font(fs)
      ctx.textAlign = how
      const lineHeight = fs * factor
      lines.forEach((line, i) => {
        const m = ctx.measureText(line)
        const cy =
          (i - (lines.length - 1) / 2) * lineHeight +
          (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
        if (opts.shadow) {
          ctx.shadowColor = '#00000066'
          ctx.shadowBlur = fs * 0.14 * scale
          ctx.shadowOffsetY = fs * 0.04 * scale
        }
        ctx.fillStyle = color
        ctx.fillText(line, 0, cy)
      })
      ctx.restore()
      return fs * factor * lines.length
    }
    const footerY = wide ? h - unit * 0.105 : bottom ? 0.108 * unit : h - 0.108 * unit
    const heroH = wide ? h * 0.56 : Math.min(h * 0.314, unit * 0.358)
    const top = wide ? h * 0.15 : bottom ? h - heroH - unit * 0.033 : unit * 0.033
    const ax = left
    if (lux && !wide) {
      const inset = w * 0.025
      ctx.strokeStyle = accent + '9c'
      ctx.lineWidth = 1.5
      ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2)
      for (const x of [inset, w - inset])
        for (const y of [inset, h - inset]) {
          rule(x, y, x + (x === inset ? 1 : -1) * w * 0.06, y, accent, 3)
          rule(x, y, x, y + (y === inset ? 1 : -1) * w * 0.06, accent, 3)
        }
    }
    if (c.brand) {
      const brandX = wide ? pad : ax
      label(
        c.brand.toUpperCase(),
        brandX,
        wide ? unit * 0.082 : top + heroH * 0.062,
        space * 0.8,
        0.032 * unit,
        'Strong',
        ink,
        align,
        { track: lux ? 0.21 : 0.125 },
      )
    }
    const hookY = top + heroH * (c.brand && !wide ? 0.235 : 0.15)
    if (c.hook) {
      const upper = bold ? c.hook.toUpperCase() : c.hook
      if (bold) {
        const tagW = Math.min(
          space * 0.8,
          unit * (0.103 + lineSegments(upper, 'grapheme').length * 0.023),
        )
        const tagX = center ? ax - tagW / 2 : ax
        const tagH = 0.055 * unit
        ctx.save()
        ctx.translate(tagX, hookY)
        if (bold) ctx.transform(1, 0, -0.16, 1, 0, 0)
        box(0, -tagH / 2, tagW, tagH, bold ? 3 : tagH / 2, accent)
        ctx.restore()
        label(
          upper,
          tagX + tagW / 2,
          hookY,
          tagW - unit * 0.044,
          0.032 * unit,
          'Strong',
          base,
          'center',
          { track: 0.045 },
        )
      } else {
        label(
          upper,
          ax,
          hookY,
          space * 0.78,
          0.039 * unit,
          natural || pop ? 'Natural' : 'Strong',
          accent,
          align,
          { track: 0.075 },
        )
        if ((lux || pop) && center) {
          rule(pad, hookY, pad + 0.12 * w, hookY, accent)
          rule(w - pad - 0.12 * w, hookY, w - pad, hookY, accent)
        }
      }
    }
    const hy = top + heroH * (c.hook ? 0.555 : c.brand ? 0.47 : 0.42)
    const high = heroH * (c.hook ? 0.385 : 0.49)
    const textH = label(
      bold ? c.headline.toUpperCase() : c.headline,
      ax,
      hy,
      space,
      unit * (bold ? 0.17 : pop ? 0.134 : 0.121),
      mode,
      lux ? accent : ink,
      align,
      {
        height: high,
        wrap: !pop || lineSegments(c.headline, 'grapheme').length > 26,
        italic: bold,

        shadow: !light,
        rotate: pop ? -0.02 : 0,
      },
    )
    if (natural || bold || light) {
      const uy = hy + textH * 0.53 + 0.006 * unit
      const begin = center ? ax - 0.16 * unit : ax
      ctx.fillStyle = accent
      ctx.beginPath()
      ctx.moveTo(begin, uy)
      ctx.quadraticCurveTo(
        begin + 0.17 * unit,
        uy - 0.009 * unit,
        begin + 0.325 * unit,
        uy - 0.002 * unit,
      )
      ctx.lineTo(begin + 0.3 * unit, uy + 0.002 * unit)
      ctx.lineTo(begin, uy + 0.008 * unit)
      ctx.fill()
    }
    const sy = hy + textH * 0.54 + unit * (pop ? 0.05 : 0.045)
    label(c.sub, ax, sy, space, 0.042 * unit, 'Strong', ink, align, {
      height: unit * 0.085,
      wrap: true,
      shadow: !light,
    })
    const fx = pad,
      fw = wide ? space : w - 2 * pad
    if (detailOn) {
      const dy = footerY + (bottom ? 1 : -1) * unit * (priceOn || c.cta ? 0.104 : 0)
      label(c.detail, fx, dy, fw, 0.032 * unit, 'Body', ink, 'left', { shadow: !light })
      if (c.cta || priceOn)
        rule(
          fx,
          dy + (bottom ? -1 : 1) * unit * 0.037,
          fx + fw,
          dy + (bottom ? -1 : 1) * unit * 0.037,
          ink + '70',
          1.6,
        )
    }
    // Set the currency, number and qualifier as a single price lockup.
    // The baseline and separator positioning depend on the layout and copy width.
    const refined = lux || light || natural || pop
    if (priceOn) {
      const maxPrice = fw * (c.cta ? 0.57 : 1)
      const parts = c.price.trim().match(/^([^\d]{0,12}?)([\d,.]+)([^\d]{0,12})$/)
      if (parts) {
        const [, pre, number, post] = parts
        const suffix = post.trim(),
          prefix = pre.trim()
        const face = lux || light ? 'Luxury' : bold ? 'Bold' : 'Strong'
        const numberSize = unit * (refined ? 0.116 : 0.099)
        const smallSize = numberSize * 0.42
        const measure = (s, face, size) => {
          ctx.font = typefaces[face].replace('1px', size + 'px')
          return s ? ctx.measureText(s).width + unit * 0.011 : 0
        }
        const before = measure(prefix, 'Strong', smallSize)
        const main = measure(number, face, numberSize)
        const after = measure(suffix, 'Strong', smallSize)
        const factor = Math.min(1, maxPrice / (before + main + after))
        const lift = numberSize * 0.13 * factor
        const color = refined ? ink : accent
        if (prefix)
          label(prefix, fx, footerY - lift, before * factor, smallSize * factor, 'Strong', accent)
        label(
          number,
          fx + before * factor,
          footerY,
          main * factor,
          numberSize * factor,
          face,
          color,
          'left',
          { italic: bold, shadow: !light },
        )
        if (suffix)
          label(
            suffix,
            fx + (before + main) * factor,
            footerY + (suffix.startsWith('%') ? -1 : 1) * lift,
            after * factor,
            smallSize * factor,
            'Strong',
            accent,
          )
        if (refined && !detailOn) {
          const y = footerY + (bottom ? 1 : -1) * unit * 0.069
          rule(fx, y, fx + fw, y, accent + '90', 1.25)
          rule(fx, y, fx + Math.min(before + main + after, maxPrice) * 0.44, y, accent, 3.4)
        }
      } else
        label(
          c.price,
          fx,
          footerY,
          maxPrice,
          unit * 0.081,
          refined ? 'Luxury' : 'Strong',
          accent,
          'left',
          { wrap: true, height: unit * 0.099 },
        )
    }
    if (c.cta) {
      const bw = Math.min(unit * 0.335, fw * (priceOn ? 0.38 : 0.6)),
        bh = unit * 0.084
      const x = priceOn ? fx + fw - bw : center ? w / 2 - bw / 2 : fx
      const color = refined ? ink : base
      if (refined) {
        rule(x, footerY + bh * 0.52, x + bw, footerY + bh * 0.52, accent, 2.2)
      } else if (bold) {
        ctx.save()
        ctx.translate(x, footerY)
        ctx.transform(1, 0, -0.14, 1, 0, 0)
        box(0, -bh / 2, bw, bh, 2, accent)
        ctx.restore()
      } else {
        box(x, footerY - bh / 2, bw, bh, pop ? bh * 0.47 : bh * 0.17, accent)
      }
      label(
        c.cta,
        x + bw * (refined ? 0.36 : 0.416),
        footerY,
        bw * (refined ? 0.71 : 0.65),
        0.037 * unit,
        'Strong',
        color,
        'center',
        { track: lux ? 0.035 : 0 },
      )
      const tx = x + bw * (refined ? 0.94 : 0.85),
        arr = bh * 0.12
      rule(tx - arr * (refined ? 3 : 1), footerY, tx + arr, footerY, color, unit * 0.003)
      rule(tx + 0.05 * arr, footerY - arr, tx + arr, footerY, color, unit * 0.003)
      rule(tx + 0.05 * arr, footerY + arr, tx + arr, footerY, color, unit * 0.003)
    }
  }
  canvas.width = temp.width
  canvas.height = temp.height
  canvas.getContext('2d').drawImage(temp, 0, 0)
}
