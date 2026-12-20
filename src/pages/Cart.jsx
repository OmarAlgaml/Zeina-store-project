import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useCart } from '../lib/cart'
import { api, useQuery } from '../lib/data'
import { EmptyState, ErrorState, Icon, Loading, PageTitle, ProductImage, useDocTitle } from '../components/ui'

// Shared by Cart and Checkout: loads the live product data for the items in the cart.
export function useCartDetails() {
  const { items, removeMany } = useCart()
  const ids = useMemo(() => items.map((i) => i.product_id).sort().join(','), [items])
  const q = useQuery(() => (ids ? api.productsByIds(ids.split(',')) : Promise.resolve([])), [ids])

  const lines = useMemo(() => {
    if (!q.data) return []
    return items
      .map((i) => {
        const product = q.data.find((p) => p.id === i.product_id)
        return product ? { ...i, quantity: Math.min(i.quantity, Math.max(product.stock, 0)), product } : null
      })
      .filter((l) => l && l.quantity > 0)
  }, [q.data, items])

  // Drop items that no longer exist or were deactivated
  useEffect(() => {
    if (!q.data) return
    const gone = items.filter((i) => !q.data.some((p) => p.id === i.product_id)).map((i) => i.product_id)
    if (gone.length) removeMany(gone)
  }, [q.data, items, removeMany])

  const subtotal = lines.reduce((s, l) => s + Number(l.product.price) * l.quantity, 0)
  return { loading: q.loading, error: q.error, reload: q.reload, lines, subtotal }
}

export default function Cart() {
  const { t, pick, money } = useLang()
  const { setQty, remove } = useCart()
  const d = useCartDetails()
  useDocTitle(t('cart'))

  if (d.loading) return <Loading />
  if (d.error) return <ErrorState onRetry={d.reload} />

  if (!d.lines.length) {
    return (
      <div className="wrap page">
        <EmptyState icon="shopping_bag" title={t('emptyCart')} text={t('emptyCartText')}
          action={<Link to="/shop" className="btn btn-filled">{t('continueShopping')}</Link>} />
      </div>
    )
  }

  return (
    <div className="wrap page">
      <PageTitle>{t('cart')}</PageTitle>
      <div className="cart-grid">
        <ul className="lines">
          {d.lines.map((l) => (
            <li key={l.product_id} className="line">
              <Link to={`/product/${l.product.slug}`} className="line-img"><ProductImage product={l.product} /></Link>
              <div className="line-body">
                <Link to={`/product/${l.product.slug}`} className="line-name">{pick(l.product, 'name')}</Link>
                <span className="muted">{money(l.product.price)}</span>
                <div className="line-actions">
                  <div className="stepper sm" role="group" aria-label={t('qty')}>
                    <button onClick={() => setQty(l.product_id, l.quantity - 1)} aria-label={t('decrease')} disabled={l.quantity <= 1}><Icon name="remove" /></button>
                    <output>{l.quantity}</output>
                    <button onClick={() => setQty(l.product_id, l.quantity + 1)} aria-label={t('increase')} disabled={l.quantity >= Math.min(l.product.stock, 20)}><Icon name="add" /></button>
                  </div>
                  <button className="btn btn-text danger" onClick={() => remove(l.product_id)}>
                    <Icon name="delete" /> {t('remove')}
                  </button>
                </div>
              </div>
              <strong className="line-total">{money(Number(l.product.price) * l.quantity)}</strong>
            </li>
          ))}
        </ul>

        <aside className="summary card">
          <h2>{t('orderSummary')}</h2>
          <dl className="sum">
            <div><dt>{t('subtotal')}</dt><dd>{money(d.subtotal)}</dd></div>
            <div><dt>{t('shipping')}</dt><dd className="muted">{t('shippingAtCheckout')}</dd></div>
          </dl>
          <Link to="/checkout" className="btn btn-filled btn-lg block">{t('goCheckout')}</Link>
          <Link to="/shop" className="btn btn-text block">{t('continueShopping')}</Link>
        </aside>
      </div>
    </div>
  )
}
