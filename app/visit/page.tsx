import SplitText from '../SplitText'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { DesignSection, type DesignNode } from '../Cafe'
import Navigation from '../Navigation'
import { cafePhone, cafePhoneLabel } from '../cafe-contact'
import './visit.css'

export const metadata = { title: 'Visit & book a table — Breva Café & Kitchen' }

function readSection(view: 'desktop' | 'mobile', file: string): DesignNode {
  return JSON.parse(readFileSync(path.join(process.cwd(), 'app', 'design', view, file + '.json'), 'utf8'))
}

function readVisitDetails(view: 'desktop' | 'mobile'): DesignNode {
  const section = readSection(view, '8')
  const frame = section.children![0]
  const details = frame.children![1]
  const [, , width, height] = details.box
  return {
    ...section,
    box: [0, 0, section.box[2], height],
    children: [{ ...details, box: [frame.box[0], 0, width, height] }],
  }
}

const questions = [
  'Do you take walk-ins?',
  'Can I bring my dog?',
  'Can I work from the café?',
  'Do you cater for allergies?',
  'Is there parking nearby?',
]

export default function VisitPage() {
  return <>
    <Navigation bookingPage />
    <main className="cafe visit-page">
      <section className="visit-intro">
        <p className="eyebrow"><SplitText effect="track">(Visit)</SplitText> — No. 27, KHB MIG Colony, 5th Block, Koramangala, Bengaluru, Karnataka 560095</p>
        <h1><SplitText effect="title">Come by,</SplitText><br /><em><SplitText effect="title" offset={2}>or save a seat.</SplitText></em></h1>
        <p className="intro-copy">Open every day from early morning. Walk-ins are always welcome. For four or more at the weekend, book ahead.</p>
      </section>
      <DesignSection id="opening-hours" label="Opening hours and directions" desktop={readVisitDetails('desktop')} mobile={readVisitDetails('mobile')} />
      <section className="visit-faq">
        <p className="eyebrow"><SplitText effect="track">(02)</SplitText></p>
        <h2><SplitText>Before you come.</SplitText><br /><em><SplitText offset={3}>A few answers.</SplitText></em></h2>
        <p className="intro-copy">The questions we hear most at the door.</p>
        <div className="questions">{questions.map((question,index) =>
          <details key={question} name="visit-faq" open={index === 0}>
            <summary>{question}<span aria-hidden="true" /></summary>
            <p>{index === 0 ? 'Always. Most of the café is kept for walk-ins. Bookings are for groups of four or more, and for weekend brunch.' :
              <>Ask the café directly at <a href={`tel:${cafePhone}`}><SplitText effect="roll">{cafePhoneLabel}</SplitText></a>.</>}</p>
          </details>
        )}</div>
      </section>
      <DesignSection label="Newsletter and contact" desktop={readSection('desktop','13')} mobile={readSection('mobile','13')} />
    </main>
  </>
}
