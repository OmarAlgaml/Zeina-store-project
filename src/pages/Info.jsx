import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useShop } from '../lib/shop'
import { Icon, Txt, useDocTitle } from '../components/ui'
import { LEGAL, LEGAL_UPDATED } from '../content/legal'

export function NotFound() {
  const { t } = useLang()
  useDocTitle(t('notFoundTitle'))
  return (
    <div className="wrap page">
      <div className="state">
        <Icon name="travel_explore" className="state-icon" />
        <h1>{t('notFoundTitle')}</h1>
        <p>{t('notFoundText')}</p>
        <Link to="/" className="btn btn-filled">{t('toHome')}</Link>
      </div>
    </div>
  )
}

export function About() {
  const { c } = useShop()
  useDocTitle(c('about.title'))
  return (
    <div className="wrap page narrow prose">
      <h1><Txt k="about.title" /></h1>
      <p className="pre"><Txt k="about.body" /></p>
    </div>
  )
}

export function Shipping() {
  const { c, allRates, settings } = useShop()
  const { t, pick, money, lang } = useLang()
  useDocTitle(c('ship.title'))
  const rates = allRates.filter((r) => r.enabled)
  return (
    <div className="wrap page narrow prose">
      <h1><Txt k="ship.title" /></h1>
      <p className="pre"><Txt k="ship.body" /></p>
      {settings.free_shipping_over > 0 && (
        <p className="notice ok"><Icon name="local_shipping" /> {t('freeOver', { n: Number(settings.free_shipping_over).toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US') })}</p>
      )}
      {rates.length > 0 && (
        <>
          <h2>{t('shippingTableTitle')}</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t('governorate')}</th><th>{t('fee')}</th></tr></thead>
              <tbody>{rates.map((r) => <tr key={r.name_ar}><td>{pick(r, 'name')}</td><td>{money(r.fee)}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      )}
      <p className="pre"><Txt k="ship.returns" /></p>
    </div>
  )
}

function LegalBody({ kind }) {
  const { lang, t } = useLang()
  const { site } = useShop()
  useDocTitle(t(kind))
  const custom = (site.legal[kind]?.[lang] || '').trim()
  const text = custom || LEGAL[kind][lang]
  const date = custom ? (site.publishedAt || '').slice(0, 10) : LEGAL_UPDATED
  const blocks = text.split('\n').map((l) => l.trim()).filter(Boolean)
  return (
    <div className="wrap page narrow prose">
      <h1>{t(kind)}</h1>
      {date && <p className="muted">{t('updated')}: {date}</p>}
      {blocks.map((l, i) => (l.startsWith('## ') ? <h2 key={i}>{l.slice(3)}</h2> : <p key={i}>{l}</p>))}
    </div>
  )
}

export const Privacy = () => <LegalBody kind="privacy" />
export const Terms = () => <LegalBody kind="terms" />
