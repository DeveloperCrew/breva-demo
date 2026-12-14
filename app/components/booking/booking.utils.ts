import { LOOKAHEAD_DAYS, MAX_DAYS_SHOWN, OPENING_HOURS, SLOT_LENGTH_HOURS, STEP } from './booking.config'
import type { BookingDetails, FieldErrors, OrderLine } from './booking.types'

const pad = (n: number) => String(n).padStart(2, '0')

export const formatINR = (n: number) => '₹' + n.toLocaleString('en-IN')

export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const formatClock = (hours: number) =>
  `${Math.floor(hours) % 12 || 12}:${hours % 1 ? '30' : '00'} ${hours < 12 ? 'AM' : 'PM'}`

export const formatDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

export const pluralize = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`

/** The current wall-clock time in India, regardless of the visitor's own time zone. */
export const nowInIndia = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))

/** Bookable start times for a day. The last seating is an hour before closing, as the kitchen closes then. */
export function getSlots(day: Date, now: Date): number[] {
  const [open, close] = OPENING_HOURS[day.getDay()]
  const earliest = dateKey(day) === dateKey(now) ? now.getHours() + now.getMinutes() / 60 + 0.5 : 0
  const slots: number[] = []
  for (let hour = open; hour <= close - 1; hour += SLOT_LENGTH_HOURS) if (hour >= earliest) slots.push(hour)
  return slots
}

/** The next days that still have at least one free slot. */
export function upcomingDays(now: Date): Date[] {
  return Array.from({ length: LOOKAHEAD_DAYS }, (_, offset) => {
    const day = new Date(now)
    day.setDate(now.getDate() + offset)
    return day
  })
    .filter(day => getSlots(day, now).length > 0)
    .slice(0, MAX_DAYS_SHOWN)
}

export function validateStep(step: number, details: BookingDetails): FieldErrors {
  if (step === STEP.table) {
    if (!details.date) return { date: 'Pick a day.' }
    if (details.time == null) return { time: 'Pick a time.' }
  }
  if (step === STEP.details) {
    const errors: FieldErrors = {}
    if (details.name.trim().length < 2) errors.name = 'Please tell us your name.'
    const digits = details.phone.replace(/\D/g, '').length
    if (digits < 10 || digits > 13) errors.phone = 'Enter a phone number we can reach you on.'
    return errors
  }
  return {}
}

/** Plain-text booking request, shared by the email and WhatsApp hand-offs. */
export function buildRequestText(details: BookingDetails, dayLabel: string, lines: OrderLine[], total: number): string {
  const text = [
    `Date: ${dayLabel}`,
    `Time: ${formatClock(details.time ?? 0)}`,
    `Guests: ${details.guests}`,
    `Name: ${details.name.trim()}`,
    `Phone: ${details.phone.trim()}`,
  ]
  if (lines.length) {
    text.push(
      'Pre-order: ' + lines.map(line => `${line.qty} × ${line.name}`).join(', '),
      `Estimated total: ${formatINR(total)} (service not included)`,
    )
  }
  return text.join('\n')
}
