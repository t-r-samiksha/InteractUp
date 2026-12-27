/** The theatre, room by room. x and y are the room's corner on the building's front. */
export const map = [
  { id: 'circles', x: -6.3, y: 3.15, w: 3.8, h: 2.9, wall: 0xffa3b8, to: 'circles', at: 'match', name: 'Circles', who: 'Students and professionals', d: 'Three questions, and the empty seats fill with people like you. Joining is free in any stream.', c: 'Take a seat' },
  { id: 'shop', x: -6.3, y: 0, w: 3.8, h: 2.9, wall: 0xff4b33, to: 'companies', at: undefined, name: 'Companies', who: 'Companies and brands', d: 'Spot what is wrong in this shop, then hand your own problem to a trained student team.', c: 'Start the audit' },
  { id: 'stage', x: -2.3, y: 0, w: 4.6, h: 6.05, wall: 0x7a1a3c, to: 'speak', at: undefined, name: 'Speak', who: 'Anyone with a shaky voice', d: 'A surprise topic, thirty seconds and an audience that reacts to how you speak.', c: 'Walk on stage' },
  { id: 'campus', x: 2.5, y: 3.15, w: 3.8, h: 2.9, wall: 0xf3e84a, to: 'colleges', at: undefined, name: 'Colleges', who: 'Colleges', d: 'Lead a blindfolded teammate across the room. Then plan the full version for your students.', c: 'Take command' },
  { id: 'museum', x: 2.5, y: 0, w: 3.8, h: 2.9, wall: 0xb42e55, to: 'events', at: undefined, name: 'Events', who: 'Anyone who wants to turn up', d: 'See what you can come to, then walk through a museum of the ones that already happened.', c: 'See the events' },
  { id: 'lift', x: 6.5, y: 0, w: 1.75, h: 6.05, wall: 0x2b0616, to: 'circles', at: 'startup', name: 'Pitch lift', who: 'Founders', d: 'You, an investor and sixty seconds. The lift only climbs while you are talking.', c: 'Press the button' },
] as const
