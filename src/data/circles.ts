import { community, membership, wa } from './links'

export type Family = 'Speak' | 'Build skills' | 'Do real work' | 'Belong'
export type Circle = {
  id: string; name: string; family: Family; line: string; more: string; get: string
  rhythm: string; cost: string; apply: string; cta: string
}

export const circles: Circle[] = [
  { id: 'fluency', name: 'Fluency & Weekend Sessions', family: 'Speak', line: 'Small-group speaking practice that takes the fear out of a room.', more: 'Led by certified trainer Mrs. Shweta Shukla in batches of only 4, so everyone gets personal feedback. At weekends the floor opens up for debates, speech contests and open fluency rounds.', get: 'Slots on Monday, Wednesday and Friday, impromptu games, body language coaching, verified winner badges and guest speaker workshops. Come regularly and you earn CV review credits, senior mentors, offline meetups and Inner Circle status.', rhythm: 'Weekly batches, plus every weekend', cost: 'Free', apply: 'https://forms.gle/SZy3e6jAoV2F4b1NA', cta: 'Book a fluency slot' },
  { id: 'core-community', name: 'Core Student Community', family: 'Speak', line: 'Mock interviews, national speaking contests and peer learning.', more: 'The main student community, open to every academic stream. This is where most members begin.', get: 'Mock interviews, national competitions, CV review and people to practise with.', rhythm: 'Ongoing', cost: 'Free', apply: membership, cta: 'Fill the free membership form' },
  { id: 'theatre-group', name: 'Theatre Group', family: 'Speak', line: 'Acting, storytelling and scriptwriting for a stronger stage presence.', more: 'Its own name is Weirdo Group, and it meets in Delhi, Bangalore and online. Open to absolute beginners. Practise expression, projection and storytelling through script-reading rounds.', get: 'Script workshops, performance rounds, body language exercises and a welcoming creative crowd.', rhythm: 'Weekend practice', cost: 'Free', apply: 'https://forms.gle/PW6s6u4vn4RMKpxs8', cta: 'Join the theatre group' },
  { id: 'mind-nutrients', name: 'Mind Nutrients', family: 'Build skills', line: 'Learn a hard topic, then teach it in 10 minutes.', more: 'Groups of 6 or 7 pick topics such as AI tools and workflows, financial valuation, policy, healthcare systems and strategy, study them alone, then teach the group against a timer. There are 1 or 2 sessions a week, about 75 minutes each.', get: 'Six complex topics in an hour each week, sharper structuring, and friends who think hard.', rhythm: 'Weekly', cost: 'Free, invite only', apply: 'https://forms.gle/HPDf9FKAobU9k91t7', cta: 'Apply for an invite' },
  { id: 'inspire-talk', name: 'InspireTalk', family: 'Build skills', line: 'Leaders, VPs and founders share what actually worked.', more: 'Speaker sessions with candid playbooks and career lessons. Past guests came from Bain & Company, Paytm and Volvo.', get: 'Direct access to people a few steps ahead of you.', rhythm: 'As speakers are announced', cost: 'Free', apply: community, cta: 'Hear about the next talk' },
  { id: 'linkedin-branding', name: 'LinkedIn Personal Branding', family: 'Build skills', line: 'Build a profile that speaks for you.', more: 'A mastermind group for organic reach, with weekly content prompts, profile audits and mutual support. It is free for people selected from InteractUp’s LinkedIn Launchpad.', get: 'Profile header audits, support that boosts your posts, CV reviews, algorithm updates and joint sessions.', rhythm: 'Lifetime access', cost: '₹2,500', apply: 'https://forms.gle/u7ybJGzvtaaZyimN9', cta: 'See the programme' },
  { id: 'professionals', name: 'InteractUp Professionals', family: 'Build skills', line: 'Cross-industry meetups where people share jobs, not cards.', more: 'More than 400 professionals from over 200 organisations. City meetups and corporate chapters for working professionals across engineering, medicine, law, management, finance and tech, with a saving and investment community. Meetups run in cities such as Bangalore, Delhi NCR and Mumbai, and start in a new city once enough people there sign up. MBA graduates have their own group, listed further down this page.', get: 'Referrals, transitions, insight and project or freelance openings.', rhythm: 'Online and in cities', cost: 'Free', apply: 'https://forms.gle/LbWEk6DzjZNLBHP2A', cta: 'Join, any field' },
  { id: 'live-projects', name: 'Live Projects', family: 'Do real work', line: 'Real company problems, solved out in the field.', more: 'Multi-city assignments: mystery audits, stock and fixed asset audits, market research and corporate collaborations.', get: 'Field experience you can put on a CV.', rhythm: 'By project', cost: 'Open to members', apply: wa("Hi! I'd like to join an InteractUp Live Project."), cta: 'Ask about open projects' },
  { id: 'startup-group', name: 'Start-Up Group', family: 'Do real work', line: 'A launchpad for founders who are just getting started.', more: 'Weekly peer check-ins for early feedback, launch roadblocks and minimum viable products, with funding expos, pitch arenas and co-founder matching.', get: 'MVP testing with the community, co-founder matching, a mentor directory, fundraising worksheets, routes to venture capital and weekend pitch showcases.', rhythm: 'Weekly check-ins', cost: 'Free', apply: wa("Hi! I'm interested in joining the InteractUp Start-Up Group."), cta: 'Bring your idea' },
  { id: 'blueprint-syndicate', name: 'Blueprint Syndicate', family: 'Do real work', line: 'Design, prototype and launch new projects with the core team.', more: 'Design business models, prototype ideas and test them live. You own new community initiatives hands-on, from project management to visual marketing and operations.', get: 'Core team experience, portfolio projects and leadership mentoring.', rhythm: 'Execution based', cost: 'Free partner programme', apply: wa("Hi! I'd like to join the InteractUp Blueprint Syndicate."), cta: 'Apply as a partner' },
  { id: 'connect-circle', name: 'Connect Circle', family: 'Belong', line: 'About 7 to 12 peers, no judgement, real friendships.', more: 'A warm circle for sharing university life, setbacks and weekly wins. Built to beat stress, isolation and loneliness.', get: 'Bi-weekly wellness catch-ups online, offline socials and friendships that last.', rhythm: 'Every two weeks', cost: 'Free', apply: 'https://forms.gle/EJ5njy2RpcLyCZdo7', cta: 'Find a circle' },
  { id: 'interactup-social', name: 'InteractUp Social', family: 'Belong', line: 'Welfare drives in schools and local communities.', more: 'Donation drives, education support, youth mental health and community service, run by members.', get: 'Local volunteer chapters, leadership roles and certified welfare badges.', rhythm: 'Monthly projects', cost: 'Free', apply: community, cta: 'Volunteer locally' },
  { id: 'interactup-international', name: 'InteractUp International', family: 'Belong', line: 'Monthly youth conferences with delegates across borders.', more: 'Online global meets and open speaking cohorts that bring participants together across time zones, with summits and cross-border exchange.', get: 'Global dialogue, delegation routes and an international network.', rhythm: 'Monthly', cost: 'Free', apply: community, cta: 'Join the next meet' },
]
export const byId = (id: string) => circles.find(c => c.id === id)!

export const alsoOpen = [
  { name: 'I work in any other field (CA, engineer, doctor, designer and more)', url: 'https://forms.gle/LbWEk6DzjZNLBHP2A' },
  { name: 'I have an MBA or PGDM', url: 'https://forms.gle/VrsZXdP883nYTSEh6' },
]

/** The only list of upcoming events. InteractUp shares exact dates in its WhatsApp community, so none are invented here. */
export const events = [
  { title: 'Impromptu debates and stage presence', kind: 'Competition', when: 'open now, date shared in the group', text: 'Get a surprise topic, share your ideas in 2 minutes and claim a certified winner badge. Friendly and supportive throughout.', url: community, cta: 'Join the group to register' },
  { title: 'Connect Circle wellness mixer', kind: 'Workshop', when: 'next session, date sent after you sign up', text: 'Share stories, play bonding games and meet people who care how you are doing, not only what you do.', url: 'https://forms.gle/EJ5njy2RpcLyCZdo7', cta: 'Save a seat with a short form' },
  { title: 'Business problem challenge', kind: 'Ongoing challenge', when: 'running now', text: 'Solve practical business and social problems in friendly groups of 3, and practise leading as well as listening.', url: community, cta: 'Join the group to form a team' },
  { title: 'International online meet', kind: 'Every month', when: 'once a month, online', text: 'Speak and make friends with young people from other countries, across time zones.', url: community, cta: 'Join the group for the next date' },
  { title: 'International Youth Summit', kind: 'Once a year', when: 'December edition, ask about the next one', text: 'Global themes, discussions and teamwork between universities. Selection depends on eligibility.', url: wa('Hi InteractUp! When is the next International Youth Summit, and how can I take part?'), cta: 'Ask on WhatsApp' },
]

export const questions = [
  { q: 'Who are you right now?', key: 'who', options: [['ug', 'An undergraduate'], ['pg', 'A postgraduate or specialist'], ['founder', 'An early-stage founder'], ['pro', 'A working professional'], ['artist', 'A writer, actor or artist']] },
  { q: 'What would you change first?', key: 'want', options: [['speak', 'My fear of speaking'], ['brand', 'How people see me online'], ['friends', 'Having real friends around me'], ['think', 'How I solve problems'], ['pitch', 'My startup idea']] },
  { q: 'How much time can you give?', key: 'time', options: [['weekly', 'Every week'], ['fortnight', 'Every two weeks'], ['casual', 'Weekends, when I can']] },
] as const

const score: Record<string, Record<string, number>> = {
  ug: { 'core-community': 3, fluency: 1, 'connect-circle': 1 }, pg: { 'mind-nutrients': 2, 'core-community': 1, 'live-projects': 1 },
  founder: { 'startup-group': 3, 'blueprint-syndicate': 2 }, pro: { professionals: 4, 'linkedin-branding': 1, 'inspire-talk': 1 }, artist: { 'theatre-group': 4 },
  speak: { fluency: 6, 'theatre-group': 3, 'core-community': 2 }, brand: { 'linkedin-branding': 6, 'inspire-talk': 3, professionals: 2 },
  friends: { 'connect-circle': 6, 'interactup-social': 4, 'interactup-international': 2 }, think: { 'mind-nutrients': 6, 'live-projects': 4, 'inspire-talk': 2 },
  pitch: { 'startup-group': 6, 'blueprint-syndicate': 4, 'inspire-talk': 1 },
  weekly: { fluency: 1, 'mind-nutrients': 1, 'startup-group': 1 }, fortnight: { 'connect-circle': 2, 'inspire-talk': 1 }, casual: { 'theatre-group': 1, 'interactup-social': 1, 'core-community': 1 },
}
export const match = (answers: string[]) => {
  const total: Record<string, number> = {}
  answers.forEach(a => Object.entries(score[a] ?? {}).forEach(([id, n]) => (total[id] = (total[id] ?? 0) + n)))
  return Object.entries(total).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => byId(id))
}
