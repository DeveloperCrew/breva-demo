import type { ReactNode } from 'react'
import HoursBadge from './HoursBadge'
import BookingModal from './components/booking/BookingModal'
import Motion from './Motion'
import ScrollGlide from './ScrollGlide'
import CursorDot from './CursorDot'
import '@fontsource-variable/inter'
import './style.css'
import './cafe.css'
import './motion.css'

export const metadata = { title: 'Breva | Café & Kitchen' }

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>
    {children}
    <HoursBadge />
    <BookingModal />
    <Motion />
    <ScrollGlide />
    <CursorDot />
  </body></html>
}
