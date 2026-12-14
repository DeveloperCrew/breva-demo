import SplitText from '../../../SplitText'
import { cafePhone } from '../../../cafe-contact'
import type { BookingDetails } from '../booking.types'
import { formatClock, pluralize } from '../booking.utils'

interface Props {
  details: BookingDetails
  dayLabel: string
  dishCount: number
  whatsappUrl: string
}

export default function DoneStep({ details, dayLabel, dishCount, whatsappUrl }: Props) {
  const recap = [dayLabel, formatClock(details.time ?? 0), pluralize(details.guests, 'guest')]
  if (dishCount) recap.push(pluralize(dishCount, 'dish', 'dishes'))

  return (
    <div className="bk-done">
      <svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" /><path d="m19 33 9 9 18-20" /></svg>
      <p className="bk-done-lead">Your request is ready. Press send in the email that just opened and we’ll confirm your table by phone.</p>
      <p className="bk-recap">{recap.join(' · ')}</p>
      <div className="bk-alt">
        <span>Email didn’t open?</span>
        <a className="bk-chip" href={whatsappUrl} target="_blank" rel="noreferrer"><SplitText effect="roll">Send on WhatsApp</SplitText></a>
        <a className="bk-chip" href={`tel:${cafePhone}`}><SplitText effect="roll">Call us</SplitText></a>
      </div>
    </div>
  )
}
