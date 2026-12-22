import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { STAGE } from '../../../shop/Kitchen'
import { Bubble, Cut, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Slice } from '../../../shop/Pizza'
import { Bell, Crowd, Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { curves, halves, handshakes, looks, rings, slices } from './growth'
import { script } from './script'

const { at } = script
const words = {
  en: {
    guests: 'guests', easy: 'Easy!', what: 'What if\n1,000 come?', bell: 'Ring the bell', book: 'Find a name', slice: 'Give out slices', shake: 'Shake hands', look: 'Look', left: 'names left',
    ring: 'ring', rings: 'rings', looks: 'looks', slices: 'slices', shakes: 'handshakes', work: 'Work', same: 'stays the same', hardly: 'hardly grows', along: 'grows along', explodes: 'explodes', more: '100 times the guests',
    m0: 'the same work', m1: 'only 6 more looks', m2: '100 times the work', m3: '11,100 times the work', faster: '10 times faster', pairs: 'comparisons', names: 'names', list: 'NAMES', few: 'All four are small',
  },
  tr: {
    guests: 'müşteri', easy: 'Kolay!', what: 'Ya 1.000\nkişi gelirse?', bell: 'Zili çal', book: 'İsim bul', slice: 'Dilim dağıt', shake: 'Tokalaş', look: 'Bakış', left: 'isim kaldı',
    ring: 'zil', rings: 'zil', looks: 'bakış', slices: 'dilim', shakes: 'tokalaşma', work: 'İş', same: 'hep aynı', hardly: 'çok az artar', along: 'birlikte artar', explodes: 'patlar', more: '100 kat müşteri',
    m0: 'aynı iş', m1: 'yalnızca 6 bakış fazla', m2: '100 kat iş', m3: '11.100 kat iş', faster: '10 kat hızlı', pairs: 'karşılaştırma', names: 'isim', list: 'İSİMLER', few: 'Dördü de küçük',
  },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const [FEW, MANY] = [10, 1000]
const say = (value: number, lang: Lang) => Math.round(value).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')

/** The four jobs, from the smallest growth to the biggest. */
const JOBS = [
  { cue: 'bell', name: 'bell', formula: 'O(1)', grows: 'same', tone: '#2f8f94', count: rings, unit: 'rings', change: 'm0' },
  { cue: 'book', name: 'book', formula: 'O(log n)', grows: 'hardly', tone: '#4b6cb0', count: looks, unit: 'looks', change: 'm1' },
  { cue: 'slice', name: 'slice', formula: 'O(n)', grows: 'along', tone: '#c47f06', count: slices, unit: 'slices', change: 'm2' },
  { cue: 'shake', name: 'shake', formula: 'O(n²)', grows: 'explodes', tone: color.sauce, count: handshakes, unit: 'shakes', change: 'm3' },
] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const job = time < at('chart') ? JOBS.findLast((j) => time >= at(j.cue)) : undefined
  const charted = (time >= at('chart') && time < at('words')) || (time >= at('seconds'))

  if (charted) {
    return (
      <>
        <Chart {...part} />
        <Plate x={330} y={44} size={34} text="Big O" opacity={during(script, time, 'name', 'words') + during(script, time, 'recap')} />
        <Cut time={time} at={[at('chart'), at('words'), at('seconds'), at('recap')]} />
      </>
    )
  }
  return (
    <>
      <PlainWall />
      {time < at('bell') && <Opening {...part} />}
      {job && <Job {...part} index={JOBS.indexOf(job)} />}
      {time >= at('words') && time < at('sort') && <Cards {...part} />}
      {time >= at('sort') && <Sorting {...part} />}
      {time < at('words') && (
        <Board>
          {job ? <Counts {...part} index={JOBS.indexOf(job)} /> : <Start {...part} />}
        </Board>
      )}
      <Cut time={time} at={[at('bell'), at('book'), at('slice'), at('shake'), at('chart'), at('words'), at('sort'), at('seconds')]} />
    </>
  )
}

/** Ten guests with faces. */
function Ten({ time, mood = 0.7, served }: { time: number; mood?: number; served?: number }) {
  return (
    <g>
      {Array.from({ length: FEW }, (_, i) => {
        const x = 40 + (i % 5) * 54 + (i > 4 ? 14 : 0)
        const y = i > 4 ? 356 : 254
        return (
          <g key={i}>
            <Person x={x} y={y} look={i % 7} time={time} scale={0.54} mood={mood} arms={served && served > i + 0.5 ? 'hold' : 'down'} />
            {served !== undefined && served > i && <Slice x={x} y={y - 38} size={17} />}
          </g>
        )
      })}
    </g>
  )
}

const CROWD = { x: 676, y: 118, columns: 34, step: 8 }

function Opening({ time, w, lang }: Part) {
  const come = ramp(time, at('open') + 2.6, 1.4)
  return (
    <g>
      <Ten time={time} mood={come > 0.5 ? 0 : 0.9} />
      <g transform={`translate(${mix(330, 0, come)} 0)`}><Crowd {...CROWD} count={MANY} /></g>
      <Person x={480} y={360} look={OWNER} time={time} mood={come > 0.5 ? -0.7 : 0.9} facing={come > 0.5 ? 1 : -1} />
      <Bubble x={480} y={142} text={w.easy} opacity={during(script, time, 'open', 'bell') * (1 - ramp(time, at('open') + 2.4, 0.4))} />
      <Bubble x={480} y={142} text={w.what} opacity={Math.min(ramp(time, at('open') + 3), during(script, time, 'open', 'bell'))} />
      <Plate x={156} y={44} size={26} text={`${FEW} ${w.guests}`} />
      <Plate x={810} y={44} size={26} text={`${say(MANY, lang)} ${w.guests}`} opacity={come} />
    </g>
  )
}

function Start({ time, w }: Part) {
  return (
    <g>
      {JOBS.map((job, i) => (
        <g key={i} opacity={ramp(time, at('open') + 1.2 + i * 0.6)}>
          <Node x={128 + i * 235} y={454} width={214} height={72} size={26} text={w[job.name]} stroke={job.tone} fill="#fff" />
        </g>
      ))}
    </g>
  )
}

/** How far each job has come, from 0 to 1. The numbers on the board follow it. */
function progress(index: number, time: number) {
  const start = at(JOBS[index]!.cue)
  const few = clamp((time - start - [1.6, 1, 0.8, 1][index]!) / [0.4, 2.2, 1.8, 3][index]!)
  const many = clamp((time - start - [4, 2.4, 3, 5.6][index]!) / [0.4, 5, 2.2, 1.8][index]!)
  return { few, many }
}

/** Left: ten guests. Middle: the job. Right: a thousand guests. */
function Job({ index, ...part }: Part & { index: number }) {
  const { time, w, lang } = part
  const { few, many } = progress(index, time)
  return (
    <g>
      <Ten time={time} served={index === 2 ? few * FEW : undefined} />
      <Crowd {...CROWD} count={MANY} />
      {index === 2 && <Served amount={many} />}
      {index === 3 && <rect x={666} y={108} width={284} height={246} rx={8} fill={color.sauce} opacity={many * 0.55} />}
      {index === 0 && <BellJob {...part} />}
      {index === 1 && <BookJob {...part} />}
      {index === 2 && (
        <g>
          <Person x={480} y={360} look={WAITER} time={time} arms="hold" mood={many > 0 ? -0.4 : 0.8} facing={many > 0 ? 1 : -1} />
          <Slice x={480} y={286} size={34} />
        </g>
      )}
      {index === 3 && <Circle amount={few} />}
      <Plate x={156} y={44} size={26} text={`${FEW} ${w.guests}`} />
      <Plate x={480} y={44} size={27} text={w[JOBS[index]!.name]} fill={JOBS[index]!.tone} />
      <Plate x={810} y={44} size={26} text={`${say(MANY, lang)} ${w.guests}`} />
    </g>
  )
}

/** Guests in the crowd who have a slice turn golden, row by row. */
function Served({ amount }: { amount: number }) {
  const rows = Math.ceil(MANY / CROWD.columns)
  return <Crowd {...CROWD} count={Math.min(MANY, Math.floor(amount * rows) * CROWD.columns)} tone={color.cheese} />
}

function BellJob({ time }: Part) {
  const start = at('bell')
  const ring = Math.max(...[1.6, 4].map((t) => (time > start + t ? clamp(1 - (time - start - t) / 1.6) : 0)))
  return (
    <g>
      <rect x={400} y={252} width={160} height={116} rx={6} fill={color.counter} />
      <rect x={388} y={244} width={184} height={16} rx={5} fill="url(#marble)" />
      <Bell x={480} y={246} time={time} ring={ring} scale={1.35} />
    </g>
  )
}

const HALVES = halves(MANY)
/** Which look in the big book we are at: 0 before the first. */
const lookNow = (time: number) => Math.min(HALVES.length, Math.floor(progress(1, time).many * HALVES.length + 0.001))

function BookJob({ time, w, lang }: Part) {
  const k = lookNow(time)
  return (
    <g>
      <Person x={480} y={362} look={OWNER} time={time} scale={0.86} mood={k === HALVES.length ? 1 : 0.4} arms="hold" />
      <g transform="translate(480 312)">
        <path d="M0-34Q-34-48-70-38V10Q-34 0 0 14Q34 0 70 10V-38Q34-48 0-34Z" fill="#fffdf6" stroke={color.woodDark} strokeWidth={4} />
        <path d="M0-34V14M-58-24Q-34-30-12-22M-58-10Q-34-16-12-8M12-22Q34-30 58-24M12-8Q34-16 58-10" stroke={color.muted} strokeWidth={3} fill="none" />
      </g>
      <Bubble x={480} y={176} size={24} text={`${w.look} ${Math.max(1, k)}\n${say(HALVES[Math.max(0, k - 1)]!, lang)} ${w.left}`.replace(lang === 'en' ? /\n1 names/ : /^$/, '\n1 name')} opacity={k ? 1 : 0} />
    </g>
  )
}

/** Ten guests in a circle and a line for each handshake. */
function Circle({ amount }: { amount: number }) {
  const total = handshakes(FEW)
  const spot = (i: number) => [480 + Math.cos((i / FEW) * Math.PI * 2 - Math.PI / 2) * 122, 216 + Math.sin((i / FEW) * Math.PI * 2 - Math.PI / 2) * 122] as const
  const pairs = Array.from({ length: FEW }, (_, a) => Array.from({ length: FEW - a - 1 }, (_, i) => [a, a + i + 1] as const)).flat()
  return (
    <g>
      <circle cx={480} cy={216} r={142} fill="#fff" opacity={0.65} />
      {pairs.slice(0, Math.round(amount * total)).map(([a, b]) => (
        <path key={`${a}-${b}`} d={`M${spot(a).join(' ')}L${spot(b).join(' ')}`} stroke={color.sauce} strokeWidth={2.5} />
      ))}
      {Array.from({ length: FEW }, (_, i) => (
        <g key={i} transform={`translate(${spot(i).join(' ')})`}>
          <circle r={16} fill={['#d8412f', '#2b8a57', '#c47f06', '#4b6cb0', '#8a5aa8'][i % 5]} stroke="#fff" strokeWidth={3} />
          <text y={7} fontSize={20} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
        </g>
      ))}
    </g>
  )
}

/** The same job for few and for many guests, in numbers. */
function Counts({ time, w, lang, index }: Part & { index: number }) {
  const job = JOBS[index]!
  const { few, many } = progress(index, time)
  const values = index === 1 ? [Math.round(few * looks(FEW)), lookNow(time)] : [Math.round(few * job.count(FEW)), Math.round(ease(many) * job.count(MANY))]
  const done = many === 1
  return (
    <g>
      {[FEW, MANY].map((_, i) => {
        const x = i ? 804 : 156
        return (
          <g key={i}>
            <text x={x} y={438} fontSize={i && index === 3 ? 52 : 56} fontWeight={750} textAnchor="middle" fill={job.tone}>{say(values[i]!, lang)}</text>
            <text x={x} y={478} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.ink}>{values[i] === 1 && index === 0 ? w.ring : w[job.unit]}</text>
          </g>
        )
      })}
      <g opacity={ramp(time, at(job.cue) + [4.6, 7.4, 5.2, 7.4][index]!)}>
        <text x={480} y={424} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.more}:</text>
        <text x={480} y={462} fontSize={30} fontWeight={750} textAnchor="middle" fill={job.tone}>{w[job.change]}</text>
      </g>
      {index === 1 && (
        <g>
          <rect x={28} y={496} width={904} height={24} rx={5} fill={color.track} />
          <rect x={28 + bookFrom(lookNow(time)) * 904} y={496} width={Math.max(5, (HALVES[Math.max(0, lookNow(time) - 1)]! / MANY) * 904)} height={24} rx={4} fill={done ? color.leaf : job.tone} />
        </g>
      )}
    </g>
  )
}

/** Where the part of the book that is left begins. We keep the right half, then the left, and so on. */
function bookFrom(k: number) {
  let from = 0
  for (let i = 1; i < k; i++) if (i % 2) from += (HALVES[i - 1]! - HALVES[i]!) / MANY
  return from
}

const PLOT = { left: 108, right: 690, top: 116, bottom: 452 }

/** One chart for the whole story. The camera moves away as the crowd grows. */
function Chart({ time, w, lang }: Part) {
  const t = at('chart')
  const near = time >= at('few') && time < at('recap')
  const n = near ? mix(MANY, FEW, ramp(time, at('few') + 0.6, 2.4)) : time < at('name') ? Math.exp(follow([[t + 1.2, Math.log(FEW)], [t + 7.4, Math.log(MANY)]], time, ease)) : MANY
  const tall = Math.exp(mix(Math.log(50), Math.log(MANY), Math.log(n / FEW) / Math.log(MANY / FEW)))
  const X = (guests: number) => PLOT.left + (guests / n) * (PLOT.right - PLOT.left)
  const Y = (work: number) => PLOT.bottom - (work / tall) * (PLOT.bottom - PLOT.top)
  const line = (curve: (guests: number) => number) => {
    const points: string[] = []
    for (let i = 0; i <= 160; i++) {
      // Close together at the start, where the steep line needs them.
      const guests = 1 + (n - 1) * (i / 160) ** 2
      const y = Y(curve(guests))
      points.push(`${X(guests).toFixed(1)} ${Math.max(-12, y).toFixed(1)}`)
      if (y < -12) break
    }
    return `M${points.join('L')}`
  }
  // The names at the end of each line may not cover each other.
  const ends = curves.map((curve) => clamp(Y(curve(n)), 46, PLOT.bottom))
  const labels = [...ends]
  for (let i = 0; i < 4; i++) labels[i] = Math.min(ends[i]!, i ? labels[i - 1]! - 74 : PLOT.bottom - 8)
  const faster = during(script, time, 'seconds', 'few') * ramp(time, at('seconds') + 2.6)
  const ticks = [0, 10, 25, 50, 100, 250, 500, 1000].filter((tick) => tick === 0 || (tick <= tall * 1.001 && tick > tall / 3.8))

  return (
    <g>
      <rect width={STAGE.width} height={STAGE.height} fill="#fbfdfc" />
      {ticks.map((tick, i) => (
        <g key={tick} opacity={tick ? clamp((tick / tall - 0.263) * 12) : 1}>
          <path d={`M${PLOT.left} ${Y(tick)}H${PLOT.right}`} stroke={i ? '#dfe9e6' : color.ink} strokeWidth={i ? 2 : 4} />
          <text x={PLOT.left - 12} y={Y(tick) + 8} fontSize={22} textAnchor="end" fill={color.inkSoft}>{say(tick, lang)}</text>
        </g>
      ))}
      <path d={`M${PLOT.left} ${PLOT.top - 24}V${PLOT.bottom}`} stroke={color.ink} strokeWidth={4} />
      <text transform={`translate(34 ${PLOT.bottom - 108}) rotate(-90)`} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.work}</text>
      {faster > 0 && (
        <g opacity={faster}>
          <path d={line((guests) => handshakes(guests) / 10)} stroke={color.sauce} strokeWidth={5} strokeDasharray="12 9" fill="none" />
          <Node x={X(150) + 116} y={150} size={25} text={w.faster} fill="#fbe3df" stroke={color.sauce} />
        </g>
      )}
      {curves.map((curve, i) => <path key={i} d={line(curve)} stroke={JOBS[i]!.tone} strokeWidth={i < 2 ? 5 : 7} strokeLinejoin="round" strokeLinecap="round" fill="none" />)}
      {curves.map((curve, i) => {
        const job = JOBS[i]!
        const y = labels[i]!
        const gone = Y(curve(n)) < 0
        return (
          <g key={i}>
            {!gone && <path d={`M${PLOT.right + 4} ${ends[i]}L${PLOT.right + 30} ${y - 8}`} stroke={job.tone} strokeWidth={3} fill="none" />}
            <text x={PLOT.right + 40} y={y - 6} fontSize={25} fontWeight={750} fill={job.tone}>{w[job.name]}</text>
            <text x={PLOT.right + 40} y={y + 22} fontSize={26} fontWeight={700} fill={color.ink}>{say(job.count(Math.round(n)), lang)}</text>
            {time >= at('name') && <text x={STAGE.width - 22} y={y + 22} fontSize={25} fontWeight={750} textAnchor="end" fill={job.tone} opacity={time < at('words') ? ramp(time, at('name') + 1 + i * 0.4) : 1}>{job.formula}</text>}
          </g>
        )
      })}
      <text x={PLOT.left} y={500} fontSize={28} fontWeight={700} fill={color.ink}>{w.guests[0]!.toUpperCase() + w.guests.slice(1)}</text>
      <text x={PLOT.right} y={504} fontSize={42} fontWeight={750} textAnchor="end" fill={color.ink}>{say(n, lang)}</text>
      {near && <Plate x={300} y={190} size={28} text={w.few} fill={color.leaf} opacity={ramp(time, at('few') + 3.2)} />}
    </g>
  )
}

/** The four kinds of growth in plain words, with a small picture of each line. */
function Cards({ time, w }: Part) {
  const shapes = ['M0 92H150', 'M0 98Q14 66 60 62T150 54', 'M0 100L150 14', 'M0 100Q96 96 118 0']
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.height} fill="#fbfdfc" />
      {JOBS.map((job, i) => (
        <g key={i} transform={`translate(${22 + i * 233} 70)`} opacity={ramp(time, at('words') + [2.4, 4, 5.2, 6.4][i]!, 0.5) * 0.85 + 0.15}>
          <rect width={216} height={396} rx={14} fill={color.track} stroke={job.tone} strokeWidth={4} />
          <text x={108} y={62} fontSize={40} fontWeight={750} textAnchor="middle" fill={job.tone}>{job.formula}</text>
          <g transform="translate(32 100)">
            <path d="M0-6V104H156" stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
            <path d={shapes[i]} stroke={job.tone} strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
          <text x={108} y={272} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>{w[job.grows]}</text>
          <path d="M40 298H176" stroke="#d5e2de" strokeWidth={3} />
          <text x={108} y={342} fontSize={24} fontWeight={600} textAnchor="middle" fill={color.inkSoft}>{w[job.name]}</text>
        </g>
      ))}
    </g>
  )
}

const NAMES = ['Leo', 'Ada', 'Mia', 'Can', 'Zoe', 'Efe', 'Ela', 'Ben']

/** Each name is compared with every other name. */
function Sorting({ time, w, lang }: Part) {
  const amount = clamp((time - at('sort') - 1.2) / 5.4)
  const total = handshakes(NAMES.length)
  const shown = Math.round(amount * total)
  const pairs = NAMES.flatMap((_, a) => NAMES.slice(a + 1).map((_, i) => [a, a + 1 + i] as const))
  const now = pairs[Math.max(0, shown - 1)]!
  const X = (i: number) => 104 + i * 107
  return (
    <g>
      <rect x={250} y={262} width={460} height={106} fill="url(#front)" />
      <rect x={238} y={254} width={484} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={480} y={256} width={330} height={166}>
        <rect width={330} height={34} fill={color.counter} />
        <text x={165} y={25} fontSize={22} fontWeight={750} textAnchor="middle" fill="#fff">{w.list}</text>
        {NAMES.map((name, i) => {
          const on = shown > 0 && amount < 1 && now.includes(i)
          return (
            <g key={name} transform={`translate(${12 + (i % 4) * 78} ${46 + Math.floor(i / 4) * 58})`}>
              <rect width={72} height={48} rx={6} fill={on ? color.cheese : color.track} />
              <text x={36} y={33} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
            </g>
          )
        })}
      </Monitor>
      <Board>
        {pairs.slice(0, shown).map(([a, b], i) => (
          <path key={i} d={`M${X(a)} 478Q${(X(a) + X(b)) / 2} ${478 - (b - a) * 25 - 14} ${X(b)} 478`} stroke={color.sauce} strokeWidth={i === shown - 1 ? 5 : 2} opacity={i === shown - 1 ? 1 : 0.55} fill="none" />
        ))}
        {NAMES.map((name, i) => <Node key={name} x={X(i)} y={500} width={92} height={44} size={25} text={name} fill={shown > 0 && now.includes(i) && amount < 1 ? color.cheese : color.track} />)}
        <RowLabel y={410}>{`${NAMES.length} ${w.names}`}</RowLabel>
        <text x={932} y={410} fontSize={27} fontWeight={750} textAnchor="end" fill={color.sauce}>{say(shown, lang)} {w.pairs}</text>
      </Board>
    </g>
  )
}
