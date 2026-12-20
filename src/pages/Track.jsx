import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { CODE_RE, PHONE_RE, toLatinDigits } from '../lib/data'
import { Icon, PageTitle, useDocTitle } from '../components/ui'
import OrderTimeline from '../components/OrderTimeline'

export default function Track() {
  const { t, pick, money, date } = useLang()
  const [params] = useSearchParams()
  const [code, setCode] = useState((params.get('code') || '').toUpperCase().slice(0, 11))
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [order, setOrder] = useState(null)
  useDocTitle(t('track'))

  const submit = async (e) => {
    e.preventDefault()
    setMsg(''); setOrder(null)
    const c = code.trim().toUpperCase()
    const p = toLatinDigits(phone)
    if (!CODE_RE.test(c) || !PHONE_RE.test(p)) { setMsg(t('trackNotFound')); return }
    setBusy(true)
    const { data, error } = await supabase.rpc('track_order', { p_code: c, p_phone: p })
    setBusy(false)
    if (error || !data) { setMsg(t('trackNotFound')); return }
    setOrder(data)
  }

  return (
    <div className="wrap page narrow">
      <PageTitle sub={t('trackText')}>{t('trackTitle')}</PageTitle>
      <form className="card form" onSubmit={submit} noValidate>
        <label className="field">
          <span>{t('orderCode')}</span>
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} dir="ltr" placeholder="ZN-XXXXXXXX" maxLength={11} autoCapitalize="characters" autoComplete="off" />
        </label>
        <label className="field">
          <span>{t('fPhone')}</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" dir="ltr" placeholder="01012345678" maxLength={14} autoComplete="tel" />
        </label>
        {msg && <p className="notice err" role="alert"><Icon name="error" /> {msg}</p>}
        <button className="btn btn-filled btn-lg block" disabled={busy}>{busy ? t('checking') : t('trackBtn')}</button>
      </form>

      {order && (
        <div className="card result">
          <div className="result-head">
            <div><span className="muted">{t('orderCode')}</span><strong dir="ltr" className="code">{order.code}</strong></div>
            <div><span className="muted">{t('placedOn')}</span><strong>{date(order.created_at)}</strong></div>
          </div>
          <OrderTimeline status={order.status} events={order.events} />
          <h2>{t('items')}</h2>
          <ul className="mini">
            {order.items.map((i, n) => <li key={n}><span className="mini-name">{pick(i, 'name')} × {i.quantity}</span><span>{money(i.unit_price * i.quantity)}</span></li>)}
          </ul>
          <dl className="sum">
            <div><dt>{t('subtotal')}</dt><dd>{money(order.subtotal)}</dd></div>
            <div><dt>{t('shipping')}</dt><dd>{Number(order.shipping) ? money(order.shipping) : t('free')}</dd></div>
            <div className="sum-total"><dt>{t('total')}</dt><dd>{money(order.total)}</dd></div>
          </dl>
        </div>
      )}
    </div>
  )
}
