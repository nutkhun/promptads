const palettes = {
  Elegant: ['#271c1b', '#ffe1ae'],
  Bold: ['#101a3a', '#ffcc31'],
  Playful: ['#7a1457', '#ffdd4a'],
  Minimal: ['#21202a', '#f9f7ed'],
  Professional: ['#092e58', '#82ece7'],
}
export const tastes = ['Auto', ...Object.keys(palettes)]
export const colors = (t, taste) => palettes[taste] || [t.tone, t.accent]
const light = ['editorial', 'silk', 'medical', 'care', 'school', 'market']
const formal = ['estate', 'couture', 'editorial', 'resort']
const active = ['industrial', 'feast', 'pop', 'school', 'market']
export function campaignLayers(t, L) {
  const { layout: a, accent: A, tone: B } = t,
    W = '#ffffff',
    pale = light.includes(a),
    chic = formal.includes(a),
    fun = active.includes(a)
  const ink = pale ? B : W,
    alt = pale ? B : A
  const brand = (x = 0.5, y = 0.052, o = {}) =>
    L('brand', t.brand, x, y, chic ? 0.031 : 0.027, 0.42, ink, chic ? 'Elegant' : 'Modern', 820, {
      tracked: true,
      ...o,
    })
  const hook = (x, y, s = 0.028, o = {}) =>
    L('hook', t.hook, x, y, s, 0.63, alt, 'Modern', 700, { tracked: true, ...o })
  const head = (x, y, s = 0.106, o = {}) =>
    L('headline', t.headline, x, y, s, 0.87, ink, chic ? 'Elegant' : 'Modern', 800, {
      thaiFace: chic ? 'Maitree' : fun ? 'Mitr' : 'Kanit',
      ...o,
    })
  const sub = (x, y, o = {}) => L('sub', t.sub, x, y, 0.042, 0.84, ink, 'Modern', 600, o)
  const detail = (x, y, o = {}) => L('detail', t.detail, x, y, 0.033, 0.8, W, 'Modern', 500, o)
  const price = (x, y, s = 0.078, o = {}) =>
    L('price', t.price, x, y, s, 0.45, A, 'Modern', 850, { tight: true, ...o })
  const label = (x, y, o = {}) =>
    L('caption', t.price ? 'เริ่มต้น' : '', x, y, 0.028, 0.32, W, 'Modern', 500, o)
  const cta = (x, y, o = {}) =>
    L('cta', t.cta, x, y, 0.032, 0.32, B, 'Modern', 700, { fill: A, arrow: true, ...o })
  const legal = L(
    'legal',
    ['Finance', 'Health'].includes(t.category)
      ? 'เงื่อนไขเป็นไปตามที่กำหนด โปรดสอบถามรายละเอียดก่อนใช้บริการ'
      : t.price
        ? 'ราคาและเงื่อนไขเป็นไปตามที่กำหนด'
        : '',
    0.5,
    0.974,
    0.017,
    0.86,
    W,
    'Modern',
    500,
    { shadow: true },
  )
  const left = { left: true },
    ribbon = { fill: B, color: W, chip: true },
    fl = { color: B, fill: A, chip: true }
  const gold = [
    label(0.26, 0.811),
    price(0.26, 0.869),
    cta(t.price ? 0.744 : 0.5, 0.853),
    detail(0.5, 0.93),
  ]
  const deck = [
    label(0.075, 0.8, left),
    price(0.071, 0.858, 0.076, left),
    cta(t.price ? 0.775 : 0.5, 0.841),
    detail(0.075, 0.928, { ...left, max: 0.86 }),
  ]
  const badge = [
    label(0.169, 0.698, { angle: -8, color: B }),
    price(0.18, 0.748, 0.067, { angle: -8, color: B, max: 0.222 }),
    cta(0.77, 0.864),
    detail(0.5, 0.927),
  ]
  const list = {
    couture: [
      brand(),
      head(0.5, 0.159, 0.102, { color: A }),
      hook(0.5, 0.244, 0.026, { lines: true, color: W }),
      sub(0.5, 0.309, { size: 0.036 }),
      ...gold,
    ],
    editorial: [
      brand(0.075, 0.065, left),
      hook(0.075, 0.159, 0.073, { ...left, font: 'Elegant', tracked: false, max: 0.86 }),
      head(0.075, 0.253, 0.066, { ...left, max: 0.835 }),
      sub(0.075, 0.319, { ...left, size: 0.036 }),
      ...deck,
    ],
    silk: [
      brand(),
      hook(0.5, 0.139, 0.077, { font: 'Script', tracked: false, text: t.en }),
      head(0.5, 0.23, 0.087),
      sub(0.5, 0.312, { ...ribbon, size: 0.032 }),
      ...gold,
    ],
    passport: [
      brand(0.11, 0.063, { ...left, icon: true }),
      L('plane', '', 0.787, 0.094, 0.22, 0.25, A),
      hook(0.5, 0.14, 0.069, { font: 'Brush', tracked: false, text: t.en, angle: -5 }),
      head(0.5, 0.246, 0.118, { shadow: true }),
      sub(0.5, 0.342, { ...fl, size: 0.033 }),
      ...deck,
    ],
    resort: [
      brand(),
      head(0.5, 0.177, 0.104, { shadow: true }),
      hook(0.5, 0.27, 0.027, { lines: true }),
      sub(0.5, 0.338, { size: 0.039 }),
      ...gold,
    ],
    estate: [
      brand(),
      hook(0.5, 0.16, 0.075, { font: 'Elegant', tracked: false, text: t.en }),
      head(0.5, 0.252, 0.075, { color: A }),
      sub(0.5, 0.322, { size: 0.036 }),
      ...gold,
    ],
    spec: [
      brand(0.066, 0.061, left),
      hook(0.066, 0.146, 0.076, { ...left, tracked: false, tight: true, max: 0.87, italic: true }),
      head(0.066, 0.235, 0.084, { ...left, italic: true }),
      sub(0.066, 0.312, { ...left, size: 0.036 }),
      detail(0.5, 0.79, { size: 0.036 }),
      label(0.089, 0.859, left),
      price(0.086, 0.907, 0.071, left),
      cta(0.77, 0.894),
    ],
    blueprint: [
      brand(0.077, 0.062, left),
      head(0.077, 0.165, 0.098, { ...left, italic: true }),
      sub(0.079, 0.253, { ...left, color: A }),
      hook(0.078, 0.33, 0.025, { ...left, ...fl }),
      detail(0.5, 0.822, { size: 0.038 }),
      label(0.12, 0.862, left),
      price(0.12, 0.91, 0.069, left),
      cta(0.5, 0.91),
    ],
    industrial: [
      brand(0.08, 0.064, left),
      hook(0.081, 0.145, 0.054, { ...left, italic: true, font: 'Bold', color: A }),
      head(0.07, 0.245, 0.111, { ...left, italic: true, shadow: true }),
      sub(0.068, 0.344, { ...left, ...fl, size: 0.036 }),
      ...deck,
    ],
    care: [
      brand(0.76, 0.064, { max: 0.36 }),
      hook(0.064, 0.108, 0.033, { ...left, ...ribbon }),
      head(0.06, 0.218, 0.108, left),
      sub(0.065, 0.31, { ...left, max: 0.84 }),
      detail(0.065, 0.394, { ...left, size: 0.029, ...ribbon, max: 0.58 }),
      label(0.065, 0.745, left),
      price(0.06, 0.813, 0.087, left),
      cta(0.063, 0.907, left),
    ],
    medical: [
      brand(),
      head(0.5, 0.153, 0.105),
      sub(0.5, 0.243),
      hook(0.5, 0.331, 0.033, ribbon),
      label(0.246, 0.827, { color: B }),
      price(0.246, 0.882, 0.068, { color: B, max: 0.34 }),
      detail(0.5, 0.824, { size: 0.034, color: B }),
      cta(0.5, 0.893),
    ],
    school: [
      brand(),
      hook(0.5, 0.135, 0.058, { angle: -5, font: 'Marker', tracked: false }),
      head(0.5, 0.238, 0.105, { angle: -4, outline: W, depth: B }),
      sub(0.5, 0.346, { ...ribbon, size: 0.038 }),
      ...gold,
    ],
    pop: [
      brand(),
      hook(0.5, 0.126, 0.048, { font: 'Marker', tracked: false, outline: B, angle: -5, color: A }),
      head(0.5, 0.233, 0.129, { angle: -5, color: A, outline: B, depth: B, rim: W }),
      sub(0.5, 0.352, { ...fl, size: 0.04, angle: -3 }),
      ...badge,
    ],
    feast: [
      brand(0.5, 0.056),
      head(0.5, 0.176, 0.14, { angle: -5, italic: true, color: A, depth: '#d9220b', outline: B }),
      sub(0.5, 0.3, { angle: -4 }),
      hook(0.5, 0.372, 0.026, { ...fl, angle: -4 }),
      ...badge,
    ],
    market: [
      brand(0.082, 0.063, left),
      head(0.071, 0.179, 0.123, { ...left, angle: -4, outline: W, depth: B }),
      sub(0.073, 0.269, { ...left }),
      hook(0.076, 0.338, 0.027, { ...ribbon, ...left }),
      ...badge,
    ],
  }
  const layers = [...list[a], legal]
  return a === 'medical' ? fitMedical(layers, !!t.price) : layers
}
// Paint ornaments in normalized poster coordinates. The text remains independently editable.
export function art(ctx, w, h, t, p, front, wide) {
  const a = t.layout,
    [b, c] = colors(t, p.taste),
    white = '#ffffff',
    pastel = light.includes(a),
    base = pastel ? white : b
  const W = wide ? h * 0.97 : w
  ctx.save()
  ctx.scale(W, h)
  function gradient(stops, horizontal = false, width = 1) {
    const g = ctx.createLinearGradient(0, 0, horizontal ? 1 : 0, horizontal ? 0 : 1)
    for (const [offset, col] of stops) g.addColorStop(offset, col)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, width, 1)
  }
  const path = (d, col, weight = 0) => {
    const f = new Path2D(d)
    if (weight) {
      ctx.strokeStyle = col
      ctx.lineWidth = weight
      ctx.stroke(f)
    } else {
      ctx.fillStyle = col
      ctx.fill(f)
    }
  }
  const line = (x, y, r, col) => {
    ctx.fillStyle = col
    ctx.fillRect(x, y, r, 0.0015)
  }
  const dot = (x, y, r, col) => {
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
  }
  const hasPrice = p.layers.some((l) => l.role === 'price' && l.text && !l.hidden)
  if (!front) {
    if (wide)
      gradient(
        [
          [0, base],
          [0.83, base + 'fc'],
          [1, base + '00'],
        ],
        true,
      )
    else
      gradient([
        [0, base + (pastel ? 'c4' : '88')],
        [0.28, base + (pastel ? 'b3' : '9e')],
        [0.51, base + '00'],
      ])
    if (a === 'care')
      gradient(
        [
          [0, white + 'c4'],
          [0.8, white + '00'],
        ],
        true,
      )
    if (['medical', 'care'].includes(a)) {
      path('M0 0H1V.27 Q.42 .52 0 .375Z', white + '88')
      path('M0 .025Q.10 .06 .33 0H0Z', b)
      path('M0 .07Q.10 .08 .33 0Q.10 .06 0 .025Z', c)
    }
    if (a === 'industrial' || a === 'blueprint') {
      path('M0 0H1L.67 .37L0 .46Z', b + '9c')
      path('M.925 0H1L.745 .26Z', c + 'bb')
      path('M.848 0H.89L.78 .113Z', white + '50')
    }
    if (a === 'silk') {
      dot(0.988, 0.12, 0.19, white + '45')
      dot(0.038, 0.27, 0.114, white + '48')
    }
    if (a === 'pop' || a === 'school') {
      for (let i = 0; i < 26; i++) {
        ctx.save()
        ctx.translate(0.5, 0.5)
        ctx.rotate((i * Math.PI) / 13)
        path('M0 0 L.78 .045 V-.045Z', white + '13')
        ctx.restore()
      }
    }
    if (a === 'spec')
      for (let i = 0; i < 8; i++)
        path('M.75 ' + (0.12 + i * 0.009) + 'L1 ' + (-0.03 + i * 0.009), c + '58', 0.002)
  } else {
    gradient(
      [
        [0, b + '00'],
        [a === 'care' ? 0.735 : 0.679, b + '00'],
        [0.886, b + 'ee'],
        [1, b],
      ],
      false,
      w / W,
    )
    if (['couture', 'editorial', 'estate', 'resort'].includes(a)) {
      const col = pastel ? b : c
      if (a !== 'editorial') {
        line(0.071, 0.052, 0.18, col + 'cc')
        line(0.749, 0.052, 0.18, col + 'cc')
      }
      if (a === 'editorial') {
        line(0.075, 0.101, 0.212, b)
        path('M.8 .045H.94V.14', b, 0.002)
      } else {
        path('M.254 .052l.006 -.005 .006 .005 -.006 .005Z', col)
        path('M.746 .052l-.006 -.005 -.006 .005 .006 .005Z', col)
      }
      line(0.072, 0.904, 0.856, c + '99')
      if (a === 'estate' || a === 'resort') {
        path('M.035 .22V.025H.965V.22 M.035 .77V.965H.965V.77', c + 'a0', 0.0014)
      }
      if (a === 'couture') path('M0 .805Q.221 .722 1 .77Q.25 .706 0 .805Z', c + 'bf')
    }
    if (a === 'spec') {
      path('M0 .73H1V1H0Z', b + 'cf')
      line(0, 0.73, 1, c + 'bb')
      line(0.09, 0.838, 0.82, c + '77')
      gradient(
        [
          [0, c + '00'],
          [0.52, c + '60'],
          [1, c + '00'],
        ],
        true,
        0.001,
      )
    }
    if (a === 'blueprint' || a === 'industrial') {
      path('M0 .79L1 .74V1H0Z', b + 'ce')
      path('M.65 .754L1 .718V.74Z', c)
      for (let j = 0; j < 3; j++) path('M' + (0.86 + j * 0.035) + ' .945l.025 -.025h.02l-.025 .025Z', c)
    }
    if (a === 'care') path('M0 .66Q.24 .72 .51 1H0Z', b + 'ce')
    if (a === 'medical' || a === 'school') {
      path('M0 .79Q.48 .71 1 .8V1H0Z', c)
      path('M0 .8Q.48 .725 1 .807V1H0Z', a === 'school' ? b : white)
      if (a === 'medical') {
        path('M0 .917Q.44 1 1 .917V1H0Z', b)
      }
    }
    if (['pop', 'feast', 'market'].includes(a)) {
      path('M0 .875 Q.385 .791 1 .85V1H0Z', c)
      path('M0 .887 Q.385 .80 1 .862V1H0Z', b)
      if (hasPrice) {
        ctx.save()
        ctx.translate(0.174, 0.73)
        ctx.scale(1, W / h)
        ctx.beginPath()
        for (let i = 0; i < 48; i++) {
          const theta = (i * Math.PI) / 24
          const r = i % 2 ? 0.145 : 0.163
          ctx.lineTo(r * Math.cos(theta), r * Math.sin(theta))
        }
        ctx.closePath()
        ctx.fillStyle = white
        ctx.fill()
        ctx.scale(0.929, 0.929)
        dot(0, 0, 0.155, c)
        ctx.restore()
      }
      for (let i = 0; i < 3; i++) {
        ctx.save()
        ctx.translate(0.902, 0.121)
        ctx.rotate(0.36 + i * 0.56)
        path('M0 -.023L-.007 -.052Q0 -.066 .007 -.052Z', c)
        ctx.restore()
      }
    }
  }
  ctx.restore()
}

export function fitMedical(layers, hasPrice) {
  const positions = hasPrice
    ? { detail: { x: 0.692, y: 0.817, max: 0.47 }, cta: { x: 0.697, y: 0.89 } }
    : { detail: { x: 0.5, y: 0.824, max: 0.8 }, cta: { x: 0.5, y: 0.893 } }
  return layers.map((l) => ({ ...l, ...positions[l.role] }))
}
