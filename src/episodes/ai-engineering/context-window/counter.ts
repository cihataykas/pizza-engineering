/** How many papers fit on the counter in the episode. */
export const ROOM = 6

/** The papers that are still on the counter when `arrived` papers have come in, oldest first. */
export const onCounter = (arrived: number, room = ROOM) =>
  Array.from({ length: arrived }, (_, i) => i + 1).slice(-room)

/** The old papers become one summary, which takes one place. The newest ones stay as they are. */
export const withSummary = (arrived: number, summed: number, room = ROOM) =>
  ['summary' as const, ...onCounter(arrived, room - 1).filter((paper) => paper > summed)]

/** Papers on the long counter near the end. The robot misses the one in the middle. */
export const LONG = 13
export const missed = Math.floor(LONG / 2)
