/** Everything that could burn a pizza here, in the order the pizza meets it. */
export const suspects = ['flour', 'dough', 'sauce', 'cheese', 'heat', 'door', 'shelf', 'timer'] as const

/** How many suspects are left at the start, and after each check that clears half of them. */
export function halve(count: number): number[] {
  const left = [count]
  while (count > 1) left.push((count = Math.ceil(count / 2)))
  return left
}

export const checksFor = (count: number) => halve(count).length - 1

/** What the broken timer shows, and how long the pizza really was in the oven. */
export const minutes = { timer: 5, watch: 9 }
export const MANY = 1000
