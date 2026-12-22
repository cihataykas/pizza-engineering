/** Everything here is a plain number, so the scene can ask about any moment. */
export const ORDERS = 50
/** How many orders one cook can keep in mind. */
export const REMEMBERED = 8
export const COOKS = 3

/** Orders finished after `alone` seconds with one cook and `together` seconds with three. */
export const finished = (alone: number, together: number) =>
  Math.min(ORDERS, Math.max(0, alone) * 1.2 + Math.max(0, together) * 1.2 * COOKS)

/** Orders still waiting when new ones arrive faster than they are baked. */
export const waiting = (minute: number, arriving: number, baking: number) =>
  Math.max(0, minute * (arriving - baking))
