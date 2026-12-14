import menu from '../../menu/dishes.json'
import type { BookingDetails, Dish, MenuGroup } from './booking.types'

export const STEPS = ['Table', 'Details', 'Food', 'Confirm'] as const
export const STEP = { table: 0, details: 1, food: 2, review: 3 } as const

export const HEADINGS = [
  { eyebrow: `(01) — ${STEPS[0]}`, title: 'When are you coming?' },
  { eyebrow: `(02) — ${STEPS[1]}`, title: 'Who’s booking?' },
  { eyebrow: `(03) — ${STEPS[2]}`, title: 'Hungry already?' },
  { eyebrow: `(04) — ${STEPS[3]}`, title: 'Does this look right?' },
] as const

export const DONE_HEADING = { eyebrow: '(Final step)', title: 'Almost there.' } as const

export const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8] as const
export const LOOKAHEAD_DAYS = 30
export const MAX_DAYS_SHOWN = 14
export const MAX_QTY_PER_DISH = 20
export const SLOT_LENGTH_HOURS = 0.5 // in hours

/** [opens, closes] per weekday, Sunday first. Mirrors the opening hours on the Visit page. */
export const OPENING_HOURS: readonly (readonly [number, number])[] = [
  [8.5, 20], [7.5, 22], [7.5, 22], [7.5, 22], [7.5, 22], [7.5, 23], [8.5, 23],
]

export const TIME_OF_DAY = [
  { label: 'Morning', from: 0, to: 12 },
  { label: 'Afternoon', from: 12, to: 17 },
  { label: 'Evening', from: 17, to: 24 },
] as const

export const EMPTY_BOOKING: BookingDetails = { date: '', time: null, guests: 2, name: '', phone: '' }

export const MENU: MenuGroup[] = menu

export const DISHES: Dish[] = MENU.flatMap(group =>
  group.items.map(item => ({ ...item, cost: Number(item.price.replace(/\D/g, '')) })),
)

export const SHEET_MEDIA_QUERY = '(max-width: 767px)'
export const SHEET_DISMISS_DISTANCE = 110
export const CLOSE_ANIMATION_MS = 240
export const SCROLL_LOCK_CLASS = 'bk-lock'
export const OPEN_HASH = '#booking'
export const OPEN_TRIGGER = /^book a table/i
