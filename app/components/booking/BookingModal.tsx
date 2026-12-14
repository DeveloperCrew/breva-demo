'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import SplitText from '../../SplitText'
import { cafeEmail, cafePhone } from '../../cafe-contact'
import BookingAside from './BookingAside'
import {
  CLOSE_ANIMATION_MS, DONE_HEADING, HEADINGS, OPEN_HASH, OPEN_TRIGGER, SCROLL_LOCK_CLASS, STEP,
} from './booking.config'
import { buildRequestText } from './booking.utils'
import { useBookingFlow } from './hooks/useBookingFlow'
import { useSheetDrag } from './hooks/useSheetDrag'
import { ArrowIcon } from './icons'
import ProgressSteps from './ProgressSteps'
import DetailsStep from './steps/DetailsStep'
import DoneStep from './steps/DoneStep'
import FoodStep from './steps/FoodStep'
import ReviewStep from './steps/ReviewStep'
import TableStep from './steps/TableStep'
import './booking-modal.css'

export default function BookingModal() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLFormElement>(null)
  const [closing, setClosing] = useState(false)
  const flow = useBookingFlow()
  const { details, step, done, lines, total, count, dayLabel } = flow
  const { refreshClock, resetIfFinished } = flow

  const open = useCallback(() => {
    refreshClock()
    setClosing(false)
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
      document.documentElement.classList.add(SCROLL_LOCK_CLASS)
    }
  }, [refreshClock])

  const close = useCallback(() => {
    setClosing(true)
    setTimeout(() => {
      dialogRef.current?.close()
      document.documentElement.classList.remove(SCROLL_LOCK_CLASS)
      panelRef.current?.style.setProperty('--dy', '0px')
      setClosing(false)
      resetIfFinished()
    }, CLOSE_ANIMATION_MS)
  }, [resetIfFinished])

  // Every "Book a table" link or button on the site opens this popup (the link's own href is the no-JS fallback).
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const trigger = (event.target as Element).closest?.('a,button')
      if (trigger && !trigger.closest('dialog.bk') && OPEN_TRIGGER.test(trigger.textContent?.trim() ?? '')) {
        event.preventDefault()
        open()
      }
    }
    document.addEventListener('click', onClick)
    if (location.hash === OPEN_HASH) open()
    return () => document.removeEventListener('click', onClick)
  }, [open])

  const sheetDrag = useSheetDrag(panelRef, close)

  const requestText = buildRequestText(details, dayLabel, lines, total)
  const openEmail = () => {
    location.href = `mailto:${cafeEmail}?subject=${encodeURIComponent('Table request')}&body=${encodeURIComponent(requestText)}`
  }
  const whatsappUrl = `https://wa.me/${cafePhone.slice(1)}?text=${encodeURIComponent('Hi Breva, I would like to request a table.\n' + requestText)}`

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (done || ((step === STEP.food || step === STEP.review) && count === 0)) return
    if (step === STEP.review) { openEmail(); flow.markDone() } else flow.next()
  }

  const heading = done ? DONE_HEADING : HEADINGS[step]
  const primaryLabel = step === STEP.review ? 'Send request' : step === STEP.food ? 'Review' : 'Continue'

  return (
    <dialog ref={dialogRef} className="bk" data-state={closing ? 'closing' : 'open'} aria-labelledby="bk-title"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <form ref={panelRef} className="bk-panel" noValidate onSubmit={handleSubmit}>
        <div className="bk-main">
          <div className="bk-head" {...sheetDrag}>
            <span className="bk-grab" aria-hidden="true" />
            <div className="bk-top">
              <div>
                <p className="bk-eyebrow"><SplitText effect="track">{heading.eyebrow}</SplitText></p>
                <h2 id="bk-title">{heading.title}</h2>
              </div>
              <button type="button" className="bk-x" aria-label="Close booking" onClick={close}>×</button>
            </div>
            <ProgressSteps current={step} finished={done} />
          </div>

          <div className="bk-body">
            {flow.now && (done
              ? <DoneStep details={details} dayLabel={dayLabel} dishCount={count} whatsappUrl={whatsappUrl} />
              : <div key={step} className="bk-step" data-dir={flow.direction} data-shake={flow.shakeCount}>
                {step === STEP.table && <TableStep details={details} errors={flow.errors} days={flow.days} times={flow.times} today={flow.now}
                  hasSelectedDay={!!flow.selectedDay} onSelectDay={flow.selectDay} onChange={flow.updateDetails} />}
                {step === STEP.details && <DetailsStep details={details} errors={flow.errors} onChange={flow.updateDetails} />}
                {step === STEP.food && <FoodStep cart={flow.cart} count={count} total={total} onQuantityChange={flow.changeQuantity} />}
                {step === STEP.review && <ReviewStep details={details} dayLabel={dayLabel} lines={lines} total={total} onEdit={flow.goTo} />}
              </div>)}
          </div>

          <div className="bk-foot">
            {done ? <>
              <button type="button" className="bk-ghost" onClick={openEmail}>Open email again</button>
              <button type="button" className="bk-go" onClick={close}>Done</button>
            </> : <>
              {step > STEP.table && <button type="button" className="bk-ghost" onClick={flow.back}>Back</button>}
              <button type="submit" className="bk-go" disabled={step === STEP.food && count === 0}>{primaryLabel}<ArrowIcon /></button>
            </>}
          </div>
        </div>

        <BookingAside details={details} dayLabel={dayLabel} lines={lines} total={total} count={count} />
      </form>
    </dialog>
  )
}
