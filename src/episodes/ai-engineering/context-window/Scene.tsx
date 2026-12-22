import type { ReactNode } from 'react'
import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Coin } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { Drawer } from '../../../shop/Drawers'
import { COUNTER_Y, Lamp } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { NotePaper, Robot } from '../../../shop/Robot'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { LONG, missed, onCounter, ROOM } from './counter'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const [ADA, ROBOT] = [74, 216] as const
const TONES = ['#d8412f', '#4b6cb0', '#a86a10', '#2f7f86', '#2b8a57', '#8a5aa8', '#c47f06', '#5d7378']
const TALL = 112
const TOP = COUNTER_Y - 6 - TALL
const slotX = (slot: number) => 352 + slot * 108
/** When each paper of the evening arrives. */
const arrivals = [at('open') + 3.4, ...[0, 1, 2, 3, 4].map((i) => at('fill') + 0.6 + i * 1.15), at('fall') + 2, at('fall') + 4.6]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const evening = time < at('short')

  return (
    <>
      <PlainWall tint="#a9b7e0" />
      <Lamp x={430} y={44} />
      <Lamp x={816} y={44} />
      {evening ? <Evening {...part} />
        : time < at('fetch') ? <Shorten {...part} />
        : time < at('name') ? <Fetch {...part} />
        : time < at('memory') ? <Window {...part} />
        : time < at('tokens') ? <Visits {...part} />
        : time < at('bigger') ? <TooMany {...part} />
        : time < at('recap') ? <Bigger {...part} />
        : <Happy {...part} />}
      <Plate x={622} y={56} size={36} text="Context window" opacity={show('name', 'memory') + show('recap')} />

      <Board>
        {evening ? <EveningBoard {...part} />
          : time < at('fetch') ? <ShortBoard {...part} />
          : time < at('name') ? <FetchBoard {...part} />
          : time < at('memory') ? <WindowBoard {...part} />
          : time < at('tokens') ? <VisitBoard {...part} />
          : time < at('bigger') ? <TokenBoard {...part} />
          : time < at('recap') ? <BiggerBoard {...part} />
          : <RecapBoard {...part} />}
      </Board>
      <Cut time={time} at={[at('short'), at('fetch'), at('name'), at('memory'), at('tokens'), at('bigger'), at('recap')]} />
    </>
  )
}

/** Everybody and everything, in the right order. Papers stand on the counter, `front` is on the floor. */
function Shop({ time, robot, ada, papers, front, guest = true, wide = false }: {
  time: number; robot?: { mood?: number; look?: number; arms?: 'down' | 'point' | 'shrug' | 'work' | 'wave' }; ada?: { mood?: number; arms?: 'down' | 'wave' | 'point' | 'hold' }
  papers?: ReactNode; front?: ReactNode; guest?: boolean; wide?: boolean
}) {
  return (
    <g>
      <Robot x={ROBOT} y={314} time={time} mood={robot?.mood ?? 0.7} look={robot?.look ?? 0.6} arms={robot?.arms ?? 'down'} />
      <Bench x={150} width={wide ? 830 : 802} />
      {papers}
      {guest && <Person x={ADA} y={364} look={1} time={time} mood={ada?.mood ?? 0.7} arms={ada?.arms ?? 'down'} />}
      {front}
    </g>
  )
}

function Nut({ x = 0, y = 0, scale = 1, turn = 20 }: { x?: number; y?: number; scale?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <path d="M-17 0Q-17-9-8-9Q-2-9 0-6Q3-10 9-10Q18-10 18 0Q18 10 9 10Q3 10 0 6Q-2 9-8 9Q-17 9-17 0Z" fill="#d9a55b" stroke="#8a5a2b" strokeWidth={2} />
      <path d="M-11-4V4M-6-5V5M6-5V5M12-4V4" stroke="#8a5a2b" strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
    </g>
  )
}

/** A small picture on every paper. */
function Icon({ note }: { note: number }) {
  switch (note) {
    case 0: return <g><Nut /><path d="M-19 14L19-14" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" /></g>
    case 1: return <g>{[-14, 2, 16].map((x, i) => <g key={x} transform={`translate(${x} ${i % 2 ? -5 : 4})`}><circle r={8} fill="#4b5a24" /><circle r={3} fill={color.sauce} /></g>)}</g>
    case 2: return <g><Pizza x={-18} y={2} size={17} order={0} baked={1} /><Pizza x={18} y={2} size={17} order={0} baked={1} /></g>
    case 3: return <g><path d="M-10-17H10L7 15H-7Z" fill="#dff1f5" stroke="#8fa3a8" strokeWidth={2} /><path d="M-8-7H8L6 13H-6Z" fill="#5a2c1c" /><path d="M2-7L8-24" stroke={color.sauce} strokeWidth={3} /></g>
    case 4: return <path d="M0 15V-2M0 4Q-22 2-20-14Q-3-15 0 4Q3-15 20-14Q22 2 0 4Z" fill={color.leaf} stroke="#1d6b40" strokeWidth={2} />
    case 5: return <Pizza x={0} y={2} size={33} order={1} baked={1} />
    case 6: return <g><path d="M-22 12V0L18-14Q24-8 22 0V12Z" fill={color.cheese} stroke="#d9930d" strokeWidth={2} /><circle cx={-6} cy={4} r={4} fill="#d9930d" /><circle cx={10} cy={2} r={3} fill="#d9930d" /></g>
    default: return <g><rect x={-20} y={-12} width={40} height={25} rx={3} fill="#d6a566" /><path d="M-20-4H20M0-4V13" stroke="#a8703f" strokeWidth={3} /></g>
  }
}

function Note({ note, w, x, y = TOP, turn = 0, opacity = 1, glow = 0 }: { note: number; w: Words; x: number; y?: number; turn?: number; opacity?: number; glow?: number }) {
  return <NotePaper x={x} y={y} width={100} height={TALL} size={22} text={w.notes[note]!} tone={TONES[note]} turn={turn} opacity={opacity} glow={glow}><Icon note={note} /></NotePaper>
}

const drop = (time: number, moment: number) => clamp((time - moment + 0.5) / 0.6)
/** A new paper comes in from above, a little to the right. */
function Arriving({ time, moment, x, ...note }: { time: number; moment: number; note: number; w: Words; x: number; glow?: number }) {
  const p = ease(drop(time, moment))
  return p > 0 ? <Note {...note} x={x + (1 - p) * 40} y={mix(20, TOP, p)} turn={(1 - p) * 16} opacity={Math.min(1, p * 3)} /> : null
}

const PUSH = arrivals.slice(ROOM).map((moment) => moment - 0.7)
/** How many places all papers have moved to the left. */
const shiftAt = (time: number) => PUSH.reduce((sum, moment) => sum + ramp(time, moment, 0.7), 0)

function Evening({ time, w }: Part) {
  const shift = shiftAt(time)
  const oops = time >= at('oops')
  const served = ramp(time, at('oops') + 2.4, 0.8)
  const upset = time > at('oops') + 3.6
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <g>
      <Shop
        time={time}
        robot={{ look: time < at('fill') || oops ? -0.7 : 0.8, mood: upset ? -0.5 : 0.7, arms: upset ? 'shrug' : time > at('open') + 2.6 && time < at('open') + 4.4 ? 'point' : 'down' }}
        ada={{ mood: upset ? -0.9 : 0.7, arms: time < at('open') + 2.6 || (oops && !upset) ? 'wave' : 'down' }}
        papers={arrivals.map((moment, note) => {
          const fallen = note < PUSH.length ? clamp((time - PUSH[note]!) / 0.9) : 0
          return fallen > 0 ? null : <Arriving key={note} time={time} moment={moment} note={note} w={w} x={slotX(note - shift)} />
        })}
        front={
          <>
            {PUSH.map((moment, note) => {
              const p = clamp((time - moment) / 0.9)
              if (p <= 0) return null
              const lit = oops && note === 0 ? ramp(time, at('oops') + 4.2) : 0
              return (
                <g key={note} transform={`translate(${mix(slotX(0) - 50 * p, 300 + note * 126, p)} ${mix(TOP, 314, p * p)}) rotate(${p * -14}) scale(1 ${mix(1, 0.42, p)})`}>
                  <Note note={note} w={w} x={0} y={0} glow={lit * (0.7 + Math.sin(time * 6) * 0.3)} />
                </g>
              )
            })}
            {served > 0 && (
              <g transform={`translate(${mix(ROBOT, ADA + 4, served)} ${mix(COUNTER_Y - 12, 300, served) - Math.sin(served * Math.PI) * 30})`}>
                <Pizza x={0} y={0} size={42} order={0} baked={1} />
                {[[-18, -4], [6, -9], [16, 4], [-4, 6]].map(([x, y], i) => <Nut key={i} x={x} y={y} scale={0.6} turn={i * 50} />)}
              </g>
            )}
          </>
        }
      />
      <Bubble x={ADA} y={184} shift={8} text={w.ask} opacity={ramp(time, at('open') + 0.4) * show('open', 'fill')} />
      <Bubble x={ADA} y={184} shift={8} text={w.again} opacity={ramp(time, at('oops') + 0.2) * (1 - ramp(time, at('oops') + 2.6, 0.4))} />
      <Bubble x={ADA} y={184} shift={8} text={w.said} opacity={ramp(time, at('oops') + 3.6) * show('oops', 'short')} />
    </g>
  )
}

/** The first four papers slide together and become one. */
function Shorten({ time, w }: Part) {
  const merge = ramp(time, at('short') + 1.6, 1.3)
  const done = ramp(time, at('short') + 2.6, 0.5)
  const later = [at('short') + 4.4, at('short') + 5.6]
  return (
    <Shop
      time={time}
      robot={{ arms: merge > 0 && merge < 1 ? 'point' : 'down', look: 0.8 }}
      papers={
        <>
          {[3, 2, 1, 0].map((note) => <Note key={note} note={note} w={w} x={mix(slotX(note), slotX(0), merge)} opacity={1 - done} />)}
          <NotePaper x={slotX(0)} y={TOP - done * 4} width={104} height={TALL + 4} size={22} text={w.summary} tone={color.leaf} opacity={done} glow={done * (0.6 + Math.sin(time * 5) * 0.25)}><Icon note={0} /></NotePaper>
          {[4, 5].map((note) => <Note key={note} note={note} w={w} x={mix(slotX(note), slotX(note - 3), ramp(time, at('short') + 2.8, 1))} />)}
          {later.map((moment, i) => <Arriving key={i} time={time} moment={moment} note={6 + i} w={w} x={slotX(3 + i)} />)}
        </>
      }
    />
  )
}

function Fetch({ time, w }: Part) {
  const start = at('fetch')
  const open = ramp(time, start + 2, 0.8) * (1 - ramp(time, start + 5.2, 0.7))
  const fly = ramp(time, start + 3.2, 1.4)
  return (
    <g>
      <Shop
        time={time}
        robot={{ look: time < start + 1.8 ? -0.7 : 0.8, arms: time > start + 1.8 && time < start + 5 ? 'point' : 'down', mood: 0.8 }}
        ada={{ arms: time < start + 1.8 ? 'wave' : 'down', mood: 0.8 }}
        papers={
          <>
            {[4, 5, 6, 7].map((note, i) => <Note key={note} note={note} w={w} x={slotX(i)} />)}
            <Drawer x={400} y={288} width={196} height={62} open={open} tone={color.wood}>
              {[1, 2, 3].map((note, i) => <rect key={note} x={-70 + i * 50} y={-30} width={40} height={30} rx={3} fill="#fffdf6" stroke={TONES[note]} strokeWidth={4} />)}
            </Drawer>
            <Drawer x={652} y={288} width={196} height={62} tone={color.wood} />
            {fly > 0 && <Note note={0} w={w} x={mix(498, slotX(4), fly)} y={mix(270, TOP, fly) - Math.sin(fly * Math.PI) * 60} turn={Math.sin(fly * Math.PI) * 12} glow={fly * (0.6 + Math.sin(time * 5) * 0.25)} />}
          </>
        }
      />
      <Bubble x={ADA} y={184} shift={8} text={w.again} opacity={ramp(time, start + 0.3) * (1 - ramp(time, start + 5, 0.5))} />
    </g>
  )
}

const contents = (w: Words) => [
  { text: w.rules, tone: '#5d7378' }, { text: w.short, tone: color.leaf }, { text: w.notesWord, tone: '#4b6cb0' },
  { text: w.notesWord, tone: '#8a5aa8' }, { text: w.question, tone: '#a86a10' }, { text: w.answer, tone: color.sauce },
]

/** All papers in one frame. The last one is still being written. */
function Window({ time, w }: Part) {
  const write = clamp((time - at('name') - 4) / 3)
  const frame = ramp(time, at('name') + 1)
  return (
    <Shop
      time={time}
      robot={{ look: 0.8, arms: write > 0 && write < 1 ? 'point' : 'down' }}
      papers={
        <>
          {frame > 0 && <rect x={slotX(0) - 58} y={TOP - 14} width={108 * 5 + 116} height={TALL + 20} rx={10} fill={color.cheese} fillOpacity={0.28} stroke={color.ink} strokeWidth={6} opacity={frame} />}
          {contents(w).map(({ text, tone }, i) => {
            const last = i === 5
            return (
              <g key={i} opacity={last ? ramp(time, at('name') + 3.6) : 1}>
                <NotePaper x={slotX(i)} y={TOP + Math.sin(time * 2 + i) * 1.5} width={98} height={TALL} size={21} text={text} tone={tone} lines={last ? 0 : 4} />
                {last && [0, 1, 2, 3].map((line) => {
                  const part = clamp(write * 4 - line)
                  return part > 0 && <path key={line} d={`M${slotX(5) - 37} ${TOP + 48 + line * 15}h${74 * part}`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />
                })}
              </g>
            )
          })}
        </>
      }
    />
  )
}

/** The counter is empty at every visit, until the app brings the notes. */
function Visits({ time, w }: Part) {
  const start = at('memory')
  const swept = ramp(time, start + 1, 0.9)
  const walk = ramp(time, start + 3.8, 1.6)
  const back = ramp(time, start + 5.6, 0.6)
  const lost = time > start + 2 && time < start + 5.8
  return (
    <g>
      <Shop
        time={time}
        robot={{ look: walk > 0.2 && back < 1 ? 0.8 : -0.7, mood: lost ? -0.2 : 0.8, arms: lost && walk < 0.2 ? 'shrug' : 'down' }}
        ada={{ mood: lost ? -0.4 : 0.8, arms: time > start + 2 && time < start + 3.4 ? 'wave' : 'down' }}
        papers={[0, 4, 5].map((note, i) => (
          <g key={note}>
            {swept < 1 && <Note note={note} w={w} x={slotX(i) + swept * 90} y={TOP - swept * 130} turn={swept * 24} opacity={1 - swept} />}
            {back > 0 && <Note note={note} w={w} x={slotX(i)} y={mix(TOP - 20, TOP, back)} opacity={back} glow={back * 0.6} />}
          </g>
        ))}
        front={walk > 0 && (
          <g>
            <Person x={mix(1010, 730, walk)} y={364} look={WAITER} time={time} facing={-1} walking={walk < 1} mood={0.8} arms={back > 0.5 ? 'down' : 'hold'} />
            {back < 0.5 && <NotePaper x={mix(1010, 730, walk)} y={262} width={64} height={56} text="" tone={TONES[0]} lines={1} />}
            <Plate x={mix(1010, 730, walk)} y={160} size={23} text={w.app} fill={color.counter} />
          </g>
        )}
      />
      <Bubble x={ROBOT} y={90} text={w.who} opacity={ramp(time, start + 2.2) * (1 - ramp(time, start + 5.4, 0.4))} />
    </g>
  )
}

/** Papers made of tokens. The app takes one away before a new one comes. */
function TooMany({ time, w }: Part) {
  const start = at('tokens')
  const lift = ramp(time, start + 5, 1.1)
  const shift = ramp(time, start + 5.8, 0.8)
  const come = ramp(time, start + 6.4, 0.7)
  const paper = (i: number, x: number, y: number, opacity = 1) => (
    <NotePaper key={i} x={x} y={y} width={98} height={TALL} text="" tone={TONES[i % 8]} opacity={opacity}>
      {Array.from({ length: 12 }, (_, t) => (
        <rect key={t} x={-40 + (t % 3) * 28} y={-66 + Math.floor(t / 3) * 21} width={t % 4 === 1 ? 16 : 24} height={15} rx={4} fill={TONES[(t * 3 + i) % 8]} opacity={ramp(time, start + 0.6 + i * 0.15 + t * 0.05, 0.3)} />
      ))}
    </NotePaper>
  )
  return (
    <Shop
      time={time}
      robot={{ look: 0.8 }}
      papers={
        <>
          {lift < 1 && (
            <g>
              {paper(0, slotX(0), TOP - lift * 90, 1 - ramp(lift, 0.7, 0.3))}
              <Plate x={slotX(0)} y={126 - lift * 90} size={22} text={w.app} fill={color.counter} opacity={ramp(time, start + 4.4) * (1 - ramp(lift, 0.7, 0.3))} />
            </g>
          )}
          {[1, 2, 3, 4, 5].map((i) => paper(i, slotX(i - shift), TOP))}
          {come > 0 && paper(6, slotX(5) + (1 - come) * 50, mix(20, TOP, come), come)}
        </>
      }
    />
  )
}

const longX = (i: number) => 322 + i * 49
function Bigger({ time }: Part) {
  const start = at('bigger')
  const come = (i: number) => ramp(time, start + 0.3 + i * 0.16, 0.4)
  const scan = clamp((time - start - 4) / 3.2) * (LONG + 1) - 1
  return (
    <Shop
      time={time} wide
      robot={{ look: 0.4 + clamp(scan / LONG) * 0.6, mood: time > start + 7.2 ? -0.3 : 0.5, arms: scan > -1 && scan < LONG ? 'point' : 'down' }}
      papers={
        <>
          {Array.from({ length: LONG }, (_, i) => {
            const near = Math.max(0, 1 - Math.abs(scan - i) / 1.1)
            const skip = i === missed
            return (
              <g key={i} opacity={come(i)}>
                <NotePaper x={longX(i)} y={TOP + 26 + (1 - come(i)) * -40} width={45} height={TALL - 26} text="" tone={TONES[skip ? 0 : 1 + (i % 7)]} glow={skip ? 0 : near} lines={skip ? 0 : 3}>
                  {skip && <g transform="translate(0 -14) scale(0.85)"><Icon note={0} /></g>}
                </NotePaper>
              </g>
            )
          })}
          {time > start + 6.4 && (
            <g opacity={ramp(time, start + 6.4)}>
              <rect x={longX(missed) - 28} y={TOP + 16} width={56} height={TALL - 6} rx={8} fill="none" stroke={color.sauce} strokeWidth={5} strokeDasharray="9 6" />
              <Bubble x={longX(missed)} y={TOP + 8} text="?" size={32} />
            </g>
          )}
        </>
      }
    />
  )
}

function Happy({ time, w }: Part) {
  const served = ramp(time, at('recap') + 2, 0.9)
  return (
    <Shop
      time={time}
      robot={{ look: served > 0 && served < 1 ? -0.7 : 0.6, mood: 1, arms: time > at('recap') + 3.4 ? 'wave' : 'down' }}
      ada={{ mood: 0.6 + served * 0.4, arms: served > 0.8 ? 'hold' : 'down' }}
      papers={[0, 4, 5, 6].map((note, i) => <Note key={note} note={note} w={w} x={slotX(i)} glow={i ? 0 : 0.5 + Math.sin(time * 5) * 0.3} />)}
      front={served > 0 && <Pizza x={mix(ROBOT, ADA, served)} y={mix(COUNTER_Y - 12, 300, served) - Math.sin(served * Math.PI) * 34} size={36} order={1} baked={1} />}
    />
  )
}

const cellX = (slot: number) => 268 + slot * 84
/** A small tile for a paper, with its number. */
function Tile({ note, x, y, opacity = 1, stroke }: { note: number; x: number; y: number; opacity?: number; stroke?: string }) {
  return <Node x={x} y={y} width={70} height={46} size={27} text={String(note + 1)} fill={TONES[note]} ink="#fff" opacity={opacity} stroke={stroke} />
}
function Places({ y = 416 }: { y?: number }) {
  return <g>{Array.from({ length: ROOM }, (_, i) => <rect key={i} x={cellX(i) - 38} y={y - 26} width={76} height={52} rx={9} fill={color.track} stroke="#cfdcd8" strokeWidth={2} />)}</g>
}
function Count({ count, y = 426 }: { count: number; y?: number }) {
  const full = count >= ROOM
  return <text x={920} y={y} fontSize={34} fontWeight={750} textAnchor="end" fill={full ? color.sauce : color.leaf}>{count} / {ROOM}</text>
}

function EveningBoard({ time, w }: Part) {
  const shift = shiftAt(time)
  const arrived = arrivals.filter((moment) => time >= moment).length
  return (
    <g>
      <RowLabel y={425}>{w.counter}</RowLabel>
      <Places />
      <Count count={onCounter(arrived).length} />
      <RowLabel y={495}>{w.floor}</RowLabel>
      {arrivals.map((moment, note) => {
        const p = note < PUSH.length ? ramp(time, PUSH[note]!, 0.8) : 0
        return <Tile key={note} note={note} x={p > 0 ? cellX(note) : cellX(note - shift)} y={mix(416, 486, p)} opacity={ramp(time, moment - 0.2, 0.3)} />
      })}
      {time >= at('oops') && (
        <g opacity={ramp(time, at('oops') + 3.8)}>
          <text x={470} y={495} fontSize={25} fontWeight={700} fill={color.sauce}>{w.notes[0]!.replace('\n', ' ')}</text>
          <Mark x={904} y={486} ok={false} r={19} />
        </g>
      )}
    </g>
  )
}

function ShortBoard({ time, w }: Part) {
  const merge = ramp(time, at('short') + 1.6, 1.3)
  const done = ramp(time, at('short') + 2.6, 0.5)
  const later = [at('short') + 4.4, at('short') + 5.6]
  const count = (done > 0.5 ? 3 : ROOM) + later.filter((moment) => time >= moment).length
  return (
    <g>
      <RowLabel y={425}>{w.counter}</RowLabel>
      <Places />
      <Count count={count} />
      {[3, 2, 1, 0].map((note) => <Tile key={note} note={note} x={mix(cellX(note), cellX(0), merge)} y={416} opacity={1 - done} />)}
      <Node x={cellX(0)} y={416} width={70} height={46} size={27} text="1–4" fill={color.leaf} ink="#fff" opacity={done} />
      {[4, 5].map((note) => <Tile key={note} note={note} x={mix(cellX(note), cellX(note - 3), ramp(time, at('short') + 2.8, 1))} y={416} />)}
      {later.map((moment, i) => <Tile key={i} note={6 + i} x={cellX(3 + i)} y={416} opacity={ramp(time, moment - 0.2, 0.3)} />)}
      <g opacity={done}>
        <path d={`M${cellX(0)} 446V486H${cellX(0) + 38}`} stroke={color.leaf} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Node x={cellX(0) + 200} y={486} width={310} height={48} size={26} text={w.summary.replace('\n', ' ')} fill="#dff1e7" />
        <Mark x={cellX(0) + 386} y={486} ok r={19} />
      </g>
    </g>
  )
}

function FetchBoard({ time, w }: Part) {
  const fly = ramp(time, at('fetch') + 3.2, 1.4)
  return (
    <g>
      <RowLabel y={425}>{w.counter}</RowLabel>
      <Places />
      <Count count={fly > 0.9 ? 5 : 4} />
      {[4, 5, 6, 7].map((note, i) => <Tile key={note} note={note} x={cellX(i)} y={416} />)}
      <RowLabel y={495}>{w.drawer}</RowLabel>
      <rect x={cellX(0) - 42} y={456} width={84 * 4} height={60} rx={8} fill="none" stroke={color.wood} strokeWidth={4} />
      {[1, 2, 3].map((note) => <Tile key={note} note={note} x={cellX(note)} y={486} />)}
      <Tile note={0} x={mix(cellX(0), cellX(4), fly)} y={mix(486, 416, fly)} stroke={fly > 0 ? color.ink : undefined} />
      <Mark x={cellX(4)} y={486} ok r={19} opacity={ramp(time, at('fetch') + 5)} />
    </g>
  )
}

function WindowBoard({ time, w }: Part) {
  const parts = [{ text: w.rules, tone: '#5d7378', width: 160 }, { text: w.notesWord, tone: '#4b6cb0', width: 300 }, { text: w.question, tone: '#a86a10', width: 170 }, { text: w.answer, tone: color.sauce, width: 200 }]
  const write = clamp((time - at('name') - 4) / 3)
  return (
    <g>
      <rect x={46} y={398} width={868} height={86} rx={12} fill={color.track} stroke={color.ink} strokeWidth={6} />
      {parts.map(({ text, tone, width }, i) => {
        const x = 59 + parts.slice(0, i).reduce((sum, part) => sum + part.width + 4, 0)
        const last = i === 3
        const grown = last ? Math.max(0.001, write) : ramp(time, at('name') + 0.4 + i * 0.6)
        return (
          <g key={i}>
            <rect x={x} y={411} width={width * grown} height={60} rx={7} fill={tone} />
            <text x={x + width / 2} y={450} fontSize={26} fontWeight={700} textAnchor="middle" fill="#fff" opacity={last ? ramp(write, 0.7, 0.3) : grown}>{text}</text>
          </g>
        )
      })}
      <text x={480} y={521} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('name') + 1.2)}>Context window</text>
    </g>
  )
}

function VisitBoard({ time, w }: Part) {
  const start = at('memory')
  return (
    <g>
      {[1, 2].map((visit, i) => {
        const y = 420 + i * 66
        const shown = i ? ramp(time, start + 2) : 1
        const back = ramp(time, start + 5.6)
        return (
          <g key={visit} opacity={shown}>
            <RowLabel x={40} y={y + 9}>{w.visit} {visit}</RowLabel>
            <rect x={220} y={y - 27} width={300} height={54} rx={9} fill={color.track} />
            {i === 1 && <text x={370} y={y + 9} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={1 - back}>{w.nothing}</text>}
            {[0, 4, 5].map((note, n) => <Tile key={note} note={note} x={270 + n * 100} y={y} opacity={i ? back : 1} />)}
            {i === 1 && (
              <g opacity={ramp(time, start + 4)}>
                <Node x={740} y={y} width={190} height={54} size={27} text={w.app} fill={color.counter} ink="#fff" />
                <Arrow from={[634, y]} to={[540, y]} width={6} grow={ramp(time, start + 4.8)} />
                <Mark x={880} y={y} ok r={19} opacity={back} />
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

/** Small tiles fill the window. Then there are too many of them. */
function TokenBoard({ time, w }: Part) {
  const start = at('tokens')
  const COLUMNS = 26
  const filled = clamp((time - start - 0.4) / 3.4) * (COLUMNS * 2 + 8)
  const choice = ramp(time, start + 5)
  return (
    <g>
      <RowLabel y={424}>{w.window}</RowLabel>
      <rect x={176} y={388} width={COLUMNS * 24 + 10} height={58} rx={8} fill={color.track} stroke={color.ink} strokeWidth={5} />
      {Array.from({ length: COLUMNS * 2 + 8 }, (_, i) => {
        const over = i >= COLUMNS * 2
        const o = over ? i - COLUMNS * 2 : 0
        const shown = clamp(filled - i)
        if (shown <= 0) return null
        const x = over ? 818 + Math.floor(o / 2) * 24 : 183 + Math.floor(i / 2) * 24
        return <rect key={i} x={x} y={395 + (i % 2) * 23} width={20} height={19} rx={4} fill={over ? color.sauce : TONES[1 + ((i * 3) % 7)]} opacity={shown} />
      })}
      <Mark x={926} y={418} ok={false} r={15} opacity={ramp(time, start + 3.8)} />
      <Node x={270} y={492} width={400} height={50} size={25} text={w.drop} fill="#dff1e7" opacity={choice} />
      <Mark x={494} y={492} ok r={17} opacity={choice} />
      <Node x={690} y={492} width={300} height={50} size={25} text={w.error} fill="#ffe1d8" opacity={ramp(time, start + 6.8)} />
      <Mark x={864} y={492} ok={false} r={17} opacity={ramp(time, start + 6.8)} />
    </g>
  )
}

function BiggerBoard({ time, w }: Part) {
  const start = at('bigger')
  const coins = clamp((time - start - 1) / 2.2) * LONG
  const scan = clamp((time - start - 4) / 3.2) * (LONG + 1) - 1
  const x = (i: number) => 212 + i * 56
  return (
    <g>
      <RowLabel y={425}>{w.cost}</RowLabel>
      {Array.from({ length: LONG }, (_, i) => <Coin key={i} x={x(i)} y={416} r={21} opacity={clamp(coins - i)} />)}
      <RowLabel y={494}>{w.seen}</RowLabel>
      {Array.from({ length: LONG }, (_, i) => (
        <g key={i}>
          <rect x={x(i) - 22} y={462} width={44} height={46} rx={7} fill={i === missed ? '#ffe1d8' : color.track} />
          <Mark x={x(i)} y={485} ok={i !== missed} r={15} opacity={ramp(scan, i, 0.6)} />
        </g>
      ))}
    </g>
  )
}

function RecapBoard({ time, w }: Part) {
  return (
    <g>
      {[[w.on, w.knows], [w.off, w.unknown]].map(([where, what], i) => {
        const y = 420 + i * 66
        const start = at('recap') + 0.4 + i * 2.4
        return (
          <g key={i} opacity={ramp(time, start)}>
            <Node x={170} y={y} width={270} height={54} size={26} text={where!} fill={i ? '#fff' : color.cheese} dashed={i === 1} stroke={i ? color.muted : 'none'} />
            <Arrow from={[320, y]} to={[392, y]} width={6} grow={ramp(time, start + 0.5)} />
            <Node x={610} y={y} width={400} height={54} size={26} text={what!} fill={i ? '#ffe1d8' : '#dff1e7'} opacity={ramp(time, start + 0.9)} />
            <Mark x={850} y={y} ok={i === 0} r={20} opacity={ramp(time, start + 1.2)} />
          </g>
        )
      })}
    </g>
  )
}
