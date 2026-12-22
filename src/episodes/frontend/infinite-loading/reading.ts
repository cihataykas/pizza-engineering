import { ease, follow, type Keyframe } from '../../../engine/timeline'
import { PAGE, script, TOTAL } from './script'

const { at } = script

export const PER_ROW = 5
export const ROW = 158
/** How many rows of cards fit in the window. */
export const VIEW = 206 / ROW
const ROWS_PER_PAGE = PAGE / PER_ROW
export const PAGES = TOTAL / PAGE

/** How far the guest has scrolled, in rows. */
const reading: Keyframe[] = [
  [at('near') + 1, 0], [at('near') + 5, 0.9], [at('smooth'), 1.2], [at('smooth') + 6.6, 4.6],
  [at('once') + 1, 4.6], [at('once') + 2.4, 6.45], [at('once') + 3.8, 5.9], [at('once') + 5.2, 6.5],
  [at('late') + 0.6, 6.5], [at('late') + 2, 7.35], [at('footer') + 0.4, 7.35], [at('footer') + 2, 9.2],
  [at('end') + 0.6, 9.2], [at('end') + 3, 11.3],
]
export const scrollAt = (time: number) => follow(reading, time, ease)

/** The guest is near the end when less than this many rows are left below. */
export const MARGIN = 0.45

/** Seconds each page needs to arrive. Page 4 is the late one. */
const delay = [0, 1.4, 0.9, 0.9, 11, 3.4]

/** When each page is asked for, and when it arrives. Nobody asks twice. */
export const pages = (() => {
  const list = [{ asked: 0, arrives: 0 }]
  for (let time = at('near'); time < script.duration && list.length < PAGES; time += 0.05) {
    const last = list.at(-1)!
    const loaded = list.length * ROWS_PER_PAGE
    if (time >= last.arrives && scrollAt(time) + VIEW > loaded - MARGIN) {
      list.push({ asked: time, arrives: time + delay[list.length]! })
    }
  }
  return list
})()

export const loadedRows = (time: number) => pages.filter((page) => page.arrives <= time).length * ROWS_PER_PAGE
export const isLoading = (time: number) => pages.some((page) => page.asked <= time && page.arrives > time)
