// S start, G the mic, # something in the way. The walker always starts facing right.
export const rooms = [
  ['S..#...', '.#...#.', '.##.##.', '...#...', '#.....G'],
  ['S.#....', '..#.##.', '#...#..', '..#...#', '#...#.G'],
  ['S...#..', '##.#...', '...#.#.', '.#...#.', '...#..G'],
]
export type Move = 'go' | 'left' | 'right'
export const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]] // right, down, left, up as seen from above
export const free = (m: string[], x: number, y: number) => y >= 0 && y < m.length && x >= 0 && x < m[0].length && m[y][x] !== '#'
/** Fewest instructions from start to mic, counting turns. */
export function best(m: string[]) {
  const seen = new Set(['0,0,0']); let edge = [[0, 0, 0]], n = 0
  while (edge.length) {
    const next: number[][] = []
    for (const [x, y, d] of edge) {
      if (m[y][x] === 'G') return n
      for (const [a, b, c] of [[x + DIR[d][0], y + DIR[d][1], d], [x, y, (d + 1) % 4], [x, y, (d + 3) % 4]]) { const k = `${a},${b},${c}`; if (free(m, a, b) && !seen.has(k)) { seen.add(k); next.push([a, b, c]) } }
    }
    edge = next; n++
  }
  return -1
}
const nums: Record<string, number> = { one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6 }
/** "two steps forward, turn left" becomes go, go, left. */
export function parse(text: string): Move[] {
  const out: Move[] = [], ws = text.toLowerCase().match(/[a-z]+|\d/g) ?? []; let fresh = false, was = ''
  for (const w of ws) {
    const n = nums[w] ?? (/^[1-6]$/.test(w) ? +w : 0)
    if (/^(forward|forwards|walk|straight|ahead|go)$/.test(w)) { if (!fresh && was !== 'go') out.push('go'); fresh = false; was = 'go'; continue }
    if (w === 'left' || w === 'right') { out.push(w); fresh = false; was = w; continue }
    if (/^(back|around|behind)$/.test(w)) { if (was !== 'back') out.push('right', 'right'); was = 'back'; continue }
    if (n && (was === 'go' || /^\d$/.test(w) || !/^(to|too|for)$/.test(w))) { for (let i = was === 'go' ? 1 : 0; i < n; i++) out.push('go'); fresh = was !== 'go'; was = 'num' }
  }
  return out
}
