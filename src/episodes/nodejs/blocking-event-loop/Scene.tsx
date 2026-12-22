import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Plate, Tally } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { DiningWall, DoughHeap, GuestTable, JobNote, JobSign, walk, type JobKind } from '../../../shop/NodeParts'
import { Tag } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TABLES = [82, 224, 366] as const
const LOOKS = [3, 6, 5] as const
const WISHES: JobKind[] = ['order', 'coffee', 'bill']
const KNEAD = 596
const TOP = COUNTER_Y - 6
const DOUGH = '#c98f3a'
/** One piece of dough and one look at the tables, in seconds. */
const TURN = 2.4
const LANE = { x: 170, width: 750 }

type Mode = 'free' | 'blocked' | 'pieces' | 'given'

function modeAt(time: number): Mode {
  if (time < at('knead') + 0.6) return 'free'
  if (time < at('pieces')) return 'blocked'
  if (time < at('give')) return 'pieces'
  if (time < at('name')) return 'given'
  if (time < at('ways')) return 'blocked'
  if (time < at('ways') + 3.4) return 'pieces'
  if (time < at('cost')) return 'given'
  return time < at('recap') ? 'pieces' : 'blocked'
}

/** When a guest starts to wait in the first part. The others wait from the beginning. */
const calls = [at('knead') + 2, at('knead') + 3.6, at('knead') + 5]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const mode = modeAt(time)
  const early = time < at('pieces')
  const waiting = mode === 'blocked' ? (early ? calls.filter((call) => time > call).length : 3) : 0

  const since = time - (mode === 'pieces' ? (time < at('give') ? at('pieces') : time < at('cost') ? at('ways') : at('cost')) : 0)
  const turn = since % TURN
  const round = [[0, 153], [0.8, 153], [1.6, 295], [2.4, 295], [3.2, 440], [4, 440], [5.4, 153]] as const
  const move = mode === 'blocked'
    ? { x: KNEAD, walking: false, facing: 1 }
    : mode === 'pieces'
      ? walk([[0, KNEAD], [1, KNEAD], [1.45, 446], [1.9, 446], [2.35, KNEAD], [TURN, KNEAD]], turn, turn > 1.4 && turn < 1.95 ? -1 : 1)
      : time < at('knead') + 0.6 && time > at('open') + 5.4
        ? walk([[at('open') + 5.4, 153], [at('knead') + 0.5, KNEAD]], time, 1)
        : walk(round, time < at('knead') ? time : (time - at('give')) % 5.4, 1)
  const kneading = mode === 'blocked' || (mode === 'pieces' && turn < 1)
  const served = mode === 'pieces' ? (turn > 1.4 && turn < 1.95 ? 2 : -1) : move.walking || mode === 'blocked' ? -1 : [153, 295, 440].findIndex((x) => Math.abs(x - move.x) < 2)

  // How many of the hundred are finished.
  const made = mode === 'pieces' ? Math.floor(since / TURN + 0.6) : mode === 'blocked' ? Math.floor((time - (early ? at('knead') + 0.6 : time < at('recap') ? at('name') : at('recap'))) * 0.8) : 0
  const y = mix(364, 336, clamp((move.x - 450) / 90))

  return (
    <>
      {mode === 'given' ? <><DiningWall width={560} pictures={[462]} /><PlainWall x={560} width={400} tint="#d9b98a" /></> : <DiningWall pictures={[462]} />}
      {TABLES.map((x, i) => {
        const waits = i < waiting
        return (
          <GuestTable key={x} x={x} n={i + 1} look={LOOKS[i]!} time={time} scale={0.98} mood={waits ? (early && time < at('frozen') ? -0.3 : -0.9) : 0.9} arms={waits ? 'wave' : 'down'}>
            {i !== 1 && <Pizza x={0} y={-6} size={30} order={i} baked={0.9} />}
          </GuestTable>
        )
      })}
      {TABLES.map((x, i) => i < waiting && (
        <g key={x} opacity={early ? ramp(time, calls[i]!, 0.3) : 1}>
          <Bubble x={x} y={164} text={'\u00a0\u00a0\u00a0\u00a0\u00a0'} />
          <g transform={`translate(${x} 126) scale(0.95)`}><JobSign kind={WISHES[i]!} /></g>
        </g>
      ))}
      <Person x={move.x} y={y} look={WAITER} time={time} walking={move.walking} facing={move.facing} arms={kneading || served >= 0 ? 'hold' : 'down'} mood={mode === 'blocked' ? 0 : 0.9} />
      {served >= 0 && <JobNote x={move.x} y={y - 42} kind={WISHES[served]!} size={0.86} />}
      {show('async', 'ways') > 0 && <Tag x={KNEAD} y={y - 214} text="async" width={92} opacity={show('async', 'ways')} />}

      {mode === 'given' ? (
        <g>
          <rect x={554} y={0} width={14} height={346} fill={color.woodDark} />
          <Cook x={668} time={time} pose="making" mood={0.8} skin="#c98d64" scarf={color.leaf} />
          <Bench x={588} width={344} />
          <DoughHeap x={668} y={TOP} width={84} height={26} time={time} busy />
          <DoughHeap x={832} y={TOP} width={190} height={138} time={0} />
        </g>
      ) : (
        <g>
          <Table x={516} width={424} />
          {(kneading || mode === 'pieces') && <DoughHeap x={KNEAD} y={TOP} width={mode === 'pieces' ? 54 : 92} height={mode === 'pieces' ? 20 : 27} time={time} busy={kneading} />}
          <DoughHeap x={796} y={TOP} width={226} height={150} time={0} />
          {mode !== 'free' && <Plate x={796} y={306} size={27} text={`${Math.max(0, made)} / 100`} fill={mode === 'blocked' ? color.sauce : color.counter} />}
        </g>
      )}
      <Plate x={mode === 'given' ? 744 : 716} y={40} size={27} text="Blocking the event loop" fill={color.ink} opacity={show('name', 'examples') + show('recap')} />
      <Plate x={744} y={40} size={27} text="Worker thread" opacity={time >= at('ways') + 3.6 ? show('ways', 'cost') : 0} />

      <Board>
        <g opacity={early || time >= at('recap') ? 1 : 0}><Day time={time} w={w} waiting={waiting} /></g>
        <g opacity={show('pieces', 'give')}>
          <RowLabel y={464}>{w.waiter}</RowLabel>
          <Lane y={424} height={64} now={(time - at('pieces')) / 7} parts={cut} w={w} named />
        </g>
        <g opacity={show('give', 'name')}><Two time={time - at('give')} w={w} /></g>
        <g opacity={show('name', 'examples')}>
          <RowLabel y={464}>Thread</RowLabel>
          <Lane y={424} height={64} now={ramp(time, at('name') + 1, 4.5)} parts={[[0, 0.06, 0], [0.08, 0.14, 0], [0.16, 0.22, 0], [0.24, 1, 1]]} w={w} />
        </g>
        <Examples time={time} w={w} opacity={show('examples', 'async')} />
        <g opacity={show('async', 'ways')}>
          <RowLabel y={464}>Thread</RowLabel>
          <Lane y={424} height={64} width={660} now={ramp(time, at('async') + 1, 4)} parts={[[0, 1, 1]]} w={w} />
          <Tag x={LANE.x + 330} y={456} text="async" width={96} opacity={ramp(time, at('async') + 3)} />
          <Mark x={884} y={456} r={24} ok={false} opacity={ramp(time, at('async') + 5)} />
        </g>
        <g opacity={show('ways', 'cost')}>
          {[0, 1].map((i) => (
            <g key={i} opacity={ramp(time, at('ways') + 0.6 + i * 3)}>
              <text x={250 + i * 460} y={404} fontSize={fitSize(i ? 'Worker thread' : w.pieces, 25, 420)} fontWeight={700} textAnchor="middle" fill={color.ink}>{i ? 'Worker thread' : w.pieces}</text>
              {i === 0
                ? <Lane x={40} width={420} y={436} height={58} now={ramp(time, at('ways') + 0.8, 2.4)} parts={cut} w={w} />
                : <g><Lane x={500} width={420} y={418} height={44} now={ramp(time, at('ways') + 3.6, 2)} parts={small} w={w} /><Lane x={500} width={420} y={474} height={44} now={ramp(time, at('ways') + 3.6, 2)} parts={[[0, 1, 1]]} w={w} /></g>}
            </g>
          ))}
        </g>
        <g opacity={show('cost', 'recap')}>
          <RowLabel y={432}>{w.whole}</RowLabel>
          <RowLabel y={500}>{w.pieces}</RowLabel>
          <Lane y={400} x={210} width={710} height={48} now={ramp(time, at('cost') + 0.6, 2)} parts={[[0, 0.7, 1]]} w={w} named />
          <Lane y={468} x={210} width={710} height={48} now={ramp(time, at('cost') + 2.6, 2.4)} parts={[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [[i * 0.143, i * 0.143 + 0.1, 1], [i * 0.143 + 0.1, i * 0.143 + 0.143, 0]] as Part[])} w={w} />
          <path d={`M${210 + 710 * 0.7} 392V456`} stroke={color.ink} strokeWidth={3} opacity={ramp(time, at('cost') + 2.6)} />
        </g>
      </Board>
      <Cut time={time} at={[at('pieces'), at('give'), at('name'), at('ways'), at('ways') + 3.4, at('cost'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']
/** From, to (0 to 1), and whether it is dough. */
type Part = [from: number, to: number, dough: 0 | 1]
const cut: Part[] = [0, 1, 2, 3, 4, 5].flatMap((i) => [[i / 6, i / 6 + 0.09, 1], [i / 6 + 0.095, i / 6 + 0.158, 0]] as Part[])
const small: Part[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i / 8, i / 8 + 0.1, 0])

/** What the thread does over time. Dough has stripes, small jobs are green with a tick. */
function Lane({ x = LANE.x, y, width = LANE.width, height, now, parts, w, named = false }: {
  x?: number; y: number; width?: number; height: number; now: number; parts: Part[]; w: Words; named?: boolean
}) {
  return (
    <g>
      <Track x={x} y={y} width={width} height={height} />
      {parts.map(([from, to, dough], i) => {
        const wide = (Math.min(now, to) - from) * width - 2
        if (wide <= 1) return null
        const left = x + from * width
        return (
          <g key={i}>
            <rect x={left} y={y} width={wide} height={height} rx={6} fill={dough ? DOUGH : color.leaf} />
            {dough === 1 && Array.from({ length: Math.floor(wide / 26) }, (_, n) => <path key={n} d={`M${left + 8 + n * 26} ${y + height - 7}l10-12`} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.5} />)}
            {dough === 0 && wide > 24 && <path d={`M${left + wide / 2 - 8} ${y + height / 2}l6 6 11-12`} stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
            {named && dough === 1 && wide > 180 && <text x={left + 18} y={y + height / 2 + 4} fontSize={26} fontWeight={700} fill="#fff">{w.dough}</text>}
          </g>
        )
      })}
    </g>
  )
}

/** The first part as a timeline: quick jobs, then only dough. Under it, who waits. */
function Day({ time, w, waiting }: { time: number; w: Words; waiting: number }) {
  const again = time >= at('recap')
  const begin = again ? at('recap') : 0
  const span = again ? 6 : at('pieces')
  const start = again ? 0.2 : (at('knead') + 0.6) / span
  const quick: Part[] = Array.from({ length: again ? 3 : 9 }, (_, i) => [i * (start / (again ? 3 : 9)), i * (start / (again ? 3 : 9)) + start / (again ? 3.6 : 11), 0])
  return (
    <g>
      <RowLabel y={432}>{w.waiter}</RowLabel>
      <Lane y={394} height={60} now={(time - begin) / span} parts={[...quick, [start, 1, 1]]} w={w} named />
      <RowLabel y={504}>{w.waiting}</RowLabel>
      <Tally x={LANE.x} y={476} total={3} done={waiting} size={40} gap={10} fill={color.sauce} />
      <text x={LANE.x + 172} y={508} fontSize={34} fontWeight={750} fill={waiting ? color.sauce : color.leaf}>{waiting}</text>
      <Mark x={LANE.x + 222} y={496} r={18} ok={waiting === 0} />
    </g>
  )
}

/** The waiter does small jobs, the baker has all the dough. */
function Two({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <RowLabel y={432}>{w.waiter}</RowLabel>
      <Lane y={400} height={48} now={time / 6} parts={small} w={w} />
      <RowLabel y={500}>{w.baker}</RowLabel>
      <Lane y={468} height={48} now={time / 6} parts={[[0, 1, 1]]} w={w} named />
    </g>
  )
}

/** Two kinds of work: computing holds the thread, waiting does not. */
function Examples({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const since = time - at('examples')
  const sorted = ramp(since, 0.8, 2.4)
  const bars = [30, 12, 44, 20, 36]
  const order = [12, 20, 30, 36, 44]
  const shrink = 1 - ramp(since, 2.8, 1.6) * 0.5
  return (
    <g opacity={opacity}>
      {[w.computes, w.waits].map((name, i) => (
        <g key={i} opacity={ramp(since, i * 4)}>
          <rect x={24 + i * 462} y={380} width={450} height={152} rx={10} fill={i ? '#e2f3e8' : '#f8ead0'} />
          <text x={48 + i * 462} y={412} fontSize={fitSize(name, 25, 350)} fontWeight={700} fill={color.ink}>{name}</text>
          <Mark x={448 + i * 462} y={404} r={16} ok={i === 1} />
        </g>
      ))}
      <g transform="translate(64 488)">
        {bars.map((height, i) => <rect key={i} x={i * 22} y={-mix(height, order[i]!, sorted)} width={16} height={mix(height, order[i]!, sorted)} rx={3} fill={DOUGH} />)}
      </g>
      <text x={117} y={518} fontSize={fitSize(w.list, 22, 190)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.list}</text>
      <g transform={`translate(346 488) scale(${shrink})`}>
        <rect x={-40} y={-56} width={80} height={56} rx={4} fill="#fff" stroke={color.ink} strokeWidth={4} />
        <path d="M-37-4V-20L-14-38L6-18L18-28L37-10V-4Z" fill="#6fb77e" />
      </g>
      <text x={346} y={518} fontSize={fitSize(w.picture, 22, 226)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.picture}</text>
      {[w.ask, w.read].map((name, i) => (
        <g key={i} opacity={ramp(since, 4.2 + i * 0.5)}>
          <g transform={`translate(${600 + i * 222} 462)`}>
            {i ? <path d="M-22 22V-24H8L22-10V22Z" fill="#fff" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" /> : <g fill="#fff" stroke={color.ink} strokeWidth={4}><rect x={-26} y={-24} width={52} height={22} rx={4} /><rect x={-26} y={0} width={52} height={22} rx={4} /><path d="M-14-13H-13M-14 11H-13M0-13H14M0 11H14" strokeLinecap="round" /></g>}
          </g>
          <text x={600 + i * 222} y={518} fontSize={fitSize(name, 22, 210)} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
        </g>
      ))}
    </g>
  )
}
