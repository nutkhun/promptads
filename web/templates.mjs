import { campaigns } from './catalog.mjs'
import { campaignLayers } from './campaigns.mjs'
import { arrange, outfit } from './scene.mjs'
export { presets, asset, sceneName } from './scene.mjs'
export const sizes = [
  ['Instagram Portrait', '4:5', 1080, 1350],
  ['Instagram Square', '1:1', 1080, 1080],
  ['Story / Reel', '9:16', 1080, 1920],
  ['Facebook Post', '1.91:1', 1200, 630],
  ['Landscape', '16:9', 1920, 1080],
  ['Pinterest Pin', '2:3', 1000, 1500],
  ['A4 Print', 'A4', 2480, 3508],
]
export const types = ['Promotion', 'Product showcase', 'Branding', 'Print ad', 'Event', 'Announcement']
export const fonts = {
  Modern: '"Inter Variable"',
  Bold: 'Anton',
  Elegant: '"DM Serif Display"',
  Brush: '"Kaushan Script"',
  Marker: '"Permanent Marker"',
  Script: 'Satisfy',
  Soft: 'Caveat',
  Thai: 'Prompt',
}
export const templates = [
  [
    'Summer Escape',
    'Travel',
    'beach',
    0,
    'Promote a 4-day, 3-night Phuket escape from ฿4,990. Turquoise water, a tropical beach, and a carefree summer vibe.',
    'Escape to',
    'PHUKET',
    '4 DAYS  •  3 NIGHTS',
    '฿4,990',
    'Book Now',
    '#ffdc34',
    '#ffffff',
  ],
  [
    'Rose Glow',
    'Beauty',
    'ads0',
    1,
    'Showcase a rose hydration serum with a luminous pink backdrop and soft floral details.',
    'ÉCLAT  PARIS',
    'Pure Glow',
    'ROSE HYDRATING SERUM',
    '',
    'Discover',
    '#672930',
    '#672930',
  ],
  [
    'Burger Blast',
    'Food',
    'ads2',
    0,
    'Promote a juicy double cheeseburger with melting cheese and bold retro diner lettering.',
    'FRESH OFF THE GRILL',
    'BIG BITE',
    'DOUBLE CHEESEBURGER',
    '',
    'Order Now',
    '#ffdf47',
    '#fff2cf',
  ],
  [
    'Velocity',
    'Automotive',
    'ads1',
    2,
    'Launch a new electric sports car with dramatic blue lights on a mountain road. 500 km range, 236 kW, AWD.',
    'V O L T A',
    'DRIVE BEYOND',
    'THE ALL-ELECTRIC V SERIES',
    '',
    'Explore',
    '#dbefff',
    '#ffffff',
  ],
  [
    'Motion',
    'Fashion',
    'ads3',
    1,
    'Feature a floating white running shoe on a bright lime backdrop with bold sporty type.',
    'VOLT  /  RUNNING',
    'MOVE FAST',
    'BUILT FOR MOTION',
    '',
    'Shop Now',
    '#151a10',
    '#11150c',
  ],
  [
    'Autumn Edit',
    'Fashion',
    'adsb0',
    3,
    'Create an editorial fashion campaign for a leather jacket collection in warm neutral tones.',
    'THE NEW COLLECTION',
    'AUTUMN',
    'MODERN ESSENTIALS',
    '',
    'Shop Now',
    '#fcf5e6',
    '#fff8e9',
  ],
  [
    'Matcha Mood',
    'Food',
    'adsb2',
    0,
    'Promote an iced matcha latte with fresh leaves and silky milk swirls.',
    'FRESHLY WHISKED',
    'Matcha',
    'ICED  LATTE',
    '',
    'Order Now',
    '#1f411b',
    '#1f411b',
  ],
  [
    'Sound Studio',
    'Tech',
    'adsb3',
    1,
    'Showcase violet wireless headphones in a minimal lavender studio.',
    'AIR  /  02',
    'Sound On.',
    'WIRELESS HEADPHONES',
    '',
    'Listen Now',
    '#292035',
    '#271939',
  ],
  [
    'Spring in Japan',
    'Travel',
    'adsb1',
    0,
    'Invite visitors to experience the cherry blossoms in Japan on a spring getaway.',
    'Discover',
    'JAPAN',
    'CHERRY BLOSSOM SEASON',
    '',
    'Book Now',
    '#fdb6cf',
    '#ffffff',
  ],
  [
    'City Sale',
    'Retail',
    'scene1',
    0,
    'A sunny shopping promotion for 30% off in front of a luxury shopping mall in Bangkok.',
    'Mid-season',
    'SALE',
    'SHOP THE COLLECTION',
    '30% OFF',
    'Shop Now',
    '#ff642f',
    '#ffffff',
  ],
  [
    'Paris Getaway',
    'Travel',
    'scene2',
    3,
    'An elegant print ad for a summer city break in Paris.',
    'Bonjour',
    'PARIS',
    'YOUR CITY BREAK AWAITS',
    '',
    'Explore',
    '#ffee9c',
    '#ffffff',
  ],
  [
    'Sunset Sessions',
    'Event',
    'scene3',
    4,
    'Promote a rooftop sunset concert in Bangkok with a dreamy skyline.',
    'LIVE IN BANGKOK',
    'SUNSET',
    'ROOFTOP SESSIONS',
    '',
    'Get Tickets',
    '#f9b244',
    '#ffffff',
  ],
].map(([name, category, image, type, prompt, hook, headline, sub, price, cta, accent, ink], id) => ({
  id,
  name,
  category,
  image: '/images/' + image + '.webp',
  type,
  prompt,
  hook,
  headline,
  sub,
  price,
  cta,
  accent,
  ink,
}))
templates.push(...campaigns)
export const categories = ['All', ...new Set(templates.map((t) => t.category))]
export const roles = {
  detail: 'Highlights',
  character: 'Character',
  props: 'Prop',
  brand: 'Brand',
  hook: 'Hook',
  headline: 'Headline',
  sub: 'Subheadline',
  price: 'Offer',
  caption: 'Offer label',
  cta: 'Call to action',
  legal: 'Fine print',
  plane: 'Flight path',
  logo: 'Brand logo',
  product: 'Product image',
  extra: 'Text',
  sticker: 'Element',
}
export const textLayer = (
  role,
  text,
  x,
  y,
  size,
  max,
  color,
  font = 'Modern',
  weight = 700,
  opts = {},
) => ({ id: role, role, text, x, y, size, max, color, font, weight, ...opts })
export function design(id = 0) {
  const t = templates[id],
    travel = [0, 8, 9, 10, 11].includes(id),
    isBeach = id === 0
  if (t.layout) {
    const p = {
      template: id,
      name: t.name,
      category: t.category,
      type: types[t.type],
      prompt: t.prompt,
      size: 0,
      language: 'Auto',
      character: -1,
      wardrobe: -1,
      location: -1,
      props: -1,
      layers: campaignLayers(t, textLayer),
      background: '',
      rendered: '',
      variant: 0,
    }
    const cast =
      {
        21: [13],
        22: [14],
        23: [13],
        39: [16],
        40: [15],
        41: [15, 16],
        43: [4, 3],
        45: [9],
        48: [19],
        49: [21, 22],
        51: [13],
        53: [14],
      }[id] || []
    return arrange(
      p,
      cast.map((preset) => ({ preset, wear: outfit(preset) })),
      [],
    )
  }
  const [font, size, y, angle] = [
    ['Bold', 0.246, 0.249, 0],
    ['Elegant', 0.163, 0.158, 0],
    ['Bold', 0.236, 0.177, -5],
    ['Modern', 0.113, 0.19, 0],
    ['Bold', 0.193, 0.17, -6],
    ['Elegant', 0.167, 0.158, 0],
    ['Elegant', 0.19, 0.135, 0],
    ['Modern', 0.164, 0.143, 0],
    ['Elegant', 0.228, 0.27, 0],
    ['Bold', 0.24, 0.251, 0],
    ['Elegant', 0.229, 0.264, 0],
    ['Bold', 0.225, 0.234, 0],
  ][id]
  const { ink, accent } = t
  const layers = [
    ...(isBeach
      ? [
          textLayer('brand', 'Wanderly', 0.105, 0.061, 0.038, 0.32, ink, 'Modern', 800, {
            left: true,
            icon: true,
          }),
          { role: 'plane', id: 'plane', x: 0.76, y: 0.118, size: 0.18, color: ink },
        ]
      : []),
    textLayer('headline', t.headline, 0.5, y, size, 0.844, ink, font, 900, {
      angle,
      italic: [3, 4].includes(id),
      tight: [3, 7].includes(id),
      shadow: travel || id === 2,
    }),
    textLayer(
      'hook',
      t.hook,
      0.5,
      travel ? 0.124 : 0.058,
      travel && id !== 11 ? 0.105 : 0.023,
      0.65,
      travel ? accent : ink,
      travel && id !== 11 ? 'Brush' : 'Modern',
      travel ? 400 : 700,
      { angle: travel && id !== 11 ? -7 : 0, tracked: !travel || id === 11, shadow: travel },
    ),
    textLayer(
      'sub',
      t.sub,
      0.5,
      travel ? 0.378 : [0.38, 0.26, 0.299, 0.275, 0.284, 0.251, 0.233, 0.245][id],
      travel ? 0.033 : 0.024,
      0.77,
      ink,
      'Modern',
      760,
      { tracked: true, lines: isBeach, shadow: travel },
    ),
    textLayer(
      'caption',
      t.price && isBeach ? 'Starting from' : '',
      0.064,
      0.743,
      0.034,
      0.38,
      '#ffffff',
      'Modern',
      550,
      { left: true, shadow: true },
    ),
    textLayer('price', t.price, 0.06, 0.813, 0.112, 0.48, id === 9 ? accent : '#ffffff', 'Modern', 850, {
      left: true,
      tight: true,
      shadow: true,
    }),
    textLayer(
      'cta',
      t.cta,
      t.price ? 0.061 : 0.5,
      0.92,
      0.031,
      0.48,
      [1, 4, 6, 7].includes(id) ? '#ffffff' : '#171717',
      'Modern',
      750,
      { fill: accent, left: !!t.price, arrow: true },
    ),
    textLayer('legal', '', 0.5, 0.978, 0.017, 0.92, '#ffffff', 'Modern', 500, { shadow: true }),
  ]
  if (id !== 0) {
    const highlights = [
      '',
      'ROSE WATER    /    HYDRATION    /    DAILY CARE',
      'DINE IN   •   PICK UP   •   DELIVERY',
      '500 KM RANGE     /     236 KW     /     AWD',
      'ROAD   /   TRACK   /   TRAINING',
      'LEATHER    •    KNITWEAR    •    DENIM',
      'OAT MILK    /    FRESH MILK    /    SOY',
      'WIRELESS   /   OVER-EAR   /   STEREO',
      'TOKYO   •   FUJI   •   KYOTO',
      'FASHION   •   BEAUTY   •   LIFESTYLE',
      'LOUVRE   •   EIFFEL TOWER   •   SEINE',
      'LIVE MUSIC    /    DJ SETS    /    CITY VIEWS',
    ][id]
    const dark = [1, 4, 6, 7].includes(id)
    layers.push(
      textLayer('detail', highlights, 0.5, 0.948, 0.021, 0.87, '#ffffff', 'Modern', 730, {
        tracked: true,
        shadow: true,
      }),
    )
    const cta = layers.find((l) => l.role === 'cta')
    cta.y = 0.87
    if (id === 3) {
      Object.assign(
        layers.find((l) => l.role === 'hook'),
        { size: 0.035, lines: true },
      )
      Object.assign(
        layers.find((l) => l.role === 'sub'),
        { color: '#b7edff', size: 0.032, y: 0.278 },
      )
      Object.assign(
        layers.find((l) => l.role === 'detail'),
        { size: 0.034, y: 0.793 },
      )
      cta.y = 0.913
    }
    if (id === 9)
      Object.assign(
        layers.find((l) => l.role === 'price'),
        { y: 0.772, color: '#fff' },
      )
    if (id === 11)
      Object.assign(
        layers.find((l) => l.role === 'hook'),
        { color: '#fff', y: 0.072, size: 0.03 },
      )
    if ([1, 4, 5, 6, 7].includes(id))
      Object.assign(
        layers.find((l) => l.role === 'hook'),
        { lines: true },
      )
    if (id === 2)
      Object.assign(
        layers.find((l) => l.role === 'headline'),
        { depth: '#8b1502' },
      )
    if (dark) cta.fill = ink
  }
  return {
    template: id,
    name: t.name,
    category: t.category,
    type: types[t.type],
    prompt: t.prompt,
    size: 0,
    language: 'Auto',
    character: isBeach || id === 9 ? 0 : -1,
    wardrobe: isBeach ? 0 : id === 9 ? 1 : -1,
    location: isBeach ? 0 : id >= 9 ? id - 8 : -1,
    props: isBeach ? 0 : id === 9 ? 2 : -1,
    layers,
    background: '',
    rendered: '',
    variant: 0,
  }
}
export const getText = (p, role) => p.layers.find((l) => l.role === role)?.text || ''
export function updateCopy(p, copy) {
  return {
    ...p,
    layers: p.layers.map((l) => {
      if (typeof copy[l.role] !== 'string') return l
      return { ...l, text: copy[l.role] }
    }),
  }
}
export function applyTemplate(p, id) {
  const fresh = design(id)
  const extras = p.layers.filter((l) => ['logo', 'product', 'extra', 'sticker'].includes(l.role))
  const oldBrand = p.layers.find((l) => l.role === 'brand')
  if (oldBrand && oldBrand.text !== (templates[p.template].brand || 'Wanderly'))
    fresh.layers = [...fresh.layers.filter((l) => l.role !== 'brand'), oldBrand]
  if (extras.some((l) => l.role === 'logo'))
    fresh.layers = fresh.layers.filter((l) => l.role !== 'brand')
  const name =
    p.name !== templates[p.template].name && p.name !== 'Untitled poster' ? p.name : fresh.name
  return {
    ...fresh,
    name,
    id: p.id,
    size: p.size,
    language: p.language,
    taste: p.taste,
    goal: p.goal,
    audience: p.audience,
    business: p.business,
    layers: [...fresh.layers, ...extras],
  }
}
