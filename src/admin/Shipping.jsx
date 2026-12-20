import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useQuery } from '../lib/data'
import { ErrorState, Loading } from '../components/ui'
import { useA } from './adminLang'

async function load() {
  const [r, s] = await Promise.all([
    supabase.from('shipping_rates').select('*').order('sort'),
    supabase.from('settings').select('free_shipping_over').eq('id', 1).maybeSingle(),
  ])
  if (r.error) throw r.error
  if (s.error) throw s.error
  return { rates: r.data, free: s.data?.free_shipping_over ?? null }
}

function Editor({ initial, onSaved }) {
  const { a, lang } = useA()
  const [rows, setRows] = useState(() => initial.rates.map((r) => ({ ...r, fee: String(r.fee) })))
  const [free, setFree] = useState(initial.free == null ? '' : String(initial.free))
  const [all, setAll] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  useEffect(() => { setRows(initial.rates.map((r) => ({ ...r, fee: String(r.fee) }))); setFree(initial.free == null ? '' : String(initial.free)) }, [initial])

  const dirty = (r) => {
    const o = initial.rates.find((x) => x.name_ar === r.name_ar)
    return !o || String(o.fee) !== r.fee || o.enabled !== r.enabled
  }
  const freeDirty = String(initial.free ?? '') !== free
  const nDirty = rows.filter(dirty).length + (freeDirty ? 1 : 0)

  const patch = (name, p) => setRows((l) => l.map((r) => (r.name_ar === name ? { ...r, ...p } : r)))

  const applyAll = () => {
    const v = Number(all)
    if (all === '' || !(v >= 0)) return
    setRows((l) => l.map((r) => ({ ...r, fee: String(v) })))
  }

  const save = async () => {
    setMsg({ type: '', text: '' })
    for (const r of rows) if (r.fee === '' || !(Number(r.fee) >= 0)) return setMsg({ type: 'err', text: a('needPrice') })
    const freeVal = free === '' ? null : Number(free)
    if (freeVal !== null && !(freeVal >= 0)) return setMsg({ type: 'err', text: a('needPrice') })
    setBusy(true)
    let failed = false
    for (const r of rows.filter(dirty)) {
      const { error } = await supabase.from('shipping_rates').update({ fee: Number(r.fee), enabled: r.enabled }).eq('name_ar', r.name_ar)
      if (error) failed = true
    }
    if (freeDirty) {
      const { error } = await supabase.from('settings').update({ free_shipping_over: freeVal }).eq('id', 1)
      if (error) failed = true
    }
    setBusy(false)
    setMsg(failed ? { type: 'err', text: a('failed') } : { type: 'ok', text: a('saved') })
    onSaved()
  }

  return (
    <div className="stack">
      <div>
        <h2>{a('shipTitle')}</h2>
        <p className="muted">{a('shipHelp')}</p>
      </div>

      <div className="card two">
        <label className="field"><span>{a('freeOver')}</span>
          <input type="number" min="0" step="1" inputMode="decimal" value={free} onChange={(e) => setFree(e.target.value)} />
          <small className="hint">{a('freeOverHelp')}</small>
        </label>
        <div className="field"><span>{a('applyAll')}</span>
          <div className="inline-row">
            <input type="number" min="0" step="1" inputMode="decimal" value={all} onChange={(e) => setAll(e.target.value)} placeholder={a('applyAllHelp')} aria-label={a('applyAllHelp')} />
            <button type="button" className="btn btn-tonal" onClick={applyAll} disabled={all === ''}>{a('applyAll')}</button>
          </div>
        </div>
      </div>

      <ul className="rates">
        {rows.map((r) => (
          <li key={r.name_ar} className={`rate ${dirty(r) ? 'dirty' : ''} ${r.enabled ? '' : 'off'}`}>
            <label className="switch-row">
              <input type="checkbox" checked={r.enabled} onChange={(e) => patch(r.name_ar, { enabled: e.target.checked })} aria-label={`${a('enabled')}: ${r.name_ar}`} />
              <span>{lang === 'ar' ? r.name_ar : r.name_en}</span>
            </label>
            <input className="fee" type="number" min="0" step="1" inputMode="decimal" value={r.fee} onChange={(e) => patch(r.name_ar, { fee: e.target.value })} aria-label={`${a('fee')}: ${r.name_ar}`} disabled={!r.enabled} />
          </li>
        ))}
      </ul>

      <div className="savebar">
        {nDirty > 0 && <span className="muted">{a('unsaved')}: {nDirty}</span>}
        {msg.text && <span className={`hint ${msg.type === 'err' ? 'bad' : ''}`} role="status">{msg.text}</span>}
        <button className="btn btn-filled" onClick={save} disabled={busy || nDirty === 0}>{busy ? a('saving') : a('saveAll')}</button>
      </div>
    </div>
  )
}

export default function Shipping() {
  const q = useQuery(load, [])
  if (q.loading && !q.data) return <Loading />
  if (q.error) return <ErrorState onRetry={q.reload} />
  return <Editor initial={q.data} onSaved={q.reload} />
}

