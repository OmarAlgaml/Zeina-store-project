import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api, useQuery } from './data'
import { useLang } from './i18n'
import { CONTENT } from '../content/defaults'
import { applyTheme, DEFAULT_THEME, normalize } from './site'

const Ctx = createContext(null)

// The admin console shows the storefront inside an iframe named "zeina-preview".
// In that mode text becomes clickable and reports the click to the parent window (same origin only),
// and the page shows the admin's unpublished draft that the parent sends over.
export const EDIT_MODE = typeof window !== 'undefined' && window.name === 'zeina-preview' && window.parent !== window

export function sendToAdmin(msg) {
  if (EDIT_MODE) window.parent.postMessage(msg, window.location.origin)
}

export function ShopProvider({ children }) {
  const { lang } = useLang()
  const settings = useQuery(() => api.settings(), [])
  const categories = useQuery(() => api.categories(), [])
  const rates = useQuery(() => api.rates(), [])
  const live = useQuery(() => api.site(), [])
  const [draft, setDraft] = useState(null)
  const inAdmin = useLocation().pathname.startsWith('/admin')

  const reloadSettings = settings.reload
  const reloadCats = categories.reload
  const reloadRates = rates.reload
  useEffect(() => {
    if (!EDIT_MODE) return undefined
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return
      if (e.data?.type === 'zeina-draft') setDraft(e.data.snapshot || {})
      if (e.data?.type === 'zeina-refresh') { reloadSettings(); reloadCats(); reloadRates() }
    }
    window.addEventListener('message', onMsg)
    window.parent.postMessage({ type: 'zeina-ready' }, window.location.origin)
    return () => window.removeEventListener('message', onMsg)
  }, [reloadSettings, reloadCats, reloadRates])

  const snap = EDIT_MODE && draft ? draft : live.data?.snapshot
  const site = useMemo(() => ({ ...normalize(snap), publishedAt: live.data?.created_at || null }), [snap, live.data?.created_at])

  const liveLoaded = !live.loading && !live.error
  useEffect(() => {
    // wait for the real data before touching the theme, so a failed request never wipes the cached one
    // the admin console keeps its own readable colors; the store theme only applies to the storefront
    if (inAdmin) return applyTheme(DEFAULT_THEME)
    if (EDIT_MODE ? !draft && !liveLoaded : !liveLoaded) return
    applyTheme(site.theme, { cache: !EDIT_MODE })
  }, [site.theme, liveLoaded, draft, inAdmin])

  // c('hero.title') returns the admin override for the current language, or the built-in default
  const c = useCallback((key) => {
    const o = site.texts[key]?.[lang]
    if (o && o.trim()) return o
    return CONTENT[key]?.[lang] ?? ''
  }, [site.texts, lang])

  const value = useMemo(() => ({
    settings: settings.data || {},
    categories: categories.data || [],
    rates: (rates.data || []).filter((r) => r.enabled),
    allRates: rates.data || [],
    ready: !settings.loading && !categories.loading && !rates.loading,
    c,
    site,
    show: (name) => site.sections[name] !== false,
    editing: EDIT_MODE,
  }), [settings.data, settings.loading, categories.data, categories.loading, rates.data, rates.loading, c, site])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop() {
  return useContext(Ctx)
}
