import { shots, type Shot } from './people'
export const halls = [
  { c: 'Talks', t: 'Hall of talks', wall: 0x8a2148 }, { c: 'Battles', t: 'Battle room', wall: 0xd8402c },
  { c: 'Workshops', t: 'Workshops', wall: 0xc98a1e }, { c: 'Reels', t: 'Screening room', wall: 0x3a0a20 },
] as const
export type Piece = { shot: Shot; hall: number; s: number; side: 1 | -1 }
const GAP = 2.9, DOOR = 4.2
export const pieces: Piece[] = [], doors: number[] = []
let s = 3.5
halls.forEach((h, k) => { doors.push(s); s += DOOR * 0.75; shots.filter(x => x.c === h.c).forEach((shot, i) => { pieces.push({ shot, hall: k, s, side: (i % 2 ? 1 : -1) as 1 | -1 }); s += GAP }); s += DOOR * 0.25 })
/** Length of the walk, stopping in front of the empty frame. */
export const LONG = s + 1.6
