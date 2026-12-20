import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useCart } from '../lib/cart'
import { api, safeImage, useQuery } from '../lib/data'
import { useShop } from '../lib/shop'
import { EmptyState, ErrorState, Icon, Loading, useDocTitle } from '../components/ui'

export default function Product() {
  const { slug } = useParams()
  const { t, pick, money } = useLang()
  const { categories } = useShop()
  const { add, items } = useCart()
  const q = useQuery(() => api.product(slug), [slug])
  const [qty, setQty] = useState(1)
  const [idx, setIdx] = useState(0)
  const [flash, setFlash] = useState(false)
  const p = q.data
  useDocTitle(p ? pick(p, 'name') : '')

  useEffect(() => { setQty(1); setIdx(0) }, [slug])
  useEffect(() => {
    if (!flash) return undefined
    const id = setTimeout(() => setFlash(false), 1800)
    return () => clearTimeout(id)
  }, [flash])

  if (q.loading) return <Loading />
  if (q.error) return <ErrorState onRetry={q.reload} />
  if (!p) return <EmptyState icon="inventory_2" title={t('productMissing')} action={<Link to="/shop" className="btn btn-tonal">{t('shop')}</Link>} />

  const images = (p.images || []).map(safeImage).filter(Boolean)
  const inCart = items.find((i) => i.product_id === p.id)?.quantity || 0
  const room = Math.max(Math.min(p.stock, 20) - inCart, 0)
  const sold = room <= 0
  const off = p.compare_at_price && Number(p.compare_at_price) > Number(p.price)
  const cat = categories.find((c) => c.id === p.category_id)
  const description = pick(p, 'description')

  const addNow = () => { add(p.id, Math.min(qty, room)); setFlash(true) }

  return (
    <div className="wrap page product">
      <div className="product-grid">
        <div className="gallery">
          <div className="gallery-main">
            {images[idx] ? <img src={images[idx]} alt={pick(p, 'name')} /> : <div className="img-ph"><Icon name="diamond" /></div>}
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((src, i) => (
                <button key={src} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)} aria-label={`${i + 1}`}>
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info">
          {cat && <Link to={`/shop?cat=${cat.slug}`} className="eyebrow">{pick(cat, 'name')}</Link>}
          <h1>{pick(p, 'name')}</h1>
          <p className="price price-lg">
            <strong>{money(p.price)}</strong>
            {off && <s>{money(p.compare_at_price)}</s>}
          </p>
          <p className={`stock ${p.stock <= 0 ? 'out' : ''}`}>
            <Icon name={p.stock <= 0 ? 'block' : 'check_circle'} />
            {p.stock <= 0 ? t('outOfStock') : p.stock <= 5 ? t('lowStock', { n: p.stock }) : t('inStock')}
          </p>
          {description && <p className="desc">{description}</p>}

          <div className="buy-row">
            <div className="stepper" role="group" aria-label={t('qty')}>
              <button onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label={t('decrease')} disabled={sold || qty <= 1}><Icon name="remove" /></button>
              <output aria-live="polite">{sold ? 0 : qty}</output>
              <button onClick={() => setQty((n) => Math.min(room, n + 1))} aria-label={t('increase')} disabled={sold || qty >= room}><Icon name="add" /></button>
            </div>
            <button className="btn btn-filled btn-lg grow" onClick={addNow} disabled={sold}>
              {sold ? t('outOfStock') : t('addToCart')}
            </button>
          </div>
          {flash && (
            <p className="notice ok" role="status">
              <Icon name="check_circle" /> {t('added')} <Link to="/cart">{t('viewCart')}</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
