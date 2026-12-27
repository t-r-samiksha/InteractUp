import { community, wa } from './links'

export type Family = 'Speak' | 'Build skills' | 'Do real work' | 'Belong'
export type Circle = {
  id: string; name: string; family: Family; line: string; more: string; get: string
  rhythm: string; cost: string; apply: string; cta: string
}

export const circles: Circle[] = [
  { id: 'fluency', name: 'Fluency & Weekend Sessions', family: 'Speak', line: 'Small-group speaking practice that takes the fear out of a room.', more: 'Led by certified trainer Mrs. Shweta Shukla in batches of only 4, so everyone gets personal feedback.', get: 'Slots on Monday, Wednesday and Friday, impromptu games, body language coaching, verified winner badges, and a route into the Inner Circle for regulars.', rhythm: 'Weekly batches, plus every weekend', cost: 'Free', apply: 'https://forms.gle/SZy3e6jAoV2F4b1NA', cta: 'Book a fluency slot' },
  { id: 'core-community', name: 'Core Student Community', family: 'Speak', line: 'Mock interviews, national speaking contests and peer learning.', more: 'The main student community, open to every academic stream. This is where most members begin.', get: 'Mock interviews, national competitions, CV review and people to practise with.', rhythm: 'Ongoing', cost: 'Free', apply: community, cta: 'Join on WhatsApp' },
  { id: 'theatre-group', name: 'Theatre Group', family: 'Speak', line: 'Acting, storytelling and scriptwriting for a stronger stage presence.', more: 'Open to absolute beginners. Practise expression, projection and storytelling through script-reading rounds.', get: 'Script workshops, performance rounds, body language exercises and a welcoming creative crowd.', rhythm: 'Weekend practice', cost: 'Free', apply: 'https://forms.gle/PW6s6u4vn4RMKpxs8', cta: 'Join the theatre group' },
  { id: 'mind-nutrients', name: 'Mind Nutrients', family: 'Build skills', line: 'Learn a hard topic, then teach it in 10 minutes.', more: 'Groups of 6 or 7 pick topics such as AI workflows, valuation, policy, healthcare systems and strategy, study them alone, then teach the group against a timer.', get: 'Six complex topics in an hour each week, sharper structuring, and friends who think hard.', rhythm: 'Weekly', cost: 'Free, invite only', apply: 'https://forms.gle/HPDf9FKAobU9k91t7', cta: 'Apply for an invite' },
  { id: 'inspire-talk', name: 'InspireTalk', family: 'Build skills', line: 'Leaders, VPs and founders share what actually worked.', more: 'Speaker sessions with candid playbooks and career lessons. Past guests came from Bain & Company, Paytm and Volvo.', get: 'Direct access to people a few steps ahead of you.', rhythm: 'As speakers are announced', cost: 'Free', apply: community, cta: 'Hear about the next talk' },
  { id: 'linkedin-branding', name: 'LinkedIn Personal Branding', family: 'Build skills', line: 'Build a profile that speaks for you.', more: 'A mastermind group for organic reach, with weekly content prompts, profile audits and mutual support.', get: 'Header audits, CV reviews, algorithm updates and joint sessions.', rhythm: 'Lifetime access', cost: '₹2,500', apply: 'https://lnkd.in/dD9iUi76', cta: 'See the programme' },
  { id: 'professionals', name: 'InteractUp Professionals', family: 'Build skills', line: 'Cross-industry meetups where people share jobs, not cards.', more: 'City meetups and corporate chapters for working professionals across engineering, medicine, law, management, finance and tech, with a saving and investment community.', get: 'Referrals, transitions, insight and project or freelance openings.', rhythm: 'Online and in cities', cost: 'Free', apply: 'https://forms.gle/LbWEk6DzjZNLBHP2A', cta: 'Join the network' },
  { id: 'live-projects', name: 'Live Projects', family: 'Do real work', line: 'Real company problems, solved out in the field.', more: 'Multi-city assignments: mystery audits, stock and fixed asset audits, market research and corporate collaborations.', get: 'Field experience you can put on a CV.', rhythm: 'By project', cost: 'Open to members', apply: wa("Hi! I'd like to join an InteractUp Live Project."), cta: 'Ask about open projects' },
  { id: 'startup-group', name: 'Start-Up Group', family: 'Do real work', line: 'A launchpad for founders who are just getting started.', more: 'Weekly peer check-ins for early feedback, launch roadblocks and minimum viable products, with funding expos, pitch arenas and co-founder matching.', get: 'MVP testing with the community, co-founder matching, fundraising worksheets and weekend pitch showcases.', rhythm: 'Weekly check-ins', cost: 'Free', apply: wa("Hi! I'm interested in joining the InteractUp Start-Up Group."), cta: 'Bring your idea' },
  { id: 'blueprint-syndicate', name: 'Blueprint Syndicate', family: 'Do real work', line: 'Design, prototype and launch new projects with the core team.', more: 'Hands-on ownership of new community initiatives, from project management to visual marketing and operations.', get: 'Core team experience, portfolio projects and leadership mentoring.', rhythm: 'Execution based', cost: 'Free partner programme', apply: wa("Hi! I'd like to join the InteractUp Blueprint Syndicate."), cta: 'Apply as a partner' },
  { id: 'connect-circle', name: 'Connect Circle', family: 'Belong', line: 'Ten to twelve peers, no judgement, real friendships.', more: 'A warm circle for sharing university life, setbacks and weekly wins. Built to beat stress, isolation and loneliness.', get: 'Bi-weekly wellness catch-ups online, offline socials and friendships that last.', rhythm: 'Every two weeks', cost: 'Free', apply: 'https://forms.gle/EJ5njy2RpcLyCZdo7', cta: 'Find a circle' },
  { id: 'interactup-social', name: 'InteractUp Social', family: 'Belong', line: 'Welfare drives in schools and local communities.', more: 'Donation drives, education support, youth mental health and community service, run by members.', get: 'Local volunteer chapters, leadership roles and certified welfare badges.', rhythm: 'Monthly projects', cost: 'Free', apply: community, cta: 'Volunteer locally' },
  { id: 'interactup-international', name: 'InteractUp International', family: 'Belong', line: 'Monthly youth conferences with delegates across borders.', more: 'Online global meets and open speaking cohorts that bring participants together across time zones, with summits and cross-border exchange.', get: 'Global dialogue, delegation routes and an international network.', rhythm: 'Monthly', cost: 'Free', apply: community, cta: 'Join the next meet' },
]
export const byId = (id: string) => circles.find(c => c.id === id)!

/** Things you turn up to once. The groups you stay in are the circles above. */
export const events: { id: string; title: string; text: string; who: string; when: string; run?: string; form?: string }[] = [
  { id: 'debates', title: 'Impromptu debates', text: 'Get a surprise topic and share your ideas in 2 minutes. Winners earn a certified badge.', who: 'Anyone, beginners too', when: 'Weekends', run: 'fluency' },
  { id: 'mixer', title: 'Wellness mixer', text: 'Share stories, play bonding games and meet people who care how you are doing, not only what you do.', who: 'Anyone who wants new friends', when: 'Ask for the next date', run: 'connect-circle', form: 'https://forms.gle/EJ5njy2RpcLyCZdo7' },
  { id: 'casing', title: 'Case challenge', text: 'Solve a business or social problem in a friendly group of 3.', who: 'Students in any stream', when: 'Ongoing', run: undefined },
  { id: 'meetup', title: 'City meetup', text: 'An evening offline with people from other industries. Swap referrals and get feedback on your CV.', who: 'Professionals and students', when: 'Ask for your city', run: 'professionals', form: 'https://forms.gle/VrsZXdP883nYTSEh6' },
  { id: 'talks', title: 'Guest talk', text: 'Hear how a leader or founder really got there, then ask your own question.', who: 'Anyone', when: 'When a speaker is announced', run: 'inspire-talk' },
  { id: 'global', title: 'International meet', text: 'Speak with people from other countries, online.', who: 'Anyone, from anywhere', when: 'Monthly', run: 'interactup-international' },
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
