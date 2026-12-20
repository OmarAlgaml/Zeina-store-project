import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useQuery } from '../lib/data'
import { ErrorState, Loading } from '../components/ui'
import { useA } from './adminLang'

async function load() {
  const { data, error } = await supabase.from('settings').select('*').eq('id', 1).single()
  if (error) throw error
  return data
}

function Form({ initial, onSaved }) {
  const { a } = useA()
  const [f, setF] = useState({
    store_name_ar: initial.store_name_ar, store_name_en: initial.store_name_en,
    whatsapp: initial.whatsapp ?? '', instagram: initial.instagram ?? '',
  })
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    setMsg({ type: '', text: '' })
    const wa = String(f.whatsapp).replace(/\D/g, '')
    const ig = String(f.instagram).replace(/[^A-Za-z0-9._]/g, '')
    if (!f.store_name_ar.trim() || !f.store_name_en.trim()) return setMsg({ type: 'err', text: a('needNames') })
    setBusy(true)
    const { error } = await supabase.from('settings').update({
      store_name_ar: f.store_name_ar.trim(), store_name_en: f.store_name_en.trim(), whatsapp: wa || null, instagram: ig || null,
    }).eq('id', 1)
    setBusy(false)
    if (error) return setMsg({ type: 'err', text: a('failed') })
    setMsg({ type: 'ok', text: a('saved') })
    onSaved()
  }

  return (
    <form className="card form narrow-adm" onSubmit={save} noValidate>
      <label className="field"><span>{a('storeNameAr')}</span><input value={f.store_name_ar} onChange={set('store_name_ar')} maxLength={60} /></label>
      <label className="field"><span>{a('storeNameEn')}</span><input value={f.store_name_en} onChange={set('store_name_en')} maxLength={60} dir="ltr" /></label>
      <label className="field"><span>{a('whatsapp')}</span><input value={f.whatsapp} onChange={set('whatsapp')} inputMode="tel" dir="ltr" placeholder="201001234567" /></label>
      <label className="field"><span>{a('instagram')}</span><input value={f.instagram} onChange={set('instagram')} dir="ltr" /></label>
      {msg.text && <p className={`notice ${msg.type}`} role="status">{msg.text}</p>}
      <button className="btn btn-filled" disabled={busy}>{busy ? a('saving') : a('save')}</button>
    </form>
  )
}

export default function Settings() {
  const { a } = useA()
  const q = useQuery(load, [])
  if (q.loading && !q.data) return <Loading />
  if (q.error) return <ErrorState onRetry={q.reload} />
  return (
    <div className="stack">
      <h2>{a('storeSettings')}</h2>
      <Form initial={q.data} onSaved={q.reload} />
    </div>
  )
}
