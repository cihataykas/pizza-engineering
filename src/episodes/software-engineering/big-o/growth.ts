/** How much work each job is for `n` guests. Every number in the episode comes from here. */

/** O(1): one ring, however many guests there are. */
export const rings = () => 1

/** O(log n): what is left of a sorted book after each look in the middle. */
export function halves(n: number): number[] {
  const left = [n]
  while (left.at(-1)! > 1) left.push(Math.floor(left.at(-1)! / 2))
  return left
}
/** The most looks you need. The last name needs a look too. */
export const looks = (n: number) => halves(n).length

/** O(n): one slice for each guest. */
export const slices = (n: number) => n

/** O(n²): each guest meets every other guest once. */
export const handshakes = (n: number) => (n * (n - 1)) / 2

/** Smooth versions, to draw lines between whole numbers of guests. */
export const curves = [() => 1, (n: number) => Math.log2(Math.max(1, n)) + 1, slices, (n: number) => Math.max(0, handshakes(n))] as const
