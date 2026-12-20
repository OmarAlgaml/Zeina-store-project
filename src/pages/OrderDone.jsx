import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useCart } from '../lib/cart'
import { CODE_RE } from '../lib/data'
import { Icon, useDocTitle } from '../components/ui'
import { LAST_ORDER_KEY } from './Checkout'

function readLast() {
  try {
    const o = JSON.parse(sessionStorage.getItem(LAST_ORDER_KEY) || 'null')
    return o && CODE_RE.test(o.code) ? o : null
  } catch {
    return null
  }
}

export default function OrderDone() {
  const { t, pick, money } = useLang()
  const { clear } = useCart()
  const loc = useLocation()
  const order = useMemo(readLast, [])
  const code = order?.code || (CODE_RE.test(loc.state?.code || '') ? loc.state.code : null)
  const [copied, setCopied] = useState(false)
  useDocTitle(t('doneTitle'))

  // The order is saved. Empty the cart here, after this page is on screen.
  useEffect(() => { if (code) clear() }, [code, clear])

  if (!code) return <Navigate to="/" replace />

  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ }
  }

  return (
    <div className="wrap page narrow">
      <div className="done card">
        <Icon name="check_circle" className="done-icon" />
        <h1>{t('doneTitle')}</h1>
        <p>{t('doneText')}</p>

        <div className="code-box">
          <span>{t('orderCode')}</span>
          <strong dir="ltr" className="code">{code}</strong>
          <button className="btn btn-tonal" onClick={copy}><Icon name={copied ? 'check' : 'content_copy'} /> {copied ? t('copied') : t('copy')}</button>
        </div>
        <p className="hint">{t('keepCode')}</p>

        {order && (
          <div className="done-sum">
            <ul className="mini">
              {order.items.map((i, n) => (
                <li key={n}><span className="mini-name">{pick(i, 'name')} × {i.quantity}</span><span>{money(i.price * i.quantity)}</span></li>
              ))}
            </ul>
            <dl className="sum">
              <div><dt>{t('subtotal')}</dt><dd>{money(order.subtotal)}</dd></div>
              <div><dt>{t('shipping')}</dt><dd>{order.shipping ? money(order.shipping) : t('free')}</dd></div>
              <div className="sum-total"><dt>{t('payOnDelivery')}</dt><dd>{money(order.total)}</dd></div>
            </dl>
          </div>
        )}

        <div className="done-actions">
          <Link to={`/track?code=${code}`} className="btn btn-filled">{t('trackOrder')}</Link>
          <Link to="/shop" className="btn btn-outlined">{t('continueShopping')}</Link>
        </div>
      </div>
    </div>
  )
}
