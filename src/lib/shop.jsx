import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import { api, useQuery } from './data'
import { useLang } from './i18n'
import { CONTENT } from '../content/defaults'

const Ctx = createContext(null)

// The admin console shows the storefront inside an iframe named "zeina-preview".
// In that mode text becomes clickable and reports the click to the parent window (same origin only).
export const EDIT_MODE = typeof window !== 'undefined' && window.name === 'zeina-preview' && window.parent !== window

export function sendToAdmin(msg) {
  if (EDIT_MODE) window.parent.postMessage(msg, window.location.origin)
}

export function ShopProvider({ children }) {
  const { lang } = useLang()
  const settings = useQuery(() => api.settings(), [])
  const categories = useQuery(() => api.categories(), [])
  const rates = useQuery(() => api.rates(), [])
  const content = useQuery(() => api.content(), [])

  const reloadContent = content.reload
  useEffect(() => {
    if (!EDIT_MODE) return undefined
    const onMsg = (e) => {
      if (e.origin !== window.location.origin) return
      if (e.data?.type === 'zeina-refresh') reloadContent()
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [reloadContent])

  const map = useMemo(() => {
    const m = {}
    for (const r of content.data || []) m[r.key] = r
    return m
  }, [content.data])

  // c('hero.title') returns the admin override for the current language, or the built-in default
  const c = useCallback((key) => {
    const o = map[key]?.[`value_${lang}`]
    if (o && o.trim()) return o
    return CONTENT[key]?.[lang] ?? ''
  }, [map, lang])

  const value = useMemo(() => ({
    settings: settings.data || {},
    categories: categories.data || [],
    rates: (rates.data || []).filter((r) => r.enabled),
    allRates: rates.data || [],
    ready: !settings.loading && !categories.loading && !rates.loading,
    c,
    editing: EDIT_MODE,
  }), [settings.data, settings.loading, categories.data, categories.loading, rates.data, rates.loading, c])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShop() {
  return useContext(Ctx)
}
