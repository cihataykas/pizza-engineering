/** 40 first names and 25 initials make exactly 1,000 names, already in order. */
const first = [
  'Ada', 'Ali', 'Ana', 'Arda', 'Ben', 'Can', 'Cem', 'Deniz', 'Ece', 'Efe', 'Ela', 'Emma', 'Eva', 'Filiz', 'Hugo', 'Ida', 'Ivan', 'Jack', 'Kaan', 'Leo',
  'Lily', 'Luca', 'Mark', 'Maya', 'Mert', 'Mia', 'Mina', 'Nora', 'Oscar', 'Paul', 'Rosa', 'Sam', 'Sara', 'Selin', 'Tina', 'Tom', 'Umut', 'Vera', 'Yusuf', 'Zoe',
]
const initials = [...'ABCDEFGHIJKLMNOPRSTUVWXYZ']

export const guests = first.flatMap((name) => initials.map((letter) => `${name} ${letter}.`))

export interface Look {
  low: number
  high: number
  middle: number
  /** How many names could still be the one, before this look. */
  left: number
}

/** Every look it takes to find `target` in a sorted list. */
export function search(names: readonly string[], target: string): Look[] {
  const looks: Look[] = []
  let low = 0
  let high = names.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    looks.push({ low, high, middle, left: high - low + 1 })
    if (names[middle] === target) break
    if (names[middle]! < target) low = middle + 1
    else high = middle - 1
  }
  return looks
}

/** The most looks a sorted list of this length can ever need. */
export const mostLooks = (count: number) => Math.floor(Math.log2(count)) + 1

export const TARGET = 'Mia B.'
