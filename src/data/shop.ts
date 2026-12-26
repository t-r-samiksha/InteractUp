export type Spotted = { id: string; at: [number, number, number]; look: string; bad?: string; ok?: string }
/** Five problems, five things that are fine. `look` never gives the answer away. */
export const checks: Spotted[] = [
  { id: 'phone', at: [2.25, 1.15, 0.15], look: 'The person at the till', bad: 'Staff on the phone while a customer waits' },
  { id: 'spill', at: [-0.7, 0.05, 1.75], look: 'The floor in the middle', bad: 'Wet floor with no warning sign' },
  { id: 'shelf', at: [0, 1.15, -2.6], look: 'The middle shelf', bad: 'Best-selling shelf left empty' },
  { id: 'lamp', at: [2.3, 2.3, 1.0], look: 'The lamp by the till', bad: 'Broken light over the counter' },
  { id: 'exit', at: [-3.55, 0.62, 1.1], look: 'The exit door', bad: 'Fire exit blocked by boxes' },
  { id: 'plant', at: [3.45, 0.6, -2.4], look: 'The plant', ok: 'That plant is thriving. Nothing to report.' },
  { id: 'fruit', at: [-2.1, 0.75, -0.55], look: 'The fruit stand', ok: 'Fresh, full and priced. Well done, shop.' },
  { id: 'left', at: [-2.5, 1.15, -2.6], look: 'The left shelf', ok: 'Fully stocked. That one is fine.' },
  { id: 'baskets', at: [3.3, 0.4, 2.5], look: 'The baskets', ok: 'Stacked where customers can reach them.' },
  { id: 'helper', at: [-2.0, 1.1, 2.45], look: 'The two people talking', ok: 'She is helping a customer. That is the good example.' },
]
export const problems = checks.filter(c => c.bad).length
