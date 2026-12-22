import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { Speaker } from '../../../shop/IosParts'
import { STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Flame } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const ROOM = 320
const TINTS = ['#f6c9a8', '#cfe0b8', '#c9cfee']
/** Two guests for each room. */
const LOOKS = [[0, 3], [4, 2], [6, 1]] as const
const LANE = { x: 190, width: 730 }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const alone = time < at('assign')
  const named = time >= at('name')

  // How far the guests of each room are inside, and whether the candle burns.
  const arrive = ramp(time, at('come') + 2.6, 2)
  const leave = ramp(time, at('go') + 0.4, 1.8)
  const middle = time >= at('both') ? 1 : named ? visit(time) : arrive * (1 - leave)
  // The third room can do without a waiter: a SwiftUI note says what it should look like.
  const swift = show('both', 'huge')
  const inside = [alone ? ramp(time, at('dark') + 0.3, 1.8) : 1, alone ? 0 : middle, time >= at('both') ? 1 : 0]
  const lit = [
    !alone,
    alone ? false : time >= at('both') ? true : named ? visit(time) > 0.02 : time >= at('come') + 1.8 && time < at('go') + 3.2,
    alone || time >= at('both') + 0.4,
  ]
  const coming = show('come', 'go') * ramp(time, at('come') + 0.5)
  const gone = show('go', 'name') * ramp(time, at('go') + 1.8)
  const walkIn = ramp(time, at('assign') + 0.4, 1.8)
  const heavy = show('huge', 'recap')

  return (
    <>
      {[0, 1, 2].map((i) => {
        const walking = inside[i]! > 0.01 && inside[i]! < 0.99
        const noted = i === 2 && swift > 0
        return (
          <g key={i} transform={`translate(${i * ROOM} 0)`}>
            <clipPath id={`room-${i}`}><rect width={ROOM} height={STAGE.shop} /></clipPath>
            <g clipPath={`url(#room-${i})`}>
              <PlainWall width={ROOM} tint={TINTS[i]} />
              <Speaker x={140} y={142} on={i === 1 ? Math.max(coming, gone) : 0} time={time} />
              {LOOKS[i]!.map((look, k) => inside[i]! > 0.01 && (
                <Person key={look} x={mix(-110 + k * 64, 50 + k * 64, inside[i]!)} y={358 + k * 4} look={look} time={time} walking={walking} mood={lit[i] ? 0.9 : -0.6} />
              ))}
              {!alone && <Person opacity={i === 2 ? 1 - swift : 1} x={mix(ROOM + 50, 276, walkIn)} y={362} look={WAITER} time={time} walking={walkIn > 0.01 && walkIn < 0.99} facing={-1}
                mood={i === 1 && heavy > 0.5 ? -0.9 : 0.8} arms={i === 1 && (Math.abs(time - at('come') - 1.8) < 0.7 || Math.abs(time - at('go') - 3.2) < 0.6) ? 'point' : 'down'} />}
              {i === 2 && <Wish opacity={swift} />}
              <RoundTable x={196} />
              <Candle x={196} y={272} time={time} on={lit[i]!} height={alone && i === 2 ? mix(34, 14, clamp(time / at('assign'))) : 34} />
              <rect width={ROOM} height={STAGE.shop} fill="#12203a" opacity={lit[i] ? 0 : 0.42} />
              <Plate x={90} y={30} size={24} text={fill(named ? w.screen : w.room, { n: i + 1 })} fill={color.counter} />
              {named && <Plate x={160} y={88} size={24} text={noted ? 'SwiftUI' : time >= at('both') && time < at('huge') ? 'UIKit' : 'View controller'} fill={noted ? '#4b6cb0' : color.ink}
                opacity={time < at('told') ? ramp(time, at('name') + 0.8 + i * 0.6) : time < at('both') ? (i === 1 ? 1 : 0) : time < at('huge') ? ramp(time, at('both') + 0.6 + i * 0.5) : i === 1 || time >= at('recap') ? 1 : 0} />}
            </g>
          </g>
        )
      })}
      {[1, 2].map((i) => <rect key={i} x={i * ROOM - 8} width={16} height={346} fill={color.woodDark} />)}
      <Mark x={196} y={238} r={24} ok={false} opacity={alone ? ramp(time, at('dark') + 2.8) : 0} />
      <Mark x={690} y={300} r={24} ok={false} opacity={alone ? ramp(time, at('waste') + 1.4) : 0} />
      <Bubble x={460} y={116} shift={20} size={24} text={w.coming} opacity={coming} />
      <Bubble x={460} y={116} shift={20} size={24} text={w.gone} opacity={gone} />
      <Bubble x={596} y={184} shift={-21} size={20} text={w.much} opacity={heavy * ramp(time, at('huge') + 1.6)} />

      <Board>
        <g opacity={alone ? 1 : 0}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * ROOM} 0)`}>
              {i > 0 && <path d="M0 388V524" stroke="#d5e2de" strokeWidth={3} />}
              {[w.guests, w.candle].map((label, k) => {
                const yes = k ? lit[i]! : inside[i]! > 0.6
                return (
                  <g key={k}>
                    <text x={24} y={429 + k * 64} fontSize={fitSize(label, 25, 118)} fontWeight={650} fill={color.ink}>{label}</text>
                    <Dots x={158} y={420 + k * 64} kind={k ? 'flame' : 'heads'} on={yes} />
                  </g>
                )
              })}
              <Mark x={272} y={452} r={24} ok={i === 1} opacity={i === 0 ? ramp(time, at('dark') + 2.8) : i === 1 ? ramp(time, at('dark') + 0.5) : ramp(time, at('waste') + 1.4)} />
            </g>
          ))}
        </g>
        <Pairs w={w} time={time} from={named ? at('name') + 0.4 : at('assign') + 0.8} names={named} opacity={show('assign', 'come') + show('name', 'told') + show('recap')} />
        <g opacity={show('come', 'name')}>
          <Lanes w={w} time={time} now={clamp((time - at('come')) / (at('name') - 1 - at('come')))} />
        </g>
        <g opacity={show('told', 'both')}>
          <g transform="translate(96 454)">
            <rect x={-60} y={-46} width={120} height={92} rx={12} fill={color.counter} />
            <text y={11} fontSize={32} fontWeight={750} textAnchor="middle" fill="#fff">iOS</text>
          </g>
          <Node x={626} y={455} width={212} height={118} size={26} text="View controller" fill={color.ink} ink={color.cheese} />
          {[[w.appears, w.start, color.leaf], [w.disappears, w.stop, color.sauce]].map(([event, act, tone], i) => (
            <g key={i} opacity={ramp(time, at('told') + 0.8 + i * 2)}>
              <Arrow from={[170, 440 + i * 30]} to={[236, 422 + i * 66]} />
              <Node x={344} y={422 + i * 66} width={190} height={50} size={26} text={event!} fill="#fff" stroke={tone} />
              <Arrow from={[452, 422 + i * 66]} to={[508, 422 + i * 66]} />
              <Arrow from={[744, 422 + i * 66]} to={[792, 422 + i * 66]} />
              <Node x={864} y={422 + i * 66} width={128} height={50} size={26} text={act!} fill={tone} ink="#fff" />
            </g>
          ))}
        </g>
        <g opacity={show('both', 'huge')}>
          <rect x={150} y={390} width={660} height={134} rx={14} fill={color.track} stroke={color.ink} strokeWidth={4} />
          <text x={480} y={422} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.app}</text>
          <Node x={320} y={470} width={250} height={66} size={32} text="UIKit" fill={color.ink} ink={color.cheese} opacity={ramp(time, at('both') + 0.6)} />
          <text x={480} y={484} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
          <Node x={640} y={470} width={250} height={66} size={32} text="SwiftUI" fill="#4b6cb0" ink="#fff" opacity={ramp(time, at('both') + 1.6)} />
          <text x={76} y={478} fontSize={fitSize(w.older, 25, 100)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('both') + 0.6)}>{w.older}</text>
          <text x={884} y={478} fontSize={fitSize(w.newer, 25, 100)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('both') + 1.6)}>{w.newer}</text>
        </g>
        <Huge time={time} w={w} opacity={heavy} />
      </Board>
      <Cut time={time} at={[at('assign')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** In chapter 3 the guests of the middle room come once and go once. */
const visit = (time: number) => ramp(time, at('told') + 1, 1.4) * (1 - ramp(time, at('told') + 4.4, 1.4))

/** The note that describes the third room. */
function Wish({ opacity }: { opacity: number }) {
  return (
    <Note x={270} y={176} width={76} height={92} tone="#4b6cb0" opacity={opacity}>
      <g fill={color.ink}>
        <circle cx={-20} cy={40} r={7} />
        <circle cx={-4} cy={40} r={7} />
        <path d="M-30 62Q-30 50-20 50T-10 62ZM-14 62Q-14 50-4 50T6 62Z" />
      </g>
      <Flame x={22} y={62} size={0.72} />
      <path d="M-28 76H28" stroke="#c9d7d2" strokeWidth={5} strokeLinecap="round" />
    </Note>
  )
}

function RoundTable({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cy={362} rx={40} ry={7} fill="url(#ground)" />
      <path d="M-5 280H5V352H-5Z" fill={color.woodDark} />
      <path d="M-24 360Q0 340 24 360Z" fill={color.woodDark} />
      <path d="M-44 276L-36 306Q-24 298-12 306T12 306T36 306L44 276Z" fill="#fff" />
      <path d="M-44 276L-36 306Q-24 298-12 306T12 306T36 306L44 276Z" fill="url(#shade)" />
      <ellipse cy={276} rx={44} ry={9} fill="#fffdf6" stroke="#d9c79f" strokeWidth={1.5} />
    </g>
  )
}

function Candle({ x, y, time, on, height }: { x: number; y: number; time: number; on: boolean; height: number }) {
  return (
    <g>
      {on && <circle cx={x} cy={y - height - 14} r={86} fill="url(#lamp)" />}
      <ellipse cx={x} cy={y + 1} rx={15} ry={4} fill="#d9930d" />
      <rect x={x - 6} y={y - height} width={12} height={height} rx={2} fill="#fff6e0" stroke="#d9c79f" strokeWidth={1.5} />
      <path d={`M${x} ${y - height}V${y - height - 6}`} stroke={color.ink} strokeWidth={2.5} />
      {on && <Flame x={x} y={y - height - 2} size={0.6} time={time} />}
    </g>
  )
}

/** Two heads or a flame. When there is nobody, or no light, only the outline is left. */
function Dots({ x, y, kind, on }: { x: number; y: number; kind: 'heads' | 'flame'; on: boolean }) {
  if (kind === 'flame') {
    return on ? <Flame x={x + 14} y={y + 22} size={0.95} /> : <path d={`M${x + 14} ${y + 20}Q${x - 2} ${y + 18} ${x + 2} ${y + 4}Q${x + 6} ${y - 6} ${x + 14} ${y - 22}Q${x + 28} ${y - 6} ${x + 27} ${y + 5}Q${x + 27} ${y + 19} ${x + 14} ${y + 20}Z`} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="5 4" />
  }
  return (
    <g fill={on ? color.counter : 'none'} stroke={on ? 'none' : color.muted} strokeWidth={3} strokeDasharray={on ? undefined : '5 4'}>
      {[0, 34].map((dx) => (
        <g key={dx} transform={`translate(${x + dx} ${y})`}>
          <circle cy={-9} r={9} />
          <path d="M-14 18Q-14 3 0 3T14 18Z" />
        </g>
      ))}
    </g>
  )
}

/** Every room has exactly one waiter. */
function Pairs({ w, time, from, names, opacity }: { w: Words; time: number; from: number; names: boolean; opacity: number }) {
  return (
    <g opacity={opacity}>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${160 + i * ROOM} 0)`}>
          <Node x={0} y={412} width={210} height={48} size={26} text={fill(names ? w.screen : w.room, { n: i + 1 })} fill={color.track} />
          <g opacity={ramp(time, from + i * 0.6)}>
            <path d="M0 438V474" stroke={color.ink} strokeWidth={5} />
            <Node x={0} y={500} width={236} height={50} size={26} text={names ? 'View controller' : fill(w.waiter, { n: i + 1 })} fill={color.ink} ink={color.cheese} />
          </g>
        </g>
      ))}
    </g>
  )
}

/** The guests come and go, and the candle does the same. */
function Lanes({ w, time, now }: { w: Words; time: number; now: number }) {
  const whole = at('name') - 1 - at('come')
  const part = (t: number) => (t - at('come')) / whole
  const guests = [part(at('come') + 3.4), part(at('go') + 1.6)] as const
  const candle = [part(at('come') + 1.8), part(at('go') + 3.2)] as const
  const bar = ([from, to]: readonly [number, number], y: number, tone: string) => {
    const right = Math.min(to, now)
    return right > from && <rect x={LANE.x + from * LANE.width} y={y} width={(right - from) * LANE.width} height={46} rx={7} fill={tone} />
  }
  return (
    <g>
      <RowLabel y={432}>{w.guests}</RowLabel>
      <RowLabel y={498}>{w.candle}</RowLabel>
      <Track x={LANE.x} y={400} width={LANE.width} height={46} />
      <Track x={LANE.x} y={466} width={LANE.width} height={46} />
      {bar(guests, 400, color.counter)}
      {bar(candle, 466, '#d9930d')}
      <path d={`M${LANE.x + now * LANE.width} 390V522`} stroke={color.ink} strokeWidth={4} />
      <circle cx={LANE.x + now * LANE.width} cy={390} r={7} fill={color.ink} />
      <Mark x={LANE.x + LANE.width - 30} y={456} r={24} ok opacity={ramp(time, at('go') + 3.8)} />
    </g>
  )
}

/** One box swallows job after job. */
function Huge({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const jobs = clamp((time - at('huge') - 0.4) / 0.55, 0, 8)
  // The box makes room for a new column before the job appears in it.
  const columns = 1 + [1.6, 3.6, 5.6].reduce((sum, from) => sum + ramp(jobs, from, 0.4), 0)
  const width = 24 + columns * 214
  const over = jobs > 5
  return (
    <g opacity={opacity}>
      <rect x={480 - width / 2} y={380} width={width} height={150} rx={12} fill={over ? '#fbe3df' : color.track} stroke={over ? color.sauce : color.ink} strokeWidth={4} />
      <text x={480} y={409} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>View controller</text>
      {w.jobs.map((job, i) => {
        const seen = clamp(jobs - i)
        const column = Math.floor(i / 2)
        const x = 480 + (column - (columns - 1) / 2) * 214
        return seen > 0 && <Node key={i} x={x} y={442 + (i % 2) * 50} width={198} height={42} size={24} text={job} fill="#fff" stroke={over ? color.sauce : color.muted} opacity={seen} />
      })}
    </g>
  )
}
