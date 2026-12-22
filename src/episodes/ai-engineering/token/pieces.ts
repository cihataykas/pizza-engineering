/** An example of cutting text into tokens. Real models have their own, much longer lists. */

/** A made-up but steady place on the list: the same piece always gets the same number. */
export function numberFor(piece: string): number {
  let sum = 7
  for (const letter of piece.trim()) sum = (sum * 31 + letter.codePointAt(0)!) % 9973
  return sum + 20
}

export const MOZZARELLA = ['mo', 'zz', 'arella'] as const
/** The same word, cut by another model. */
export const OTHER_CUT = ['m', 'ozz', 'are', 'lla'] as const

/** "I want a hot pizza" in two languages. */
export const sameSentence = [
  { language: 'English', pieces: ['I', ' want', ' a', ' hot', ' pizza'] },
  { language: 'Türkçe', pieces: ['S', 'ıc', 'ak', ' bir', ' pizza', ' ist', 'iyor', 'um'] },
] as const

/** How many tokens the robot writes back in the episode. */
export const ANSWER = 14

export const countLetter = (word: string, letter: string) => [...word].filter((l) => l === letter).length
