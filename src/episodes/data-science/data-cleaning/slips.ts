/** One order slip. `null` means: we do not know. */
export interface Slip {
  id: number
  pizza: string
  count: number | null
  day: number | null
}

/** The slips exactly as they lay in the box. */
export const originals: readonly Slip[] = [
  { id: 1, pizza: 'Napoli', count: 2, day: 3 },
  { id: 2, pizza: 'Funghi', count: 1, day: 4 },
  { id: 2, pizza: 'Funghi', count: 1, day: 4 },
  { id: 3, pizza: 'napoli', count: 2, day: 9 },
  { id: 4, pizza: 'Napolli', count: 1, day: 12 },
  { id: 5, pizza: 'Napoli', count: 300, day: 15 },
  { id: 6, pizza: 'Orto', count: null, day: 21 },
  { id: 7, pizza: 'Funghi', count: 2, day: null },
]

const spelling: Record<string, string> = { napoli: 'Napoli', Napolli: 'Napoli' }
/** What the waiter remembered when we asked. */
const asked: Record<number, number> = { 5: 3 }

export const withoutCopies = (slips: readonly Slip[]) => slips.filter((slip, i) => slips.findIndex((other) => other.id === slip.id) === i)
export const oneSpelling = (slips: readonly Slip[]) => slips.map((slip) => ({ ...slip, pizza: spelling[slip.pizza] ?? slip.pizza }))
export const askedAbout = (slips: readonly Slip[]) => slips.map((slip) => ({ ...slip, count: asked[slip.id] ?? slip.count }))
/** Every step makes new slips. The originals stay as they were. */
export const clean = (slips: readonly Slip[]) => askedAbout(oneSpelling(withoutCopies(slips)))

/** Adds up what we know. Unknown amounts are not counted as anything. */
export const total = (slips: readonly Slip[]) => slips.reduce((sum, slip) => sum + (slip.count ?? 0), 0)
export const unknown = (slips: readonly Slip[]) => slips.filter((slip) => slip.count === null).length

/** Pizzas per name, exactly as the name is written. `null` when we know no amount at all. */
export function perPizza(slips: readonly Slip[]): [name: string, count: number | null][] {
  const sums = new Map<string, number | null>()
  for (const { pizza, count } of slips) sums.set(pizza, count === null ? (sums.get(pizza) ?? null) : (sums.get(pizza) ?? 0) + count)
  return [...sums]
}
