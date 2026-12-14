import SplitText from './SplitText'
import type { CSSProperties } from 'react'
import { cafeEmail } from './cafe-contact'
import './booking.css'

export default function BookingForm({ style }: { style: CSSProperties }) {
  return <a id="booking" className="booking-entry" style={style} href={`mailto:${cafeEmail}?subject=Table%20request`}>
    <SplitText effect="roll">Book a table</SplitText> <span aria-hidden="true">&rarr;</span>
  </a>
}
