export const chapterBenefits = [
  ['Campus competitions', 'Structured contests that build soft skills and leadership in every discipline.'],
  ['Research and development', 'Work with us on new skill workflows and bring proven student-support methods to campus.'],
  ['Live projects on campus', 'Industry projects shaped to your needs, with measurable impact and more visibility.'],
  ['Curated internships', 'Pathways matched to your calendar and to student specialisations.'],
  ['International delegations', 'Selected students join monthly meets with global delegates.'],
  ['Immersion programmes', 'Flagship cohorts such as the New Delhi edition, for students and delegates.'],
  ['First access to what is next', 'New national initiatives and summits are disclosed to partner colleges first.'],
]
export const cycle = [
  ['Applied simulation', 'Students work through ambiguous briefs, live markets and limited resources.'],
  ['Facilitated debrief', 'External trainers unpack decisions, biases and team dynamics after each round.'],
  ['360° observation', 'Leadership, composure and clarity are tracked, not only grades.'],
  ['Faculty insights', 'You receive a cohort summary of strengths and growth areas.'],
]
export const arenas = [
  ['The Real Delhi Market Challenge', 'Teams get a seed amount and multiply it in a live market through pricing, customer discovery and negotiation.'],
  ['AdMack', 'An advertising contest: turn an unexpected product brief into a persuasive campaign.'],
  ['Business Pitch', 'Shape a raw concept into a defensible pitch against the clock.'],
  ['The Spotlight Arena & Creative Showdown', 'Spontaneous speaking on stage and unusual team challenges.'],
  ['Personality & Leadership Workshops', 'Expert-led sessions on personality development, youth empowerment, soft skills, self-awareness and executive presence.'],
]
export type Game = { t: string; f: string; fit: string; d: string }
export const games: Game[] = [
  { t: 'The Sealed Brief', f: 'Information strategy', fit: 'All disciplines', d: 'Decode an incomplete brief while the rules keep shifting.' },
  { t: 'Blind Commander', f: 'Communication', fit: 'Management & engineering', d: 'Give instructions to a team you cannot see.' },
  { t: 'Survival Simulation', f: 'Resource management', fit: 'All disciplines', d: 'Prioritise scarce assets when every choice costs something.' },
  { t: 'Build Under Pressure', f: 'Technical execution', fit: 'Engineering & design', d: 'Prototype a structure or workflow against the clock.' },
  { t: 'The Great Negotiation', f: 'Strategic decisions', fit: 'Management, law & policy', d: 'Balance alliances, rivals and InteractUp Credits.' },
  { t: 'The Final Code', f: 'Observation & logic', fit: 'All disciplines', d: 'Crack a high-stakes puzzle as a team.' },
  { t: 'The Market Pulse', f: 'Quantitative & pricing', fit: 'Commerce & management', d: 'Test unit economics, demand and margins with live data.' },
  { t: 'Digital & Tech Sprint', f: 'Applied technology', fit: 'Computer science & STEM', d: 'Design a digital or AI-assisted fix for a city problem.' },
  { t: 'Crisis Room Simulation', f: 'Crisis leadership', fit: 'Management & media', d: 'Stay calm through PR and operational emergencies.' },
  { t: 'Boardroom Ethics Dilemma', f: 'Ethical judgement', fit: 'Law, policy & MBA', d: 'Decide when profit and trust pull apart.' },
]
export type Place = { n: string; t: string; d: string; img?: string }
export const places: Place[] = [
  { n: 'India Gate', t: 'National landmark', d: 'Civic monument on Kartavya Path, best at dusk.', img: '0' },
  { n: 'Qutub Minar', t: 'UNESCO World Heritage', d: '12th-century sandstone tower and archaeological complex.', img: '1' },
  { n: "Humayun's Tomb", t: 'UNESCO World Heritage', d: 'Mughal garden-tomb with a rich design story.', img: '2' },
  { n: 'Lotus Temple', t: 'Architectural icon', d: 'White marble petals over still pools.', img: '3' },
  { n: 'Red Fort', t: 'UNESCO World Heritage', d: 'Mughal citadel and national symbol, subject to timing.', img: '4' },
  { n: 'Connaught Place', t: 'Commercial hub', d: 'Business and retail at the centre of New Delhi.' },
  { n: 'Janpath Market', t: 'Street market', d: 'A live classroom for negotiation.' },
  { n: 'Pradhanmantri Sangrahalaya', t: 'Museum of governance', d: 'Modern Indian leadership, interactively told.' },
  { n: 'National Museum', t: 'Cultural archive', d: 'Five millennia of art and history.' },
  { n: 'Dilli Haat', t: 'Craft & enterprise', d: 'Regional artisans and micro-enterprise.' },
  { n: 'Lodhi Garden', t: 'Heritage park', d: '15th-century architecture and open lawns.' },
  { n: 'Purana Qila & Rajghat', t: 'Historical circuit', d: 'Heritage and memorial sites suited to your department.' },
]
export const dayPlan: { title: string; items: string[] }[] = [
  { title: 'Arrival, workshops and market kickoff', items: ['Early arrival in New Delhi and check-in', 'Orientation, icebreakers and team challenges', 'Expert-led personality workshop', 'First round of the Real Delhi Market Challenge', 'Live singer and jamming session in the evening'] },
  { title: 'Market mastery, mind games and finale', items: ['Market challenge execution and team contests', 'Mind games, technical sprints and decision arenas', 'Guided Delhi sightseeing', 'Open-stage student talent showcase', 'Grand finale with awards and InteractUp Credits'] },
]
export const extraDays = ['Corporate, startup or NCR industry visits for your department', 'Multi-round hackathon, policy debate or case competition', 'A deeper Delhi culture and governance circuit', 'Custom technical workshops', 'Final presentations and faculty debrief']
export const covers = ['Student accommodation', 'All meals', 'Structured immersion and market challenges', 'Expert workshops and facilitators', 'Behaviour tracking and InteractUp Credits', 'Mind games and technical sprints', 'Guided Delhi sightseeing', 'On-ground coordination and materials']
export const competencies = ['Leadership and decisions', 'Teamwork', 'Critical thinking', 'Negotiation', 'Creativity', 'Adaptability', 'Entrepreneurial initiative', 'Data reasoning', 'Digital fluency', 'Ethical judgement', 'Stage presence', 'Crisis management']
export const outcomes = ['Stronger confidence and public communication', 'Practical teamwork and leadership', 'Sharper analytical decisions', 'Ease in unfamiliar environments', 'Entrepreneurial and quantitative thinking', 'A clear view of personal strengths', 'Cross-campus and big-city exposure', 'Access to future summits and arenas']

export const tracks = [
  { id: 'mystery', t: 'Secret shopper check (mystery audit)', past: true, by: 'Pan-India multidisciplinary cohort', d: 'Trained student observers visit your stores or branches as ordinary customers, then report on service quality, experience and compliance.' },
  { id: 'asset', t: 'Fixed asset audit', past: true, by: 'Pan-India audit and operations taskforce', d: 'Asset verification, tagging, serial reconciliation and condition reports across offices, clinics and retail sites.' },
  { id: 'stock', t: 'Stock audit', past: true, by: 'Trained field audit teams', d: 'Inventory counts, SKU-level reconciliation, expiry and damage checks, and warehouse verification across regional hubs.' },
  { id: 'research', t: 'Market and youth research', past: false, by: '45+ campus research network', d: 'Field surveys, shelf checks, competitor benchmarking and honest Gen Z insight from Tier 1, 2 and 3 cities.' },
  { id: 'activation', t: 'Campus activation', past: false, by: 'National corporate and skill teams', d: 'Awareness campaigns, ambassador sprints, product sampling and workshops that reach 6,000+ community members.' },
  { id: 'contest', t: 'Managed competitions', past: false, by: 'Turnkey competition operations', d: 'National case challenges, pitch battles and talent hunts run end to end, from problem design to industry jury.' },
]
export const cities = ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Kolkata', 'Smaller cities (Tier 2 and 3)']
export const partnerWays = [
  { t: 'Sponsor an event', who: 'Companies and brands', give: 'Support a debate, competition or youth summit. No price is published, so you agree with the team how you will help.', get: 'Your name in front of the students who take part.', ask: 'sponsor an InteractUp event' },
  { t: 'Offer internships or projects', who: 'Any employer', give: 'Share real work that students can do.', get: 'Interested students from every stream.', ask: 'offer internships or live projects to your members' },
  { t: 'Run a programme together', who: 'Colleges, NGOs and international groups', give: 'Plan a leadership, startup or exchange programme with InteractUp.', get: 'A joint programme for your young people.', ask: 'run a programme together' },
]
