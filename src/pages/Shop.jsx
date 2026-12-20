import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { api, useQuery } from '../lib/data'
import { useShop } from '../lib/shop'
import { EmptyState, ErrorState, Icon, Loading, PageTitle, ProductCard, useDocTitle } from '../components/ui'

export default function Shop() {
  const { t, pick } = useLang()
  const { categories } = useShop()
  const [params, setParams] = useSearchParams()
  const slug = params.get('cat') || ''
  const cat = categories.find((c) => c.slug === slug)
  const [text, setText] = useState(params.get('q') || '')
  const [q, setQ] = useState(params.get('q') || '')
  useDocTitle(t('shop'))

  useEffect(() => {
    const id = setTimeout(() => setQ(text.trim()), 300)
    return () => clearTimeout(id)
  }, [text])

  const res = useQuery(() => api.products({ categoryId: cat?.id, q }), [cat?.id, q, categories.length])
  const waitingCats = slug && !cat && categories.length === 0

  const pickCat = (s) => {
    const next = new URLSearchParams(params)
    if (s) next.set('cat', s); else next.delete('cat')
    setParams(next, { replace: true })
  }

  return (
    <div className="wrap page">
      <PageTitle>{t('shop')}</PageTitle>

      <div className="toolbar">
        <label className="search">
          <Icon name="search" />
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('searchPh')} aria-label={t('search')} maxLength={40} />
        </label>
        <div className="chips" role="group" aria-label={t('category')}>
          <button className={`chip ${!slug ? 'on' : ''}`} onClick={() => pickCat('')} aria-pressed={!slug}>{t('all')}</button>
          {categories.map((c) => (
            <button key={c.id} className={`chip ${slug === c.slug ? 'on' : ''}`} onClick={() => pickCat(c.slug)} aria-pressed={slug === c.slug}>
              {pick(c, 'name')}
            </button>
          ))}
        </div>
      </div>

      {res.loading || waitingCats ? <Loading /> : res.error ? <ErrorState onRetry={res.reload} /> :
        res.data.length === 0 ? <EmptyState icon="search_off" title={t('noResults')} /> : (
          <>
            <p className="count">{t('results', { n: res.data.length })}</p>
            <div className="grid">{res.data.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          </>
        )}
    </div>
  )
}
