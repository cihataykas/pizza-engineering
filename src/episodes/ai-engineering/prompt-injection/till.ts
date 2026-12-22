/** The checks that do not depend on the robot. No note can talk them out of it. */
export const PRICE = 90
export const ASK_FROM = 10

export type Job = 'orders' | 'till' | 'safe'
/** The robot has one key only. */
export const robotKeys: Job[] = ['orders']
export const mayOpen = (keys: Job[], job: Job) => keys.includes(job)

export interface Check { total: number; askPerson: boolean }
/** Whatever price the robot says, the till takes its own. */
export function check(order: { count: number; price: number }): Check {
  return { total: PRICE * order.count, askPerson: order.count > ASK_FROM }
}

/** Notes at the gate. Marking text as data stops most of them, not all. */
export const notes = [true, true, true, false, true, true]
