export const topics = [
  'Why pineapple on pizza is a masterclass in corporate strategy',
  'How to explain LinkedIn personal branding to your grandmother',
  'Should university degrees be replaced by startup chapters?',
  'Why making friends beats transactional networking',
  'How impromptu speaking conquered my stage fear',
  'The operations behind running a viral online community',
  'Why soft skills are the ultimate hard skills',
  'If you launched a startup with the person next to you, what would it be?',
  'Why students should stop swapping business cards',
  'How theatre helps people overcome speaking anxiety',
]
export const fillers = ['um', 'uh', 'er', 'like', 'you know', 'actually', 'basically', 'literally', 'sort of', 'kind of', 'I mean', 'so', 'right', 'you see']
export const formats = [
  ['JAM', 'Just a minute. One topic, 60 seconds, no hiding.'],
  ['Turncoat', 'Argue for it. Now argue against it, mid-speech.'],
  ['Extempore', 'A surprise topic and barely time to breathe.'],
  ['Debate', 'Two sides, one motion, plenty of respect.'],
  ['Mock press', 'You are the story. The room has questions.'],
  ['Storytelling', 'Make people care in the first sentence.'],
]
/** How the Streak Arena ranks players, first rule first. */
export const ranking = ['Blocks owned', 'Different opponents beaten', 'Central Events won']
export const levels = ['Newcomer', 'Bronze 2', 'Bronze 1', 'Silver 2', 'Silver 1', 'Gold 2', 'Gold 1']
/** The score out of 100 that wins each practice level, Bronze 2 first, and the fewest words a round may have. */
export const targets = [50, 55, 60, 70, 80, 90], minWords = 40
export const posts: { label: string; make: (w: string) => string }[] = [
  { label: 'Finished a fluency debate session', make: w => `I used to freeze when someone handed me a microphone. Today was different.\n\n"${w}"\n\nThe weekly fluency batches with Mrs. Shweta Shukla at InteractUp have only 4 people in them, so the feedback is personal. The community is free for students, professionals and creatives in every stream.\n\n#InteractUp #PublicSpeaking #StageFear #Confidence` },
  { label: 'Earned a Streak Rewards certificate', make: w => `Consistency beats talent. I just earned a verified rank on the InteractUp Streak Rewards ladder.\n\n"${w}"\n\nMy favourite part: losing a match doesn't reset your rank, so you keep practising instead of worrying.\n\n#InteractUp #SoftSkills #CareerGrowth #Discipline` },
  { label: 'Solved a case challenge', make: w => `Today I worked with a team of strangers on a tricky business case at InteractUp.\n\n"${w}"\n\nEngineering, medical, law, management and creative students around one table. No card swapping, only problem solving.\n\n#InteractUp #CaseStudy #Leadership #Collaboration` },
  { label: 'Shared something in Connect Circle', make: w => `We talk about CVs all the time. We rarely talk about how we are doing.\n\n"${w}"\n\nIn InteractUp's Connect Circle, about 7 to 12 peers share setbacks and wins without judgement. No masks, only support.\n\n#InteractUp #MentalHealth #Wellness #StudentLife` },
  { label: 'Pitched a startup idea', make: w => `We tested, changed and pitched our early-stage idea to fellow builders at the InteractUp startup check-in.\n\n"${w}"\n\nFrom marketing plans to finding a co-founder, it is a free launchpad for turning theory into execution.\n\n#InteractUp #Startup #Entrepreneurship #Builders` },
]
