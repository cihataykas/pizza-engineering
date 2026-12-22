import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Park, Truck } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { plates: 'Plates', seen: 'Seen', make: 'New view', change: 'New text' },
  tr: { plates: 'Tabak', seen: 'Görünen', make: 'Yeni view', change: 'Yeni yazı' },
} satisfies Record<Lang, Record<string, string>>

const PIZZAS = 1000
const ROWS = 4
/** Four that can be seen and two spare ones. */
export const PLATES = 6
const letters = ['A', 'B', 'C', 'D', 'E', 'F'] as const
const tones = ['#d8412f', '#2b8a57', '#b87508', '#4b6cb0', '#8a5aa8', '#2f7f84'] as const

const LIST = { x: 492, y: 24, width: 292, row: 79 }
const LANE = 866

/** How many rows the guest has scrolled. */
const scrollAt = (time: number) => time < at('six')
  ? follow([[1, 0], [at('plates') - 0.5, 2]], time, ease)
  : follow([
    [at('loop') + 1, 0], [at('loop') + 4.6, 1], [at('many'), 1], [at('many') + 1.5, 4], [at('name') - 0.5, 28], [at('name') + 1, 29],
    [at('why'), 32], [at('dirty') - 0.01, 32], [at('dirty'), 0], [at('dirty') + 1.6, 0], [at('dirty') + 5, 3], [at('recap'), 3], [at('recap') + 6, 14],
  ], time, ease)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const recycled = time >= at('six')
  const scroll = scrollAt(time)
  const first = Math.floor(scroll)
  const part = scroll - first
  const heart = show('dirty', 'recap')
  const cleaned = time >= at('reset') + 3
  const pile = clamp((time - at('plates') - 0.6) / 4)

  /** What each plate carries now. The one that has just left goes to the end of the line. */
  const load = letters.map((_, plate) => {
    const item = first + ((plate - (first % PLATES) + PLATES) % PLATES)
    return { plate, item: item === first && part > 0.92 ? first + PLATES : item }
  })

  return (
    <>
      <Park>
        <Truck x={210} time={time} scale={0.86} mood={pile > 0.5 && !recycled ? -0.8 : 1} pose={recycled && part > 0.1 ? 'making' : 'standing'} />
        {!recycled && <Towers amount={pile} />}
        <Person x={436} y={360} look={6} time={time} scale={0.9} arms="point" mood={1} />

        <g>
          <rect x={LIST.x - 12} y={LIST.y - 12} width={LIST.width + 24} height={LIST.row * ROWS + 24} rx={12} fill={color.counterDark} />
          <clipPath id="plate-window"><rect x={LIST.x} y={LIST.y} width={LIST.width} height={LIST.row * ROWS} rx={4} /></clipPath>
          <g clipPath="url(#plate-window)">
            <rect x={LIST.x} y={LIST.y} width={LIST.width} height={LIST.row * ROWS} fill="#dfe9e6" />
            {Array.from({ length: ROWS + 1 }, (_, i) => {
              const item = first + i
              return (
                <Row key={item} y={LIST.y + (i - part) * LIST.row} item={item} plate={recycled ? item % PLATES : undefined}
                  heart={heart > 0 && item % PLATES === 0 && (item === 0 || !cleaned) ? heart : 0} />
              )
            })}
          </g>
        </g>
        {recycled && <Lane scroll={scroll} time={time} />}
        <Plate x={250} y={44} size={31} text="View recycling" opacity={show('name', 'why') + show('recap')} />
      </Park>

      <Board>
        {!recycled ? <Wall time={time} w={w} pile={pile} /> :
          time >= at('why') && time < at('dirty') ? <Speed time={time} w={w} /> : (
            <g>
              <RowLabel y={430}>{w.plates}</RowLabel>
              <RowLabel y={502}>Pizza</RowLabel>
              {load.map(({ plate, item }) => {
                const x = 220 + plate * 128
                const swapping = item === first + PLATES || (item === first + PLATES - 1 && part < 0.25)
                const wrong = heart > 0.5 && !cleaned && plate === 0 && item !== 0
                return (
                  <g key={plate} opacity={ramp(time, at('six') + 0.4 + plate * 0.3)}>
                    <Node x={x} y={421} width={86} height={50} text={letters[plate]!} size={29} fill={tones[plate]} ink="#fff" />
                    <Node x={x} y={493} width={106} height={50} text={String(item + 1)} size={29} stroke={wrong ? color.sauce : swapping && part > 0 ? color.ink : 'none'} />
                    {wrong && <Mark x={x + 52} y={468} ok={false} r={14} />}
                    {heart > 0.5 && cleaned && plate === 0 && <Mark x={x + 52} y={468} ok r={14} />}
                  </g>
                )
              })}
            </g>
          )}
      </Board>
      <Cut time={time} at={[at('six'), at('dirty')]} />
    </>
  )
}

function Row({ y, item, plate, heart }: { y: number; item: number; plate?: number; heart: number }) {
  return (
    <g transform={`translate(${LIST.x} ${y})`}>
      <rect x={6} y={5} width={LIST.width - 12} height={LIST.row - 10} rx={9} fill="#fffdf6" />
      {plate !== undefined && (
        <g>
          <circle cx={34} cy={39} r={19} fill={tones[plate]} />
          <text x={34} y={47} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{letters[plate]}</text>
        </g>
      )}
      <Pizza x={96} y={38} size={33} order={item} baked={0.8} />
      <text x={142} y={47} fontSize={25} fontWeight={700} fill={color.ink}>Pizza {item + 1}</text>
      {heart > 0 && <path transform={`translate(262 38) scale(${heart})`} d="M0 13C-26-4-12-20 0-8C12-20 26-4 0 13Z" fill={color.sauce} />}
    </g>
  )
}

/** The way back: from the top of the list down to its end. */
function Lane({ scroll, time }: { scroll: number; time: number }) {
  const first = Math.floor(scroll)
  const part = scroll - first
  const next = (first + ROWS) % PLATES
  const spare = (first + ROWS + 1) % PLATES
  const leaving = first % PLATES
  const down = ease(part)
  const appear = ramp(time, at('six') + 1.6)
  return (
    <g opacity={appear}>
      <path d={`M${LIST.x + LIST.width + 18} 40H${LANE - 16}Q${LANE} 40 ${LANE} 58V300Q${LANE} 322 ${LANE - 18} 322H${LIST.x + LIST.width + 24}`} fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="12 10" />
      <path d={`M${LIST.x + LIST.width + 36} 310L${LIST.x + LIST.width + 20} 322L${LIST.x + LIST.width + 36} 334`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <Dish x={LANE - down * 60} y={306 + down * 12} plate={next} opacity={1 - ramp(part, 0.1, 0.5)} />
      <Dish x={LANE} y={mix(254, 306, down)} plate={spare} opacity={1} />
      <Dish x={LANE} y={mix(52, 254, down)} plate={leaving} opacity={ramp(part, 0.05, 0.2)} />
    </g>
  )
}

function Dish({ x, y, plate, opacity }: { x: number; y: number; plate: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse cy={5} rx={44} ry={20} fill="#0d231e" opacity={0.25} />
      <ellipse rx={44} ry={20} fill="#fff" />
      <ellipse rx={32} ry={13} fill={tones[plate]} />
      <text y={8} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{letters[plate]}</text>
    </g>
  )
}

/** Plates piled up on the roof and next to the truck. */
function Towers({ amount }: { amount: number }) {
  return (
    <g>
      {[70, 122, 174, 226, 278, 330].map((x, t) => {
        const high = Math.floor(amount * (13 + ((t * 5) % 4)))
        const lean = Math.sin(t * 2.4) * 0.8
        return (
          <g key={x}>
            {Array.from({ length: high }, (_, i) => (
              <g key={i} transform={`translate(${x + lean * i} ${146 - i * 8})`}>
                <ellipse cy={3} rx={25} ry={7} fill="#9fb3ad" />
                <ellipse rx={25} ry={7} fill="#fff" />
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

/** A thousand little plates, and the four that anyone can see. */
function Wall({ time, w, pile }: { time: number; w: (typeof words)[Lang]; pile: number }) {
  const count = time < at('plates') ? 0 : Math.round(pile * PIZZAS)
  const dots = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, n) => {
    const i = from + n
    return `M${206 + (i % 100) * 7} ${388 + Math.floor(i / 100) * 13}h5v9h-5z`
  }).join('')
  const spotted = ramp(time, at('waste') + 0.8)
  return (
    <g>
      <path d={dots(0, PIZZAS)} fill="#e3ebe8" />
      <path d={dots(0, count)} fill={color.muted} />
      <path d={dots(0, 4)} fill={color.sauce} opacity={spotted} />
      <rect x={201} y={383} width={35} height={19} rx={3} fill="none" stroke={color.sauce} strokeWidth={3} opacity={spotted} />
      <RowLabel y={426}>{w.plates}</RowLabel>
      <text x={28} y={462} fontSize={32} fontWeight={750} fill={color.ink}>{count}</text>
      <g opacity={spotted}>
        <text x={28} y={510} fontSize={25} fontWeight={650} fill={color.sauce}>{w.seen}: {ROWS}</text>
      </g>
    </g>
  )
}

/** Making a view takes long, changing it does not. */
function Speed({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('why')
  return (
    <g>
      <RowLabel y={426}>{w.make}</RowLabel>
      <rect x={200} y={396} width={720} height={44} rx={7} fill={color.track} />
      <rect x={200} y={396} width={720 * clamp(t / 4.6)} height={44} rx={7} fill="#d9930d" />
      <RowLabel y={498}>{w.change}</RowLabel>
      <rect x={200} y={468} width={720} height={44} rx={7} fill={color.track} />
      <rect x={200} y={468} width={70 * clamp((t - 3) / 0.45)} height={44} rx={7} fill={color.leaf} />
      <Mark x={300} y={490} ok opacity={ramp(t, 3.4, 0.3)} />
      <Mark x={896} y={418} ok opacity={ramp(t, 4.6, 0.3)} />
    </g>
  )
}
