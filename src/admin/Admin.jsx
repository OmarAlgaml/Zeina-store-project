import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { useQuery } from '../lib/data'
import { Icon, Loading } from '../components/ui'
import { AdminLangProvider, useA } from './adminLang'
import Orders from './Orders'
import Catalog from './Catalog'
import Shipping from './Shipping'
import SiteEditor from './SiteEditor'
import Settings from './Settings'

function Login({ denied }) {
  const { a } = useA()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setMsg(''); setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) setMsg(a('badLogin'))
  }

  return (
    <div className="adm-login">
      <form className="card form" onSubmit={submit}>
        <h1>{a('loginTitle')}</h1>
        {denied && <p className="notice err" role="alert"><Icon name="lock" /> {a('notAdmin')}</p>}
        <label className="field"><span>{a('email')}</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" autoComplete="username" required />
        </label>
        <label className="field"><span>{a('password')}</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" autoComplete="current-password" required />
        </label>
        {msg && <p className="notice err" role="alert"><Icon name="error" /> {msg}</p>}
        <button className="btn btn-filled btn-lg block" disabled={busy}>{busy ? a('wait') : a('login')}</button>
        {denied && <button type="button" className="btn btn-text block" onClick={() => supabase.auth.signOut()}>{a('signOut')}</button>}
      </form>
    </div>
  )
}

function Shell() {
  const { a, lang, setLang } = useA()
  const tabs = [
    ['/admin', 'receipt_long', a('orders'), true],
    ['/admin/catalog', 'inventory_2', a('catalog')],
    ['/admin/shipping', 'local_shipping', a('shipping')],
    ['/admin/site', 'edit_note', a('site')],
    ['/admin/settings', 'settings', a('settings')],
  ]
  return (
    <div className="adm">
      <header className="adm-top">
        <strong className="adm-brand">{a('console')}</strong>
        <div className="adm-top-actions">
          <button className="btn btn-text sm" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{lang === 'ar' ? 'English' : 'العربية'}</button>
          <Link to="/" className="btn btn-text sm"><Icon name="storefront" /><span className="hide-sm">{a('viewStore')}</span></Link>
          <button className="btn btn-text sm" onClick={() => supabase.auth.signOut()}><Icon name="logout" /><span className="hide-sm">{a('signOut')}</span></button>
        </div>
      </header>
      <nav className="adm-tabs" aria-label={a('console')}>
        {tabs.map(([to, icon, label, end]) => (
          <NavLink key={to} to={to} end={end}><Icon name={icon} /><span>{label}</span></NavLink>
        ))}
      </nav>
      <main className="adm-main">
        <Routes>
          <Route index element={<Orders />} />
          <Route path="catalog" element={<Catalog />} />
          <Route path="shipping" element={<Shipping />} />
          <Route path="site" element={<SiteEditor />} />
          <Route path="settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  )
}

function Gate() {
  const { user, ready } = useAuth()
  const { dir } = useA()
  const admin = useQuery(async () => {
    if (!user) return false
    const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle()
    if (error) throw error
    return !!data
  }, [user?.id])

  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'; m.content = 'noindex,nofollow'
    document.head.appendChild(m)
    document.title = 'Admin'
    return () => m.remove()
  }, [])

  let body
  if (!ready || (user && admin.loading)) body = <Loading />
  else if (!user) body = <Login />
  else if (!admin.data) body = <Login denied />
  else body = <Shell />
  return <div className="adm-root" dir={dir}>{body}</div>
}

export default function Admin() {
  return (
    <AdminLangProvider>
      <Gate />
    </AdminLangProvider>
  )
}
