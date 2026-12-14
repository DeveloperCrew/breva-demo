import { useState } from 'react'
import SplitText from '../../../SplitText'
import { MENU } from '../booking.config'
import type { Cart } from '../booking.types'
import { formatINR, pluralize } from '../booking.utils'
import QuantityStepper from '../QuantityStepper'

interface Props {
  cart: Cart
  count: number
  total: number
  onQuantityChange: (name: string, delta: number) => void
}

export default function FoodStep({ cart, count, total, onQuantityChange }: Props) {
  const [categoryIndex, setCategoryIndex] = useState(0)
  const category = MENU[categoryIndex]

  return (
    <>
      <p className="bk-hint bk-lead">Add at least one food or drink item to review your booking.</p>

      <div className="bk-tabs" role="tablist" aria-label="Menu categories">
        {MENU.map((group, index) => {
          const picked = group.items.reduce((sum, item) => sum + (cart[item.name] ?? 0), 0)
          return (
            <button key={group.name} type="button" role="tab" className="bk-chip" aria-selected={categoryIndex === index} onClick={() => setCategoryIndex(index)}>
              {group.name}{picked > 0 && <i className="bk-badge">{picked}</i>}
            </button>
          )
        })}
      </div>

      <ul key={category.name} className="bk-menu" role="tabpanel" aria-label={category.name}>
        {category.items.map(item => {
          const qty = cart[item.name] ?? 0
          return (
            <li key={item.name} data-on={qty > 0}>
              <div className="bk-dish">
                <b>{item.name}{item.tags.length > 0 && <small>{item.tags.join(' · ')}</small>}</b>
                <span>{item.description}</span>
              </div>
              <em>{item.price}</em>
              {qty > 0
                ? <QuantityStepper label={item.name} qty={qty} onChange={delta => onQuantityChange(item.name, delta)} />
                : <button type="button" className="bk-add" aria-label={`Add ${item.name}`} onClick={() => onQuantityChange(item.name, 1)}>Add</button>}
            </li>
          )
        })}
      </ul>

      {count > 0 && (
        <p className="bk-cartbar">
          <span>{pluralize(count, 'dish', 'dishes')} added</span>
          <b><SplitText effect="count">{formatINR(total)}</SplitText></b>
        </p>
      )}
    </>
  )
}
