import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { STR } from './strings'

const Ctx = createContext(null)
const KEY = 'lang'

function initialLang() {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'ar' || v === 'en') return v
  } catch { /* storage unavailable */ }
  return 'ar'
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem(KEY, lang) } catch { /* storage unavailable */ }
  }, [lang])

  const t = useCallback((k, vars) => {
    let s = STR[lang][k] ?? STR.ar[k] ?? k
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, b)
    return s
  }, [lang])

  // pick(row, 'name') returns row.name_ar or row.name_en depending on the language
  const pick = useCallback((o, base) => (o?.[`${base}_${lang}`] || o?.[`${base}_ar`] || ''), [lang])

  const nf = useMemo(() => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', { maximumFractionDigits: 2 }), [lang])
  const money = useCallback((n) => `${nf.format(Number(n) || 0)} ${STR[lang].currency}`, [nf, lang])
  const date = useCallback((d) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo',
  }).format(new Date(d)), [lang])

  const value = useMemo(() => ({ lang, setLang, t, pick, money, date, isAr: lang === 'ar' }), [lang, t, pick, money, date])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLang() {
  return useContext(Ctx)
}
