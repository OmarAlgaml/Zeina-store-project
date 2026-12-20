import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'
import { useQuery } from '../lib/data'
import { EmptyState, ErrorState, Icon, Loading, PageTitle, useDocTitle } from '../components/ui'
import OrderTimeline from '../components/OrderTimeline'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function AuthForm() {
  const { t } = useLang()
  const [mode, setMode] = useState('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  const submit = async (e) => {
    e.preventDefault()
    setMsg({ type: '', text: '' })
    if (!EMAIL_RE.test(email.trim())) return setMsg({ type: 'err', text: t('badEmail') })
    if (mode === 'up' && password.length < 8) return setMsg({ type: 'err', text: t('weakPassword') })
    setBusy(true)
    if (mode === 'in') {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      setBusy(false)
      if (error) setMsg({ type: 'err', text: t('badLogin') })
    } else {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password })
      setBusy(false)
      if (error) setMsg({ type: 'err', text: t('authFailed') })
      else if (!data.session) { setMsg({ type: 'ok', text: t('checkEmail') }); setMode('in') }
    }
  }

  return (
    <div className="wrap page narrow">
      <PageTitle sub={t('authText')}>{mode === 'in' ? t('signIn') : t('signUp')}</PageTitle>
      <form className="card form" onSubmit={submit} noValidate>
        <label className="field"><span>{t('email')}</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" autoComplete="email" maxLength={120} />
        </label>
        <label className="field"><span>{t('password')}</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} dir="ltr" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} maxLength={72} />
        </label>
        {msg.text && <p className={`notice ${msg.type}`} role="alert"><Icon name={msg.type === 'ok' ? 'check_circle' : 'error'} /> {msg.text}</p>}
        <button className="btn btn-filled btn-lg block" disabled={busy}>{busy ? t('wait') : mode === 'in' ? t('signIn') : t('signUp')}</button>
        <p className="switch">
          {mode === 'in' ? t('noAccount') : t('haveAccount')}{' '}
          <button type="button" className="linkish" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg({ type: '', text: '' }) }}>
            {mode === 'in' ? t('signUp') : t('signIn')}
          </button>
        </p>
      </form>
    </div>
  )
}

function MyOrders() {
  const { t, pick, money, date } = useLang()
  const { user, isAdmin } = useAuth()
  const q = useQuery(async () => {
    const { data, error } = await supabase.from('orders')
      .select('id,code,status,subtotal,shipping,total,created_at,order_items(name_ar,name_en,unit_price,quantity),order_events(status,created_at)')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  }, [])

  return (
    <div className="wrap page narrow">
      <PageTitle sub={user?.email}>{t('accountTitle')}</PageTitle>
      {isAdmin && (
        <Link to="/admin" className="btn btn-tonal btn-lg block admin-link">
          <Icon name="admin_panel_settings" /> {t('adminConsole')}
        </Link>
      )}
      <div className="row-between">
        <h2 className="h2">{t('myOrders')}</h2>
        <button className="btn btn-outlined" onClick={() => supabase.auth.signOut()}><Icon name="logout" /> {t('signOut')}</button>
      </div>
      {q.loading ? <Loading /> : q.error ? <ErrorState onRetry={q.reload} /> :
        q.data.length === 0 ? <EmptyState icon="receipt_long" title={t('noOrders')} /> : (
          <ul className="orders">
            {q.data.map((o) => (
              <li key={o.id} className="card result">
                <div className="result-head">
                  <div><span className="muted">{t('orderCode')}</span><strong dir="ltr" className="code">{o.code}</strong></div>
                  <div><span className="muted">{t('placedOn')}</span><strong>{date(o.created_at)}</strong></div>
                </div>
                <OrderTimeline status={o.status} events={o.order_events} />
                <ul className="mini">
                  {o.order_items.map((i, n) => <li key={n}><span className="mini-name">{pick(i, 'name')} × {i.quantity}</span><span>{money(i.unit_price * i.quantity)}</span></li>)}
                </ul>
                <dl className="sum"><div className="sum-total"><dt>{t('total')}</dt><dd>{money(o.total)}</dd></div></dl>
              </li>
            ))}
          </ul>
        )}
    </div>
  )
}

export default function Account() {
  const { t } = useLang()
  const { user, ready } = useAuth()
  useDocTitle(t('account'))
  if (!ready) return <Loading />
  return user ? <MyOrders /> : <AuthForm />
}
