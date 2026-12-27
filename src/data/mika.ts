import { circles, events } from './circles'
import { intern, faq, gains, metrics, mission, motto, news, perks, quotes, shots, team, who } from './people'
import { arenas, chapterBenefits, covers, partnerWays, places as delhi, tracks } from './partners'
import { formats, levels, ranking, minWords, targets } from './speak'
import { phone } from './links'

/** Every spot on the site Mika can walk someone to. */
export const spots = {
  home: { page: 'home', at: undefined, label: 'the front page' },
  booth: { page: 'speak', at: 'booth', label: 'the 30-second booth' },
  floor: { page: 'floor', at: undefined, label: 'the Open Floor, a hall of AI people to talk, debate, discuss and tell stories with' },
  ladder: { page: 'speak', at: 'ladder', label: 'the streak ladder' },
  post: { page: 'speak', at: 'post', label: 'the LinkedIn post builder' },
  arena: { page: 'speak', at: 'arena', label: 'the Streak Arena' },
  join: { page: 'home', at: 'join', label: 'how to join free' },
  upcoming: { page: 'home', at: 'events', label: 'the upcoming events' },
  faq: { page: 'home', at: 'faq', label: 'the common questions' },
  offers: { page: 'home', at: 'offers', label: 'the list of everything InteractUp does' },
  match: { page: 'circles', at: 'match', label: 'the circle match' },
  circles: { page: 'circles', at: 'ring', label: 'all 13 circles' },
  startup: { page: 'circles', at: 'startup', label: 'the elevator pitch' },
  nutrients: { page: 'circles', at: 'nutrients', label: 'Mind Nutrients' },
  planner: { page: 'colleges', at: 'planner', label: 'the immersion planner' },
  command: { page: 'colleges', at: 'command', label: 'the Blind Commander game' },
  chapter: { page: 'colleges', at: 'chapter', label: 'college chapters' },
  brief: { page: 'companies', at: 'brief', label: 'the brief builder' },
  audit: { page: 'companies', at: 'audit', label: 'the mystery shopper game' },
  partner: { page: 'companies', at: 'partner', label: 'ways to partner with InteractUp' },
  about: { page: 'about', at: undefined, label: 'the About page' },
  impact: { page: 'about', at: 'numbers', label: 'the impact numbers' },
  team: { page: 'about', at: 'team', label: 'the core committee' },
  wall: { page: 'about', at: 'wall', label: 'the museum of past nights' },
  volunteer: { page: 'about', at: 'volunteer', label: 'volunteering' },
  intern: { page: 'about', at: 'intern', label: 'the internship' },
  news: { page: 'about', at: 'news', label: 'the news' },
} as const
export type Spot = keyof typeof spots

export type Note = { id: string; k: string; say: string; go?: Spot; next?: string[] }
/** What Mika knows by heart. `k` holds the words people use when they mean this. */
export const notes: Note[] = [
  { id: 'floor', k: 'hall floor debate argue debating argument strangers characters group discussion gd story storytelling relay', say: 'The Open Floor is a hall with five AI people in it. Talk to any of them, win a debate, practise a group discussion, or build a story one line at a time.', go: 'floor', next: ['Take me there', 'Practise an interview'] },
  { id: 'fear', k: 'scared afraid fear nervous anxiety anxious shy stage fright confidence confident shaking freeze blank introvert panic', say: 'Almost everyone here started that way. Begin alone in the 30-second booth, where nobody is watching. Then try a fluency batch: only 4 people, and free.', go: 'booth', next: ['Tell me about fluency batches', 'Practise an interview'] },
  { id: 'what', k: 'interactup about ngo organisation organization mission what do does purpose', say: 'InteractUp is a registered national NGO and a free community where students and professionals practise speaking, work on real projects and make real friends. It has 6,000+ members and reaches 45+ campuses.', go: 'about', next: ['How do I join?', 'Show me around'] },
  { id: 'contact', k: 'contact phone whatsapp number email reach message call talk human person', say: `The quickest way to a human is WhatsApp, on ${phone}. The link is at the bottom of every page.`, next: ['How do I join?'] },
  { id: 'world', k: 'international abroad anywhere nepal outside india global country countries online', say: 'Yes, anyone can join from anywhere. InteractUp International runs monthly online meets across time zones.', go: 'circles', next: ['How do I join?'] },
  { id: 'join', k: 'join register signup sign member membership start begin enrol enroll', say: 'Joining is free, in any stream. Fill the short membership form, then join the WhatsApp group. Both are on the front page.', go: 'join', next: ['Is it really free?', 'What are the circles?'] },
  { id: 'free', k: 'free cost price fee fees pay money charge paid expensive', say: 'The community is free. The one paid circle is LinkedIn Personal Branding, at ₹2,500 for lifetime access. Campus immersions start from ₹3,000 per student per day.', go: 'circles', next: ['How do I join?', 'Plan a campus immersion'] },
  { id: 'circles', k: 'circles circle groups initiatives programs programmes communities list thirteen 13', say: 'There are thirteen circles, in four families: speak, build skills, do real work, and belong. Tell me what you want to change and I will name one.', go: 'circles', next: ['I want friends', 'I have a startup idea', 'I am scared of speaking'] },
  { id: 'friends', k: 'friends friend lonely alone isolated belong stress burnout sad support wellbeing wellness', say: 'Then meet Connect Circle: about 7 to 12 peers, every two weeks, no judgement. It is made for exactly that feeling.', go: 'circles', next: ['How do I join?', 'What are the circles?'] },
  { id: 'startup', k: 'startup start-up founder idea pitch deck funding cofounder co-founder business entrepreneur investor vc', say: 'Bring it to the Start-Up Group. You get weekly check-ins, co-founder matching, real users to test with, and pitch practice at weekends. Try the lift here: it only climbs while you talk.', go: 'startup', next: ['Practise a founder pitch', 'What are the circles?'] },
  { id: 'interview', k: 'interview interviews cv resume placement job career', say: 'The Core Student Community runs mock interviews and CV reviews. To practise now, talk to Leela on the Open Floor. She interviews people for a living.', go: 'floor', next: ['Practise an interview', 'How do I join?'] },
  { id: 'chapter', k: 'college campus university chapter faculty dean professor institution partner', say: 'Colleges can open an InteractUp chapter for competitions, live projects, internships and international delegations. New national initiatives reach partner colleges first.', go: 'chapter', next: ['Plan a campus immersion', 'Do you work with companies?'] },
  { id: 'immersion', k: 'immersion campus delhi trip cohort itinerary days', say: 'The New Delhi immersion runs 2 to 7 days for 20 or more students, from ₹3,000 per student per day. Stay, meals, workshops and guided sightseeing are covered. The planner builds your day plan and starting cost live.', go: 'planner', next: ['How do college chapters work?'] },
  { id: 'company', k: 'company companies corporate audit research activation hire campaign market b2b', say: 'Companies put trained student teams on mystery audits, stock and asset audits, youth research, campus activations and national contests. Write a short brief and it opens in WhatsApp, ready to send.', go: 'brief', next: ['Show me the impact', 'Who runs InteractUp?'] },
  { id: 'partner', k: 'partner partners partnership sponsor sponsorship collaborate collaboration brand', say: 'Brands, institutions and NGOs can sponsor an event, share internships and projects, run a programme together, or send a speaker. Pick one and it opens a WhatsApp message to the team.', go: 'partner', next: ['Show me the impact', 'What work do teams do?'] },
  { id: 'impact', k: 'impact numbers statistics stats results proof members how many', say: '6,000+ members, 45+ campuses and 120+ national speaking and debate showcases. All five numbers are on the About page.', go: 'impact', next: ['See past events', 'Who runs InteractUp?'] },
  { id: 'team', k: 'team committee president leader leaders who runs founder secretary megha nayna', say: 'Megha is the President and Nayna is the General Secretary, with a core committee of members around them. You can meet each of them on the About page.', go: 'team', next: ['Can I volunteer?', 'See past events'] },
  { id: 'volunteer', k: 'volunteer volunteering ngo help contribute letter recommendation lor', say: 'Volunteers join the National Core Committee and get an offer letter, a certificate of tenure, a performance-based recommendation letter, alumni access, and what InteractUp describes as a community fund and a 20-year board share. Ask the team for the exact terms. One message on WhatsApp starts round one.', go: 'volunteer', next: ['Who runs InteractUp?'] },
  { id: 'intern', k: 'intern internship internships stipend', say: 'The internship is remote and part-time: about 2 hours a day, for at least 91 working days. You help with outreach, groups, posts and events. It is a profit-sharing role, and the form does not mention a fixed stipend.', go: 'intern', next: ['Can I volunteer?', 'How do I join?'] },
  { id: 'events', k: 'museum gallery past talk talks speakers photos videos reels debate jam extempore', say: 'Guests from Bain, Paytm and Volvo have spoken here, and members battle it out in JAM, turncoat and mock press. You can walk past the posters and clips in the museum.', go: 'wall', next: ['What is turncoat?', 'How do I join?'] },
  { id: 'upcoming', k: 'event events upcoming next date dates when schedule summit meet', say: 'Five are listed on the front page: debates, the Connect Circle mixer, a business challenge, monthly international meets and the yearly youth summit. Exact dates are shared in the WhatsApp community.', go: 'upcoming', next: ['How do I join?', 'See past events'] },
  { id: 'turncoat', k: 'turncoat rules', say: 'You argue for a topic, and halfway through you must argue against it. It is chaos, and it is the fastest way to learn to think on your feet. To try it, win a debate on the Open Floor, then press Argue the other side.', go: 'floor', next: ['Take me there', 'Practise an interview'] },
  { id: 'streak', k: 'streak ladder certificate certificates verify rank bronze silver gold', say: 'You climb six certificate levels by winning speaking contests, from Bronze 2 up to Gold 1. Losing never sends you back down. You can practise the climb here: score well in a 30-second round, move up, and download a practice certificate. Official ones come from InteractUp events.', go: 'ladder', next: ['Try the booth', 'How do I join?'] },
  { id: 'arena', k: 'arena streak arena block blocks land map challenge central event', say: 'The Streak Arena is a competition map with up to 10,000 blocks. Win a Central Event to get a new block, or win a one-on-one challenge to take one. Here you can practise against the AI team: speaking rounds win new blocks, and debates on the Open Floor take theirs.', go: 'arena', next: ['How do certificates work?', 'How do I join?'] },
  { id: 'offers', k: 'offer offers everything services features provide list all', say: 'The front page has a plain list of everything you can do here, from speaking practice to college chapters and company projects. Tap one to go straight to it.', go: 'offers', next: ['How do I join?', 'Is it really free?'] },
  { id: 'linkedin', k: 'linkedin post personal branding profile online presence', say: 'There is a post builder right here: pick what you did, add one honest line, and copy the draft. For the long game, the LinkedIn circle does profile audits and weekly prompts.', go: 'post', next: ['Is it really free?'] },
  { id: 'news', k: 'news latest announcement announcements update new', say: 'The last news here is from May 2026: fluency batch slots, a Bangalore meetup, and passing 5,000 members. Check the dates with the team on WhatsApp before you plan around them.', go: 'news', next: ['See past events'] },
  { id: 'you', k: 'you your name mika robot real ai human who are', say: 'I am Mika, the microphone. I live on this site, I know my way around it, and I am a much better listener than most microphones. I am software, not a person.', next: ['Show me around', 'Practise an interview'] },
]

export const tour: { go: Spot; say: string }[] = [
  { go: 'booth', say: 'First stop, the stage. Pick a room of 4, 12 or 120. They lean in while you talk, and check their phones when you go quiet.' },
  { go: 'match', say: 'This is where strangers become your people. Three questions, and the empty seats start to fill with the circles that suit you.' },
  { go: 'wall', say: 'This is the museum of past nights. Scroll to walk, drag to look around, and tap a frame to see it up close.' },
  { go: 'command', say: 'For colleges, play Blind Commander. Guide a blindfolded teammate to the mic, then add the game to a New Delhi immersion for your students.' },
  { go: 'audit', say: 'For companies, be the mystery shopper. Find five problems in this shop, then ask a student team to check your real ones.' },
  { go: 'home', say: 'That is the whole house. Now it is your turn to speak. What would you like to do first?' },
]

// a quick way to the games
notes.push(
  { id: 'games', k: 'game games play fun blind commander maze shopper challenge', say: 'There are two here. Blind Commander: guide a teammate who cannot see. Mystery shopper: catch five problems in a shop. Start with the blindfold.', go: 'command', next: ['Take me to the mystery shopper'] },
  { id: 'shopper', k: 'mystery shopper shop store', say: 'Five things are wrong in that shop, and you have 45 seconds. Look carefully at the people too.', go: 'audit', next: ['Show me the impact'] },
)

export const starters = ['Show me around', 'I am scared of speaking', 'Practise an interview', 'Bring this to my college']

/** The whole public fact sheet as text. scripts/facts.mjs writes it to api/_facts.ts for the server. */
export const factSheet = () => [
  'WHAT IT IS\n' + notes.map(n => `- ${n.say}`).join('\n'),
  `WHO WE ARE\n- ${who}`,
  `MISSION\n- ${mission}\n- Motto: ${motto}`,
  'WHAT PEOPLE GET\n' + gains.map(([a, b]) => `- ${a}: ${b}`).join('\n'),
  'CIRCLES\n' + circles.map(c => `- ${c.name} (${c.family}). ${c.line} ${c.more} You get: ${c.get} Rhythm: ${c.rhythm}. Cost: ${c.cost}.`).join('\n'),
  'UPCOMING EVENTS\n' + events.map(e => `- ${e.title} (${e.kind}). When: ${e.when}. ${e.text}`).join('\n'),
  'QUESTIONS PEOPLE ASK\n' + faq.map(([q, a]) => `- ${q} ${a}`).join('\n'),
  'COLLEGE CHAPTERS\n' + chapterBenefits.map(([a, b]) => `- ${a}: ${b}`).join('\n'),
  `NEW DELHI IMMERSION\n- 2 to 7 days, 20+ students, from ₹3,000 per student per day.\n- Covers: ${covers.join(', ')}.\n- Activities: ${arenas.map(([a, b]) => `${a} (${b})`).join('; ')}\n- Places: ${delhi.map(p => p.n).join(', ')}.`,
  'COMPANY WORK\n' + tracks.map(t => `- ${t.t}: ${t.d}`).join('\n'),
  'WAYS TO PARTNER\n' + partnerWays.map(w => `- ${w.t} (${w.who}). You do: ${w.give} You get: ${w.get}`).join('\n'),
  'SPEAKING FORMATS\n' + formats.map(([a, b]) => `- ${a}: ${b}`).join('\n'),
  `STREAK LADDER\n- ${levels.join(', ')}. A loss never resets the level. On this site people climb the same levels for practice with scored 30-second rounds (needs ${targets.join(', ')} out of 100, at least ${minWords} words) and download a practice certificate, which is not an official one.\nSTREAK ARENA\n- A competition map of up to 10,000 blocks. Winning a Central Event adds one new block. Winning a one-on-one challenge takes a block from the opponent. Rank order: ${ranking.join(', then ')}. Players open their account with the code on their event certificate.`,
  'NUMBERS\n' + metrics.map(([a, b, c]) => `- ${a} ${b}. ${c}.`).join('\n'),
  'CORE COMMITTEE\n' + team.map(t => `- ${t.n}, ${t.r}`).join('\n'),
  'VOLUNTEER BENEFITS (as stated by InteractUp, ask the team for exact terms, never promise money)\n' + perks.map(([a, b]) => `- ${a}: ${b}`).join('\n'),
  'INTERNSHIP WITH THE CORE TEAM (never promise pay)\n' + [...intern.facts, ...intern.work, ...intern.get].map(([a, b]) => `- ${a}: ${b}`).join('\n') + `\n- ${intern.pay}\n- ${intern.ready}`,
  'NEWS (from May 2026, may be out of date)\n' + news.map(([a, b]) => `- ${a}: ${b}`).join('\n'),
  'PAST EVENTS\n' + shots.map(s => `- ${s.t}: ${s.d}`).join('\n'),
  'MEMBERS SAY\n' + quotes.map(q => `- ${q.n}: ${q.q}`).join('\n'),
].join('\n\n')
