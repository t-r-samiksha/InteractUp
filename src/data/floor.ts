/** The five AI people in the Open Floor. `mind` is only used on the server, `lines` when there is no AI. */
export const guests = [
  { id: 'tara', name: 'Tara', role: 'First night here', shirt: 0xf3e84a, pitch: 1.32, rate: 1.02, at: [-3.6, 0.6], hello: 'Oh, hi. This is my first time. I almost turned back at the door. Were you nervous too?', ask: ['I was nervous too', 'How do I start talking to people?', 'What are you scared of?'],
    mind: 'Tara, 19, a shy first-year student at her first speaking night. Honest, a little awkward, quietly funny. She opens up when someone is kind and always asks one small question back. She lets the visitor practise making someone feel welcome.',
    lines: ['That helps, honestly. I thought everybody here was born confident. What made you come?', 'I rehearsed my own name in the lift. Twice. What do you do when your mind goes blank?', 'I might try that. If I speak for thirty seconds tonight, will you clap first?', 'You are easy to talk to. Do you know that?'] },
  { id: 'kabir', name: 'Kabir', role: 'Disagrees with everything', shirt: 0xff4b33, pitch: 0.82, rate: 1.06, at: [3.3, -0.4], hello: 'Good, somebody new to argue with. Tell me one thing you believe, and I will take the other side.', ask: ['Marks do not matter', 'Early mornings are overrated', 'Everyone should learn to cook'],
    mind: 'Kabir, 24, a debater who takes the opposite side of whatever the visitor says. Playful and sharp, never insulting. He attacks the weakest step in the argument and admits it when a point lands.',
    lines: ['I hear a feeling, not a reason. Give me one example and I may listen.', 'Fine, but who pays the price if you are wrong? Start there.', 'That one landed. I still disagree, but now I have to work for it. What else?', 'You repeated yourself. Say it once, then stop. Silence is the strongest full stop.'] },
  { id: 'leela', name: 'Leela', role: 'Interviews people for a living', shirt: 0xffffff, pitch: 1.02, rate: 0.98, at: [4.6, 3.1], hello: 'Hello. I hire people, and I am always practising. Tell me about a time you fixed something nobody asked you to fix.', ask: ['Ask me an easier one', 'What do you look for?', 'How do I talk about my weakness?'],
    mind: 'Leela, 38, a calm, warm interviewer. She asks one interview question at a time, follows up on what was actually said, and gives one specific piece of advice when an answer is vague.',
    lines: ['Next one. What would the last person you worked with say about you?', 'And a hard one. When did you last change your mind, and why?', 'Last one. Why should I remember you tomorrow?', 'Good. Ask me something now. Candidates forget they are allowed to.'] },
  { id: 'zoya', name: 'Zoya', role: 'Has a new idea every week', shirt: 0xffa3b8, pitch: 1.2, rate: 1.12, at: [-2.4, -2.9], hello: 'Quick, I need a stranger’s brain. What is something small that annoys you every single day?', ask: ['Waiting in queues', 'Nobody replies to emails', 'What is your idea this week?'],
    mind: 'Zoya, 22, a fast-talking student founder. She turns whatever the visitor says into a tiny business idea, then asks them to improve it. Excited, practical, and happy to be told an idea is bad.',
    lines: ['Everybody has that problem and nobody has fixed it. Who would pay to make it go away?', 'Okay, smallest possible version. What could we test by Saturday with zero money?', 'I love it. Say it to me in one sentence, as if I were your grandmother.', 'Now tell me why it fails. That is the useful part.'] },
  { id: 'omi', name: 'Omi', role: 'Collects stories', shirt: 0xb42e55, pitch: 0.92, rate: 0.94, at: [0.6, -3.7], hello: 'Ah, sit. Well, stand. I collect stories. Give me the best thing that happened to you this month.', ask: ['I do not have a good story', 'Tell me one of yours', 'How do I tell a story well?'],
    mind: 'Omi, 61, a retired radio host with a slow, kind voice. He draws stories out of people, asks for one detail such as a smell, a sound or a face, and teaches storytelling by example.',
    lines: ['Go back a little. What could you hear in that moment?', 'Good. Now leave out the first half and start where it goes wrong.', 'I once lost my script on live radio. I described the rain for four minutes. People still write to me about the rain.', 'That is a story now. Tell it to one more person before you sleep.'] },
] as const
export type Guest = (typeof guests)[number]['id']

/** Topics for the floor. `yes` and `no` are what people on each side say when there is no AI. */
export const motions = [
  { t: 'Confidence matters more than marks', lean: [1, 0, 1, 1, 0], yes: ['Marks open the door. Confidence is what walks through it.', 'The best teammate I ever had got average marks and asked clear questions.'], no: ['Confidence without knowledge is just noise with good posture.', 'Marks are proof you did the work on boring days too. What is your proof?', 'Loud people already win too much. Marks give the quiet ones a chance.'] },
  { t: 'Phones should stay outside the classroom', lean: [0, 1, 1, 0, 1], yes: ['Nobody listens properly with a second world in their pocket.', 'Boredom is where questions come from. Phones kill boredom.', 'You can look it up later. You cannot look up a conversation you missed.'], no: ['My phone is my library. Take away the habit, not the library.', 'Banning things teaches rules. It does not teach self-control.', 'Half my class translates words on their phone. What do they do?'] },
  { t: 'Group projects teach more than exams', lean: [0, 0, 1, 1, 1], yes: ['No job ever handed me an exam paper. They all handed me a team.', 'An exam ends. A difficult teammate teaches you all semester.'], no: ['Group projects teach one person everything and four people nothing.', 'In an exam I am judged on my work. That is fair.', 'You learn to divide slides, not to think. Convince me otherwise.'] },
  { t: 'Everyone should fail at something before 25', lean: [0, 1, 0, 1, 1], yes: ['The first fall is the expensive one. Have it early.', 'People who never failed give terrible advice.', 'Failure is how you learn which parts of you are borrowed.'], no: ['Easy to say if your family can catch you. Not everyone gets a second try.', 'You can learn from other people’s mistakes. That is what books are for.', 'Failing does not teach. Thinking about it teaches. You can skip the first part.'] },
] as const

/** Small things people say to nobody in particular. */
export const murmurs: Record<Guest, string[]> = {
  tara: ['Breathe in for four…', 'Is it too late to leave?'], kabir: ['Actually, I disagree.', 'Someone, argue with me.'], leela: ['Good posture, that one.', 'Where is the tea?'], zoya: ['What if chairs had wifi?', 'Okay, new idea.'], omi: ['This room has a nice echo.', 'Now, that reminds me…'],
}

/** Group discussion. `lines` keep it moving when nobody jumps in. Tara and Omi stay quiet until somebody asks them. */
export type Line = readonly [by: Guest, say: string]
export const talks: { t: string; lines: Line[]; close: string; asked: Partial<Record<Guest, string>> }[] = [
  { t: 'Should class attendance be compulsory?', lines: [['kabir', 'Let me start. If a class is good, people come. Compulsory attendance only protects bad classes.'], ['leela', 'I hire people. Turning up on dull days is half of any job, so I see some value in the habit.'], ['zoya', 'What if you could swap ten classes for one real project? Same hours, better proof.'], ['kabir', 'A habit you are forced into disappears the day the rule does.'], ['leela', 'So who decides which students have earned that freedom?']],
    close: 'The group agreed on one thing: a class should be worth turning up for. How much freedom students should get is still open.',
    asked: { tara: 'Oh. Well, I travel two hours each way. When a class is cancelled at the door, nobody marks that as absent.', omi: 'I skipped the lecture that would have explained my whole career. I would have liked a small push.' } },
  { t: 'Is a side project worth more than an internship?', lines: [['zoya', 'Side project, easily. Nobody gives an intern the hard part.'], ['leela', 'An internship shows me you can work with people you did not choose.'], ['kabir', 'Half of all internships are making slides nobody opens. Is that experience?'], ['zoya', 'With a project, you fail in public. You learn faster than with a certificate.'], ['leela', 'I would ask one thing about either: what changed because you were there?']],
    close: 'Both can be worth a lot. The group ended on one test for either: what changed because you were there?',
    asked: { tara: 'I could not afford an unpaid internship, so I made a small website for my aunt’s shop. Does that count?', omi: 'At the radio station we remembered the intern who fixed the clock. Nobody had asked for it.' } },
  { t: 'Does social media help students or hurt them?', lines: [['leela', 'It helped me find good people I would never have met. So I start on the side of help.'], ['kabir', 'It also sells their attention by the minute. That is not help, that is rent.'], ['zoya', 'I found my first ten customers there in one weekend, for free.'], ['kabir', 'And how many hours did you lose the weekend after?'], ['leela', 'Maybe the question is who is choosing: you, or the feed.']],
    close: 'It can do both. The group ended by asking who is choosing: you, or the feed.',
    asked: { tara: 'I practise speaking to my phone camera and never post it. It is the only audience I am not afraid of.', omi: 'We had one letter a week from listeners, and I read each one twice. I wonder who reads anything twice now.' } },
]
/** What people say after you speak, when there is no AI. */
export const nods: Record<Guest, string[]> = {
  kabir: ['I see the point, but it only holds for people who already have choices. What about the rest?', 'Better. I still want to know what it costs.'],
  leela: ['That is clear. Can you connect it to what somebody said earlier?', 'Good. I would add that it depends on the person, not only the rule.'],
  zoya: ['Yes, and we could test that. Try it with one class for one month.', 'I like that. What is the smallest version we could start on Monday?'],
  tara: ['I had not thought of it like that. It makes me feel a bit braver.', 'That is close to what happened to me.'],
  omi: ['You said that simply, and simple travels far.', 'There is a story under that. Tell us the short version.'],
}

/** Story relay. The visitor adds four lines, and each has a job, so the story has a shape and an end. */
export const beats = ['Say what happens next', 'Add a problem', 'Bring in a surprise', 'Lead us to the ending']
/** `lines` and `end` are for when there is no AI. They work after almost any line, and the end goes back to the opening. */
export const stories: { open: string; title: string; lines: Line[]; end: Line }[] = [
  { open: 'The last bus had left, and the only light on the street came from a phone that was not mine.', title: 'The phone at the bus stop', lines: [['zoya', 'Then the phone lit up again, and the message said: please do not go home yet.'], ['kabir', 'I do not believe in luck, so I read it twice and looked behind me.'], ['leela', 'Somebody was standing under the broken street lamp, waiting to see what I would do.']], end: ['tara', 'It was the owner, who had been too shy to come and ask for the phone. We both laughed, and since the last bus had gone, we shared the walk home.'] },
  { open: 'On the morning of the competition, somebody had glued every chair to the floor.', title: 'The morning nobody sat down', lines: [['zoya', 'A note on the first chair said: today, everybody stands.'], ['kabir', 'I asked who wrote it, and for once nobody wanted to argue.'], ['leela', 'Then the quietest student in the school slowly put up a hand.']], end: ['tara', 'So everyone stood up to speak that morning, even the judges. It was the best competition we ever had, and the chairs are still stuck there today.'] },
  { open: 'My grandmother’s radio had been silent for nine years. On Tuesday, it said my name.', title: 'The radio that knew my name', lines: [['zoya', 'I turned the dial, and it said my name again, a little louder.'], ['kabir', 'There had to be a reason, so I checked the back. The wire had been cut years ago.'], ['leela', 'My grandmother did not look surprised at all. She pulled up a second chair.']], end: ['tara', 'We listened together until the song ended and the radio went quiet again. She smiled and said it had only been waiting for somebody to sit down with her.'] },
]
