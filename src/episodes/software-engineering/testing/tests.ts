/** The three sizes of taste, from small to big. */
export const sizes = [
  { id: 'unit', count: 12, seconds: 10 },
  { id: 'integration', count: 4, seconds: 60 },
  { id: 'end-to-end', count: 1, seconds: 900 },
] as const

/** Minutes to run every test of one size. */
export const minutesFor = ({ count, seconds }: { count: number; seconds: number }) => (count * seconds) / 60
