import { useLang } from '../lib/i18n'
import { Icon } from './ui'

const FLOW = ['new', 'confirmed', 'shipped', 'delivered']

export default function OrderTimeline({ status, events }) {
  const { t, date } = useLang()
  const at = (s) => (events || []).find((e) => e.status === s)?.created_at

  if (status === 'cancelled') {
    return (
      <ol className="timeline">
        <li className="done"><Icon name="check_circle" /><div><strong>{t('st_new')}</strong>{at('new') && <small>{date(at('new'))}</small>}</div></li>
        <li className="cancelled"><Icon name="cancel" /><div><strong>{t('st_cancelled')}</strong>{at('cancelled') && <small>{date(at('cancelled'))}</small>}</div></li>
      </ol>
    )
  }

  const current = FLOW.indexOf(status)
  return (
    <ol className="timeline">
      {FLOW.map((s, i) => (
        <li key={s} className={i < current ? 'done' : i === current ? 'done now' : ''} aria-current={i === current ? 'step' : undefined}>
          <Icon name={i <= current ? 'check_circle' : 'radio_button_unchecked'} />
          <div><strong>{t(`st_${s}`)}</strong>{at(s) && <small>{date(at(s))}</small>}</div>
        </li>
      ))}
    </ol>
  )
}
