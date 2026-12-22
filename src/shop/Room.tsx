import type { ReactNode } from 'react'
import { Counter, Oven, Wall } from './Kitchen'

interface RoomProps {
  time: number
  /** Things and people behind the counter. */
  back?: ReactNode
  /** Things and people in front of it. */
  front?: ReactNode
  /** Drawn inside the oven. */
  baking?: ReactNode
  heat?: number
  smoke?: number
}

/** The whole kitchen, in the right drawing order. */
export function Room({ time, back, front, baking, heat = 1, smoke = 0 }: RoomProps) {
  return (
    <g>
      <Wall />
      {back}
      <Counter />
      <Oven time={time} heat={heat} smoke={smoke}>
        {baking}
      </Oven>
      {front}
    </g>
  )
}
