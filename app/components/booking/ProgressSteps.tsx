import { STEPS } from './booking.config'
import { TickIcon } from './icons'

type Status = 'done' | 'now' | 'todo'

export default function ProgressSteps({ current, finished }: { current: number; finished: boolean }) {
  const statusOf = (index: number): Status => (finished || index < current ? 'done' : index === current ? 'now' : 'todo')

  return (
    <ol className="bk-road" aria-label="Booking progress">
      {STEPS.map((label, index) => {
        const status = statusOf(index)
        return (
          <li key={label} data-s={status} aria-current={status === 'now' ? 'step' : undefined}>
            <span className="bk-dot">{status === 'done' ? <TickIcon /> : index + 1}</span>
            <span className="bk-lab">{label}</span>
            {index < STEPS.length - 1 && <i className="bk-line"><b /></i>}
          </li>
        )
      })}
    </ol>
  )
}
