import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Belt } from '../../../shop/AndroidParts'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Chalkboard } from '../../../shop/Machine'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall, SteelOven } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TONES = ['#b98d52', '#d9930d', color.leaf]
const BELT = { x: 366, width: 400 }
/** How long a card travels on the belt. */
const RIDE = 2.1
const LANE = { x: 220, width: 700 }

/** When the pizza changes, and so when a card is sent. In every part of the story it starts again. */
const RUNS = [
  { from: 'belt', starts: [at('belt') + 0.4, at('belt') + 1.8, at('belt') + 3.2] },
  { from: 'empty', starts: [at('empty') + 3.6] },
  { from: 'board', starts: [at('board') - 2, at('board') + 0.2, at('board') + 1.5] },
  { from: 'name', starts: [at('name') + 0.4, at('name') + 1.9, at('name') + 3.4] },
  { from: 'collect', starts: [at('collect') + 2.2, at('collect') + 3.5, at('collect') + 4.8] },
  { from: 'state', starts: [at('state') - 2, at('state') + 0.8, at('state') + 2.6] },
  { from: 'slow', starts: [at('slow') - 1.8, at('slow') - 0.8, at('slow') + 0.2, at('slow') + 1.2] },
  { from: 'recap', starts: [at('recap') + 0.2, at('recap') + 1.3, at('recap') + 2.4] },
]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const early = time < at('belt')
  const truths = [at('old') + 1, at('ask') + 1.9]
  const run = RUNS.findLast((item) => time >= at(item.from))
  const slow = run?.from === 'slow'
  const sent = run ? run.starts.filter((start) => time >= start).length : 0
  const stage = early ? truths.filter((moment) => time >= moment).length : Math.max(0, Math.min(2, sent - 1))
  // The card that the guest holds.
  const answers = [at('open') + 2.6, at('ask') + 1.1, at('ask') + 3]
  const got = early
    ? answers.filter((moment) => time >= moment).length - 1
    : Math.min(slow ? 0 : 2, (run?.starts.filter((start) => time >= start + RIDE).length ?? 0) - 1)

  const seat = time >= at('empty') && time < at('board') ? 1 - ramp(time, at('empty') + 2, 1.3) : 0
  const sitting = seat < 0.02
  const moving = !early && (run?.from === 'empty' ? time > at('empty') + 3.5 : run?.from === 'collect' ? time > at('collect') + 2 : true)
  const travel = !moving ? 0 : time * 150
  const screen = show('board', 'name') + show('state', 'slow')
  const lateX = mix(1010, 640, ramp(time, at('board') + 3, 1.2))
  const busy = slow

  return (
    <>
      <PlainWall />
      <SteelOven x={104} time={time} degrees={280}>{stage === 1 && <Pizza x={0} y={0} size={44} order={0} baked={0.6} />}</SteelOven>
      <Cook x={280} time={time} pose={sent > 0 && time < (run?.starts[sent - 1] ?? 0) + 0.5 ? 'reaching' : 'standing'} look={1} mood={0.8} />
      <Bench x={210} width={early ? 190 : 140} />
      {stage !== 1 && <Pizza x={early ? 300 : 280} y={COUNTER_Y - 12} size={40} order={0} made={stage === 0 ? 0 : 1} baked={stage === 0 ? 0 : 0.9} steam={stage === 2 ? time : undefined} />}
      {early
        ? (
          <g>
            <Person x={620} y={360} look={3} time={time} facing={-1} mood={time >= at('old') + 2 && got < 2 ? -0.6 : 0.6} arms={got >= 0 ? 'hold' : 'down'} />
            {got >= 0 && <Card x={620} y={268} value={got} w={w} glow={0} />}
            <Mark x={690} y={272} r={19} ok={got === stage} opacity={time >= at('old') + 2.4 && time < at('ask') + 1.9 ? (got < stage || time < at('ask') + 1.1 ? 1 : 0) : 0} />
          </g>
        )
        : (
          <g>
            {time >= at('board') + 3 && time < at('name') && <Person x={lateX} y={342} look={6} time={time} facing={-1} walking={lateX > 641} mood={1} />}
            <Belt x={BELT.x} width={BELT.width} run={travel} />
            {run?.starts.map((start, i) => {
              const ride = clamp((time - start) / RIDE)
              // A slow guest takes nothing, so the cards stop behind each other.
              const end = slow ? 720 - i * 34 : 732
              return ride > 0 && (ride < 1 || slow) && <Card key={i} x={mix(400, end, clamp(ride * (slow ? 332 / Math.max(1, end - 400) : 1)))} y={COUNTER_Y - 62} value={slow ? [0, 1, 1, 2][i]! : Math.min(2, i)} w={w} glow={0} blank={slow && i < 3 && time > start + RIDE} />
            })}
            <Person x={888 + seat * 130} y={360} look={3} time={time} facing={-1} walking={seat > 0.02 && seat < 0.98} mood={busy ? 0.2 : 0.8} arms={got >= 0 && sitting ? 'hold' : 'down'} opacity={seat > 0.98 ? 0 : 1} />
            {got >= 0 && sitting && <Card x={888} y={268} value={got} w={w} glow={clamp(1 - (time - (run!.starts[got]! + RIDE)) / 0.8)} />}
          </g>
        )}
      {screen > 0 && (
        <g opacity={Math.min(1, screen)}>
          <Chalkboard x={424} y={34} width={210} height={104}>
            <text x={105} y={32} fontSize={fitSize(w.last, 23, 190)} fontWeight={600} textAnchor="middle" fill="#cfe4de">{w.last}</text>
            <text x={105} y={82} fontSize={fitSize(w.news[stage]!, 42, 190)} fontWeight={750} textAnchor="middle" fill={color.cheese}>{w.news[stage]}</text>
          </Chalkboard>
        </g>
      )}
      <Bubble x={616} y={176} shift={10} text={w.how} opacity={during(script, time, 'open', 'old') * ramp(time, at('open') + 0.5) * (1 - ramp(time, at('open') + 4.2))} />
      <Bubble x={284} y={92} shift={56} text={w.news[0]!} opacity={during(script, time, 'open', 'old') * ramp(time, at('open') + 1.9)} />
      <Bubble x={616} y={176} shift={10} text={w.now} opacity={early ? show('ask', 'belt') * (Math.max(Math.sin(clamp((time - at('ask') - 0.1) / 1.1) * Math.PI), Math.sin(clamp((time - at('ask') - 1.9) / 1.2) * Math.PI), time > at('ask') + 3.4 ? 1 : 0)) : 0} />
      <Plate x={800} y={62} size={36} text="Flow" opacity={show('name', 'collect') + show('slow')} />
      <Plate x={800} y={62} size={34} text="collect" opacity={show('collect', 'state')} />
      <Plate x={800} y={62} size={34} text="StateFlow" opacity={show('state', 'slow')} />

      <Board>
        {early && (
          <g>
            <Lane y={396} label={w.pizza} w={w} time={time} begin={at('open')} end={at('belt')} changes={[at('open'), ...truths]} />
            <Lane y={462} label={w.knows} w={w} time={time} begin={at('open')} end={at('belt')} changes={answers} wrong={[truths[0]! + 0.2, answers[1]!]} />
          </g>
        )}
        <g opacity={show('belt', 'empty')}>
          <Lane y={396} label={w.pizza} w={w} time={time} begin={at('belt')} end={at('empty') - 0.3} changes={RUNS[0]!.starts} />
          <Lane y={462} label={w.knows} w={w} time={time} begin={at('belt')} end={at('empty') - 0.3} changes={RUNS[0]!.starts.map((start) => start + RIDE)} />
        </g>
        <g opacity={show('empty', 'board')}>
          {[[w.guest, w.nobody, w.here, at('empty') + 3.2], [w.belt, w.stands, w.runs, at('empty') + 3.6]].map(([name, off, on, moment], i) => {
            const start = at('empty')
            const middle = LANE.x + LANE.width * 0.52
            return (
              <g key={i}>
                <RowLabel y={430 + i * 66}>{name}</RowLabel>
                <Track x={LANE.x} y={398 + i * 66} width={LANE.width} height={48} />
                <rect x={LANE.x} y={398 + i * 66} width={(middle - LANE.x - 4) * ramp(time, start + 0.2, 1.6)} height={48} rx={7} fill="#fff" stroke={color.muted} strokeWidth={3} strokeDasharray="8 6" />
                <text x={(LANE.x + middle) / 2} y={431 + i * 66} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 1)}>{off}</text>
                <rect x={middle} y={398 + i * 66} width={(LANE.x + LANE.width - middle) * ramp(time, Number(moment), 1.2)} height={48} rx={7} fill={i ? color.leaf : '#4b6cb0'} />
                <text x={(LANE.x + LANE.width + middle) / 2} y={431 + i * 66} fontSize={27} fontWeight={700} textAnchor="middle" fill="#fff" opacity={ramp(time, Number(moment) + 0.7)}>{on}</text>
              </g>
            )
          })}
        </g>
        <Latest time={time} w={w} start={at('board')} stage={stage} opacity={show('board', 'name')} />
        <Latest time={time} w={w} start={at('state')} stage={stage} opacity={show('state', 'slow')} />
        <g opacity={show('name', 'collect') + show('recap')}>
          <RowLabel y={424}>{w.one}</RowLabel>
          <RowLabel y={494}>{w.many}</RowLabel>
          {[0, 1].map((i) => <path key={i} d={`M${LANE.x} ${416 + i * 70}H${LANE.x + LANE.width}`} stroke={color.muted} strokeWidth={5} strokeLinecap="round" />)}
          <Chip x={LANE.x + 110} y={416} value={0} w={w} opacity={ramp(time, (time >= at('recap') ? at('recap') : at('name')) + 0.6)} />
          {[0, 1, 2].map((i) => <Chip key={i} x={LANE.x + 110 + i * 230} y={486} value={i} w={w} opacity={ramp(time, (time >= at('recap') ? at('recap') + 0.4 + i * 1.1 : at('name') + 0.6 + i * 1.5))} />)}
        </g>
        <g opacity={show('collect', 'state')}>
          {[w.first, w.second].map((name, row) => {
            const start = at('collect') + 2.2 + row * 1.2
            const left = LANE.x + row * 150
            return (
              <g key={row}>
                <RowLabel y={424 + row * 70}>{name}</RowLabel>
                <path d={`M${LANE.x} ${416 + row * 70}H${LANE.x + LANE.width}`} stroke="#d5e2de" strokeWidth={5} strokeLinecap="round" />
                <g opacity={ramp(time, start - 0.4)}>
                  <circle cx={left + 8} cy={416 + row * 70} r={13} fill={color.ink} />
                  <path d={`M${left + 4} ${410 + row * 70}L${left + 14} ${416 + row * 70}L${left + 4} ${422 + row * 70}Z`} fill="#fff" />
                </g>
                {[0, 1, 2].map((i) => <Chip key={i} x={left + 100 + i * 168} y={416 + row * 70} value={i} w={w} opacity={ramp(time, start + 0.2 + i * 0.8, 0.4)} />)}
              </g>
            )
          })}
        </g>
        <Slow time={time} w={w} opacity={show('slow', 'recap')} />
      </Board>
      <Cut time={time} at={[at('belt'), at('empty'), at('board'), at('collect'), at('slow'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** A card with one piece of news. `y` is its top. */
function Card({ x, y, value, w, glow, blank = false }: { x: number; y: number; value: number; w: Words; glow: number; blank?: boolean }) {
  return (
    <g>
      {glow > 0 && <rect x={x - 57} y={y - 6} width={114} height={74} rx={10} fill="none" stroke={color.cheese} strokeWidth={7} opacity={glow} />}
      <Note x={x} y={y} width={102} height={62} size={27} tone={TONES[value]} lines={blank ? [] : [w.news[value]!]} />
    </g>
  )
}

function Chip({ x, y, value, w, opacity = 1, width = 140 }: { x: number; y: number; value: number; w: Words; opacity?: number; width?: number }) {
  return <Node x={x} y={y} width={width} height={50} size={27} text={w.news[value]!} fill={TONES[value]} ink="#fff" opacity={opacity} />
}

/** What is true, or what the guest knows, over time. */
function Lane({ y, label, w, time, begin, end, changes, wrong }: { y: number; label: string; w: Words; time: number; begin: number; end: number; changes: number[]; wrong?: number[] }) {
  const x = (moment: number) => LANE.x + clamp((moment - begin) / (end - begin)) * LANE.width
  const now = Math.min(time, end)
  return (
    <g>
      <text x={28} y={y + 33} fontSize={fitSize(label, 25, 182)} fontWeight={650} fill={color.ink}>{label}</text>
      <Track x={LANE.x} y={y} width={LANE.width} height={48} />
      {changes.map((from, i) => {
        const to = Math.min(now, changes[i + 1] ?? end)
        const wide = x(to) - x(from) - 3
        return to > from && (
          <g key={i}>
            <rect x={x(from)} y={y} width={Math.max(0, wide)} height={48} rx={7} fill={TONES[i]} />
            {wide > 104 && <text x={x(from) + 14} y={y + 33} fontSize={fitSize(w.news[i]!, 26, wide - 20)} fontWeight={700} fill="#fff">{w.news[i]}</text>}
          </g>
        )
      })}
      {wrong && now > wrong[0]! && (
        <g>
          <rect x={x(wrong[0]!)} y={y} width={x(Math.min(now, wrong[1]!)) - x(wrong[0]!)} height={48} rx={7} fill="none" stroke={color.sauce} strokeWidth={5} strokeDasharray="10 7" />
          <Mark x={(x(wrong[0]!) + x(Math.min(now, wrong[1]!))) / 2} y={y + 24} r={17} ok={false} opacity={ramp(time, wrong[0]! + 0.8)} />
        </g>
      )}
    </g>
  )
}

/** Only the newest value is kept, and whoever comes late gets it too. */
function Latest({ time, w, start, stage, opacity }: { time: number; w: Words; start: number; stage: number; opacity: number }) {
  if (opacity <= 0) return null
  const late = ramp(time, start + 3.6)
  return (
    <g opacity={opacity}>
      {[0, 1, 2].map((i) => i <= stage && <g key={i} opacity={i === stage ? 1 : 0.5}><Chip x={100 + i * 152} y={456} value={i} w={w} /></g>)}
      {[0, 1].map((i) => i < stage && <path key={i} d={`M${40 + i * 152} 456H${160 + i * 152}`} stroke={color.ink} strokeWidth={4} />)}
      <Arrow from={[486, 456]} to={[540, 456]} opacity={late} />
      <Node x={646} y={456} width={180} height={58} size={27} text={w.late} fill="#dbe4f5" stroke="#4b6cb0" opacity={late} />
      <Arrow from={[744, 456]} to={[786, 456]} opacity={ramp(time, start + 4.2)} />
      <Chip x={866} y={456} value={stage} w={w} opacity={ramp(time, start + 4.2)} />
    </g>
  )
}

function Slow({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const s = at('slow')
  return (
    <g opacity={opacity}>
      {[[w.real, w.piles], ['Flow', w.waits], ['StateFlow', w.skips]].map(([name, text], row) => {
        const shown = ramp(time, s + 0.3 + row * 1.9)
        const y = 402 + row * 50
        return (
          <g key={row} opacity={shown}>
            <text x={28} y={y + 9} fontSize={fitSize(name!, 25, 170)} fontWeight={650} fill={color.ink}>{name}</text>
            {row === 0 && [0, 1, 2, 3, 4].map((i) => <rect key={i} x={230 + i * 26} y={y - 20 - (i % 2) * 3} width={96} height={40} rx={6} fill={TONES[[0, 1, 1, 2, 2][i]!]} stroke="#fff" strokeWidth={3} />)}
            {row === 1 && [0, 1, 2].map((i) => <g key={i} opacity={i ? 0.45 : 1}><rect x={230 + i * 132} y={y - 20} width={96} height={40} rx={6} fill={TONES[i]} />{i > 0 && <path d={`M${272 + i * 132} ${y - 9}v18M${284 + i * 132} ${y - 9}v18`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />}</g>)}
            {row === 2 && [0, 1, 2].map((i) => <g key={i} opacity={i === 1 ? 0.35 : 1}><rect x={230 + i * 132} y={y - 20} width={96} height={40} rx={6} fill={TONES[i]} />{i === 1 && <path d={`M${350} ${y}h120`} stroke={color.ink} strokeWidth={4} />}</g>)}
            <text x={640} y={y + 9} fontSize={fitSize(text!, 26, 290)} fontWeight={650} fill={color.inkSoft}>{text}</text>
          </g>
        )
      })}
    </g>
  )
}
