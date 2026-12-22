import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { fill, formatNumber, inLang, type Lang } from '../../../engine/language'
import { Handset, Telephone } from '../../../shop/Backroom'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { Clock, COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { JobNote, LongShelf, walk } from '../../../shop/NodeParts'
import { color, minutes } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bell, Crowd } from '../../../shop/Shelf'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const OVEN = 640
const PHONE = 296
const PAD = 440
const LANE = { x: 170, width: 750 }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const watching = time < at('start')
  const sync = time >= at('sync') && time < at('recap')

  if (time >= at('os') && time < at('sync')) {
    return (
      <>
        {time < at('pool') ? <System time={time} w={w} lang={lang} /> : <Pool time={time} w={w} />}
        <Plate x={150} y={44} size={30} text="I/O" opacity={show('os', 'pool')} />
        <Cut time={time} at={[at('os'), at('pool'), at('sync')]} />
      </>
    )
  }

  // Eight minutes of baking, first with a waiter who watches, then with a bell.
  const from = watching ? at('open') + 2.4 : at('start') + 2.8
  const until = watching ? at('idle') + 0.8 : at('ring') + 0.8
  const minute = clamp((time - from) / (until - from)) * 8
  const later = time >= at('name')
  const taken = until + (watching ? 1.2 : 1.7)
  const inside = later ? 1 : ramp(time, from - 0.7, 0.4) * (time < taken ? 1 : 0)
  const out = !later && time >= taken

  const lap = (time - at('name')) % 7
  const move = watching || sync
    ? { x: OVEN, walking: false, facing: 1 }
    : later
      ? walk([[0, PAD], [1.2, PAD], [2, PHONE], [4, PHONE], [4.8, PAD], [7, PAD]], lap, -1)
      : walk([[at('start'), OVEN], [at('start') + 3.4, OVEN], [at('go') + 0.4, PHONE], [at('go') + 2.8, PHONE], [at('go') + 3.4, PAD], [at('ring') + 1, PAD], [at('ring') + 2.1, OVEN], [at('name'), OVEN]], time, -1)
  const facing = !move.walking && move.x > PAD ? 1 : move.facing
  const calls = watching ? [at('stand') + 1.6, at('stand') + 4] : sync ? [at('sync') + 1.4, at('sync') + 4] : [at('go') - 1.4]
  const ringing = Math.max(0, ...calls.map((call) => (time > call && time < call + 1.6 ? 1 : 0)))
  const talking = !move.walking && Math.abs(move.x - PHONE) < 2
  const writing = !move.walking && Math.abs(move.x - PAD) < 2
  const bell = later ? (sync ? 0 : lap > 5.6 && lap < 6.6 ? 1 : 0) : !watching && time > until && time < until + 1.4 ? 1 : 0

  return (
    <>
      <PlainWall />
      <OvenAt x={806} scale={0.92} time={time}>
        {inside > 0 && <Pizza x={818} y={254} size={50} order={0} baked={minute / 8} />}
      </OvenAt>
      {!later && <g transform="translate(-300 34)"><Clock minute={minute} unit={inLang(minutes, lang)} /></g>}
      {!watching && (
        <g opacity={later ? 1 : ramp(time, at('start') + 0.8)}>
          <LongShelf x={572} y={132} width={104} />
          <Bell x={624} y={132} time={time} ring={bell} scale={0.76} />
        </g>
      )}
      <Bench x={36} width={214} />
      <Telephone x={190} y={COUNTER_Y - 6} time={time} ring={ringing} lifted={talking} />
      <Person x={move.x} y={364} look={WAITER} time={time} walking={move.walking} facing={facing} arms={(!later && time < from - 0.7) || writing || out ? 'hold' : 'down'}
        mood={watching ? (time > at('stand') + 2 ? -0.6 : 0.2) : sync ? -0.6 : 0.8} />
      {!later && time < from - 0.7 && <Pizza x={move.x} y={294} size={40} order={0} />}
      {out && <Pizza x={move.x} y={294} size={40} order={0} baked={0.95} steam={time} />}
      {talking && <g transform={`translate(${PHONE - 27} 224) rotate(84)`}><Handset /></g>}
      {writing && <JobNote x={PAD} y={322} kind="order" size={0.9} />}
      {watching || sync
        ? <path d="M672 212L716 212M672 228L712 236" stroke={color.ink} strokeWidth={3.5} strokeDasharray="7 7" opacity={(time > at('stand') && !out) || sync ? 0.55 : 0} />
        : null}
      <Plate x={186} y={44} size={30} text="Non-blocking I/O" opacity={show('name', 'os') + show('recap')} />
      <Plate x={186} y={44} size={30} text="readFileSync" fill={color.sauce} opacity={show('sync', 'recap')} />

      <Board>
        {!later && <Minutes time={time} w={w} minute={minute} watching={watching} until={until} calls={calls} />}
        <g opacity={show('name', 'os')}>
          <Node x={480} y={454} width={210} height={76} size={29} text={w.program} fill={color.counter} ink="#fff" />
          {[[w.file, 160, w.input, 270, 370], [w.server, 800, w.output, 590, 690]].map(([text, x, side, a, b], i) => (
            <g key={i} opacity={ramp(time, at('name') + 2 + i * 1.6)}>
              <Node x={Number(x)} y={454} width={180} height={70} size={28} text={String(text)} fill={color.cheese} />
              <Arrow from={[Number(a), 440]} to={[Number(b), 440]} />
              <Arrow from={[Number(b), 472]} to={[Number(a), 472]} />
              <text x={(Number(a) + Number(b)) / 2} y={416} fontSize={fitSize(String(side), 24, 130)} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{side}</text>
            </g>
          ))}
        </g>
        <g opacity={show('sync', 'recap')}>
          {(['readFile', 'readFileSync'] as const).map((name, i) => (
            <g key={name} opacity={ramp(time, at('sync') + 0.4 + i * 1.4)}>
              <Node mono x={150} y={420 + i * 68} width={232} height={48} size={25} text={name} fill={color.track} />
              <Arrow from={[280, 420 + i * 68]} to={[330, 420 + i * 68]} />
              <Track x={350} y={396 + i * 68} width={500} height={48} />
              <rect x={i ? 351.5 : 350} y={i ? 397.5 + 68 : 396} width={(i ? 497 : 500) * ramp(time, at('sync') + 1 + i * 1.4, 2.4)} height={i ? 45 : 48} rx={7} fill={i ? '#fff' : color.leaf} stroke={i ? color.sauce : 'none'} strokeWidth={3} strokeDasharray={i ? '7 6' : undefined} />
              <text x={372} y={429 + i * 68} fontSize={fitSize(`${w.waiter}: ${i ? w.stuck : w.free}`, 25, 440)} fontWeight={700} fill={i ? color.sauce : '#fff'} opacity={ramp(time, at('sync') + 2.4 + i * 1.4)}>{w.waiter}: {i ? w.stuck : w.free}</text>
              <Mark x={892} y={420 + i * 68} r={22} ok={i === 0} opacity={ramp(time, at('sync') + 3.2 + i * 1.4)} />
            </g>
          ))}
        </g>
        <g opacity={show('recap')}>
          {[w.start, w.on, w.called].map((text, i) => (
            <g key={i} opacity={ramp(time, at('recap') + 0.6 + i * 1.3)}>
              <Node x={166 + i * 314} y={454} width={240} height={72} size={29} text={text} fill={[color.counter, color.leaf, color.cheese][i]} ink={i < 2 ? '#fff' : color.ink} />
              {i > 0 && <Arrow from={[-20 + i * 314, 454]} to={[32 + i * 314, 454]} />}
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('start'), at('os'), at('sync'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** Eight minutes: what the oven does, what the waiter does, and who called. */
function Minutes({ time, w, minute, watching, until, calls }: { time: number; w: Words; minute: number; watching: boolean; until: number; calls: number[] }) {
  const x = (m: number) => LANE.x + (m / 8.8) * LANE.width
  // When the waiter does what, in minutes. It follows the walk in the scene.
  const from = at('start') + 2.8
  const toMinute = (t: number) => ((t - from) / (until - from)) * 8
  const work: [number, number, string, string][] = [
    [toMinute(at('go') + 0.4), toMinute(at('go') + 2.8), w.call, '#4b6cb0'],
    [toMinute(at('go') + 3.4), toMinute(at('ring') + 0.7), w.order, color.leaf],
  ]
  const lost = calls.filter((call) => watching && time > call + 1.6)
  const start = at('open') + 2.4
  return (
    <g>
      {[w.oven, w.waiter, w.phone].slice(0, watching ? 3 : 2).map((text, i) => {
        const y = watching ? 386 + i * 49 : 398 + i * 66
        return (
          <g key={i}>
            <RowLabel y={y + (watching ? 28 : 34)}>{text}</RowLabel>
            <Track x={LANE.x} y={y} width={LANE.width} height={watching ? 40 : 50} />
          </g>
        )
      })}
      {minute > 0 && <rect x={LANE.x} y={watching ? 386 : 398} width={x(minute) - LANE.x} height={watching ? 40 : 50} rx={6} fill="#d9930d" />}
      {minute > 1.8 && <text x={LANE.x + 18} y={watching ? 414 : 432} fontSize={24} fontWeight={700} fill="#fff">{w.bakes}</text>}
      {watching && minute > 0 && <rect x={LANE.x} y={437} width={x(minute) - LANE.x} height={36} rx={6} fill="#fff" stroke={color.muted} strokeWidth={2.5} strokeDasharray="6 5" />}
      {watching && minute > 1.8 && <text x={LANE.x + 18} y={463} fontSize={24} fontWeight={650} fill={color.inkSoft}>{w.watches}</text>}
      {lost.map((call) => {
        const m = ((call - start) / (until - start)) * 8
        return <Mark key={call} x={x(m) + 24} y={504} r={17} ok={false} opacity={ramp(time, call + 1.6, 0.3)} />
      })}
      {!watching && work.map(([a, b, text, tone]) => {
        const end = clamp(minute, a, b)
        return end > a && (
          <g key={text}>
            <rect x={x(a)} y={464} width={x(end) - x(a)} height={50} rx={6} fill={tone} />
            {end - a > 1.1 && <text x={(x(a) + x(end)) / 2} y={498} fontSize={fitSize(text, 24, x(end) - x(a) - 10)} fontWeight={700} textAnchor="middle" fill="#fff">{text}</text>}
          </g>
        )
      })}
      <g opacity={ramp(time, until, 0.4)}>
        <path d={`M${x(8)} 380V522`} stroke={color.ink} strokeWidth={3} />
        <Mark x={x(8) + 34} y={watching ? 406 : 423} r={18} ok />
      </g>
    </g>
  )
}

/** A wall with one lamp per connection. Nobody has to stand in front of it. */
function System({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const since = time - at('os')
  // Every 1.5 seconds another lamp is on, and its note slides out of the slot.
  const turn = Math.floor(Math.max(0, since - 1.2) / 1.5)
  const slide = clamp(((since - 1.2) % 1.5) / 1.1)
  const picked = [47, 130, 88, 21, 151, 66][turn % 6]!
  const active = since > 1.2
  return (
    <g>
      <PlainWall tint="#cfd9f0" />
      <rect x={336} y={36} width={592} height={262} rx={12} fill="#0d231e" opacity={0.18} transform="translate(5 7)" />
      <rect x={336} y={36} width={592} height={262} rx={12} fill="#33474b" />
      <rect x={350} y={50} width={564} height={44} rx={7} fill={color.ink} />
      <text x={632} y={81} fontSize={fitSize(w.system, 27, 520)} fontWeight={700} textAnchor="middle" fill={color.cheese}>{w.system}</text>
      {Array.from({ length: 160 }, (_, i) => {
        const on = active && i === picked
        return <circle key={i} cx={368 + (i % 20) * 27.8} cy={118 + Math.floor(i / 20) * 22} r={on ? 11 : 6.5} fill={on ? color.cheese : '#5d7378'} stroke={on ? '#fff' : 'none'} strokeWidth={3} />
      })}
      <rect x={326} y={306} width={612} height={16} rx={5} fill="#5d7378" />
      <path d="M356 322V362M908 322V362" stroke="#5d7378" strokeWidth={12} />
      <rect x={322} y={252} width={16} height={12} rx={4} fill={color.ink} />
      <Person x={194} y={364} look={WAITER} time={time} mood={0.9} arms="hold" />
      {active && <JobNote x={mix(300, 194, slide)} y={mix(286, 324, slide)} kind="call" table={(turn % 6) + 1} size={0.95} opacity={ramp(slide, 0, 0.2)} />}
      <Board>
        <text x={42} y={400} fontSize={26} fontWeight={700} fill={color.ink}>{fill(w.links, { n: formatNumber(2000, lang) })}</text>
        <g opacity={ramp(time, at('os') + 0.8, 1)}><Crowd x={44} y={420} count={2000} columns={125} step={7} tone={color.muted} /></g>
        {[[23, 4], [77, 11], [101, 2], [52, 8], [12, 13], [90, 6]].map(([column, row], i) => i <= turn && active && (
          <circle key={i} cx={44 + column! * 7} cy={420 + row! * 7} r={8} fill={color.cheese} stroke={color.ink} strokeWidth={2.5} opacity={ramp(time, at('os') + 1.2 + i * 1.5, 0.3)} />
        ))}
      </Board>
    </g>
  )
}

/** Four helpers in the back, five files. */
const files = [
  { lane: 0, from: 1, to: 3.6 }, { lane: 1, from: 1.2, to: 5.4 }, { lane: 2, from: 1.4, to: 4.8 }, { lane: 3, from: 1.6, to: 6 },
  { lane: 0, from: 4, to: 6.3 },
]

function Pool({ time, w }: { time: number; w: Words }) {
  const since = time - at('pool')
  const lane = (s: number) => 170 + (clamp(s, 0, 8) / 8) * 750
  const helpers = ['#e2ac84', '#8f5e3f', '#f3cba9', '#c98d64']
  return (
    <g>
      <PlainWall tint="#d9b98a" />
      <rect x={176} y={70} width={12} height={276} fill={color.woodDark} />
      {helpers.map((skin, i) => {
        const busy = files.find((file) => file.lane === i && since >= file.from && since < file.to)
        return <Cook key={i} x={296 + i * 180} time={time} seed={i * 1.3} skin={skin} scarf={['#4b6cb0', color.leaf, '#d9930d', '#8a5aa8'][i]} pose={busy ? 'making' : 'standing'} mood={0.7} />
      })}
      <Bench x={214} width={718} />
      {files.map((file, i) => {
        const go = ramp(since, file.from - 0.6, 0.6)
        const x = mix(94, 296 + file.lane * 180, go)
        return since < file.to && (go > 0 || i === 4) && <Folder key={i} x={x} y={COUNTER_Y - 6 - Math.sin(go * Math.PI) * 44} n={i + 1} />
      })}
      {files.map((file, i) => !files.some((next) => next.lane === file.lane && next.from > file.from && since > next.from - 0.6) && (
        <Mark key={i} x={296 + file.lane * 180} y={COUNTER_Y - 28} r={21} ok opacity={ramp(since, file.to + 0.1, 0.3)} />
      ))}
      <Bench x={34} width={122} />
      {since < 1.2 && files.slice(0, 4).map((file, i) => since < file.from - 0.6 && <Folder key={i} x={94} y={COUNTER_Y - 6 - (4 - i) * 9} n={i + 1} />)}
      <Plate x={560} y={42} size={30} text="Thread pool" />
      <Plate x={862} y={42} size={24} text="libuv" fill={color.counter} />
      <Board>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <text x={28} y={405 + i * 38} fontSize={23} fontWeight={650} fill={color.ink}>Thread {i + 1}</text>
            <rect x={170} y={382 + i * 38} width={750} height={31} rx={6} fill={color.track} />
          </g>
        ))}
        {files.map((file, i) => {
          const end = Math.min(since, file.to)
          return end > file.from && (
            <g key={i}>
              <rect x={lane(file.from)} y={382 + file.lane * 38} width={lane(end) - lane(file.from)} height={31} rx={6} fill={i === 4 ? '#b87405' : color.counter} />
              {end - file.from > 1.2 && <text x={lane(file.from) + 14} y={405 + file.lane * 38} fontSize={22} fontWeight={700} fill="#fff">{w.file} {i + 1}</text>}
            </g>
          )
        })}
      </Board>
      <g opacity={ramp(since, 1.2, 0.4) * (1 - ramp(since, 3.4, 0.3))}>
        <Plate x={94} y={146} size={22} text={w.waiting} fill={color.sauce} />
      </g>
    </g>
  )
}

/** A folder with a number, standing on its edge. `y` is the surface. */
function Folder({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g transform={`translate(${x} ${Math.min(y, COUNTER_Y - 6)})`}>
      <path d="M-34 0V-50H-12L-5-58H34V0Z" fill="#e0a83a" />
      <rect x={-34} y={-44} width={68} height={44} rx={3} fill={color.cheese} stroke="#c98a1a" strokeWidth={2} />
      <text y={-13} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
    </g>
  )
}

