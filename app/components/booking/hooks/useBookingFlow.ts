import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DISHES, EMPTY_BOOKING, MAX_QTY_PER_DISH, STEP } from '../booking.config'
import type { BookingDetails, Cart, Direction, FieldErrors, OrderLine } from '../booking.types'
import { dateKey, formatDay, getSlots, nowInIndia, upcomingDays, validateStep } from '../booking.utils'

/** All booking state and transitions. Rendering lives in the components. */
export function useBookingFlow() {
  const [now, setNow] = useState<Date | null>(null)
  const [details, setDetails] = useState<BookingDetails>(EMPTY_BOOKING)
  const [cart, setCart] = useState<Cart>({})
  const [step, setStep] = useState<number>(STEP.table)
  const [direction, setDirection] = useState<Direction>('fwd')
  const [done, setDone] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [shakeCount, setShakeCount] = useState(0)

  const doneRef = useRef(done)
  useEffect(() => { doneRef.current = done }, [done])

  const days = useMemo(() => (now ? upcomingDays(now) : []), [now])
  const selectedDay = days.find(day => dateKey(day) === details.date)
  const times = selectedDay && now ? getSlots(selectedDay, now) : []
  const dayLabel = selectedDay ? formatDay(selectedDay) : ''

  const lines: OrderLine[] = DISHES.filter(dish => cart[dish.name]).map(dish => ({ ...dish, qty: cart[dish.name] }))
  const total = lines.reduce((sum, line) => sum + line.cost * line.qty, 0)
  const count = lines.reduce((sum, line) => sum + line.qty, 0)

  const refreshClock = useCallback(() => setNow(nowInIndia()), [])

  const updateDetails = useCallback((patch: Partial<BookingDetails>) => {
    setDetails(current => ({ ...current, ...patch }))
    setErrors({})
  }, [])

  const selectDay = useCallback((day: Date) => {
    if (!now) return
    const stillValid = details.time != null && getSlots(day, now).includes(details.time)
    updateDetails({ date: dateKey(day), time: stillValid ? details.time : null })
  }, [now, details.time, updateDetails])

  const changeQuantity = useCallback((name: string, delta: number) => {
    setCart(current => {
      const updated = { ...current }
      const qty = (current[name] ?? 0) + delta
      if (qty <= 0) delete updated[name]
      else updated[name] = Math.min(qty, MAX_QTY_PER_DISH)
      return updated
    })
  }, [])

  const goTo = useCallback((target: number) => {
    setDirection(target < step ? 'back' : 'fwd')
    setErrors({})
    setStep(target)
  }, [step])

  const next = useCallback(() => {
    const found = validateStep(step, details)
    setErrors(found)
    if (Object.keys(found).length) { setShakeCount(count => count + 1); return }
    goTo(step + 1)
  }, [step, details, goTo])

  const back = useCallback(() => goTo(step - 1), [goTo, step])

  const reset = useCallback(() => {
    setDetails(EMPTY_BOOKING); setCart({}); setStep(STEP.table); setDone(false); setErrors({})
  }, [])

  /** Starts a fresh booking next time, but only once a finished one has been dismissed. */
  const resetIfFinished = useCallback(() => { if (doneRef.current) reset() }, [reset])

  return {
    now, details, cart, step, direction, done, errors, shakeCount,
    days, selectedDay, times, dayLabel, lines, total, count,
    refreshClock, updateDetails, selectDay, changeQuantity,
    goTo, next, back, markDone: () => setDone(true), resetIfFinished,
  }
}

export type BookingFlow = ReturnType<typeof useBookingFlow>
