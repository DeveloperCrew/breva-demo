interface Props {
  label: string
  qty: number
  onChange: (delta: number) => void
}

export default function QuantityStepper({ label, qty, onChange }: Props) {
  return (
    <div className="bk-qty" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" aria-label={`One less ${label}`} onClick={() => onChange(-1)}>−</button>
      <output>{qty}</output>
      <button type="button" aria-label={`One more ${label}`} onClick={() => onChange(1)}>+</button>
    </div>
  )
}
