export type Point = readonly [x: number, y: number]
export interface Line { start: number; slope: number }

/** Six evenings: how many bookings, and how many pizzas we sold. */
export const evenings: readonly Point[] = [[5, 28], [10, 18], [15, 42], [20, 54], [25, 54], [30, 74]]
/** Bookings for tomorrow. */
export const TOMORROW = 22
export const SEATS = 40

export const read = (line: Line, x: number) => line.start + line.slope * x

/** Least squares: the one line with the smallest total of squared misses. */
export function bestLine(points: readonly Point[]): Line {
  const mx = points.reduce((sum, [x]) => sum + x, 0) / points.length
  const my = points.reduce((sum, [, y]) => sum + y, 0) / points.length
  const slope = points.reduce((sum, [x, y]) => sum + (x - mx) * (y - my), 0) / points.reduce((sum, [x]) => sum + (x - mx) ** 2, 0)
  return { start: my - slope * mx, slope }
}

/** How far each dot is above (+) or below (-) the line. */
export const misses = (points: readonly Point[], line: Line) => points.map(([x, y]) => y - read(line, x))
export const squared = (points: readonly Point[], line: Line) => misses(points, line).reduce((sum, miss) => sum + miss * miss, 0)

export const best = bestLine(evenings)
/** Two lines somebody could draw by hand. */
export const flat: Line = { start: 30, slope: 1 }
export const steep: Line = { start: 0, slope: 3 }
