import { STR } from './strings'

// ---- What the admin can customize. The whole thing is stored as one JSON "snapshot":
// { texts, theme, sections, banner, images, nav, footer, legal }. An empty snapshot means "all defaults".

export const FONTS = {
  plex: { label: 'IBM Plex Sans Arabic', css: "'IBM Plex Sans Arabic'", q: 'IBM+Plex+Sans+Arabic:wght@400;500;600;700' },
  cairo: { label: 'Cairo', css: "'Cairo'", q: 'Cairo:wght@400;500;600;700' },
  tajawal: { label: 'Tajawal', css: "'Tajawal'", q: 'Tajawal:wght@400;500;700' },
  almarai: { label: 'Almarai', css: "'Almarai'", q: 'Almarai:wght@400;700' },
  noto: { label: 'Noto Sans Arabic', css: "'Noto Sans Arabic'", q: 'Noto+Sans+Arabic:wght@400;500;600;700' },
}

export const LOGO_FONTS = {
  ruqaa: { label: 'Aref Ruqaa', css: "'Aref Ruqaa'", q: 'Aref+Ruqaa:wght@700' },
  reem: { label: 'Reem Kufi', css: "'Reem Kufi'", q: 'Reem+Kufi:wght@600' },
  cairo: { label: 'Cairo', css: "'Cairo'", q: 'Cairo:wght@700' },
}

export const RADII = {
  sharp: ['4px', '6px', '8px'],
  mid: ['8px', '12px', '16px'],
  round: ['12px', '18px', '26px'],
}

export const DEFAULT_THEME = {
  primary: '#1E4A42',
  secondary: '#7A5C1E',
  bg: '#FBF8F2',
  font: 'plex',
  logoFont: 'ruqaa',
  radius: 'mid',
}

export const SECTION_KEYS = ['announce', 'hero', 'cats', 'new', 'features']
export const TONES = ['gold', 'green', 'dark']

const pair = (k) => ({ ar: STR.ar[k], en: STR.en[k] })
export const DEFAULT_NAV = [
  { ...pair('home'), to: '/' },
  { ...pair('shop'), to: '/shop' },
  { ...pair('track'), to: '/track' },
]
export const DEFAULT_FOOTER = [
  { ...pair('shop'), to: '/shop' },
  { ...pair('track'), to: '/track' },
  { ...pair('shippingPage'), to: '/shipping' },
  { ...pair('aboutPage'), to: '/about' },
]

export const HEX = /^#[0-9a-fA-F]{6}$/

// Only internal paths, https links and phone links are allowed in menus and the banner.
export function safeHref(to) {
  const s = String(to || '').trim()
  if (/^\/(?!\/)[A-Za-z0-9/_\-?=&%#.]*$/.test(s)) return { internal: true, to: s }
  if (/^tel:\+?[0-9]{5,15}$/.test(s)) return { internal: false, to: s }
  try {
    const u = new URL(s)
    if (u.protocol === 'https:') return { internal: false, to: u.href }
  } catch { /* not a URL */ }
  return null
}

export function normalize(snap) {
  const s = snap && typeof snap === 'object' ? snap : {}
  return {
    texts: s.texts || {},
    theme: { ...DEFAULT_THEME, ...(s.theme || {}) },
    sections: s.sections || {},
    banner: s.banner || {},
    images: s.images || {},
    nav: Array.isArray(s.nav) ? s.nav : null,
    footer: Array.isArray(s.footer) ? s.footer : null,
    legal: s.legal || {},
  }
}

// Drop empty objects and undefined values so "no customizations" is always exactly {}.
export function prune(v) {
  if (Array.isArray(v)) return v
  if (v && typeof v === 'object') {
    const o = {}
    for (const [k, x] of Object.entries(v)) {
      const p = prune(x)
      if (p === undefined) continue
      if (p && typeof p === 'object' && !Array.isArray(p) && Object.keys(p).length === 0) continue
      o[k] = p
    }
    return o
  }
  return v === undefined ? undefined : v
}

export function stable(v) {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`
  if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable(v[k])}`).join(',')}}`
  return JSON.stringify(v)
}

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
export function contrastWithWhite(hex) {
  if (!HEX.test(hex)) return 21
  return 1.05 / (lum(hex) + 0.05)
}

const loaded = new Set()
function loadFont(q) {
  if (typeof document === 'undefined' || loaded.has(q)) return
  loaded.add(q)
  const l = document.createElement('link')
  l.rel = 'stylesheet'
  l.href = `https://fonts.googleapis.com/css2?family=${q}&display=swap`
  document.head.appendChild(l)
}

const CACHE = 'zeina_theme'

export function applyTheme(theme, { cache = false } = {}) {
  const t = { ...DEFAULT_THEME, ...(theme || {}) }
  const primary = HEX.test(t.primary) ? t.primary : DEFAULT_THEME.primary
  const secondary = HEX.test(t.secondary) ? t.secondary : DEFAULT_THEME.secondary
  const bg = HEX.test(t.bg) ? t.bg : DEFAULT_THEME.bg
  const font = FONTS[t.font] || FONTS.plex
  const logo = LOGO_FONTS[t.logoFont] || LOGO_FONTS.ruqaa
  const [sm, md, lg] = RADII[t.radius] || RADII.mid
  const set = (k, v) => document.documentElement.style.setProperty(k, v)
  const mix = (c, p, w) => `color-mix(in srgb, ${c} ${p}%, ${w})`
  set('--md-primary', primary)
  set('--md-primary-container', mix(primary, 20, '#fff'))
  set('--md-primary-hover', mix(primary, 85, '#000'))
  set('--md-on-primary-container', mix(primary, 35, '#000'))
  set('--md-secondary', secondary)
  set('--md-secondary-container', mix(secondary, 25, '#fff'))
  set('--md-on-secondary-container', mix(secondary, 30, '#000'))
  set('--md-surface', bg)
  set('--md-surface-low', mix(bg, 96, '#000'))
  set('--md-surface-container', mix(bg, 93, '#000'))
  set('--md-surface-high', mix(bg, 89, '#000'))
  set('--md-outline-variant', mix(bg, 83, '#000'))
  set('--r-sm', sm); set('--r-md', md); set('--r-lg', lg)
  set('--font', `${font.css}, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`)
  set('--font-logo', `${logo.css}, 'IBM Plex Sans Arabic', serif`)
  loadFont(font.q)
  loadFont(logo.q)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', primary)
  if (cache) {
    try { localStorage.setItem(CACHE, JSON.stringify(theme || {})) } catch { /* storage unavailable */ }
  }
}

// Called before the first paint so a customized store does not flash the default colors.
export function applyCachedTheme() {
  try {
    const raw = localStorage.getItem(CACHE)
    if (raw) applyTheme(JSON.parse(raw))
  } catch { /* ignore */ }
}
