import { useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useQuery } from '../lib/data'
import { ErrorState, Icon, Loading } from '../components/ui'
import { useA } from './adminLang'

const STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled']

async function load() {
  const [o, p] = await Promise.all([
    supabase.from('orders').select('*, order_items(name_ar,name_en,unit_price,quantity)').order('created_at', { ascending: false }).limit(300),
    supabase.from('products').select('id,name_ar,name_en,stock').lte('stock', 3).eq('is_active', true).order('stock'),
  ])
  if (o.error) throw o.error
  if (p.error) throw p.error
  return { orders: o.data, low: p.data }
}

function OrderCard({ o, onChanged }) {
  const { a, lang, money, date } = useA()
  const [open, setOpen] = useState(o.status === 'new')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const digits = (o.phone || '').replace(/\D/g, '')
  const wa = digits.startsWith('0') ? `20${digits.slice(1)}` : digits

  const change = async (status) => {
    if (status === o.status) return
    if (status === 'cancelled' && !window.confirm(a('cancelWarn'))) return
    setBusy(true); setErr('')
    const { error } = await supabase.rpc('set_order_status', { p_order_id: o.id, p_status: status })
    setBusy(false)
    if (error) setErr(a('statusFailed')); else onChanged()
  }

  return (
    <li className={`card ord st-${o.status}`}>
      <button className="ord-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="ord-code" dir="ltr">{o.code}</span>
        <span className={`pill-st st-${o.status}`}>{a(`s_${o.status}`)}</span>
        <span className="ord-name">{o.customer_name} · {o.city}</span>
        <strong>{money(o.total)}</strong>
        <Icon name={open ? 'expand_less' : 'expand_more'} />
      </button>
      {open && (
        <div className="ord-body">
          <p className="muted">{date(o.created_at)}</p>
          <dl className="kv">
            <div><dt>{a('customer')}</dt><dd>{o.customer_name}</dd></div>
            <div><dt>{a('phone')}</dt><dd dir="ltr">{o.phone}</dd></div>
            <div><dt>{a('address')}</dt><dd>{o.city}، {o.address}</dd></div>
            {o.notes && <div><dt>{a('notes')}</dt><dd>{o.notes}</dd></div>}
          </dl>
          <ul className="mini">
            {o.order_items.map((i, n) => (
              <li key={n}><span className="mini-name">{(lang === 'ar' ? i.name_ar : i.name_en)} × {i.quantity}</span><span>{money(i.unit_price * i.quantity)}</span></li>
            ))}
          </ul>
          <dl className="sum">
            <div><dt>{a('subtotal')}</dt><dd>{money(o.subtotal)}</dd></div>
            <div><dt>{a('shippingFee')}</dt><dd>{money(o.shipping)}</dd></div>
            <div className="sum-total"><dt>{a('total')}</dt><dd>{money(o.total)}</dd></div>
          </dl>
          <div className="ord-actions">
            <label className="field inline">
              <span>{a('status')}</span>
              <select value={o.status} onChange={(e) => change(e.target.value)} disabled={busy || o.status === 'cancelled'}>
                {STATUSES.map((s) => <option key={s} value={s}>{a(`s_${s}`)}</option>)}
              </select>
            </label>
            <a className="btn btn-tonal sm" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><Icon name="chat" /> {a('whatsappCustomer')}</a>
            <a className="btn btn-outlined sm" href={`tel:${o.phone}`}><Icon name="call" /> {a('call')}</a>
          </div>
          {err && <p className="notice err" role="alert"><Icon name="error" /> {err}</p>}
        </div>
      )}
    </li>
  )
}

export default function Orders() {
  const { a, lang } = useA()
  const q = useQuery(load, [])
  const [filter, setFilter] = useState('all')
  const [text, setText] = useState('')

  const counts = useMemo(() => {
    const c = {}
    for (const o of q.data?.orders || []) c[o.status] = (c[o.status] || 0) + 1
    return c
  }, [q.data])

  const list = useMemo(() => {
    const s = text.trim().toLowerCase()
    return (q.data?.orders || []).filter((o) =>
      (filter === 'all' || o.status === filter) &&
      (!s || o.code.toLowerCase().includes(s) || o.customer_name.toLowerCase().includes(s) || o.phone.includes(s)))
  }, [q.data, filter, text])

  if (q.loading) return <Loading />
  if (q.error) return <ErrorState onRetry={q.reload} />

  return (
    <div className="stack">
      <div className="stats">
        {['new', 'confirmed', 'shipped', 'delivered'].map((s) => (
          <button key={s} className={`stat ${filter === s ? 'on' : ''}`} onClick={() => setFilter(filter === s ? 'all' : s)}>
            <strong>{counts[s] || 0}</strong><span>{a(`s_${s}`)}</span>
          </button>
        ))}
      </div>

      {q.data.low.length > 0 && (
        <div className="notice err low">
          <Icon name="warning" />
          <div><strong>{a('lowStock')}:</strong> {q.data.low.map((p) => `${lang === 'ar' ? p.name_ar : p.name_en} (${p.stock})`).join('، ')}</div>
        </div>
      )}

      <div className="toolbar-adm">
        <label className="search"><Icon name="search" />
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={a('searchOrders')} />
        </label>
        <div className="chips">
          {['all', ...STATUSES].map((s) => (
            <button key={s} className={`chip ${filter === s ? 'on' : ''}`} onClick={() => setFilter(s)}>{s === 'all' ? a('all') : a(`s_${s}`)}</button>
          ))}
        </div>
      </div>

      {list.length === 0 ? <p className="muted center">{a('noOrders')}</p> : (
        <ul className="stack">{list.map((o) => <OrderCard key={o.id} o={o} onChanged={q.reload} />)}</ul>
      )}
    </div>
  )
}
