import { memo, type ReactNode } from 'react'
import { STAGE } from './Kitchen'
import { color } from './palette'
import { Pizza } from './Pizza'

/** The glass of the shop window. Everything a guest can see is drawn on it. */
export const GLASS = { x: 336, y: 96, width: 588, height: 206 }
export const PAVEMENT = 356

/** The front of the shop by day: this is where the frontend episodes happen. */
export function Storefront({ children }: { children?: ReactNode }) {
  return (
    <g>
      <Facade />
      {children}
      <Shine />
    </g>
  )
}

const Facade = memo(function Facade() {
  const { x, y, width, height } = GLASS
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#day)" />
      <circle cx={70} cy={56} r={26} fill="#fff3c4" />
      <g fill="#fff" opacity={0.85}>
        <path d="M118 74Q118 58 136 60Q144 44 162 54Q182 50 182 68Q194 74 182 80H126Q114 80 118 74Z" />
        <path d="M208 40Q210 30 222 32Q230 22 242 30Q254 30 252 42H212Z" />
      </g>
      <path d="M0 340V196H46V168H98V214H138V182H196V340Z" fill="#a9ccd3" />
      <path d="M170 340V226H226V204H280V340Z" fill="#93bcc3" />
      <g fill="#d8edf0">
        {[[14, 214], [14, 246], [60, 190], [60, 222], [152, 204], [152, 236], [240, 226], [240, 258], [190, 250]].map(([wx, wy]) => (
          <rect key={`${wx}-${wy}`} x={wx} y={wy} width={14} height={18} rx={1} />
        ))}
      </g>
      <Tree x={236} />

      <rect x={300} y={0} width={660} height={350} fill="url(#brick)" />
      <rect x={300} y={0} width={660} height={350} fill="url(#bricks)" />
      <rect x={x - 18} y={y - 20} width={width + 36} height={height + 54} rx={4} fill="url(#front)" />
      <rect x={x} y={y} width={width} height={height} fill="#fff4d8" />
      <ellipse cx={x + width / 2} cy={y + 20} rx={width / 2} ry={150} fill="url(#lamp)" />
      <rect x={x - 26} y={y + height + 6} width={width + 52} height={13} rx={3} fill="url(#marble)" />
      <rect y={346} width={STAGE.width} height={22} fill="#b9c5c2" />
      <path d="M0 346H960M90 346L76 368M230 346L216 368M370 346L356 368M510 346L496 368M650 346L636 368M790 346L776 368M930 346L916 368" stroke="#94a5a1" strokeWidth={2} />
      <Awning />
    </g>
  )
})

function Tree({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 346)`}>
      <path d="M-5 0L-3-60H3L5 0Z" fill={color.woodDark} />
      <circle cx={-20} cy={-74} r={24} fill="#5fa86f" />
      <circle cx={18} cy={-80} r={27} fill="#4e9861" />
      <circle cx={0} cy={-104} r={26} fill="#6fb77e" />
    </g>
  )
}

function Awning() {
  const stripes = 13
  const step = (GLASS.width + 48) / stripes
  const left = GLASS.x - 24
  return (
    <g>
      <rect x={left} y={92} width={step * stripes} height={16} fill="#0d231e" opacity={0.14} />
      {Array.from({ length: stripes }, (_, i) => (
        <path
          key={i}
          d={`M${left + 10 + i * (step - 1.5)} 30H${left + 10 + (i + 1) * (step - 1.5)}L${left + (i + 1) * step} 80a${step / 2} 13 0 0 1${-step} 0Z`}
          fill={i % 2 ? '#fffaf0' : '#d2452f'}
        />
      ))}
      <rect x={left + 6} y={24} width={step * stripes - 12} height={9} rx={3} fill={color.counterDark} />
    </g>
  )
}

const Shine = memo(function Shine() {
  const { x, y, width, height } = GLASS
  return (
    <g pointerEvents="none">
      <path d={`M${x + 30} ${y}h70l-90 ${height}h-10v${-height + 80}Z`} fill="#fff" opacity={0.22} />
      <path d={`M${x + width - 60} ${y}h26l-90 ${height}h-26Z`} fill="#fff" opacity={0.16} />
      <rect x={x} y={y} width={width} height={height} fill="none" stroke={color.counterDark} strokeWidth={5} />
    </g>
  )
})

export interface MenuItem {
  name: string
  price: number
  order: number
}

export const menu: MenuItem[] = [
  { name: 'Napoli', price: 90, order: 0 },
  { name: 'Verdura', price: 80, order: 1 },
  { name: 'Funghi', price: 85, order: 2 },
  { name: 'Diavola', price: 95, order: 0 },
  { name: 'Orto', price: 75, order: 1 },
]

interface CardProps {
  x: number
  y: number
  item?: MenuItem
  scale?: number
  /** 0 to 4 parts drawn: frame, picture, name, price. */
  parts?: number
  round?: boolean
  opacity?: number
}

/** A menu card, 104 x 150. Without an item it is a stencil with blanks. */
export function MenuCard({ x, y, item, scale = 1, parts = 4, round = false, opacity = 1 }: CardProps) {
  if (opacity <= 0 || parts <= 0) return null
  const show = (n: number) => Math.min(1, Math.max(0, parts - n))
  const blank = { fill: '#eef5f2', stroke: color.muted, strokeWidth: 2.5, strokeDasharray: '6 5' }
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity * Math.min(1, parts)}>
      <rect x={3} y={5} width={104} height={150} rx={8} fill="#0d231e" opacity={0.16} />
      <rect width={104} height={150} rx={8} fill={item ? '#fffdf6' : '#dcebe6'} stroke={item ? '#e6d9bb' : color.counter} strokeWidth={item ? 2 : 3} />
      {item ? (
        <>
          <g opacity={show(1)}>
            <Pizza x={52} y={42} size={36} order={item.order} baked={0.8} />
          </g>
          <text x={52} y={94} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={show(2)}>
            {item.name}
          </text>
        </>
      ) : (
        <>
          <ellipse cx={52} cy={42} rx={36} ry={17} {...blank} />
          <rect x={14} y={76} width={76} height={22} rx={4} {...blank} />
        </>
      )}
      <g opacity={show(3)}>
        {round ? (
          <circle cx={52} cy={123} r={21} fill={item ? color.sauce : '#eef5f2'} stroke={item ? 'none' : color.sauce} strokeWidth={3} strokeDasharray={item ? undefined : '6 5'} />
        ) : (
          <rect x={26} y={107} width={52} height={30} rx={3} fill={item ? color.counter : '#eef5f2'} stroke={item ? 'none' : color.muted} strokeWidth={2.5} strokeDasharray={item ? undefined : '6 5'} />
        )}
        {item && (
          <text x={52} y={130} fontSize={21} fontWeight={700} textAnchor="middle" fill="#fff">
            {item.price}
          </text>
        )}
      </g>
    </g>
  )
}
