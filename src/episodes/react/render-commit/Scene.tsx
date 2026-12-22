import { clamp, during, follow, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { MenuCard, menu, PAVEMENT, Storefront } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const CARDS = [388, 570, 752] as const
/** When each of the three trips reaches the window. */
const TRIPS = [1.3, 3.1, 4.9] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const first = time < at('plan')
  const messy = time - at('messy')
  const trips = first ? TRIPS.filter((trip) => messy >= trip).length : 0
  const landed = time >= at('once') + 2.2
  const done = (n: number) => (first ? trips > n : landed)
  const middle = { name: done(2) ? 'Orto' : 'Napoli', price: done(1) ? 75 : 90, order: done(0) ? 1 : 0 }
  const half = first && trips > 0 && trips < 3
  const flash = Math.max(...TRIPS.map((trip) => clamp(1 - Math.abs(messy - trip - 0.2) / 0.5)), first ? 0 : clamp(1 - Math.abs(time - at('once') - 2.4) / 0.8))

  const walk = first
    ? follow([[0, 168], ...TRIPS.flatMap((trip) => [[trip - 0.6, 168], [trip, 272], [trip + 0.4, 272], [trip + 0.9, 168]] as const)], messy)
    : follow([[at('once') + 0.8, 168], [at('once') + 2, 272], [at('once') + 3.2, 272], [at('once') + 4.2, 168]], time)
  const walking = walk > 170 && walk < 270

  return (
    <>
      <Storefront>
        {CARDS.map((x, i) => (
          <g key={x}>
            {i === 1 && flash > 0 && <rect x={x - 8} y={104} width={135} height={188} rx={14} fill={color.cheese} opacity={flash} />}
            <MenuCard x={x} y={110} scale={1.15} item={i === 1 ? middle : menu[i === 0 ? 1 : 2]} />
          </g>
        ))}
      </Storefront>
      <Person x={60} y={PAVEMENT} look={3} time={time} mood={half ? -0.7 : first ? 0 : 0.8} />
      <Person x={walk} y={PAVEMENT} look={OWNER} time={time} mood={first && time >= at('messy') ? -0.6 : 1} walking={walking} arms={walk > 265 ? 'point' : 'hold'} />
      <Bubble x={66} y={178} shift={40} text={w.odd} opacity={half ? clamp((messy - TRIPS[0] - 0.7) * 3) : 0} />
      <Plate x={630} y={56} size={34} text="Render" opacity={show('render', 'commit')} />
      <Plate x={630} y={56} size={34} text="Commit" opacity={show('commit', 'batch')} />
      <Plate x={630} y={56} size={34} text="Batching" opacity={show('batch', 'same')} />
      <Plate x={630} y={56} size={34} text="Render + commit" opacity={show('recap')} />

      <Board>
        {first ? (
          <g>
            <Changes time={time} x={150} from={at('notes') + 0.8} step={0.9} gone={trips} />
            <g>
              <RowLabel x={600} y={424}>{w.trips}</RowLabel>
              <Tally x={600} y={442} total={3} done={trips} size={52} gap={12} fill={color.sauce} />
            </g>
          </g>
        ) : (
          <Stages time={time} w={w} landed={landed} />
        )}
      </Board>
      <Cut time={time} at={[at('plan')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** The three notes: a picture, a price and a name. */
function Changes({ time, x, from, step, gone = 0, small = false }: { time: number; x: number; from: number; step: number; gone?: number; small?: boolean }) {
  const width = small ? 62 : 104
  const gap = small ? 36 : 124
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <Note key={i} x={x + i * gap} y={small ? 404 + i * 8 : 400} width={width} height={small ? 84 : 108} turn={small ? (i - 1) * 5 : 0} tone={[color.leaf, '#d9930d', '#4b6cb0'][i]}
          lines={i === 0 ? [] : [i === 1 ? '75' : 'Orto']} size={small ? 22 : 28} opacity={ramp(time, from + i * step, 0.4) * (i < gone ? 0.25 : 1)}>
          {i === 0 && <Pizza x={0} y={small ? 46 : 62} size={small ? 26 : 38} order={1} baked={0.8} />}
        </Note>
      ))}
    </g>
  )
}

/** Notes, plan, window: one after the other. */
function Stages({ time, w, landed }: { time: number; w: Words; landed: boolean }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const bin = ramp(time, at('hidden') + 2.6, 0.8) * (1 - ramp(time, at('once') - 0.9, 0.5))
  const second = ramp(time, at('once') - 0.7, 0.5)
  const drawn = time >= at('same') ? 1 : Math.max(ramp(time, at('plan') + 2.6, 1.4) * (1 - bin), second)
  const same = show('same', 'fast')
  const fast = show('fast', 'recap')
  const lit = (i: number) => {
    if (time < at('once')) return i === (time < at('plan') + 2.6 ? 0 : 1)
    if (time < at('render')) return i === (landed ? 2 : 1)
    if (time < at('commit')) return i === 1
    if (time < at('batch')) return i === 2
    if (time < at('same')) return i < 2
    return time >= at('recap') && i > 0
  }
  const names = [w.notes, w.plan, w.window]
  if (fast > 0) {
    const loops = clamp((time - at('fast') - 1.8) / 1.6) * 12
    return (
      <g opacity={fast}>
        <RowLabel x={120} y={466}>{w.second}</RowLabel>
        <Tally x={330} y={432} total={10} done={loops} size={42} gap={11} />
      </g>
    )
  }
  return (
    <g opacity={1 - fast}>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={40 + i * 310} y={384} width={260} height={144} rx={10} fill={lit(i) ? '#fff6d6' : color.track} stroke={lit(i) ? '#d9930d' : 'none'} strokeWidth={4} />
          <text x={56 + i * 310} y={418} fontSize={fitSize(names[i]!, 25, 96)} fontWeight={700} fill={color.ink}>{names[i]}</text>
          {i > 0 && <Arrow from={[4 + i * 310, 456]} to={[32 + i * 310, 456]} />}
        </g>
      ))}
      {same > 0 ? (
        <g opacity={same}>
          <Node x={170} y={472} width={220} height={52} size={24} text={w.same} fill="#fff" />
          <Node x={480} y={472} width={150} height={52} size={30} text="=" fill="#fff" stroke={color.leaf} />
          <Node x={790} y={472} width={200} height={52} size={26} text={w.stay} fill="#fff" dashed stroke={color.muted} />
        </g>
      ) : (
        <g>
          <Changes time={time} x={186} from={at('plan') + 0.3} step={0.7} small />
          <g transform={`translate(${535 + bin * 40} ${bin * 66}) rotate(${bin * 24} 0 460)`} opacity={drawn}>
            <MenuCard x={-34} y={396} scale={0.8} item={{ name: 'Orto', price: 75, order: 1 }} />
          </g>
          <Mark x={596} y={404} ok={false} opacity={bin} />
          <g opacity={landed ? 1 : 0.35}>
            <MenuCard x={811} y={396} scale={0.8} item={landed ? { name: 'Orto', price: 75, order: 1 } : { name: 'Napoli', price: 90, order: 0 }} />
          </g>
          <Mark x={906} y={404} ok opacity={landed ? ramp(time, at('once') + 2.4) : 0} />
        </g>
      )}
    </g>
  )
}
