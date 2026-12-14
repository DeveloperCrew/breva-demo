import SplitText from '../../SplitText'
import type { BookingDetails, OrderLine } from './booking.types'
import { formatClock, formatINR, pluralize } from './booking.utils'

interface Props {
  details: BookingDetails
  dayLabel: string
  lines: OrderLine[]
  total: number
  count: number
}

/** Live summary shown beside the form on desktop. */
export default function BookingAside({ details, dayLabel, lines, total, count }: Props) {
  const rows: [string, string][] = [
    ['Day', dayLabel],
    ['Time', details.time == null ? '' : formatClock(details.time)],
    ['Guests', String(details.guests)],
    ['Name', details.name.trim()],
    ['Phone', details.phone.trim()],
  ]

  return (
    <aside className="bk-aside" aria-label="Your booking summary">
      <p className="bk-eyebrow"><SplitText effect="track">Your booking</SplitText></p>
      <dl className="bk-mini">
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd data-empty={!value}>{value || '—'}</dd></div>
        ))}
      </dl>

      <p className="bk-eyebrow"><SplitText effect="track">Your order</SplitText></p>
      {lines.length ? (
        <ul className="bk-mini-food">
          {lines.map(line => (
            <li key={line.name}>
              <span>{line.name}<small>× {line.qty}</small></span>
              <em><SplitText effect="count">{formatINR(line.cost * line.qty)}</SplitText></em>
            </li>
          ))}
        </ul>
      ) : <p className="bk-hint">Your booking requires at least one menu item.</p>}

      <div className="bk-aside-total">
        <span>Estimated total</span>
        <b><SplitText effect="count">{formatINR(total)}</SplitText></b>
        <small>{count ? `${pluralize(count, 'dish', 'dishes')} · service not included` : 'Pay at the café'}</small>
      </div>
    </aside>
  )
}
