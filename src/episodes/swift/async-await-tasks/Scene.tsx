import { clamp, during, follow, mix, ramp, type Keyframe } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { Salad } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import { Lemonade, Press, TableSign, Tray } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const TOP = 256
/** Minutes: how long each job takes, and when it starts, one by one or together. */
const LONG = [2, 3, 6]
const ALONE = [0, 2, 5]
const TONES = ['#c99a06', color.leaf, color.sauce]
const LANE = { x: 178, minute: 57 }
const TRAY = 434
const SPOT = [62, 606]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const slow = time < at('start')
  const real = time >= at('name')
  const cancelled = time >= at('cancel') && time < at('recap')

  // The minute of this moment. In real life chapter 3 shows the finished picture.
  const minute = slow
    ? follow([[at('line') + 0.4, 0], [at('sum') + 2.4, 11]], time)
    : real ? (cancelled ? follow([[at('cancel') + 0.3, 0], [at('cancel') + 6, 4.6]], time) : time >= at('recap') ? follow([[at('recap') + 0.3, 0], [at('recap') + 3.6, 6]], time) : follow([[at('name') + 0.2, 0], [at('child'), 2.2], [at('parent') - 0.3, 3.8], [at('parent') + 4, 6]], time))
      : follow([[at('start') + 1.6, 0], [at('all') + 1.6, 6]], time)
  const from = slow ? ALONE : [0, 0, 0]
  const part = LONG.map((long, i) => clamp((minute - from[i]!) / long))
  const running = part.map((p) => p > 0 && p < 1)
  const begun = slow ? time >= at('line') + 0.4 : time >= at('start') + 1.6
  const stopped = [false, cancelled && minute >= 2.7, cancelled && minute >= 3.6]
  const done = part.map((p, i) => p >= 1 && !(cancelled && i > 0))
  const all = done.every(Boolean)

  // Where the waiter stands.
  const walk: Keyframe[] = slow
    ? [[at('line'), 240], [at('line') + 0.7, 160], [at('line') + 1.7, 160], [at('line') + 3.1, 716]]
    : real ? [[0, 262]]
      : [[at('start') + 0.2, 240], [at('start') + 0.8, 160], [at('start') + 1.4, 160], [at('start') + 2.8, 716], [at('free'), 716], [at('free') + 1.4, 262], [at('all') + 1.8, 262], [at('all') + 2.5, 318], [at('all') + 3.2, 318], [at('all') + 4.2, 220]]
  const x = follow(walk, time)
  const moving = Math.abs(follow(walk, time + 0.05) - x) > 0.5
  const right = follow(walk, time + 0.05) > x
  const taking = !slow && time >= at('free') && time < at('all')
  const sent = all && !slow && !real ? ramp(time, at('all') + 2.6, 0.6) : 0

  return (
    <>
      <PlainWall tint={slow ? '#ffe3cf' : '#e4f0fa'} />
      <OvenAt x={862} scale={0.72} time={time}>
        {begun && part[2]! > 0 && part[2]! < 1 && !stopped[2] && <Pizza x={818} y={258} size={42} order={0} baked={part[2]!} />}
      </OvenAt>
      {/* One place for each job. */}
      <Bench x={10} width={104} />
      <Press x={SPOT[0]!} y={TOP} time={time} busy={running[0]} />
      {begun && !done[0] && <Lemonade x={52} y={TOP - 8} full={part[0]} size={0.62} />}
      <Cook x={SPOT[1]!} time={time} pose={running[1] && !stopped[1] ? 'making' : 'standing'} look={-1} mood={stopped[1] ? 0 : 0.8} seed={2} skin="#8f5e3f" scarf={color.leaf} />
      <Bench x={552} width={108} />
      {begun && part[1]! > 0 && !done[1] && !stopped[1] && <g opacity={0.35 + part[1]! * 0.65}><g transform={`translate(${SPOT[1]} ${TOP}) scale(${0.5 + part[1]! * 0.4})`}><Salad x={0} y={0} /></g></g>}

      {/* The tray waits until all three are on it. */}
      <Table x={350} width={184} />
      {sent === 0 && <TrayWith x={TRAY} y={TOP} done={done} />}
      <TableSign x={534} y={257} text="5" tone="#4b6cb0" />

      <Person x={x} y={364} look={WAITER} time={time} walking={moving} facing={right ? 1 : moving || taking || x < 200 ? -1 : 1} mood={slow && time > at('line') ? 0 : 0.9} arms={sent > 0.1 ? 'hold' : taking && !moving ? 'hold' : 'down'} />
      {sent > 0 && <TrayWith x={mix(TRAY, x + 8, sent)} y={mix(TOP, 312, sent)} done={done} />}
      <Person x={156} y={362} look={4} time={time} mood={0.6} opacity={!slow && !real ? ramp(time, at('free') + 0.2) * (1 - ramp(time, at('all') + 0.4)) : 0} arms="wave" />
      <Bubble x={156} y={174} shift={92} text={w.next} opacity={show('free', 'all') * ramp(time, at('free') + 1.4)} />
      {!slow && !real && <Mark x={TRAY} y={148} r={26} ok opacity={ramp(time, at('all') + 1.6) * (1 - sent)} />}
      <Plate x={390} y={52} size={34} text="await" opacity={show('name', 'child') + show('recap')} />
      <Plate x={330} y={52} size={32} text="async let" opacity={show('child', 'parent')} />
      <Plate x={560} y={52} size={32} text="Task group" fill="#4b6cb0" opacity={show('child', 'parent') * ramp(time, at('child') + 2.6)} />
      <Plate x={390} y={52} size={34} text="Child tasks" opacity={show('parent', 'cancel')} />
      <Bubble x={x} y={172} shift={40} text={`${w.cancel}!`} opacity={show('cancel', 'recap') * ramp(time, at('cancel') + 2.4)} />

      <Board>
        <g opacity={real ? 0 : 1}>
          <Lanes w={w} from={from} minute={minute} />
          <Node x={900} y={450} width={96} height={96} size={27} text={`${Math.floor(minute + 0.01)} ${w.min}`} fill={slow ? color.ink : color.leaf} ink="#fff" />
        </g>
        <g opacity={show('name', 'child')}>
          <RowLabel x={36} y={429}>{w.task}</RowLabel>
          <RowLabel x={36} y={497}>{w.thread}</RowLabel>
          {[0, 1].map((row) => (
            <g key={row}>
              <Node x={236} y={420 + row * 68} width={150} height={50} size={26} text={w.start} fill={TONES[2]} ink="#fff" />
              <Node x={820} y={420 + row * 68} width={150} height={50} size={26} text={w.go} fill={TONES[2]} ink="#fff" opacity={ramp(time, at('name') + 4.8)} />
            </g>
          ))}
          <Node x={528} y={420} width={420 * ramp(time, at('name') + 1, 1)} height={50} size={28} text="await" fill="#fff" stroke={color.muted} dashed ink={color.inkSoft} />
          <Node x={528} y={488} width={420} height={50} size={27} text={w.other} fill={color.leaf} ink="#fff" opacity={ramp(time, at('name') + 3)} />
        </g>
        <g opacity={show('child', 'parent')}>
          <g opacity={ramp(time, at('child') + 0.6)}>
            <Node x={180} y={420} width={220} height={54} size={27} text="async let" fill={color.ink} ink="#fff" />
            <Arrow from={[302, 420]} to={[364, 420]} />
            <rect x={384} y={394} width={150} height={52} rx={8} fill={TONES[2]} />
            <text x={459} y={429} fontSize={27} fontWeight={700} textAnchor="middle" fill="#fff">1</text>
          </g>
          <g opacity={ramp(time, at('child') + 2.6)}>
            <Node x={180} y={492} width={220} height={54} size={27} text="Task group" fill="#4b6cb0" ink="#fff" />
            <Arrow from={[302, 492]} to={[364, 492]} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <g key={i} opacity={ramp(time, at('child') + 3 + i * 0.25, 0.3)}>
                <rect x={384 + i * 62} y={466} width={54} height={52} rx={8} fill={i % 2 ? TONES[1] : TONES[0]} />
                <text x={411 + i * 62} y={501} fontSize={26} fontWeight={700} textAnchor="middle" fill="#fff">{i + 1}</text>
              </g>
            ))}
            <text x={846} y={500} fontSize={fitSize(w.list, 25, 176)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.list}</text>
          </g>
        </g>
        <g opacity={show('parent', 'cancel') + show('recap')}>
          <Family w={w} minute={minute} />
        </g>
        <g opacity={show('cancel', 'recap')}>
          <Family w={w} minute={minute} cancel={2.2} />
        </g>
      </Board>
      <Cut time={time} at={[at('start'), at('name'), at('cancel'), at('recap')]} />
    </>
  )
}

function TrayWith({ x, y, done }: { x: number; y: number; done: boolean[] }) {
  return (
    <Tray x={x - 8} y={y} width={150}>
      {done[0] && <Lemonade x={-54} y={0} size={0.8} />}
      {done[1] && <g transform="translate(-8 0) scale(0.66)"><Salad x={0} y={0} /></g>}
      {done[2] && <Pizza x={48} y={-12} size={30} order={0} baked={0.9} />}
    </Tray>
  )
}

/** One lane for each job, minute by minute. */
function Lanes({ w, from, minute }: { w: Words; from: number[]; minute: number }) {
  return (
    <g>
      {[w.lemonade, w.salad, w.pizza].map((name, i) => {
        const width = clamp(minute - from[i]!, 0, LONG[i]!) * LANE.minute
        const y = 384 + i * 50
        return (
          <g key={i}>
            <text x={30} y={y + 29} fontSize={fitSize(name, 25, 138)} fontWeight={650} fill={color.ink}>{name}</text>
            <Track x={LANE.x} y={y} width={LANE.minute * 11} height={42} />
            {width > 0 && <rect x={LANE.x + from[i]! * LANE.minute} y={y} width={width} height={42} rx={6} fill={TONES[i]} />}
          </g>
        )
      })}
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${LANE.x + (i + 1) * LANE.minute} 384V526`} stroke="#fff" strokeOpacity={0.55} strokeWidth={2} />)}
      {TONES.map((tone, i) => {
        const width = clamp(minute - from[i]!, 0, LONG[i]!) * LANE.minute
        const x = LANE.x + from[i]! * LANE.minute + width / 2
        return width > 96 && (
          <g key={tone}>
            <rect x={x - 38} y={389 + i * 50} width={76} height={32} fill={tone} />
            <text x={x} y={414 + i * 50} fontSize={25} fontWeight={700} textAnchor="middle" fill="#fff">{LONG[i]} {w.min}</text>
          </g>
        )
      })}
      <path d={`M${LANE.x + minute * LANE.minute} 378V530`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}

/** The parent is a frame around its children. It closes only when the last child is done. */
function Family({ w, minute, cancel }: { w: Words; minute: number; cancel?: number }) {
  const step = 104
  const left = 206
  const names = [w.lemonade, w.salad, w.pizza]
  // A child stops at the next moment at which it checks.
  const ends = cancel === undefined ? LONG : [2, 2.7, 3.6]
  const last = Math.max(...ends)
  const width = Math.min(minute, last) * step + 24
  const over = minute >= last
  return (
    <g>
      <rect x={left - 12} y={382} width={Math.max(60, width)} height={148} rx={10} fill={over ? '#dff0e5' : '#eef2f7'} stroke={over ? color.leaf : color.ink} strokeWidth={4} strokeDasharray={over ? undefined : '9 7'} />
      <text x={30} y={466} fontSize={fitSize(w.parent, 27, 150)} fontWeight={700} fill={color.ink}>{w.parent}</text>
      {names.map((name, i) => {
        const y = 392 + i * 45
        const long = Math.min(minute, ends[i]!) * step
        return long > 0 && (
          <g key={i}>
            <rect x={left} y={y} width={long} height={38} rx={6} fill={TONES[i]} />
            {long > 130 && <text x={left + 12} y={y + 28} fontSize={fitSize(name, 24, 118)} fontWeight={700} fill="#fff">{name}</text>}
            {cancel !== undefined && i > 0 && minute >= ends[i]! && (
              <g>
                <Mark x={left + long + 2} y={y + 19} r={17} ok={false} />
                <text x={left + 3.6 * step + 34} y={y + 28} fontSize={24} fontWeight={650} fill={color.ink}>{w.check}, {w.stop}</text>
              </g>
            )}
          </g>
        )
      })}
      {cancel !== undefined && minute >= cancel && (
        <g>
          <path d={`M${left + cancel * step} 376V532`} stroke={color.sauce} strokeWidth={5} strokeDasharray="8 7" />
          <Node x={840} y={410} width={170} height={48} size={27} text={w.cancel} fill={color.sauce} ink="#fff" />
        </g>
      )}
      {cancel === undefined && over && <Mark x={left + width + 18} y={456} r={24} ok />}
    </g>
  )
}
