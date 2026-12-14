export interface MenuItem {
  name: string
  price: string
  description: string
  tags: string[]
}

export interface MenuGroup {
  name: string
  items: MenuItem[]
}

/** A menu item with its numeric price, used for totals. */
export interface Dish extends MenuItem {
  cost: number
}

/** A dish the guest has added, with its quantity. */
export interface OrderLine extends Dish {
  qty: number
}

/** Quantity per dish name. */
export type Cart = Record<string, number>

export interface BookingDetails {
  /** Local date key, `YYYY-MM-DD`. */
  date: string
  /** Start time in hours since midnight (e.g. 13.5 = 1:30 PM), or null if not chosen. */
  time: number | null
  guests: number
  name: string
  phone: string
}

export type FieldErrors = Partial<Record<'date' | 'time' | 'name' | 'phone', string>>

export type Direction = 'fwd' | 'back'
