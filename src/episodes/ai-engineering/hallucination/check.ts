/** What the notebook says and what the robot said. The words are the keys in words.ts. */
export const page = ['flour', 'tomato', 'garlic'] as const
export const invented = ['honey', 'cinnamon'] as const

/** A claim only counts when it is really on the page. */
export const isOnPage = (claim: string, source: readonly string[] = page) => source.includes(claim)

/** How likely each word sounds after "The secret is", in percent. The true one is far down. */
export const likely = [['honey', 34], ['cinnamon', 27], ['basil', 19], ['garlic', 4]] as const

/** How sure the voice sounds, as the length of a bar: first for a right answer, then for a wrong one. */
export const tone = { cook: [92, 38], robot: [95, 94] } as const

/** Made up answers in twenty questions, in the example of the episode: before and after the fixes. */
export const ANSWERS = 20
export const madeUp = { before: 7, after: 2 } as const
