import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, IMAGE_BUCKET } from '../lib/supabase'
import { safeImage } from '../lib/data'
import { CONTENT, CONTENT_KEYS } from '../content/defaults'
import { LEGAL } from '../content/legal'
import {
  DEFAULT_FOOTER, DEFAULT_NAV, FONTS, HEX, LOGO_FONTS, SECTION_KEYS, TONES,
  contrastWithWhite, normalize, prune, safeHref, stable,
} from '../lib/site'
import { ErrorState, Icon, Loading } from '../components/ui'
import { useA } from './adminLang'

const PAGES = [['/', 'pHome'], ['/shop', 'pShop'], ['/about', 'pAbout'], ['/shipping', 'pShip'], ['/privacy', 'lgPrivacy'], ['/terms', 'lgTerms']]
const PANELS = [
  ['text', 'title', 'pnText'], ['style', 'palette', 'pnStyle'], ['images', 'image', 'pnImages'], ['sections', 'view_agenda', 'pnSections'],
  ['banner', 'campaign', 'pnBanner'], ['menu', 'menu', 'pnMenu'], ['legal', 'gavel', 'pnLegal'], ['history', 'history', 'pnHistory'],
]
const MIME = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const clone = (o) => JSON.parse(JSON.stringify(o ?? {}))

async function uploadImage(file) {
  if (!MIME[file.type] || file.size > 3 * 1024 * 1024) throw new Error('bad')
  const path = `site/${crypto.randomUUID()}.${MIME[file.type]}`
  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw error
  return supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl
}

/* ---------- panels ---------- */

function TextPanel({ d, change, k, setK }) {
  const { a, lang } = useA()
  const def = CONTENT[k]
  const ar = d.texts?.[k]?.ar ?? def.ar
  const en = d.texts?.[k]?.en ?? def.en
  const custom = !!d.texts?.[k]
  const set = (field) => (e) => change((x) => {
    x.texts = x.texts || {}
    x.texts[k] = { ar, en, [field]: e.target.value }
    return x
  }, `t:${k}:${field}`)
  const rows = def.long ? 5 : 2
  const options = CONTENT_KEYS.map((key) => [key, CONTENT[key].l[lang === 'ar' ? 0 : 1]])
  return (
    <div className="form">
      <label className="field"><span>{a('orPick')}</span>
        <select value={k} onChange={(e) => setK(e.target.value)}>
          {options.map(([key, l]) => <option key={key} value={key}>{l}</option>)}
        </select>
      </label>
      <label className="field"><span>{a('textAr')}</span>
        <textarea value={ar} onChange={set('ar')} rows={rows} maxLength={600} dir="rtl" />
      </label>
      <label className="field"><span>{a('textEn')}</span>
        <textarea value={en} onChange={set('en')} rows={rows} maxLength={600} dir="ltr" />
      </label>
      <small className="hint">{a('maxChars')}</small>
      {custom && <button type="button" className="btn btn-text sm" onClick={() => change((x) => { delete x.texts[k]; return x })}>{a('resetDefault')}</button>}
    </div>
  )
}

function ColorField({ label, value, onChange }) {
  const [txt, setTxt] = useState(value)
  useEffect(() => setTxt(value), [value])
  return (
    <div className="field"><span>{label}</span>
      <div className="color-row">
        <input type="color" value={HEX.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label={label} />
        <input type="text" value={txt} dir="ltr" maxLength={7} spellCheck="false"
          onChange={(e) => { setTxt(e.target.value); if (HEX.test(e.target.value)) onChange(e.target.value.toUpperCase()) }} />
      </div>
    </div>
  )
}

function StylePanel({ d, change }) {
  const { a } = useA()
  const t = normalize(d).theme
  const set = (field) => (v) => change((x) => { x.theme = { ...(x.theme || {}), [field]: v }; return x }, `th:${field}`)
  return (
    <div className="form">
      <ColorField label={a('primaryColor')} value={t.primary} onChange={set('primary')} />
      {contrastWithWhite(t.primary) < 4.5 && <p className="notice err"><Icon name="warning" /> {a('lowContrast')}</p>}
      <ColorField label={a('secondaryColor')} value={t.secondary} onChange={set('secondary')} />
      <ColorField label={a('bgColor')} value={t.bg} onChange={set('bg')} />
      <label className="field"><span>{a('fontBody')}</span>
        <select value={t.font} onChange={(e) => set('font')(e.target.value)}>
          {Object.entries(FONTS).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}
        </select>
      </label>
      <label className="field"><span>{a('fontLogo')}</span>
        <select value={t.logoFont} onChange={(e) => set('logoFont')(e.target.value)}>
          {Object.entries(LOGO_FONTS).map(([k, f]) => <option key={k} value={k}>{f.label}</option>)}
        </select>
      </label>
      <div className="field"><span>{a('corners')}</span>
        <div className="seg sm" role="group">
          {[['sharp', 'cSharp'], ['mid', 'cMid'], ['round', 'cRound']].map(([k, l]) => (
            <button type="button" key={k} className={t.radius === k ? 'on' : ''} onClick={() => set('radius')(k)}>{a(l)}</button>
          ))}
        </div>
      </div>
      {d.theme && <button type="button" className="btn btn-text sm" onClick={() => change((x) => { delete x.theme; return x })}>{a('resetStyle')}</button>}
    </div>
  )
}

function ImageSlot({ label, help, url, onSet }) {
  const { a } = useA()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setMsg(''); setBusy(true)
    try { onSet(await uploadImage(file)) } catch (err) { setMsg(err.message === 'bad' ? a('imgBad') : a('failed')) }
    setBusy(false)
  }
  const src = safeImage(url)
  return (
    <div className="field"><span>{label}</span>
      <small className="hint">{help}</small>
      {src && <div className="img-slot"><img src={src} alt="" /></div>}
      <div className="form-actions">
        <label className="btn btn-outlined sm upload">
          <Icon name="upload" /> {busy ? a('uploading') : src ? a('replaceImg') : a('uploadImg')}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} disabled={busy} hidden />
        </label>
        {src && <button type="button" className="btn btn-text sm danger" onClick={() => onSet(undefined)}>{a('removeImg')}</button>}
      </div>
      <small className="hint">{a('imgRules')}</small>
      {msg && <p className="notice err" role="alert"><Icon name="error" /> {msg}</p>}
    </div>
  )
}

function ImagesPanel({ d, change }) {
  const { a } = useA()
  const set = (k) => (v) => change((x) => { x.images = { ...(x.images || {}), [k]: v }; return x })
  return (
    <div className="form">
      <ImageSlot label={a('logoImg')} help={a('logoHelp')} url={d.images?.logo} onSet={set('logo')} />
      <ImageSlot label={a('heroImg')} help={a('heroHelp')} url={d.images?.hero} onSet={set('hero')} />
    </div>
  )
}

function SectionsPanel({ d, change }) {
  const { a } = useA()
  return (
    <div className="form">
      <p className="muted">{a('secHelp')}</p>
      {SECTION_KEYS.map((k) => {
        const on = d.sections?.[k] !== false
        return (
          <label key={k} className="switch-row">
            <input type="checkbox" checked={on} onChange={(e) => change((x) => {
              x.sections = { ...(x.sections || {}) }
              if (e.target.checked) delete x.sections[k]; else x.sections[k] = false
              return x
            })} />
            <span>{a(`sec_${k}`)}</span>
          </label>
        )
      })}
    </div>
  )
}

function BannerPanel({ d, change }) {
  const { a } = useA()
  const b = d.banner || {}
  const set = (field) => (v) => change((x) => { x.banner = { ...(x.banner || {}), [field]: v }; return x }, `bn:${field}`)
  const bad = b.link && !safeHref(b.link)
  return (
    <div className="form">
      <label className="switch-row">
        <input type="checkbox" checked={!!b.on} onChange={(e) => set('on')(e.target.checked)} />
        <span>{a('bnOn')}</span>
      </label>
      <label className="field"><span>{a('bnAr')}</span>
        <input value={b.ar || ''} onChange={(e) => set('ar')(e.target.value)} maxLength={140} dir="rtl" />
      </label>
      <label className="field"><span>{a('bnEn')}</span>
        <input value={b.en || ''} onChange={(e) => set('en')(e.target.value)} maxLength={140} dir="ltr" />
      </label>
      <label className={`field ${bad ? 'bad' : ''}`}><span>{a('bnLink')}</span>
        <input value={b.link || ''} onChange={(e) => set('link')(e.target.value)} maxLength={300} dir="ltr" placeholder="/shop" />
        {bad ? <small>{a('badLink')}</small> : <small className="hint">{a('bnLinkHelp')}</small>}
      </label>
      <div className="field"><span>{a('bnTone')}</span>
        <div className="seg sm" role="group">
          {TONES.map((tn) => (
            <button type="button" key={tn} className={(b.tone || 'gold') === tn ? 'on' : ''} onClick={() => set('tone')(tn)}>
              {a({ gold: 'tGold', green: 'tGreen', dark: 'tDark' }[tn])}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function LinkList({ title, field, defaults, d, change }) {
  const { a } = useA()
  const list = d[field] || defaults
  const edit = (fn) => change((x) => { x[field] = clone(x[field] || defaults); fn(x[field]); return x }, `${field}:edit`)
  const setRow = (i, k, v) => edit((l) => { l[i][k] = v })
  const move = (i, dir) => change((x) => {
    const l = clone(x[field] || defaults); const j = i + dir
    if (j < 0 || j >= l.length) return x
    ;[l[i], l[j]] = [l[j], l[i]]; x[field] = l; return x
  })
  return (
    <div className="stack-sm">
      <h3>{title}</h3>
      {list.map((it, i) => {
        const bad = !safeHref(it.to)
        return (
          <div className="link-row card" key={i}>
            <label className="field"><span>{a('lnAr')}</span><input value={it.ar || ''} onChange={(e) => setRow(i, 'ar', e.target.value)} maxLength={40} dir="rtl" /></label>
            <label className="field"><span>{a('lnEn')}</span><input value={it.en || ''} onChange={(e) => setRow(i, 'en', e.target.value)} maxLength={40} dir="ltr" /></label>
            <label className={`field ${bad ? 'bad' : ''}`}><span>{a('lnTo')}</span>
              <input value={it.to || ''} onChange={(e) => setRow(i, 'to', e.target.value)} maxLength={300} dir="ltr" />
              {bad && <small>{a('badLink')}</small>}
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-text sm" onClick={() => move(i, -1)} disabled={i === 0}><Icon name="arrow_upward" /> {a('moveUp')}</button>
              <button type="button" className="btn btn-text sm" onClick={() => move(i, 1)} disabled={i === list.length - 1}><Icon name="arrow_downward" /> {a('moveDown')}</button>
              <button type="button" className="btn btn-text sm danger" onClick={() => change((x) => { const l = clone(x[field] || defaults); l.splice(i, 1); x[field] = l; return x })}><Icon name="delete" /> {a('delete')}</button>
            </div>
          </div>
        )
      })}
      <div className="form-actions">
        <button type="button" className="btn btn-tonal sm" disabled={list.length >= 8}
          onClick={() => change((x) => { x[field] = [...clone(x[field] || defaults), { ar: '', en: '', to: '/' }]; return x })}>
          <Icon name="add" /> {a('addLink')}
        </button>
        {d[field] && <button type="button" className="btn btn-text sm" onClick={() => change((x) => { delete x[field]; return x })}>{a('resetMenu')}</button>}
      </div>
    </div>
  )
}

function MenuPanel({ d, change }) {
  const { a } = useA()
  return (
    <div className="form">
      <LinkList title={a('mnHeader')} field="nav" defaults={DEFAULT_NAV} d={d} change={change} />
      <LinkList title={a('mnFooter')} field="footer" defaults={DEFAULT_FOOTER} d={d} change={change} />
    </div>
  )
}

function LegalPanel({ d, change }) {
  const { a } = useA()
  const [kind, setKind] = useState('privacy')
  const val = (lang) => d.legal?.[kind]?.[lang] ?? LEGAL[kind][lang]
  const set = (lang) => (e) => change((x) => {
    x.legal = x.legal || {}
    x.legal[kind] = { ar: val('ar'), en: val('en'), [lang]: e.target.value }
    return x
  }, `lg:${kind}:${lang}`)
  return (
    <div className="form">
      <div className="seg sm" role="group">
        <button type="button" className={kind === 'privacy' ? 'on' : ''} onClick={() => setKind('privacy')}>{a('lgPrivacy')}</button>
        <button type="button" className={kind === 'terms' ? 'on' : ''} onClick={() => setKind('terms')}>{a('lgTerms')}</button>
      </div>
      <p className="hint">{a('lgHelp')}</p>
      <label className="field"><span>{a('textAr')}</span><textarea value={val('ar')} onChange={set('ar')} rows={12} maxLength={12000} dir="rtl" /></label>
      <label className="field"><span>{a('textEn')}</span><textarea value={val('en')} onChange={set('en')} rows={12} maxLength={12000} dir="ltr" /></label>
      {d.legal?.[kind] && <button type="button" className="btn btn-text sm" onClick={() => change((x) => { delete x.legal[kind]; return x })}>{a('lgReset')}</button>}
    </div>
  )
}

function HistoryPanel({ versions, onRestore, busy }) {
  const { a, date } = useA()
  return (
    <div className="form">
      <p className="muted">{a('hsHelp')}</p>
      {versions.length === 0 && <p className="muted">{a('hsEmpty')}</p>}
      <ul className="ver-list">
        {versions.map((v, i) => (
          <li key={v.id} className="card ver">
            <div>
              <strong>{date(v.created_at)}</strong>
              {i === 0 && <span className="badge badge-ok">{a('hsLive')}</span>}
              <p className="muted">{v.note || a('hsNoNote')}</p>
            </div>
            {i > 0 && <button type="button" className="btn btn-outlined sm" disabled={busy} onClick={() => onRestore(v.id)}>{a('hsRestore')}</button>}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- the editor ---------- */

export default function SiteEditor() {
  const { a } = useA()
  const nav = useNavigate()
  const frame = useRef(null)
  const draftRef = useRef(null)
  const savedRef = useRef(null)
  const hist = useRef({ past: [], future: [], key: '', at: 0 })
  const [load, setLoad] = useState('loading')
  const [draft, setDraft] = useState(null)
  const [pub, setPub] = useState(null)
  const [versions, setVersions] = useState([])
  const [save, setSave] = useState('saved')
  const [panel, setPanel] = useState('text')
  const [textKey, setTextKey] = useState(CONTENT_KEYS[0])
  const [page, setPage] = useState('/')
  const [device, setDevice] = useState('phone')
  const [nonce, setNonce] = useState(0)
  const [ready, setReady] = useState(false)
  const [asking, setAsking] = useState(false)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [, bump] = useState(0)

  const init = useCallback(async () => {
    setLoad('loading')
    const { data, error } = await supabase.from('site_versions').select('id,kind,snapshot,note,created_at').order('id', { ascending: false }).limit(60)
    if (error || !data) return setLoad('error')
    const dr = data.find((r) => r.kind === 'draft')
    const pubs = data.filter((r) => r.kind === 'publish')
    if (!dr || !pubs.length) return setLoad('error')
    draftRef.current = prune(dr.snapshot) || {}
    savedRef.current = draftRef.current
    hist.current = { past: [], future: [], key: '', at: 0 }
    setDraft(draftRef.current)
    setPub(prune(pubs[0].snapshot) || {})
    setVersions(pubs)
    setSave('saved')
    setLoad('ok')
  }, [])
  useEffect(() => { init() }, [init])

  const apply = useCallback((next) => {
    draftRef.current = next
    setDraft(next)
    bump((n) => n + 1)
  }, [])

  // Every change goes through here: it is recorded for undo, and typing in the same field is merged into one step.
  const change = useCallback((fn, key = '') => {
    const cur = draftRef.current
    const next = prune(fn(clone(cur)))
    if (stable(next) === stable(cur)) return
    const h = hist.current
    const now = Date.now()
    if (!(key && key === h.key && now - h.at < 1200)) {
      h.past.push(cur)
      if (h.past.length > 100) h.past.shift()
    }
    h.key = key; h.at = now; h.future = []
    setMsg({ type: '', text: '' })
    apply(next)
  }, [apply])

  const undo = () => {
    const h = hist.current
    if (!h.past.length) return
    h.future.push(draftRef.current); h.key = ''
    apply(h.past.pop())
  }
  const redo = () => {
    const h = hist.current
    if (!h.future.length) return
    h.past.push(draftRef.current); h.key = ''
    apply(h.future.pop())
  }

  // Autosave the draft shortly after the last change
  useEffect(() => {
    if (load !== 'ok' || !draft || draft === savedRef.current) return undefined
    setSave('saving')
    const snap = draft
    const t = setTimeout(async () => {
      const { error } = await supabase.from('site_versions').update({ snapshot: snap }).eq('kind', 'draft')
      if (error) return setSave('error')
      savedRef.current = snap
      setSave(draftRef.current === snap ? 'saved' : 'saving')
    }, 700)
    return () => clearTimeout(t)
  }, [draft, load])

  // Live preview: send the draft to the page in the frame
  const sendDraft = useCallback(() => {
    frame.current?.contentWindow?.postMessage({ type: 'zeina-draft', snapshot: draftRef.current }, window.location.origin)
  }, [])
  useEffect(() => { if (ready) sendDraft() }, [draft, ready, sendDraft])

  useEffect(() => {
    const onMsg = (e) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      const m = e.data
      if (m?.type === 'zeina-ready') { setReady(true); sendDraft() }
      if (m?.type === 'zeina-edit' && CONTENT[m.key]) { setPanel('text'); setTextKey(m.key) }
      if (m?.type === 'zeina-panel' && PANELS.some(([k]) => k === m.panel)) setPanel(m.panel)
      if (m?.type === 'zeina-edit-product' && typeof m.slug === 'string') nav(`/admin/catalog?edit=${encodeURIComponent(m.slug)}`)
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [nav, sendDraft])

  const dirty = useMemo(() => !!draft && !!pub && stable(draft) !== stable(pub), [draft, pub])
  const problems = useMemo(() => {
    if (!draft) return false
    const links = [...(draft.nav || []), ...(draft.footer || [])]
    return links.some((l) => !safeHref(l.to) || !(l.ar || '').trim() || !(l.en || '').trim()) || (!!draft.banner?.link && !safeHref(draft.banner.link))
  }, [draft])

  const flush = async () => {
    const { error } = await supabase.from('site_versions').update({ snapshot: draftRef.current }).eq('kind', 'draft')
    if (error) throw error
    savedRef.current = draftRef.current
    setSave('saved')
  }

  const publish = async () => {
    setBusy(true); setMsg({ type: '', text: '' })
    try {
      await flush()
      const { error } = await supabase.rpc('publish_site', { p_note: note.slice(0, 200) })
      if (error) throw error
      setAsking(false); setNote('')
      await init()
      setMsg({ type: 'ok', text: a('published') })
    } catch { setMsg({ type: 'err', text: a('publishFailed') }) }
    setBusy(false)
  }

  const discard = async () => {
    if (!window.confirm(a('discardWarn'))) return
    setBusy(true)
    const { error } = await supabase.rpc('discard_site_draft')
    if (error) setMsg({ type: 'err', text: a('failed') }); else { await init(); setMsg({ type: '', text: '' }) }
    setBusy(false)
  }

  const restore = async (id) => {
    setBusy(true)
    const { error } = await supabase.rpc('restore_site_version', { p_id: id })
    if (error) setMsg({ type: 'err', text: a('failed') }); else { await init(); setMsg({ type: 'ok', text: a('hsRestored') }); setPanel('text') }
    setBusy(false)
  }

  if (load === 'loading') return <Loading />
  if (load === 'error') return <ErrorState onRetry={init} />

  const h = hist.current
  const status = save === 'error' ? ['err', a('stErr')] : save === 'saving' ? ['', a('stSaving')] : dirty ? ['warn', a('stChanged')] : ['ok', a('stLive')]

  return (
    <div className="stack">
      <div>
        <h2>{a('siteTitle')}</h2>
        <p className="muted">{a('siteHelp')}</p>
      </div>

      <div className="card editor-bar">
        <div className="row-wrap">
          <button type="button" className="btn btn-outlined sm" onClick={undo} disabled={!h.past.length}><Icon name="undo" /> {a('undoAct')}</button>
          <button type="button" className="btn btn-outlined sm" onClick={redo} disabled={!h.future.length}><Icon name="redo" /> {a('redoAct')}</button>
          <span className={`pill-state ${status[0]}`} role="status">{status[1]}</span>
        </div>
        <div className="row-wrap">
          {dirty && <button type="button" className="btn btn-text sm danger" onClick={discard} disabled={busy}>{a('discard')}</button>}
          <button type="button" className="btn btn-filled sm" onClick={() => setAsking(true)} disabled={busy || !dirty || problems || save !== 'saved'}>
            <Icon name="publish" /> {a('publish')}
          </button>
        </div>
        {asking && (
          <div className="publish-ask">
            <label className="field"><span>{a('publishNote')}</span>
              <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
            </label>
            <div className="form-actions">
              <button type="button" className="btn btn-filled sm" onClick={publish} disabled={busy}>{busy ? a('saving') : a('publishNow')}</button>
              <button type="button" className="btn btn-text sm" onClick={() => setAsking(false)}>{a('cancel')}</button>
            </div>
          </div>
        )}
        {problems && <p className="notice err"><Icon name="error" /> {a('badLink')}</p>}
        {msg.text && <p className={`notice ${msg.type}`} role="status"><Icon name={msg.type === 'ok' ? 'check_circle' : 'error'} /> {msg.text}</p>}
      </div>

      <div className="site-grid">
        <section className="preview-col" aria-label={a('site')}>
          <div className="preview-bar">
            <label className="field inline">
              <span>{a('page')}</span>
              <select value={page} onChange={(e) => { setReady(false); setPage(e.target.value) }}>
                {PAGES.map(([p, l]) => <option key={p} value={p}>{a(l)}</option>)}
              </select>
            </label>
            <div className="seg sm" role="group">
              <button type="button" className={device === 'phone' ? 'on' : ''} onClick={() => setDevice('phone')}><Icon name="smartphone" /> {a('phone_')}</button>
              <button type="button" className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')}><Icon name="desktop_windows" /> {a('desktop')}</button>
            </div>
            <button type="button" className="btn btn-text sm" onClick={() => { setReady(false); setNonce((n) => n + 1) }}><Icon name="refresh" /> <span className="hide-sm">{a('refresh')}</span></button>
          </div>
          <div className={`frame-wrap ${device}`}>
            <iframe key={nonce} ref={frame} name="zeina-preview" title={a('site')} src={page} onLoad={sendDraft} />
          </div>
        </section>

        <aside className="edit-col">
          <div className="panel-tabs" role="tablist">
            {PANELS.map(([k, icon, label]) => (
              <button type="button" key={k} role="tab" aria-selected={panel === k} className={panel === k ? 'on' : ''} onClick={() => setPanel(k)}>
                <Icon name={icon} /><span>{a(label)}</span>
              </button>
            ))}
          </div>
          <div className="card panel-body">
            {panel === 'text' && <TextPanel d={draft} change={change} k={textKey} setK={setTextKey} />}
            {panel === 'style' && <StylePanel d={draft} change={change} />}
            {panel === 'images' && <ImagesPanel d={draft} change={change} />}
            {panel === 'sections' && <SectionsPanel d={draft} change={change} />}
            {panel === 'banner' && <BannerPanel d={draft} change={change} />}
            {panel === 'menu' && <MenuPanel d={draft} change={change} />}
            {panel === 'legal' && <LegalPanel d={draft} change={change} />}
            {panel === 'history' && <HistoryPanel versions={versions} onRestore={restore} busy={busy} />}
          </div>
        </aside>
      </div>
    </div>
  )
}
