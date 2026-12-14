import type { BookingDetails, FieldErrors } from '../booking.types'

interface Props {
  details: BookingDetails
  errors: FieldErrors
  onChange: (patch: Partial<BookingDetails>) => void
}

export default function DetailsStep({ details, errors, onChange }: Props) {
  return (
    <>
      <label className="bk-f">
        <span>Name</span>
        <input value={details.name} onChange={event => onChange({ name: event.target.value })} autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} autoFocus />
        {errors.name && <p className="bk-err" role="alert">{errors.name}</p>}
      </label>
      <label className="bk-f">
        <span>Phone</span>
        <input value={details.phone} onChange={event => onChange({ phone: event.target.value })} type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" aria-invalid={!!errors.phone} />
        {errors.phone && <p className="bk-err" role="alert">{errors.phone}</p>}
      </label>
      <p className="bk-hint">We’ll only use this to confirm your table.</p>
    </>
  )
}
