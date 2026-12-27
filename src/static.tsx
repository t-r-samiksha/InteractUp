// Used only while building: draws one page as plain HTML.
import { renderToString } from 'react-dom/server'
import App, { titles, warm } from './App'
export { titles }
export const draw = async (page: string) => { await warm(page); return renderToString(<App />) }
/** What search engines and shared links say about each page. */
export const about: Record<string, string> = {
  home: 'InteractUp is a registered national NGO and a free public speaking and leadership community for students and young professionals across India.',
  speak: 'Speak for 30 seconds on a surprise topic and see your pace and filler words. Climb the certificate ladder and try the Streak Arena.',
  floor: 'Practise conversations, debates, group discussions and mock interviews with five AI characters, free in your browser.',
  circles: 'Find your people among 13 InteractUp circles for speaking, skills, startups, live projects and friendship. Almost all are free.',
  colleges: 'Open an InteractUp chapter on your campus, or plan a 2 to 7 day New Delhi immersion for your students and see the starting cost.',
  companies: 'Partner with InteractUp: student teams for audits and youth research, campus activations, national competitions, internships and talks.',
  about: 'Who InteractUp is, what it runs, its impact in numbers, the National Core Committee, past events and how to volunteer.',
}
