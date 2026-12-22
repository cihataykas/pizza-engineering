import { memo, type ReactNode } from 'react'
import { fitSize } from './measure'
import { color, orderColor } from './palette'

/** The picture is 960 x 540. The shop fills the top, the chart the bottom. */
export const STAGE = { width: 960, height: 540, shop: 368 }
export const COUNTER_Y = 262
export const SPOT = { counter: 400, oven: 652 }
export const CUSTOMER_X = [52, 128, 204] as const
export const OVEN_SLOTS = [765, 818, 871] as const

export const Wall = memo(function Wall() {
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#wall)" />
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#tiles)" />
      <NightWindow />
      <rect y={346} width={STAGE.width} height={22} fill={color.wood} />
      <rect y={346} width={STAGE.width} height={22} fill="url(#planks)" />
      <rect y={340} width={STAGE.width} height={7} fill="#eef5f2" />
      <Lamp x={252} />
      <ellipse cx={252} cy={130} rx={250} ry={190} fill="url(#lamp)" opacity={0.75} />
    </g>
  )
})

/** The street outside. It is always evening in the kitchen. */
function NightWindow() {
  return (
    <g>
      <rect x={22} y={26} width={196} height={136} rx={6} fill={color.woodDark} />
      <rect x={30} y={34} width={180} height={120} fill="url(#night)" />
      <g fill="#fff">
        <circle cx={58} cy={52} r={1.6} />
        <circle cx={104} cy={46} r={1.3} />
        <circle cx={142} cy={62} r={1.6} />
        <circle cx={80} cy={72} r={1.2} />
      </g>
      <circle cx={182} cy={60} r={11} fill="#ffeec2" />
      <circle cx={177} cy={57} r={10} fill="#223560" />
      <path d="M30 154V112H54V98H78V120H96V88H122V110H140V122H166V102H190V116H210V154Z" fill="#141f3b" />
      <g fill="#ffcf70">
        {[[38, 122], [60, 108], [66, 128], [104, 98], [112, 98], [104, 116], [148, 132], [174, 112], [182, 130], [198, 126]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={5} height={7} />
        ))}
      </g>
      <path d="M120 34V154M30 94H210" stroke={color.woodDark} strokeWidth={5} />
      <path d="M44 34L100 34L46 154H30V64Z" fill="#fff" opacity={0.09} />
      <rect x={14} y={158} width={212} height={10} rx={3} fill={color.wood} />
    </g>
  )
}

export function Lamp({ x, y = 48 }: { x: number; y?: number }) {
  return (
    <g>
      <path d={`M${x} 0V${y - 20}`} stroke={color.ink} strokeWidth={3} />
      <path d={`M${x - 26} ${y}Q${x - 24} ${y - 24} ${x} ${y - 24}T${x + 26} ${y}Z`} fill={color.counter} />
      <ellipse cx={x} cy={y} rx={26} ry={5} fill="#ffe9b0" />
    </g>
  )
}

export const Counter = memo(function Counter() {
  return (
    <g>
      <rect x={262} y={COUNTER_Y + 8} width={446} height={STAGE.shop - COUNTER_Y - 8} fill="url(#front)" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${278 + i * 105} 294)`}>
          <rect width={91} height={58} rx={4} fill={color.counterDark} />
          <path d="M4 54V4H87" stroke="#0d3128" strokeWidth={3} fill="none" />
          <path d="M87 4V54H4" stroke="#3d8a74" strokeWidth={2} fill="none" />
        </g>
      ))}
      <rect x={262} y={COUNTER_Y + 10} width={446} height={9} fill="#0d2f26" opacity={0.45} />
      <rect x={254} y={COUNTER_Y - 7} width={460} height={19} rx={5} fill="url(#marble)" />
      <path d="M300 258q22 5 40-1t38 3M470 261q20-5 44 0t52-2M610 258q18 4 40 0" stroke="#b9cbc5" strokeWidth={1.6} fill="none" />
      <g>
        <path d="M280 256V230Q280 222 286 220V208H294V220Q300 222 300 230V256Z" fill="#7d9c35" />
        <path d="M284 252V232" stroke="#d3e39b" strokeWidth={3} strokeLinecap="round" />
        <rect x={285} y={203} width={10} height={7} rx={2} fill={color.woodDark} />
        <path d="M308 256L311 236H333L336 256Z" fill="#e8b76b" />
        <path d="M312 237Q309 220 318 226Q321 212 326 225Q336 219 332 237Z" fill={color.leaf} />
      </g>
    </g>
  )
})

/** `children` are drawn inside the mouth of the oven. */
export function Oven({ time, smoke = 0, heat = 1, children }: {
  time: number
  smoke?: number
  heat?: number
  children?: ReactNode
}) {
  const flicker = 0.8 + Math.sin(time * 9) * 0.07 + Math.sin(time * 5.3) * 0.08
  return (
    <g>
      <ellipse cx={800} cy={250} rx={230} ry={170} fill="url(#heat)" opacity={flicker * 0.5 * heat} />
      <rect x={788} y={0} width={60} height={130} fill="url(#brick)" />
      <rect x={788} y={0} width={60} height={130} fill="url(#bricks)" />
      <rect x={780} y={88} width={76} height={14} rx={3} fill={color.brickDark} />
      <OvenBody />
      <path d="M734 284V238Q734 168 818 168T902 238V284Z" fill={color.soot} />
      <ellipse cx={818} cy={250} rx={82} ry={64} fill="url(#ember)" opacity={flicker * 0.75 * heat} />
      <Flames time={time} heat={heat} />
      <ellipse cx={818} cy={266} rx={82} ry={17} fill="#5c2c1c" />
      <ellipse cx={818} cy={263} rx={78} ry={13} fill="#a5582f" opacity={flicker} />
      {children}
      {[0, 1, 2, 3, 4].map((i) => {
        const rise = (time * 0.5 + i * 0.21) % 1
        return (
          <circle
            key={i}
            cx={780 + i * 19 + Math.sin(time * 3 + i * 2) * 6}
            cy={246 - rise * 66}
            r={2}
            fill="#ffd88a"
            opacity={(1 - rise) * heat}
          />
        )
      })}
      <rect x={712} y={280} width={212} height={15} rx={4} fill="url(#marble)" />
      <rect x={716} y={295} width={204} height={6} fill="#5e2115" opacity={0.4} />
      {smoke > 0 && <Smoke time={time} amount={smoke} x={818} y={170} />}
    </g>
  )
}

const OvenBody = memo(function OvenBody() {
  const body = `M706 ${STAGE.shop}V216Q706 108 818 108T930 216V${STAGE.shop}Z`
  // Stones around the arch, each one turned to follow the curve.
  const stones = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (1 - i / 10)
    return { x: 818 + Math.cos(a) * 91, y: 243 - Math.sin(a) * 82, turn: 90 - (a * 180) / Math.PI }
  })
  return (
    <g>
      <path d={body} fill="url(#brick)" />
      <path d={body} fill="url(#bricks)" />
      <path d="M716 230Q714 122 818 118" stroke="#f0a38f" strokeOpacity={0.5} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M724 284V238Q724 158 818 158T912 238V284Z" fill="#7d2c1f" />
      {stones.map((s) => (
        <rect key={s.turn} x={-12} y={-9} width={24} height={18} rx={3} fill="#e08a6c" stroke="#8d3324" strokeWidth={2}
          transform={`translate(${s.x} ${s.y}) rotate(${s.turn})`} />
      ))}
      <rect x={716} y={250} width={20} height={32} rx={3} fill="#e08a6c" stroke="#8d3324" strokeWidth={2} />
      <rect x={900} y={250} width={20} height={32} rx={3} fill="#e08a6c" stroke="#8d3324" strokeWidth={2} />
    </g>
  )
})

export function Smoke({ time, amount, x, y }: { time: number; amount: number; x: number; y: number }) {
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const rise = (time * 0.3 + i / 6) % 1
        return (
          <circle
            key={i}
            cx={x + Math.sin(rise * 5 + i) * 26}
            cy={y - rise * 140}
            r={14 + rise * 26}
            fill="#4e5957"
            opacity={amount * (1 - rise) * 0.6}
          />
        )
      })}
    </g>
  )
}

/** Three layers of tongues at the back of the oven. */
export function Flames({ time, heat = 1 }: { time: number; heat?: number }) {
  const tongue = (x: number, height: number, width: number, lean: number) =>
    `M${x - width} 260Q${x - width * 1.2} ${260 - height * 0.45} ${x + lean} ${260 - height}Q${x + width * 1.2} ${260 - height * 0.45} ${x + width} 260Z`
  return (
    <g>
      {[762, 790, 818, 846, 874].map((x, i) => {
        const height = (44 + (i % 2) * 16 + Math.sin(time * 6 + i * 2.1) * 7) * heat
        const lean = Math.sin(time * 4 + i) * 4
        return (
          <g key={x}>
            <path d={tongue(x, height, 18, lean)} fill="#e2562b" />
            <path d={tongue(x, height * 0.68, 12, lean * 0.7)} fill={color.fire} />
            <path d={tongue(x, height * 0.36, 6, lean * 0.4)} fill="#ffe08a" />
          </g>
        )
      })}
    </g>
  )
}

/** Paper orders hanging from the rail. */
export function Tickets({ visible, time = 0 }: { visible: number[]; time?: number }) {
  const many = visible.length > 3
  const width = many ? 32 : 48
  return (
    <g>
      <rect x={284} y={20} width={304} height={9} rx={4} fill="#8da39d" />
      <rect x={284} y={20} width={304} height={3} rx={1.5} fill="#dfe9e6" />
      {visible.map((order, i) => {
        const known = orderColor[order]
        const x = many ? 288 + i * 38 : 294 + order * 62
        return (
          <g key={order} transform={`translate(${x} 25) rotate(${Math.sin(time * 1.6 + order * 1.3) * 1.6} ${width / 2} 0)`}>
            <rect x={2} y={3} width={width} height={56} rx={3} fill="#0d231e" opacity={0.15} />
            <rect width={width} height={56} rx={3} fill="#fffdf6" />
            <rect width={width} height={10} rx={3} fill={known ?? color.inkSoft} />
            <circle cx={width / 2} cy={2} r={4} fill="#c9d7d2" />
            <text x={width / 2} y={43} fontSize={27} fontWeight={700} textAnchor="middle" fill={known ?? color.inkSoft}>
              {order + 1}
            </text>
          </g>
        )
      })}
    </g>
  )
}

export function Clock({ minute, unit }: { minute: number; unit: string }) {
  const shown = Math.floor(minute + 1e-6)
  return (
    <g transform="translate(652 54)">
      <circle cx={2} cy={4} r={37} fill="#0d231e" opacity={0.18} />
      <circle r={37} fill={color.ink} />
      <circle r={30} fill="#fffdf6" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={i % 3 ? 'M0-26V-23' : 'M0-26V-20'} stroke={color.inkSoft} strokeWidth={i % 3 ? 2 : 3.5} transform={`rotate(${i * 30})`} />
      ))}
      <path d="M0 4V-21" stroke={color.sauce} strokeWidth={4} strokeLinecap="round" transform={`rotate(${minute * 6})`} />
      <circle r={4.5} fill={color.ink} />
      <g transform="translate(86 0)">
        <rect x={-40} y={-20} width={80} height={40} rx={7} fill={color.ink} />
        <text y={9} fontSize={fitSize(`${shown} ${unit}`, 25, 80)} fontWeight={700} textAnchor="middle" fill={color.paper}>
          {shown} {unit}
        </text>
      </g>
    </g>
  )
}
