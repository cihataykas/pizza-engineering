/** A recipe card: the amount written on each line. */
export type Card = Record<'salt' | 'basil' | 'cheese', number>
export const lines = ['salt', 'basil', 'cheese'] as const

export const base: Card = { salt: 10, basil: 2, cheese: 90 }
/** First round: the cooks change different lines. */
export const mia: Card = { ...base, basil: 4 }
export const leo: Card = { ...base, cheese: 120 }
/** Second round: both change the salt. */
export const miaSalt: Card = { salt: 8, basil: 4, cheese: 120 }
export const leoSalt: Card = { salt: 12, basil: 4, cheese: 120 }

/** Joins two cards line by line, the way Git does. Lines that both changed are conflicts. */
export function merge(from: Card, ours: Card, theirs: Card) {
  const card = { ...from }
  const conflicts: (keyof Card)[] = []
  for (const line of lines) {
    if (ours[line] === theirs[line] || theirs[line] === from[line]) card[line] = ours[line]
    else if (ours[line] === from[line]) card[line] = theirs[line]
    else conflicts.push(line)
  }
  return { card, conflicts }
}
