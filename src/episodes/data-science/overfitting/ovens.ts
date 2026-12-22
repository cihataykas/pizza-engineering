/** A pizza: how wide it is in cm, and how many minutes it needed in the oven. */
export type Dot = readonly [size: number, minutes: number]
export type Rule = (size: number) => number

export const practice: Dot[] = [[20, 4.6], [23, 4.5], [26, 6.5], [29, 5.8], [32, 8.4], [35, 7.9], [38, 9.8]]
export const fresh: Dot[] = [[21, 5], [24.5, 5.1], [27.5, 6.8], [30.5, 7.6], [33.5, 7.6], [36.5, 9.4]]

/** Leo: one curve that goes through every single dot. */
export const memorize = (dots: readonly Dot[]): Rule => (size) =>
  dots.reduce((sum, [xi, yi], i) => sum + dots.reduce((part, [xj], j) => (i === j ? part : (part * (size - xj)) / (xi - xj)), yi), 0)

/** Mia: the straight line that is closest to all the dots (least squares). */
export function straight(dots: readonly Dot[]): Rule {
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
  const [mx, my] = [mean(dots.map((d) => d[0])), mean(dots.map((d) => d[1]))]
  const slope = dots.reduce((sum, [x, y]) => sum + (x - mx) * (y - my), 0) / dots.reduce((sum, [x]) => sum + (x - mx) ** 2, 0)
  return (size) => my + slope * (size - mx)
}

/** Too simple: the same time for every pizza. */
export const ALWAYS = 7
export const always: Rule = () => ALWAYS

/** How many minutes a rule is wrong, on average. */
export const error = (rule: Rule, dots: readonly Dot[]) => dots.reduce((sum, [x, y]) => sum + Math.abs(rule(x) - y), 0) / dots.length
/** With one digit after the point, as it is shown. */
export const shown = (minutes: number) => Math.round(minutes * 10) / 10

export const leo = memorize(practice)
export const mia = straight(practice)
export const errors = {
  leo: [error(leo, practice), error(leo, fresh)],
  mia: [error(mia, practice), error(mia, fresh)],
  always: [error(always, practice), error(always, fresh)],
} as const
