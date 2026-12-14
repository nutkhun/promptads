const locations = [18, 19, 20, 21, 22, 24, 25, 26, 39, 40, 41, 43, 45, 47, 52, 55, 56, 68]
export const presets = {
  character:
    'Mina|Krit|Zuri|Nong Ton|Mali|Pim|Jay|Fern|Sky|Non|Praew|May|Mint|Somchai|Nok|Dr. Win|Nam|Chef Lek|Beam|Dao|Chai|Noi|Prasert|Orn|Arun|Sunny|Mochi|Puffy|Ash|Ginger'.split(
      '|',
    ),
  wardrobe:
    'White dress|Beige blazer|Denim jacket|Blue polo|Yellow overalls|Sailor uniform|Striped tee|Denim overalls|Green hoodie|School uniform|Pink tracksuit|Floral sundress|Silk blouse|Safety vest|Factory uniform|Doctor’s coat|Medical scrubs|Chef’s whites|Barista apron|Navy blazer|Business suit|Lavender cardigan|Mandarin collar|Coral polo|Blue windbreaker'.split(
      '|',
    ),
  props:
    'Straw hat|Sunglasses|Shopping bags|Gift box|Iced coffee|Handbag|Face serum|Lipstick|Orchid|Suitcase|Airplane|Camera|Hard hat|Parcels|Gear|House|Keys|Indoor plant|Smartphone|Headphones|Laptop|Burger|Cake|Sushi|Stethoscope|Tooth|Heart|Books|Graduation cap|Basketball|Coins|Pet bowl|Bouquet'.split(
      '|',
    ),
  location:
    'Phuket beach|Shopping mall|Paris café|Bangkok rooftop|Chiang Mai|Maldives|Alps|Factory|Warehouse|Riverside condo|Living room|Pool villa|Clinic|Dental studio|Hospital|Classroom|Campus|Stadium|Rice field|Salon|Wedding|River festival'.split(
      '|',
    ),
}
export const groups = ['Kids', 'Teenagers', 'Young adults', 'Adults', 'Elders', 'Pets']
export const group = (i) =>
  groups[i >= 25 ? 5 : i >= 21 ? 4 : i === 18 ? 2 : i >= 13 ? 3 : i < 3 || i >= 11 ? 2 : i >= 7 ? 1 : 0]
export const outfit = (i) => (i < 0 || i >= 25 ? -1 : i < 3 ? 0 : i)
export function asset(k, n, wear = 0) {
  if (!(n >= 0)) return ''
  return (
    '/images/' +
    {
      character: n < 3 ? 'model' + (n * 3 + (wear >= 0 && wear < 3 ? wear : 0)) : 'cast' + n,
      wardrobe: n < 3 ? 'item' + n : 'cast' + n,
      location: n < 4 ? 'scene' + n : 'campaign' + locations[n - 4],
      props: n < 6 ? 'item' + (n + 3) : 'prop' + n,
    }[k] +
    '.webp'
  )
}
const recommended = {
  Home: [
    [0, 19, 20, 25],
    [17, 15, 16, 4],
  ],
  Travel: [
    [11, 0, 1, 24],
    [9, 10, 0, 1, 11],
  ],
  Beauty: [
    [12, 0, 2, 19],
    [6, 7, 8, 32],
  ],
  Fashion: [
    [2, 12, 1, 0],
    [5, 1, 2, 3],
  ],
  Tech: [
    [1, 8, 18, 2],
    [18, 20, 19, 11],
  ],
  Food: [
    [17, 18, 1, 11],
    [4, 21, 22, 23],
  ],
  Industry: [
    [13, 14, 20, 19],
    [12, 14, 13, 20],
  ],
  Retail: [
    [0, 2, 1, 12],
    [2, 3, 5, 7],
  ],
  Property: [
    [19, 20, 0, 3, 25],
    [16, 15, 17, 20],
  ],
  Pets: [
    [25, 26, 27, 28, 29],
    [31, 26, 3],
  ],
  Education: [
    [5, 9, 7, 4, 19],
    [27, 28, 20, 29],
  ],
  Finance: [
    [19, 20, 21, 22, 0],
    [30, 15, 18, 26],
  ],
  Services: [
    [14, 19, 18, 20],
    [13, 18, 16, 20],
  ],
  Automotive: [
    [1, 20, 2, 13],
    [16, 1, 18, 14],
  ],
  Event: [
    [0, 1, 2, 11],
    [11, 8, 32, 3],
  ],
  Health: [
    [15, 16, 21, 22],
    [24, 26, 8, 25],
  ],
  Sports: [
    [8, 10, 6, 24],
    [29, 19, 1],
  ],
}
const tailored = {
  2: [17, 21],
  6: [18, 4],
  7: [8, 19],
  12: [12, 7],
  13: [0, 8],
  14: [11, 0],
  18: [11, 11],
  20: [24, 10],
  22: [14, 13],
  23: [13, 12],
  27: [18, 18],
  29: [9, 20],
  31: [18, 22],
  32: [18, 4],
  33: [17, 23],
  34: [17, 22],
  35: [18, 4],
  36: [26, 31],
  37: [28, 31],
  38: [4, 27],
  39: [16, 6],
  40: [15, 25],
  41: [15, 24],
  42: [0, 8],
  43: [4, 27],
  44: [5, 27],
  45: [9, 28],
  46: [7, 27],
  48: [4, 30],
  49: [21, 15],
  51: [13, 13],
  53: [14, 17],
  54: [13, 14],
  55: [12, 8],
  56: [0, 32],
  57: [12, 5],
  59: [11, 1],
  60: [18, 11],
  61: [13, 14],
  62: [0, 17],
  63: [19, 17],
  64: [12, 32],
  68: [11, 8],
}
export function suggestions(t, k) {
  const i = k === 'props' ? 1 : 0
  const values = [...new Set([tailored[t.id]?.[i], ...recommended[t.category][i]])].filter((n) => n >= 0)
  return k === 'wardrobe'
    ? [
        ...new Set(
          values
            .map(outfit)
            .filter((n) => n >= 0)
            .concat([0, 1, 2]),
        ),
      ]
    : values
}
export const isScene = (l) => l.role === 'character' || l.role === 'props'
export function selectedItems(p, k) {
  if (k === 'location') return p.location >= 0 ? [{ preset: p.location }] : []
  if (k === 'wardrobe')
    return selectedItems(p, 'character')
      .filter((l) => l.wear >= 0)
      .map((l) => ({ preset: l.wear, actor: l.preset }))
  if (p.customScene) return p.layers.filter((l) => l.role === k)
  return p[k] >= 0 ? [{ preset: p[k], wear: p.wardrobe }] : []
}
export function sceneName(p, k) {
  const list = selectedItems(p, k)
  if (!list.length) return 'Add'
  const n = list[0].preset
  const name = k === 'wardrobe' && list[0].actor === 1 && n === 0 ? 'Linen shirt' : presets[k][n]
  return list.length > 1 ? name + ' +' + (list.length - 1) : name
}
export function arrange(
  p,
  cast = selectedItems(p, 'character'),
  props = selectedItems(p, 'props'),
  reset = false,
) {
  const items = [cast, props].flatMap((list, index) => {
    const role = index ? 'props' : 'character',
      same = !reset && selectedItems(p, role).length === list.length
    return list.map(({ preset, wear = outfit(preset) }, i) => {
      const cols = Math.min(5, list.length),
        col = i % cols,
        row = Math.floor(i / cols),
        rows = Math.ceil(list.length / cols)
      const dim = Math.min(cols === 1 ? 0.74 : cols === 2 ? 0.631 : 1.32 / cols, 0.69 / rows)
      const x = cols === 1 ? 0.677 : cols === 2 ? 0.329 + i * 0.361 : 0.04 + ((col + 0.5) * 0.92) / cols
      const size = Math.min(cast.length > 1 ? 0.192 : 0.232, 0.66 / Math.ceil(list.length / 2))
      const propX = list.length <= 4 ? [0.12, 0.874, 0.285, 0.763][i] : 0.1 + ((col + 0.5) * 0.8) / cols
      const propY =
        list.length <= 4 ? [0.48, 0.689, 0.706, 0.407][i] : 0.34 + ((row + 0.5) * 0.44) / rows
      const prev = same && list[i].id ? list[i] : {}
      return {
        role,
        id: role + ':' + preset,
        preset,
        wear,
        x: index ? propX : x,
        y: index ? propY : (p.template >= 12 ? 0.891 : 1) - dim * 0.36 - row * dim * 0.67,
        size: index ? size : dim,
        angle: index ? (i % 2 ? 8 : -8) : 0,
        ...prev,
        src: asset(role, preset, wear),
      }
    })
  })
  return {
    ...p,
    character: cast[0]?.preset ?? -1,
    props: props[0]?.preset ?? -1,
    wardrobe: cast[0]?.wear ?? -1,
    customScene: true,
    rendered: '',
    layers: [...items, ...p.layers.filter((l) => !isScene(l))],
  }
}
