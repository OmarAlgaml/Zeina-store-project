import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { PHONE_RE, shippingFor, toLatinDigits } from '../lib/data'
import { useShop } from '../lib/shop'
import { ErrorState, Icon, Loading, PageTitle, ProductImage, useDocTitle } from '../components/ui'
import { useCartDetails } from './Cart'

export const LAST_ORDER_KEY = 'zeina_last_order'

export default function Checkout() {
  const { t, pick, money, lang } = useLang()
  const { rates, settings, ready } = useShop()
  const d = useCartDetails()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', phone: '', city: '', address: '', notes: '' })
  const [errs, setErrs] = useState({})
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')
  useDocTitle(t('checkout'))

  if (d.loading || !ready) return <Loading />
  if (d.error) return <ErrorState onRetry={d.reload} />
  if (!d.lines.length) return <Navigate to="/cart" replace />

  const ship = shippingFor(rates, f.city, d.subtotal, settings.free_shipping_over)
  const total = d.subtotal + ship.fee
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (f.name.trim().length < 2) e.name = t('errName')
    if (!PHONE_RE.test(toLatinDigits(f.phone))) e.phone = t('errPhone')
    if (!ship.available) e.city = t('errGov')
    if (f.address.trim().length < 5) e.address = t('errAddress')
    setErrs(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (busy) return
    setFormError('')
    if (!validate()) return
    setBusy(true)
    const phone = toLatinDigits(f.phone)
    const { data, error } = await supabase.rpc('place_order', {
      p_name: f.name.trim(),
      p_phone: phone,
      p_city: f.city,
      p_address: f.address.trim(),
      p_notes: f.notes.trim() || null,
      p_items: d.lines.map((l) => ({ product_id: l.product_id, quantity: l.quantity })),
    })
    if (error || !data) {
      setBusy(false)
      const m = error?.message || ''
      if (m.includes('out_of_stock')) setFormError(t('errOutOfStock'))
      else if (m.includes('product_unavailable')) setFormError(t('errUnavailable'))
      else if (m.includes('too_many_orders')) setFormError(t('errTooMany'))
      else if (m.includes('city_unavailable')) setFormError(t('errCity'))
      else setFormError(t('errOrder'))
      return
    }
    // Keep the confirmation data for the next page. The cart is cleared there, so this page never redirects first.
    try {
      sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify({
        code: data, phone, city: f.city, subtotal: d.subtotal, shipping: ship.fee, total,
        items: d.lines.map((l) => ({ name_ar: l.product.name_ar, name_en: l.product.name_en, quantity: l.quantity, price: l.product.price })),
      }))
    } catch { /* storage unavailable: the page falls back to the code in the URL state */ }
    nav('/order-done', { replace: true, state: { code: data } })
  }

  return (
    <div className="wrap page">
      <PageTitle>{t('checkout')}</PageTitle>
      <form className="checkout-grid" onSubmit={submit} noValidate>
        <div className="card form">
          <h2>{t('yourData')}</h2>

          <label className={`field ${errs.name ? 'bad' : ''}`}>
            <span>{t('fName')}</span>
            <input value={f.name} onChange={set('name')} autoComplete="name" maxLength={80} aria-invalid={!!errs.name} />
            {errs.name && <small role="alert">{errs.name}</small>}
          </label>

          <label className={`field ${errs.phone ? 'bad' : ''}`}>
            <span>{t('fPhone')}</span>
            <input value={f.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01012345678" maxLength={14} aria-invalid={!!errs.phone} />
            {errs.phone && <small role="alert">{errs.phone}</small>}
          </label>

          <label className={`field ${errs.city ? 'bad' : ''}`}>
            <span>{t('fGov')}</span>
            <select value={f.city} onChange={set('city')} aria-invalid={!!errs.city}>
              <option value="">{t('chooseGov')}</option>
              {rates.map((r) => <option key={r.name_ar} value={r.name_ar}>{pick(r, 'name')} ({money(r.fee)})</option>)}
            </select>
            {errs.city && <small role="alert">{errs.city}</small>}
          </label>

          <label className={`field ${errs.address ? 'bad' : ''}`}>
            <span>{t('fAddress')}</span>
            <textarea value={f.address} onChange={set('address')} rows={3} maxLength={300} autoComplete="street-address" placeholder={t('fAddressPh')} aria-invalid={!!errs.address} />
            {errs.address && <small role="alert">{errs.address}</small>}
          </label>

          <label className="field">
            <span>{t('fNotes')}</span>
            <textarea value={f.notes} onChange={set('notes')} rows={2} maxLength={500} />
          </label>

          <div className="pay">
            <Icon name="payments" />
            <div><strong>{t('cod')}</strong><p>{t('codText')}</p></div>
          </div>
        </div>

        <aside className="summary card">
          <h2>{t('orderSummary')}</h2>
          <ul className="mini">
            {d.lines.map((l) => (
              <li key={l.product_id}>
                <div className="mini-img"><ProductImage product={l.product} /><span className="mini-qty">{l.quantity}</span></div>
                <span className="mini-name">{pick(l.product, 'name')}</span>
                <span>{money(Number(l.product.price) * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="sum">
            <div><dt>{t('subtotal')}</dt><dd>{money(d.subtotal)}</dd></div>
            <div>
              <dt>{t('shipping')}</dt>
              <dd className={f.city ? '' : 'muted'}>{!f.city ? t('chooseGovFirst') : ship.free ? t('free') : money(ship.fee)}</dd>
            </div>
            <div className="sum-total"><dt>{t('total')}</dt><dd>{money(total)}</dd></div>
          </dl>
          {settings.free_shipping_over > 0 && (
            <p className="hint">{t('freeOver', { n: Number(settings.free_shipping_over).toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US') })}</p>
          )}
          {formError && <p className="notice err" role="alert"><Icon name="error" /> {formError}</p>}
          <button className="btn btn-filled btn-lg block" disabled={busy}>{busy ? t('placing') : t('placeOrder')}</button>
        </aside>
      </form>
    </div>
  )
}
