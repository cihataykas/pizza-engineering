import type { ReactNode } from 'react'
import { STAGE } from './Kitchen'
import { color } from './palette'
import { GLASS } from './Storefront'

/** Everything inside is cut off at the edge of the shop window. */
export function BehindGlass({ children }: { children: ReactNode }) {
  return (
    <g>
      <clipPath id="behind-glass">
        <rect x={GLASS.x} y={GLASS.y} width={GLASS.width} height={GLASS.height} />
      </clipPath>
      <g clipPath="url(#behind-glass)">{children}</g>
    </g>
  )
}

/** More pizza names, for long menus. */
export const pizzaNames = ['Napoli', 'Verdura', 'Funghi', 'Diavola', 'Orto', 'Marina', 'Bufala', 'Tonno', 'Rustica', 'Pesto', 'Bianca', 'Capri'] as const

export const pizzaAt = (index: number) => ({
  name: pizzaNames[index % pizzaNames.length]!,
  price: 70 + ((index * 7) % 6) * 5,
  order: index % 3,
})

/** Where the door and the small window of the entrance are. */
export const DOOR = { x: 392, width: 124, top: 116 }
export const SMALL_WINDOW = { x: 548, y: 104, width: 376, height: 186 }

/** The front of the shop with its door. `open` goes from 0 to 1. */
export function Entrance({ open, inside, children }: { open: number; inside?: ReactNode; children?: ReactNode }) {
  const left = DOOR.x - DOOR.width / 2
  const w = SMALL_WINDOW
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#day)" />
      <circle cx={64} cy={58} r={24} fill="#fff3c4" />
      <path d="M0 346V220H44V188H92V232H132V204H190V346Z" fill="#a9ccd3" />
      <path d="M102 74Q102 58 120 60Q128 44 146 54Q166 50 166 68Q178 74 166 80H110Q98 80 102 74Z" fill="#fff" opacity={0.85} />
      <rect x={232} width={728} height={348} fill="url(#brick)" />
      <rect x={232} width={728} height={348} fill="url(#bricks)" />
      <rect x={left - 12} y={DOOR.top - 12} width={DOOR.width + 24} height={348 - DOOR.top} rx={4} fill={color.counterDark} />
      <rect x={left} y={DOOR.top} width={DOOR.width} height={346 - DOOR.top} fill="#fff0c9" />
      <rect x={w.x - 12} y={w.y - 12} width={w.width + 24} height={w.height + 24} rx={4} fill={color.counterDark} />
      <rect x={w.x} y={w.y} width={w.width} height={w.height} fill="#fff4d8" />
      <ellipse cx={w.x + w.width / 2} cy={w.y + 10} rx={w.width / 2} ry={120} fill="url(#lamp)" />
      <clipPath id="entrance">
        <path d={`M${left} ${DOOR.top}H${left + DOOR.width}V346H${left}ZM${w.x} ${w.y}H${w.x + w.width}V${w.y + w.height}H${w.x}Z`} />
      </clipPath>
      <g clipPath="url(#entrance)">{inside}</g>
      <path d={`M${w.x + 26} ${w.y}h54l-80 ${w.height}h-0v${-w.height + 60}Z`} fill="#fff" opacity={0.2} />
      {/* The door leaf gets narrower as it swings open. */}
      <g transform={`translate(${left} 0) scale(${1 - open * 0.84} 1)`}>
        <rect y={DOOR.top} width={DOOR.width} height={346 - DOOR.top} fill="url(#front)" />
        <rect x={18} y={DOOR.top + 18} width={DOOR.width - 36} height={96} rx={4} fill="#d8edf0" />
        <path d={`M34 ${DOOR.top + 18}h26l-42 70v-44Z`} fill="#fff" opacity={0.5} />
        <rect x={18} y={DOOR.top + 134} width={DOOR.width - 36} height={72} rx={4} fill="#0d231e" opacity={0.22} />
        <circle cx={DOOR.width - 13} cy={DOOR.top + 126} r={6} fill={color.cheese} />
      </g>
      {Array.from({ length: 15 }, (_, i) => (
        <path key={i} d={`M${236 + i * 48} 28H${284 + i * 48}V66a24 12 0 0 1-48 0Z`} fill={i % 2 ? '#fffaf0' : '#d2452f'} />
      ))}
      <rect x={232} y={22} width={728} height={9} fill={color.counterDark} />
      <rect y={346} width={STAGE.width} height={22} fill="#b9c5c2" />
      <path d="M0 346H960M90 346L76 368M230 346L216 368M370 346L356 368M510 346L496 368M650 346L636 368M790 346L776 368M930 346L916 368" stroke="#94a5a1" strokeWidth={2} />
      {children}
    </g>
  )
}
