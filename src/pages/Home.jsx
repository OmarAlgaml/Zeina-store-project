import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { api, firstImage, safeImage, useQuery } from '../lib/data'
import { useShop } from '../lib/shop'
import { ErrorState, Icon, Loading, ProductCard, Txt, useDocTitle } from '../components/ui'

const FEATURES = [
  ['water_drop', 'feat.1'],
  ['local_shipping', 'feat.2'],
  ['payments', 'feat.3'],
  ['package_2', 'feat.4'],
]

export default function Home() {
  const { pick } = useLang()
  const { categories, site, show } = useShop()
  const q = useQuery(() => api.products({ limit: 8 }), [])
  useDocTitle('')

  const hero = safeImage(site.images.hero) || (q.data || []).map(firstImage).find(Boolean)

  return (
    <>
      {show('hero') && <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1><Txt k="hero.title" /></h1>
            <p><Txt k="hero.text" /></p>
            <Link to="/shop" className="btn btn-filled btn-lg"><Txt k="hero.cta" /></Link>
          </div>
          <div className="hero-media" aria-hidden="true">
            {hero ? <img src={hero} alt="" fetchpriority="high" /> : <div className="img-ph"><Icon name="diamond" /></div>}
          </div>
        </div>
      </section>}

      {show('cats') && categories.length > 0 && (
        <section className="section">
          <div className="wrap">
            <h2 className="section-title"><Txt k="cats.title" /></h2>
            <ul className="cat-grid">
              {categories.map((c) => (
                <li key={c.id}><Link to={`/shop?cat=${c.slug}`} className="cat-chip">{pick(c, 'name')}</Link></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {show('new') && <section className="section">
        <div className="wrap">
          <div className="section-row">
            <h2 className="section-title"><Txt k="new.title" /></h2>
            <Link to="/shop" className="link-more"><Txt k="new.all" /></Link>
          </div>
          {q.loading ? <Loading /> : q.error ? <ErrorState onRetry={q.reload} /> : (
            <div className="grid">{(q.data || []).slice(0, 8).map((p) => <ProductCard key={p.id} p={p} />)}</div>
          )}
        </div>
      </section>}

      {show('features') && <section className="section section-tint">
        <div className="wrap">
          <ul className="features">
            {FEATURES.map(([icon, k]) => (
              <li key={k}>
                <Icon name={icon} className="feat-icon" />
                <h3><Txt k={`${k}.t`} /></h3>
                <p><Txt k={`${k}.d`} /></p>
              </li>
            ))}
          </ul>
        </div>
      </section>}
    </>
  )
}
