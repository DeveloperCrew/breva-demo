import SplitText from '../../../SplitText'
import { cafePhone } from '../../../cafe-contact'
import { GUEST_OPTIONS, TIME_OF_DAY } from '../booking.config'
import type { BookingDetails, FieldErrors } from '../booking.types'
import { dateKey, formatClock } from '../booking.utils'

interface Props {
  details: BookingDetails
  errors: FieldErrors
  days: Date[]
  times: number[]
  today: Date
  hasSelectedDay: boolean
  onSelectDay: (day: Date) => void
  onChange: (patch: Partial<BookingDetails>) => void
}

export default function TableStep({ details, errors, days, times, today, hasSelectedDay, onSelectDay, onChange }: Props) {
  return (
    <>
      <div className="bk-f">
        <span>Day</span>
        <div className="bk-dates" role="group" aria-label="Day">
          {days.map(day => {
            const isToday = dateKey(day) === dateKey(today)
            return (
              <button key={dateKey(day)} type="button" className="bk-chip bk-date" aria-pressed={details.date === dateKey(day)} onClick={() => onSelectDay(day)}>
                <small>{isToday ? 'Today' : day.toLocaleDateString('en-GB', { weekday: 'short' })}</small>
                <b>{day.getDate()}</b>
                <small>{day.toLocaleDateString('en-GB', { month: 'short' })}</small>
              </button>
            )
          })}
        </div>
        {errors.date && <p className="bk-err" role="alert">{errors.date}</p>}
      </div>

      <div className="bk-f">
        <span>Time</span>
        {hasSelectedDay ? (
          <div className="bk-tgroups" role="group" aria-label="Time">
            {TIME_OF_DAY.map(({ label, from, to }) => {
              const slots = times.filter(hour => hour >= from && hour < to)
              return slots.length > 0 && (
                <div key={label}>
                  <p className="bk-sub">{label}</p>
                  <div className="bk-times">
                    {slots.map(hour => (
                      <button key={hour} type="button" className="bk-chip" aria-pressed={details.time === hour} onClick={() => onChange({ time: hour })}>
                        {formatClock(hour)}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ) : <p className="bk-hint">Pick a day first.</p>}
        {errors.time && <p className="bk-err" role="alert">{errors.time}</p>}
      </div>

      <div className="bk-f">
        <span>Guests</span>
        <div className="bk-guests" role="group" aria-label="Guests">
          {GUEST_OPTIONS.map(guests => (
            <button key={guests} type="button" className="bk-chip bk-n" aria-pressed={details.guests === guests} onClick={() => onChange({ guests })}>{guests}</button>
          ))}
        </div>
        <p className="bk-hint">Up to 8 people. Bigger group? <a href={`tel:${cafePhone}`}><SplitText effect="roll">Call us</SplitText></a>.</p>
      </div>
    </>
  )
}
