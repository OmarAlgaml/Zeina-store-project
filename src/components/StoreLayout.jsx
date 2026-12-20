import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useCart } from '../lib/cart'
import { useAuth } from '../lib/auth'
import { useShop } from '../lib/shop'
import { Icon, Txt } from './ui'

function Logo() {
  const { lang } = useLang()
  const { settings } = useShop()
  const name = (lang === 'ar' ? settings.store_name_ar : settings.store_name_en) || (lang === 'ar' ? 'زينة' : 'Zeina')
  return <Link to="/" className="logo" aria-label={name}>{name}</Link>
}

export default function StoreLayout() {
  const { t, lang, setLang } = useLang()
  const { count } = useCart()
  const { user } = useAuth()
  const { settings, editing } = useShop()
  const [open, setOpen] = useState(false)
  const loc = useLocation()

  useEffect(() => { setOpen(false); if (!editing) window.scrollTo(0, 0) }, [loc.pathname, editing])
  useEffect(() => {
    document.body.classList.toggle('no-scroll', open)
    return () => document.body.classList.remove('no-scroll')
  }, [open])

  const wa = String(settings.whatsapp || '').replace(/\D/g, '')
  const ig = String(settings.instagram || '').replace(/[^A-Za-z0-9._]/g, '')

  const links = [
    ['/', t('home'), true],
    ['/shop', t('shop')],
    ['/track', t('track')],
  ]

  return (
    <div className={`store ${editing ? 'is-editing' : ''}`}>
      <a href="#main" className="skip">{t('skip')}</a>
      <div className="announce"><Txt k="announce" /></div>
      <header className="header">
        <div className="wrap header-row">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label={t('menu')} aria-expanded={open}>
            <Icon name="menu" />
          </button>
          <Logo />
          <nav className="nav-desktop" aria-label={t('menu')}>
            {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end}>{label}</NavLink>)}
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
              {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end}>{label}</NavLink>)}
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
              <li><Link to="/shop">{t('shop')}</Link></li>
              <li><Link to="/track">{t('track')}</Link></li>
              <li><Link to="/shipping">{t('shippingPage')}</Link></li>
              <li><Link to="/about">{t('aboutPage')}</Link></li>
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
