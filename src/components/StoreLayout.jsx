import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useCart } from '../lib/cart'
import { useAuth } from '../lib/auth'
import { useShop } from '../lib/shop'
import { Icon, Txt } from './ui'
import { DEFAULT_FOOTER, DEFAULT_NAV, safeHref } from '../lib/site'
import { safeImage } from '../lib/data'
import { sendToAdmin } from '../lib/shop'

// A menu or footer link: internal paths use the router, https and tel links open normally.
function MenuLink({ item, lang, nav = false, end = false }) {
  const h = safeHref(item.to)
  const label = item[lang] || item.ar || item.en
  if (!h || !label) return null
  if (h.internal) return nav ? <NavLink to={h.to} end={end}>{label}</NavLink> : <Link to={h.to}>{label}</Link>
  return <a href={h.to} target="_blank" rel="noopener noreferrer">{label}</a>
}

function Banner({ lang }) {
  const { site, editing } = useShop()
  const b = site.banner
  const text = (lang === 'ar' ? b.ar : b.en) || b.ar || b.en
  if (!b.on || !text) return null
  const h = b.link ? safeHref(b.link) : null
  const cls = `promo promo-${['gold', 'green', 'dark'].includes(b.tone) ? b.tone : 'gold'} ${editing ? 'editable' : ''}`
  if (editing) return <div className={cls} onClick={() => sendToAdmin({ type: 'zeina-panel', panel: 'banner' })}>{text}</div>
  if (h?.internal) return <Link to={h.to} className={cls}>{text}</Link>
  if (h) return <a href={h.to} className={cls} target="_blank" rel="noopener noreferrer">{text}</a>
  return <div className={cls}>{text}</div>
}

function Logo() {
  const { lang } = useLang()
  const { settings, site, editing } = useShop()
  const name = (lang === 'ar' ? settings.store_name_ar : settings.store_name_en) || (lang === 'ar' ? 'زينة' : 'Zeina')
  const img = safeImage(site.images.logo)
  const click = editing ? (e) => { e.preventDefault(); sendToAdmin({ type: 'zeina-panel', panel: 'images' }) } : undefined
  return (
    <Link to="/" className={`logo ${img ? 'has-img' : ''} ${editing ? 'editable' : ''}`} aria-label={name} onClick={click}>
      {img ? <img src={img} alt={name} /> : name}
    </Link>
  )
}

export default function StoreLayout() {
  const { t, lang, setLang } = useLang()
  const { count } = useCart()
  const { user } = useAuth()
  const { settings, editing, site, show } = useShop()
  const [open, setOpen] = useState(false)
  const loc = useLocation()

  useEffect(() => { setOpen(false); if (!editing) window.scrollTo(0, 0) }, [loc.pathname, editing])
  useEffect(() => {
    document.body.classList.toggle('no-scroll', open)
    return () => document.body.classList.remove('no-scroll')
  }, [open])

  const wa = String(settings.whatsapp || '').replace(/\D/g, '')
  const ig = String(settings.instagram || '').replace(/[^A-Za-z0-9._]/g, '')

  const links = site.nav || DEFAULT_NAV
  const footerLinks = site.footer || DEFAULT_FOOTER

  return (
    <div className={`store ${editing ? 'is-editing' : ''}`}>
      <a href="#main" className="skip">{t('skip')}</a>
      {show('announce') && <div className="announce"><Txt k="announce" /></div>}
      <Banner lang={lang} />
      <header className="header">
        <div className="wrap header-row">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label={t('menu')} aria-expanded={open}>
            <Icon name="menu" />
          </button>
          <Logo />
          <nav className="nav-desktop" aria-label={t('menu')}>
            {links.map((it, i) => <MenuLink key={i} item={it} lang={lang} nav end={it.to === '/'} />)}
          </nav>
          <div className="header-actions">
            <button className="btn btn-text lang-btn" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} aria-label={t('changeLang')}>
              {t('langSwitch')}
            </button>
            <Link to="/account" className="icon-btn" aria-label={user ? t('account') : t('signIn')}><Icon name="person" /></Link>
            <Link to="/cart" className="icon-btn" aria-label={`${t('cart')} (${count})`}>
              <Icon name="shopping_bag" />
              {count > 0 && <span className="cart-count">{count}</span>}
            </Link>
          </div>
        </div>
      </header>

      {open && (
        <div className="drawer-wrap" role="dialog" aria-modal="true" aria-label={t('menu')}>
          <button className="scrim" onClick={() => setOpen(false)} aria-label={t('close')} />
          <aside className="drawer">
            <div className="drawer-top">
              <Logo />
              <button className="icon-btn" onClick={() => setOpen(false)} aria-label={t('close')}><Icon name="close" /></button>
            </div>
            <nav className="drawer-nav">
              {links.map((it, i) => <MenuLink key={i} item={it} lang={lang} nav end={it.to === '/'} />)}
              <NavLink to="/account">{t('account')}</NavLink>
              <NavLink to="/cart">{t('cart')}{count > 0 ? ` (${count})` : ''}</NavLink>
            </nav>
          </aside>
        </div>
      )}

      <main id="main" className="main"><Outlet /></main>

      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <Logo />
            <p className="footer-about"><Txt k="footer.about" /></p>
          </div>
          <div>
            <h3>{t('quickLinks')}</h3>
            <ul>
              {footerLinks.map((it, i) => <li key={i}><MenuLink item={it} lang={lang} /></li>)}
            </ul>
          </div>
          <div>
            <h3>{t('policies')}</h3>
            <ul>
              <li><Link to="/privacy">{t('privacy')}</Link></li>
              <li><Link to="/terms">{t('terms')}</Link></li>
            </ul>
          </div>
          <div>
            <h3>{t('contactUs')}</h3>
            <p className="footer-about"><Txt k="contact.text" /></p>
            <ul>
              {wa && <li><a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">{t('whatsapp')}</a></li>}
              {ig && <li><a href={`https://instagram.com/${ig}`} target="_blank" rel="noopener noreferrer">{t('instagram')}</a></li>}
            </ul>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} {lang === 'ar' ? settings.store_name_ar || 'زينة' : settings.store_name_en || 'Zeina'}. {t('rights')}</span>
        </div>
      </footer>
    </div>
  )
}
