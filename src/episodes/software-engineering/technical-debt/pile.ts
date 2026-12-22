/** Plates left in the sink each evening that nobody washes. */
export const PER_DAY = 20
/** Minutes to make one order when the sink is empty. */
export const COOKING = 3
/** Orders per hour on an evening when the dishwasher cooks too. */
export const RUSH = 24

/** Extra minutes per order, to find and wash a plate in the pile. */
export const extraMinutes = (pile: number) => pile / PER_DAY
export const ordersPerHour = (pile: number) => Math.round(60 / (COOKING + extraMinutes(pile)))
/** The pile on the morning after so many evenings without washing. */
export const pileAfter = (evenings: number) => evenings * PER_DAY
