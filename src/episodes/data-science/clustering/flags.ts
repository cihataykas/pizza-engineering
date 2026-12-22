/** A guest on the map: visits in a month, and pizzas in one order. */
export type Point = readonly [visits: number, pizzas: number]

export const guests: Point[] = [
  // They come often and take one or two pizzas.
  [9.2, 1.4], [10.4, 2.1], [8.3, 2.3], [11.2, 1.2], [9.8, 2.9], [7.8, 1.3],
  // They come rarely and take a lot.
  [1.2, 7.4], [2.3, 8.2], [1.6, 6.3], [3.1, 7.2], [2.6, 6.2], [3.6, 8.4],
  // They come now and then and take one or two.
  [1.4, 1.3], [2.2, 2.2], [3.3, 1.4], [4.1, 2.4], [1.3, 2.9],
  // Ada is somewhere in the middle.
  [5, 4],
]
export const ADA = guests.length - 1

/** Where we happen to put the flags down at the start. */
export const START: Record<2 | 3, Point[]> = { 3: [[2.2, 4.4], [4.6, 5.9], [6.4, 1.1]], 2: [[4, 4.6], [8, 4]] }

const distance = (a: Point, b: Point) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
export const nearest = (point: Point, flags: readonly Point[]) =>
  flags.reduce((best, flag, i) => (distance(point, flag) < distance(point, flags[best]!) ? i : best), 0)
const middle = (points: readonly Point[]): Point => [0, 1].map((axis) => points.reduce((sum, p) => sum + p[axis]!, 0) / points.length) as [number, number]

export interface Round {
  /** Where the flags stood when the guests chose. */
  flags: Point[]
  /** The flag of each guest. */
  group: number[]
  /** How many guests chose another flag than in the round before. */
  changed: number
}

/** k-means: guests go to the nearest flag, flags go to the middle, until nobody changes. */
export function rounds(points: readonly Point[], start: readonly Point[]): Round[] {
  const all: Round[] = []
  let flags = [...start]
  for (;;) {
    const group = points.map((point) => nearest(point, flags))
    const before = all.at(-1)?.group
    const changed = group.filter((g, i) => g !== before?.[i]).length
    all.push({ flags, group, changed })
    if (changed === 0) return all
    flags = flags.map((flag, i) => {
      const own = points.filter((_, k) => group[k] === i)
      return own.length ? middle(own) : flag
    })
  }
}

export const three = rounds(guests, START[3])
export const two = rounds(guests, START[2])
export const sizes = (round: Round) => round.flags.map((_, i) => round.group.filter((g) => g === i).length)
