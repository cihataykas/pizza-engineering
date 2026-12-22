/** Chinese and Japanese characters are square. Accents and vowel signs sit on another letter. */
const square = /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/
const onTop = /\p{Mn}/u
/** Rough width of a line of text, as a part of its size. */
export const textUnits = (text: string) =>
  [...text].reduce((sum, letter) => sum + (onTop.test(letter) ? 0 : square.test(letter) ? 1 : 0.53), 0)
/** Good enough to size boxes. */
export const textWidth = (text: string, size: number) => textUnits(text) * size
/** The size at which a text fits into `room`. Words are longer in some languages. */
export const fitSize = (text: string, size: number, room: number) =>
  Math.max(size * 0.7, Math.min(size, room / textUnits(text)))
