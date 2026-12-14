import SplitText from '../../../SplitText'
import { STEP } from '../booking.config'
import type { BookingDetails, OrderLine } from '../booking.types'
import { formatClock, formatINR } from '../booking.utils'

interface Props {
  details: BookingDetails
  dayLabel: string
  lines: OrderLine[]
  total: number
  onEdit: (step: number) => void
}

export default function ReviewStep({ details, dayLabel, lines, total, onEdit }: Props) {
  const rows: [label: string, value: string, editStep: number][] = [
    ['Day', dayLabel, STEP.table],
    ['Time', formatClock(details.time ?? 0), STEP.table],
    ['Guests', String(details.guests), STEP.table],
    ['Name', details.name.trim(), STEP.details],
    ['Phone', details.phone.trim(), STEP.details],
  ]

  return (
    <>
      <dl className="bk-sum">
        {rows.map(([label, value, editStep]) => (
          <div key={label}>
            <dt>{label}</dt><dd>{value}</dd>
            <button type="button" className="bk-edit" aria-label={`Edit ${label}`} onClick={() => onEdit(editStep)}>Edit</button>
          </div>
        ))}
      </dl>

      <div className="bk-sum-food">
        <div className="bk-sum-head">
          <span>Pre-order</span>
          <button type="button" className="bk-edit" onClick={() => onEdit(STEP.food)}>{lines.length ? 'Edit' : 'Add'}</button>
        </div>
        {lines.length > 0 && (
          <ul>
            {lines.map(line => (
              <li key={line.name}>
                <span>{line.qty} × {line.name}</span>
                <em><SplitText effect="count">{formatINR(line.cost * line.qty)}</SplitText></em>
              </li>
            ))}
          </ul>
        )}
        <p className="bk-total"><span>Estimated total</span><b><SplitText effect="count">{formatINR(total)}</SplitText></b></p>
        <p className="bk-hint">{lines.length ? 'Service not included. Paid at the café.' : 'No dishes. You can order when you arrive.'}</p>
      </div>
    </>
  )
}
