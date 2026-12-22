import { clamp, follow, type Keyframe } from '../../../engine/timeline'

export const PER_COUNTER = 5
export const [MIN, MAX] = [1, 5]
export const [OPENS, CLOSES] = [8, 24]

const crowd: Keyframe[] = [[8, 3], [10, 4], [12, 20], [14, 18], [16, 6], [18, 9], [19.5, 24], [21, 22], [23, 5], [24, 2]]

/** Guests in the shop at an hour of the day. */
export const guestsAt = (hour: number) => Math.round(follow(crowd, hour))

/** One counter for every five guests, but never fewer than one or more than five. */
export const countersFor = (guests: number) => clamp(Math.ceil(guests / PER_COUNTER), MIN, MAX)
