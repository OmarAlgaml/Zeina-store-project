import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { firstImage } from '../lib/data'
import { useShop, sendToAdmin } from '../lib/shop'

export function Icon({ name, className = '', size }) {
  return (
    <span className={`icon ${className}`} aria-hidden="true" style={size ? { fontSize: size } : undefined}>{name}</span>
  )
}

// Editable text. Plain text normally, clickable in the admin preview.
export function Txt({ k, as: Tag = 'span', className = '' }) {
  const { c, editing } = useShop()
  const text = c(k)
  if (!editing) return <Tag className={className}>{text}</Tag>
  return (
    <Tag
      className={`${className} editable`}
      data-k={k}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); sendToAdmin({ type: 'zeina-edit', key: k }) }}
    >
      {text}
    </Tag>
  )
}

export function Loading() {
  const { t } = useLang()
  return (
    <div className="state" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span className="sr-only">{t('loading')}</span>
    </div>
  )
}

export function ErrorState({ onRetry }) {
  const { t } = useLang()
  return (
    <div className="state" role="alert">
      <Icon name="error" className="state-icon" />
      <h2>{t('errTitle')}</h2>
      <p>{t('errText')}</p>
      {onRetry && <button className="btn btn-tonal" onClick={onRetry}>{t('retry')}</button>}
    </div>
  )
}

export function EmptyState({ icon = 'inventory_2', title, text, action }) {
  return (
    <div className="state">
      <Icon name={icon} className="state-icon" />
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}

export function ProductImage({ product, sizes, className = '' }) {
  const src = firstImage(product)
  if (!src) return <div className={`img-ph ${className}`} aria-hidden="true"><Icon name="diamond" /></div>
  return <img className={className} src={src} alt="" loading="lazy" decoding="async" sizes={sizes} />
}

export function PageTitle({ children, sub }) {
  return (
    <div className="page-head">
      <h1>{children}</h1>
      {sub && <p>{sub}</p>}
    </div>
  )
}

export function useDocTitle(title) {
  const { settings } = useShop()
  const { lang } = useLang()
  const store = (lang === 'ar' ? settings.store_name_ar : settings.store_name_en) || 'Zeina'
  useEffect(() => {
    document.title = title ? `${title} | ${store}` : lang === 'ar' ? `${settings.store_name_ar || 'زينة'} | Zeina` : store
  }, [title, store, lang, settings.store_name_ar])
}

export function ProductCard({ p }) {
  const { t, pick, money } = useLang()
  const { editing } = useShop()
  const sold = p.stock <= 0
  const off = p.compare_at_price && Number(p.compare_at_price) > Number(p.price)
  return (
    <Link
      to={`/product/${p.slug}`}
      className="pcard"
      onClick={(e) => { if (editing) { e.preventDefault(); sendToAdmin({ type: 'zeina-edit-product', slug: p.slug }) } }}
    >
      <div className="pcard-img">
        <ProductImage product={p} sizes="(max-width: 700px) 50vw, 25vw" />
        {sold && <span className="badge badge-muted">{t('outOfStock')}</span>}
      </div>
      <div className="pcard-body">
        <h3>{pick(p, 'name')}</h3>
        <p className="price">
          <strong>{money(p.price)}</strong>
          {off && <s>{money(p.compare_at_price)}</s>}
        </p>
      </div>
    </Link>
  )
}
