/** The pages of the shop's binder. Each one is stored with the things it talks about. */
export interface Page { number: number; about: 'hours' | 'recipe' | 'drinks' | 'allergy' | 'courier'; words: string[] }
export const binder: Page[] = [
  { number: 3, about: 'hours', words: ['today', 'open', 'close'] },
  { number: 7, about: 'recipe', words: ['pesto', 'basil', 'nuts', 'oil'] },
  { number: 9, about: 'drinks', words: ['lemonade', 'water'] },
  { number: 12, about: 'allergy', words: ['today', 'pesto', 'nuts', 'milk'] },
  { number: 15, about: 'courier', words: ['street', 'phone'] },
]

/** "Are there nuts in the pesto today?" */
export const question = ['nuts', 'pesto', 'today']

export const score = (page: Page, asked: readonly string[]) => page.words.filter((word) => asked.includes(word)).length

/** A very small word search: the pages that share the most words with the question. */
export const retrieve = (pages: readonly Page[], asked: readonly string[], count: number) =>
  pages.toSorted((a, b) => score(b, asked) - score(a, asked)).slice(0, count)
