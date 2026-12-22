import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Smoke } from '../../../shop/Kitchen'
import { Arrow, Cut, Node, Plate } from '../../../shop/Labels'
import { color, orderColor } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { OrderBook, Park, Truck } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { open: 'open', down: 'shutter down', off: 'off', mind: 'In mind', book: 'In the book', memory: 'Memory', disk: 'Storage' },
  tr: { open: 'açık', down: 'kepenk inik', off: 'kapalı', mind: 'Akılda', book: 'Defterde', memory: 'Bellek', disk: 'Kalıcı kayıt' },
} satisfies Record<Lang, Record<string, string>>

const TRUCK = 590
const orders = [0, 1, 2] as const

/** Which state the truck is in: 0 open, 1 shutter down, 2 switched off. */
const stages: [number, 0 | 1 | 2][] = [
  [0, 0], [at('drain') + 0.8, 1], [at('lost') + 0.8, 2],
  [at('save'), 0], [at('save') + 1.4, 1], [at('return') + 0.6, 2], [at('return') + 3.2, 0],
  [at('states'), 0], [at('states') + 2.4, 1], [at('states') + 5, 2],
  [at('sudden'), 1], [at('sudden') + 3.2, 2],
  [at('early'), 0], [at('early') + 1.4, 1], [at('recap'), 2], [at('recap') + 2.4, 0],
]
export const stageAt = (time: number) => stages.findLast(([from]) => from <= time)![1]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const stage = stageAt(time)
  const named = time >= at('name')

  const shutter = follow([
    [at('drain') + 0.8, 0], [at('drain') + 2, 1], [at('save') - 0.01, 1], [at('save'), 0],
    [at('save') + 1.4, 0], [at('save') + 2, 0.45], [at('rest') + 0.2, 0.45], [at('rest') + 1.2, 1],
    [at('return') + 3.2, 1], [at('return') + 4.2, 0], [at('states') + 2.4, 0], [at('states') + 3.2, 1],
    [at('early') - 0.01, 1], [at('early') + 0.3, 0], [at('early') + 1.4, 0], [at('early') + 2, 0.45], [at('early') + 4.4, 0.45], [at('early') + 5, 1],
    [at('recap') + 2.4, 1], [at('recap') + 3.4, 0],
  ], time, ease)
  const battery = time < at('save')
    ? follow([[at('drain') + 1, 0.95], [at('drain') + 5, 0.14], [at('lost') + 0.8, 0.04]], time)
    : 0.9
  const ovenOn = stage !== 2 && !(time >= at('rest') + 1 && time < at('return') + 3.4) && !(named && stage === 1)
  const smoke = ovenOn ? 0.55 : 0

  /** How many orders the cook still has in mind, and how many are on paper. */
  const inMind = stage === 2 ? 0 : 3
  const written = (i: number) => time < at('save') ? 0
    : time < at('states') ? ramp(time, at('save') + 2.4 + i * 0.9, 0.4)
      : time < at('sudden') ? 1
        : time < at('early') ? 0 : ramp(time, at('early') + 2.1 + i * 0.6, 0.4)
  const mind = stage === 2 ? 0 : 1
  const fade = stage === 2 ? 1 - ramp(time, stages.findLast(([from]) => from <= time)![0], 1) : mind
  const paper = orders.reduce<number>((sum, i) => sum + written(i), 0)
  const bookShown = time < at('save') ? 0 : time >= at('sudden') && time < at('early') ? 0 : ramp(time, at('save') + 1.8)

  return (
    <>
      <Park grey={stage === 2 ? 1 - fade : 0}>
        <Smoke time={time} amount={smoke} x={TRUCK - 20} y={104} />
        <Truck x={TRUCK} time={time} scale={1.04} tone={stage === 2 ? '#7f5550' : color.sauce} shutter={shutter} battery={battery} empty={stage === 2 && shutter < 1}
          mood={battery < 0.4 ? -0.4 : 1} pose={paper > 0 && paper < 3 ? 'making' : 'standing'} />
        <Thought opacity={fade * (1 - ramp(shutter, 0.6, 0.4) * 0.35)} />
        <g opacity={bookShown}>
          <OrderBook x={352} y={298} scale={1.4} filled={Math.floor(paper + 0.2)} />
        </g>
        <Person x={90} y={358} look={3} time={time} mood={stage === 2 ? -0.7 : stage === 1 ? 0 : 1} />
        <Plate x={600} y={42} size={32} text="App lifecycle" opacity={show('name', 'states') + show('recap')} />
      </Park>

      <Board>
        {([w.open, w.down, w.off] as const).map((plain, i) => {
          const x = 170 + i * 310
          const text = named ? (['active', 'background', 'stopped'] as const)[i]! : plain
          const here = stage === i
          return (
            <g key={i}>
              <Node x={x} y={412} text={text} size={26} width={218} height={52} fill={here ? color.ink : color.track} ink={here ? '#fff' : color.inkSoft} />
              {here && <path d={`M${x - 11} 374L${x} 384L${x + 11} 374Z`} fill={color.ink} />}
              {i < 2 && <Arrow from={[x + 118, 412]} to={[x + 190, 412]} stroke={color.muted} />}
            </g>
          )
        })}
        <Slots x={28} label={named ? w.memory : w.mind} filled={(i) => (i < inMind ? 1 : fade)} />
        <Slots x={500} label={named ? w.disk : w.book} filled={(i) => written(i)} />
      </Board>
      <Cut time={time} at={[at('save'), at('sudden')]} />
    </>
  )
}

/** What the cook remembers. */
function Thought({ opacity }: { opacity: number }) {
  return (
    <g opacity={opacity}>
      <g fill="#fff">
        <circle cx={374} cy={150} r={7} />
        <circle cx={350} cy={132} r={11} />
        <ellipse cx={230} cy={90} rx={116} ry={48} />
        <circle cx={160} cy={66} r={34} />
        <circle cx={232} cy={52} r={38} />
        <circle cx={302} cy={70} r={32} />
      </g>
      {orders.map((i) => (
        <g key={i} transform={`translate(${168 + i * 64} 84)`}>
          <circle r={25} fill={orderColor[i]} />
          <text y={9} fontSize={27} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
        </g>
      ))}
    </g>
  )
}

function Slots({ x, label, filled }: { x: number; label: string; filled: (i: number) => number }) {
  return (
    <g>
      <text x={x} y={495} fontSize={25} fontWeight={650} fill={color.ink}>{label}</text>
      {orders.map((i) => {
        const amount = clamp(filled(i))
        return (
          <g key={i} transform={`translate(${x + 196 + i * 70} 486)`}>
            <rect x={-28} y={-28} width={56} height={56} rx={8} fill={color.track} stroke={color.muted} strokeWidth={2} strokeDasharray="6 5" />
            <g opacity={amount} transform={`scale(${mix(0.6, 1, amount)})`}>
              <rect x={-28} y={-28} width={56} height={56} rx={8} fill={orderColor[i]} />
              <text y={10} fontSize={29} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
            </g>
          </g>
        )
      })}
    </g>
  )
}
