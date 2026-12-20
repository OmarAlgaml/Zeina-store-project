import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase, IMAGE_BUCKET } from '../lib/supabase'
import { PRODUCT_FIELDS, safeImage, useQuery } from '../lib/data'
import { ErrorState, Icon, Loading } from '../components/ui'
import { useA } from './adminLang'

const SLUG_RE = /^[a-z0-9-]{1,80}$/
const MIME = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)

async function loadAll() {
  const [p, c] = await Promise.all([
    supabase.from('products').select(PRODUCT_FIELDS).order('created_at', { ascending: false }),
    supabase.from('categories').select('*').order('sort').order('created_at'),
  ])
  if (p.error) throw p.error
  if (c.error) throw c.error
  return { products: p.data, categories: c.data }
}

/* ---------- Product form ---------- */
function ProductForm({ product, categories, onDone }) {
  const { a } = useA()
  const isNew = !product
  const [f, setF] = useState({
    slug: product?.slug || '', name_ar: product?.name_ar || '', name_en: product?.name_en || '',
    description_ar: product?.description_ar || '', description_en: product?.description_en || '',
    price: product?.price ?? '', compare_at_price: product?.compare_at_price ?? '', stock: product?.stock ?? 0,
    category_id: product?.category_id || '', is_active: product?.is_active ?? true,
  })
  const [images, setImages] = useState(product?.images || [])
  const [busy, setBusy] = useState(false)
  const [up, setUp] = useState(false)
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const upload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!MIME[file.type] || file.size > 3 * 1024 * 1024) return setMsg(a('imgBad'))
    setUp(true); setMsg('')
    const path = `${crypto.randomUUID()}.${MIME[file.type]}`
    const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, { contentType: file.type, upsert: false })
    setUp(false)
    if (error) return setMsg(a('failed'))
    const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path)
    setImages((l) => [...l, data.publicUrl])
  }

  const save = async (e) => {
    e.preventDefault()
    setMsg('')
    const price = Number(f.price)
    const stock = Number(f.stock)
    const compare = f.compare_at_price === '' ? null : Number(f.compare_at_price)
    const slug = (f.slug || slugify(f.name_en)).trim()
    if (!f.name_ar.trim() || !f.name_en.trim()) return setMsg(a('needNames'))
    if (!(price >= 0) || f.price === '') return setMsg(a('needPrice'))
    if (compare !== null && !(compare >= 0)) return setMsg(a('needPrice'))
    if (!Number.isInteger(stock) || stock < 0) return setMsg(a('needStock'))
    if (!SLUG_RE.test(slug)) return setMsg(a('slugBad'))
    const row = {
      slug, name_ar: f.name_ar.trim(), name_en: f.name_en.trim(),
      description_ar: f.description_ar.trim(), description_en: f.description_en.trim(),
      price, compare_at_price: compare, stock, category_id: f.category_id || null, is_active: f.is_active,
      images: images.filter((i) => safeImage(i)),
    }
    setBusy(true)
    const res = isNew ? await supabase.from('products').insert(row) : await supabase.from('products').update(row).eq('id', product.id)
    setBusy(false)
    if (res.error) return setMsg(res.error.code === '23505' ? a('slugTaken') : a('failed'))
    onDone(true)
  }

  const remove = async () => {
    if (!window.confirm(a('confirmDelete'))) return
    setBusy(true)
    const { error } = await supabase.from('products').delete().eq('id', product.id)
    setBusy(false)
    if (error) return setMsg(a('deleteBlocked'))
    onDone(true)
  }

  return (
    <form className="card form pform" onSubmit={save} noValidate>
      <div className="row-between">
        <h2>{isNew ? a('newProduct') : f.name_ar}</h2>
        <button type="button" className="icon-btn" onClick={() => onDone(false)} aria-label={a('close')}><Icon name="close" /></button>
      </div>

      <div className="two">
        <label className="field"><span>{a('nameAr')}</span><input value={f.name_ar} onChange={set('name_ar')} maxLength={120} /></label>
        <label className="field"><span>{a('nameEn')}</span><input value={f.name_en} onChange={set('name_en')} maxLength={120} dir="ltr" /></label>
      </div>
      <div className="two">
        <label className="field"><span>{a('descAr')}</span><textarea value={f.description_ar} onChange={set('description_ar')} rows={3} maxLength={2000} /></label>
        <label className="field"><span>{a('descEn')}</span><textarea value={f.description_en} onChange={set('description_en')} rows={3} maxLength={2000} dir="ltr" /></label>
      </div>
      <div className="three">
        <label className="field"><span>{a('price')}</span><input type="number" min="0" step="1" inputMode="decimal" value={f.price} onChange={set('price')} /></label>
        <label className="field"><span>{a('compareAt')}</span><input type="number" min="0" step="1" inputMode="decimal" value={f.compare_at_price} onChange={set('compare_at_price')} /></label>
        <label className="field"><span>{a('stock')}</span><input type="number" min="0" step="1" inputMode="numeric" value={f.stock} onChange={set('stock')} /></label>
      </div>
      <div className="two">
        <label className="field"><span>{a('category')}</span>
          <select value={f.category_id} onChange={set('category_id')}>
            <option value="">{a('noCategory')}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ar} / {c.name_en}</option>)}
          </select>
        </label>
        <label className="field"><span>{a('slug')}</span><input value={f.slug} onChange={set('slug')} placeholder={slugify(f.name_en)} dir="ltr" maxLength={80} /></label>
      </div>

      <label className="switch-row">
        <input type="checkbox" checked={f.is_active} onChange={(e) => setF((s) => ({ ...s, is_active: e.target.checked }))} />
        <span>{f.is_active ? a('active') : a('hidden')}</span>
      </label>

      <div className="field">
        <span>{a('images')}</span>
        <ul className="img-list">
          {images.map((src, i) => (
            <li key={src}>
              <img src={safeImage(src) || ''} alt="" />
              <div className="img-actions">
                {i > 0 && <button type="button" className="btn btn-tonal sm" onClick={() => setImages((l) => [src, ...l.filter((x) => x !== src)])}>{a('makeMain')}</button>}
                <button type="button" className="btn btn-text sm danger" onClick={() => setImages((l) => l.filter((x) => x !== src))}>{a('removeImage')}</button>
              </div>
            </li>
          ))}
        </ul>
        <label className="btn btn-outlined upload">
          <Icon name="upload" /> {up ? a('uploading') : a('upload')}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={up} hidden />
        </label>
        <small className="hint">{a('imgRules')}</small>
      </div>

      {msg && <p className="notice err" role="alert"><Icon name="error" /> {msg}</p>}
      <div className="form-actions">
        <button className="btn btn-filled" disabled={busy || up}>{busy ? a('saving') : a('save')}</button>
        <button type="button" className="btn btn-outlined" onClick={() => onDone(false)}>{a('cancel')}</button>
        {!isNew && <button type="button" className="btn btn-text danger" onClick={remove} disabled={busy}><Icon name="delete" /> {a('delete')}</button>}
      </div>
    </form>
  )
}

/* ---------- Products list ---------- */
function Products({ data, reload }) {
  const { a, lang } = useA()
  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState(null) // 'new' | product
  const slug = params.get('edit')
  const fromUrl = slug ? data.products.find((p) => p.slug === slug) : null
  const current = editing || fromUrl

  const close = (changed) => {
    setEditing(null)
    if (slug) { const n = new URLSearchParams(params); n.delete('edit'); setParams(n, { replace: true }) }
    if (changed) reload()
  }
  const catName = (id) => { const c = data.categories.find((x) => x.id === id); return c ? (lang === 'ar' ? c.name_ar : c.name_en) : '' }

  if (current) return <ProductForm key={current === 'new' ? 'new' : current.id} product={current === 'new' ? null : current} categories={data.categories} onDone={close} />

  return (
    <div className="stack">
      <div className="row-between">
        <h2>{a('products')}</h2>
        <button className="btn btn-filled sm" onClick={() => setEditing('new')}><Icon name="add" /> {a('newProduct')}</button>
      </div>
      {data.products.length === 0 ? <p className="muted center">{a('noProducts')}</p> : (
        <ul className="plist">
          {data.products.map((p) => (
            <li key={p.id}>
              <button className="prow" onClick={() => setEditing(p)}>
                <span className="thumb">{safeImage(p.images?.[0]) ? <img src={safeImage(p.images[0])} alt="" loading="lazy" /> : <Icon name="diamond" />}</span>
                <span className="prow-main">
                  <strong>{lang === 'ar' ? p.name_ar : p.name_en}</strong>
                  <small className="muted">{catName(p.category_id)}{p.is_active ? '' : ` · ${a('hidden')}`}</small>
                </span>
                <span className="prow-meta"><strong>{p.price}</strong><small className={p.stock <= 3 ? 'low' : 'muted'}>{a('stock')}: {p.stock}</small></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ---------- Categories (inside Catalog) ---------- */
function CategoryRow({ c, onSaved }) {
  const { a } = useA()
  const isNew = !c.id
  const [f, setF] = useState({ slug: c.slug || '', name_ar: c.name_ar || '', name_en: c.name_en || '', sort: c.sort ?? 0 })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    setMsg('')
    const slug = (f.slug || slugify(f.name_en)).trim()
    if (!f.name_ar.trim() || !f.name_en.trim()) return setMsg(a('needNames'))
    if (!/^[a-z0-9-]{1,60}$/.test(slug)) return setMsg(a('slugBad'))
    const row = { slug, name_ar: f.name_ar.trim(), name_en: f.name_en.trim(), sort: Number.parseInt(f.sort, 10) || 0 }
    setBusy(true)
    const res = isNew ? await supabase.from('categories').insert(row) : await supabase.from('categories').update(row).eq('id', c.id)
    setBusy(false)
    if (res.error) return setMsg(res.error.code === '23505' ? a('slugTaken') : a('failed'))
    if (isNew) setF({ slug: '', name_ar: '', name_en: '', sort: 0 })
    setMsg(a('saved'))
    onSaved()
  }

  const del = async () => {
    if (!window.confirm(a('confirmDelete'))) return
    setBusy(true)
    const { error } = await supabase.from('categories').delete().eq('id', c.id)
    setBusy(false)
    if (error) return setMsg(a('deleteBlocked'))
    onSaved()
  }

  return (
    <form className={`card crow ${isNew ? 'new' : ''}`} onSubmit={save} noValidate>
      <label className="field"><span>{a('nameAr')}</span><input value={f.name_ar} onChange={set('name_ar')} maxLength={80} /></label>
      <label className="field"><span>{a('nameEn')}</span><input value={f.name_en} onChange={set('name_en')} maxLength={80} dir="ltr" /></label>
      <label className="field"><span>{a('slug')}</span><input value={f.slug} onChange={set('slug')} placeholder={slugify(f.name_en)} maxLength={60} dir="ltr" /></label>
      <label className="field sm"><span>{a('sort')}</span><input type="number" value={f.sort} onChange={set('sort')} inputMode="numeric" /></label>
      <div className="form-actions">
        <button className="btn btn-filled sm" disabled={busy}>{isNew ? a('add') : a('save')}</button>
        {!isNew && <button type="button" className="btn btn-text sm danger" onClick={del} disabled={busy}><Icon name="delete" /> {a('delete')}</button>}
      </div>
      {msg && <p className={`hint ${msg === a('saved') ? '' : 'bad'}`} role="status">{msg}</p>}
    </form>
  )
}

function Categories({ data, reload }) {
  const { a } = useA()
  return (
    <div className="stack">
      <h2>{a('categories')}</h2>
      <CategoryRow c={{}} onSaved={reload} />
      {data.categories.length === 0 && <p className="muted center">{a('noCategories')}</p>}
      {data.categories.map((c) => <CategoryRow key={c.id + c.name_ar + c.name_en + c.slug + c.sort} c={c} onSaved={reload} />)}
    </div>
  )
}

export default function Catalog() {
  const { a } = useA()
  const [params, setParams] = useSearchParams()
  const q = useQuery(loadAll, [])
  const tab = params.get('tab') === 'categories' ? 'categories' : 'products'
  const go = (t) => { const n = new URLSearchParams(); if (t === 'categories') n.set('tab', t); setParams(n, { replace: true }) }

  if (q.loading) return <Loading />
  if (q.error) return <ErrorState onRetry={q.reload} />

  return (
    <div className="stack">
      <div className="seg" role="tablist">
        <button role="tab" aria-selected={tab === 'products'} className={tab === 'products' ? 'on' : ''} onClick={() => go('products')}>{a('products')}</button>
        <button role="tab" aria-selected={tab === 'categories'} className={tab === 'categories' ? 'on' : ''} onClick={() => go('categories')}>{a('categories')}</button>
      </div>
      {tab === 'products' ? <Products data={q.data} reload={q.reload} /> : <Categories data={q.data} reload={q.reload} />}
    </div>
  )
}
