/** Puts an item at `index` and tells how many others had to move over. */
export function insert<T>(items: T[], index: number, item: T): { items: T[]; moved: number } {
  return { items: [...items.slice(0, index), item, ...items.slice(index)], moved: items.length - index }
}

/** The places you open in a chain before you hold the item at `index`. */
export const path = (index: number) => Array.from({ length: index + 1 }, (_, i) => i)

export const PLACES = 8
/** Where each box of the chain sits in memory: all over the place. */
export const SPOTS = [3, 14, 7, 19, 10, 22]
/** The cells that hold the array: side by side. */
export const ROW = 6

/** How many blocks of `size` cells must be read to visit all the given cells. */
export const reads = (cells: number[], size: number) =>
  cells.filter((cell, i) => i === 0 || Math.floor(cell / size) !== Math.floor(cells[i - 1]! / size)).length
