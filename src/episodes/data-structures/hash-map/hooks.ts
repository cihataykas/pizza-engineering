export const HOOKS = 10

/** A = 1, B = 2, … Z = 26. */
export const numberOf = (letter: string) => letter.toUpperCase().charCodeAt(0) - 64
export const letters = (name: string) => [...name.toUpperCase()]
export const sumOf = (name: string) => letters(name).reduce((sum, letter) => sum + numberOf(letter), 0)

/** With ten hooks, the rest after dividing by ten is simply the last digit. */
export const hookFor = (name: string, hooks = HOOKS) => sumOf(name) % hooks

/** Which names hang on each hook. */
export function hang(names: readonly string[], hooks = HOOKS): string[][] {
  const rail: string[][] = Array.from({ length: hooks }, () => [])
  for (const name of names) rail[hookFor(name, hooks)]!.push(name)
  return rail
}
export const fullest = (rail: string[][]) => Math.max(...rail.map((names) => names.length))
