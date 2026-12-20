import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useQuery } from '../lib/data'
import { CONTENT, CONTENT_KEYS } from '../content/defaults'
import { ErrorState, Icon, Loading } from '../components/ui'
import { useA } from './adminLang'

const PAGES = [['/', 'pHome'], ['/shop', 'pShop'], ['/about', 'pAbout'], ['/shipping', 'pShip']]

async function loadContent() {
  const { data, error } = await supabase.from('site_content').select('*')
  if (error) throw error
  return Object.fromEntries(data.map((r) => [r.key, r]))
}

function TextPanel({ k, saved, onSaved, onClear }) {
  const { a, lang } = useA()
  const def = CONTENT[k]
  const [ar, setAr] = useState(saved?.value_ar || def.ar)
  const [en, setEn] = useState(saved?.value_en || def.en)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })
  const rows = def.long ? 5 : 2

  const save = async (e) => {
    e.preventDefault()
    setMsg({ type: '', text: '' })
    if (!ar.trim() || !en.trim()) return setMsg({ type: 'err', text: a('needNames') })
    setBusy(true)
    const { error } = await supabase.from('site_content').upsert({ key: k, value_ar: ar.trim(), value_en: en.trim() }, { onConflict: 'key' })
    setBusy(false)
    if (error) return setMsg({ type: 'err', text: a('failed') })
    setMsg({ type: 'ok', text: a('saved') })
    onSaved()
  }

  const reset = async () => {
    setBusy(true)
    const { error } = await supabase.from('site_content').delete().eq('key', k)
    setBusy(false)
    if (error) return setMsg({ type: 'err', text: a('failed') })
    setAr(def.ar); setEn(def.en)
    setMsg({ type: 'ok', text: a('resetDone') })
    onSaved()
  }

  return (
    <form className="card form" onSubmit={save} noValidate>
      <div className="row-between">
        <h3>{def.l[lang === 'ar' ? 0 : 1]}</h3>
        <button type="button" className="icon-btn" onClick={onClear} aria-label={a('close')}><Icon name="close" /></button>
      </div>
      <label className="field"><span>{a('textAr')}</span>
        <textarea value={ar} onChange={(e) => setAr(e.target.value)} rows={rows} maxLength={600} dir="rtl" />
      </label>
      <label className="field"><span>{a('textEn')}</span>
        <textarea value={en} onChange={(e) => setEn(e.target.value)} rows={rows} maxLength={600} dir="ltr" />
      </label>
      <small className="hint">{a('maxChars')}</small>
      {msg.text && <p className={`notice ${msg.type}`} role="status"><Icon name={msg.type === 'ok' ? 'check_circle' : 'error'} /> {msg.text}</p>}
      <div className="form-actions">
        <button className="btn btn-filled" disabled={busy}>{busy ? a('saving') : a('save')}</button>
        {saved && <button type="button" className="btn btn-text" onClick={reset} disabled={busy}>{a('resetDefault')}</button>}
      </div>
    </form>
  )
}

export default function SiteEditor() {
  const { a, lang } = useA()
  const nav = useNavigate()
  const q = useQuery(loadContent, [])
  const frame = useRef(null)
  const [page, setPage] = useState('/')
  const [device, setDevice] = useState('phone')
  const [key, setKey] = useState('')
  const [nonce, setNonce] = useState(0)

  const refreshPreview = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'zeina-refresh' }, window.location.origin)
  }, [])

  // Messages from the preview: a text was clicked, or a product was clicked
  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      const d = e.data
      if (d?.type === 'zeina-edit' && CONTENT[d.key]) setKey(d.key)
      if (d?.type === 'zeina-edit-product' && typeof d.slug === 'string') nav(`/admin/catalog?edit=${encodeURIComponent(d.slug)}`)
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [nav])

  const options = useMemo(() => CONTENT_KEYS.map((k) => [k, CONTENT[k].l[lang === 'ar' ? 0 : 1]]), [lang])

  if (q.loading && !q.data) return <Loading />
  if (q.error) return <ErrorState onRetry={q.reload} />

  const onSaved = () => { q.reload(); refreshPreview() }

  return (
    <div className="stack">
      <div>
        <h2>{a('siteTitle')}</h2>
        <p className="muted">{a('siteHelp')}</p>
      </div>

      <div className="site-grid">
        <section className="preview-col" aria-label={a('site')}>
          <div className="preview-bar">
            <label className="field inline">
              <span>{a('page')}</span>
              <select value={page} onChange={(e) => setPage(e.target.value)}>
                {PAGES.map(([p, l]) => <option key={p} value={p}>{a(l)}</option>)}
              </select>
            </label>
            <div className="seg sm" role="group">
              <button className={device === 'phone' ? 'on' : ''} onClick={() => setDevice('phone')}><Icon name="smartphone" /> {a('phone_')}</button>
              <button className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')}><Icon name="desktop_windows" /> {a('desktop')}</button>
            </div>
            <button className="btn btn-text sm" onClick={() => setNonce((n) => n + 1)}><Icon name="refresh" /> <span className="hide-sm">{a('refresh')}</span></button>
          </div>
          <div className={`frame-wrap ${device}`}>
            <iframe key={nonce} ref={frame} name="zeina-preview" title={a('site')} src={page} />
          </div>
        </section>

        <aside className="edit-col">
          {key ? (
            <TextPanel key={key + (q.data[key]?.updated_at || '')} k={key} saved={q.data[key]} onSaved={onSaved} onClear={() => setKey('')} />
          ) : (
            <div className="card form">
              <p className="muted">{a('pickText')}</p>
              <label className="field"><span>{a('orPick')}</span>
                <select value="" onChange={(e) => setKey(e.target.value)}>
                  <option value="" disabled>-</option>
                  {options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
            </div>
          )}
          {key && (
            <label className="field"><span>{a('orPick')}</span>
              <select value={key} onChange={(e) => setKey(e.target.value)}>
                {options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </label>
          )}
        </aside>
      </div>
    </div>
  )
}
