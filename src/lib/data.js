import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, SUPABASE_HOST } from './supabase'

export const PRODUCT_FIELDS =
  'id,slug,category_id,name_ar,name_en,description_ar,description_en,price,compare_at_price,stock,is_active,images,created_at'

// Only show images that live on our own storage. Anything else is ignored.
export function safeImage(url) {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && u.host === SUPABASE_HOST ? u.href : null
  } catch {
    return null
  }
}

export function firstImage(p) {
  for (const i of p?.images || []) {
    const s = safeImage(i)
    if (s) return s
  }
  return null
}

export function useQuery(fn, deps = []) {
  const [state, setState] = useState({ loading: true, error: null, data: null })
  const [tick, setTick] = useState(0)
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    let live = true
    setState((s) => ({ ...s, loading: true, error: null }))
    Promise.resolve()
      .then(() => ref.current())
      .then((data) => live && setState({ loading: false, error: null, data }))
      .catch((error) => live && setState({ loading: false, error, data: null }))
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  const reload = useCallback(() => setTick((n) => n + 1), [])
  return { ...state, reload }
}

async function unwrap(p) {
  const { data, error } = await p
  if (error) throw error
  return data
}

export const api = {
  categories: () => unwrap(supabase.from('categories').select('*').order('sort').order('created_at')),
  settings: () => unwrap(supabase.from('settings').select('*').eq('id', 1).maybeSingle()),
  rates: () => unwrap(supabase.from('shipping_rates').select('*').order('sort')),
  // The live site settings: the newest published snapshot (drafts are never readable by shoppers)
  site: () => unwrap(supabase.from('site_versions').select('snapshot,created_at').eq('kind', 'publish').order('id', { ascending: false }).limit(1).maybeSingle()),
  products: ({ categoryId, q, limit } = {}) => {
    let query = supabase.from('products').select(PRODUCT_FIELDS).eq('is_active', true).order('created_at', { ascending: false })
    if (categoryId) query = query.eq('category_id', categoryId)
    if (q) {
      const s = q.replace(/[%,()_*\\]/g, ' ').trim().slice(0, 40)
      if (s) query = query.or(`name_ar.ilike.%${s}%,name_en.ilike.%${s}%`)
    }
    if (limit) query = query.limit(limit)
    return unwrap(query)
  },
  product: (slug) => unwrap(supabase.from('products').select(PRODUCT_FIELDS).eq('slug', slug).eq('is_active', true).maybeSingle()),
  productsByIds: (ids) => unwrap(supabase.from('products').select(PRODUCT_FIELDS).in('id', ids).eq('is_active', true)),
}

// Shipping for a governorate. Mirrors the rules enforced by the place_order database function.
export function shippingFor(rates, city, subtotal, freeOver) {
  const rate = (rates || []).find((r) => r.name_ar === city && r.enabled)
  if (!rate) return { available: false, fee: 0, free: false }
  const free = freeOver != null && Number(freeOver) > 0 && subtotal >= Number(freeOver)
  return { available: true, fee: free ? 0 : Number(rate.fee), free }
}

export function toLatinDigits(s) {
  return String(s ?? '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9]/g, '')
}

export const PHONE_RE = /^01[0125][0-9]{8}$/
export const CODE_RE = /^ZN-[A-Z0-9]{8}$/
