import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { textWidth } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Paper } from '../../../shop/Props'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { askedAbout, clean, oneSpelling, originals, perPizza, total, unknown, type Slip } from './slips'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const [OWNER_X, WAITER_X] = [84, 868] as const
const COPY = 2
const spelled = oneSpelling(originals)
const asked = askedAbout(originals)
const done = clean(originals)

/** The moments when something on the slips changes. */
const lands = (i: number) => at('count') + 0.3 + i * 0.6
const copyOut = at('twice') + 5
const renamed = at('spelling') + 4.8
const answered = at('strange') + 6
const marked = at('missing') + 4.6

interface Look extends Slip { gone: boolean; ring: boolean; newName: boolean; newCount: boolean }
/** What slip `i` looks like at this moment, and whether we are busy with it. */
function slipAt(i: number, time: number): Look {
  const slip = originals[i]!
  const [name, count] = [time >= renamed ? spelled[i]!.pizza : slip.pizza, time >= answered ? asked[i]!.count : slip.count]
  const ring = (time > at('twice') + 2 && time < at('spelling') && (i === 1 || i === COPY))
    || (time > at('spelling') + 0.6 && time < at('strange') && spelled[i]!.pizza === 'Napoli' && i !== 5)
    || (time > at('strange') + 0.4 && time < at('missing') && i === 5)
    || (time > at('missing') + 0.6 && time < at('name') && (i === 6 || i === 7))
  return { ...slip, pizza: name, count, gone: i === COPY && time >= copyOut, ring, newName: name !== slip.pizza, newCount: count !== slip.count }
}

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const beyond = time >= at('log') && time < at('recap')

  return (
    <>
      {!beyond ? <SlipWall {...part} />
        : time < at('computer') ? <Logbook {...part} />
        : time < at('party') ? <Screen {...part} />
        : time < at('work') ? <Party {...part} />
        : <Mountain {...part} />}
      <Plate x={469} y={35} size={32} text="Data cleaning" opacity={show('name', 'log') + show('recap')} />
      <Board>
        {time < at('count') ? <Question {...part} />
          : time < at('name') || time >= at('recap') ? <Table {...part} />
          : time < at('log') ? <Names {...part} />
          : time < at('computer') ? <Changes {...part} />
          : time < at('party') ? <Roles {...part} />
          : time < at('work') ? <Either {...part} />
          : <Work {...part} />}
      </Board>
      <Cut time={time} at={[at('log'), at('computer'), at('party'), at('work'), at('recap')]} />
    </>
  )
}

/** One paper slip, drawn around its middle. */
function BigSlip({ x, y, slip, w, turn = 0, scale = 1, opacity = 1, question = 0 }: {
  x: number; y: number; slip: Look; w: Words; turn?: number; scale?: number; opacity?: number; question?: number
}) {
  const faded = slip.gone ? 0.4 : 1
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`} opacity={opacity}>
      {slip.ring && <rect x={-70} y={-81} width={140} height={162} rx={9} fill={color.cheese} stroke={color.ink} strokeWidth={4} />}
      <g opacity={faded}>
        <rect x={-60} y={-70} width={126} height={148} rx={4} fill="#0d231e" opacity={0.18} />
        <rect x={-63} y={-74} width={126} height={148} rx={4} fill="#fffdf6" />
        <path d="M-63-74H63V-44H-63Z" fill={color.counter} />
        <text y={-52} fontSize={21} fontWeight={700} textAnchor="middle" fill="#fff">{w.no} {slip.id}</text>
        <text y={-15} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{slip.pizza}</text>
        {slip.newName && <path d="M-38-6H38" stroke={color.leaf} strokeWidth={5} strokeLinecap="round" />}
        {slip.newCount && <path d="M-46 52H-2" stroke={color.leaf} strokeWidth={5} strokeLinecap="round" />}
        {slip.count === null
          ? question > 0 ? <Unknown x={-24} y={34} opacity={question} /> : <path d="M-52 26q8-14 14 2t13-6 12 8 14-12M-48 36q12-8 22 0t24-6M-44 20q14 14 30 6" stroke="#6b5a48" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} />
          : <text x={-24} y={42} fontSize={slip.count > 99 ? 35 : 40} fontWeight={750} textAnchor="middle" fill={slip.count > 99 ? color.sauce : color.ink}>{slip.count > 99 ? slip.count : `× ${slip.count}`}</text>}
        <g transform="translate(35 32)">
          <rect x={-22} y={-20} width={44} height={42} rx={5} fill="#fff" stroke={color.inkSoft} strokeWidth={2.5} strokeDasharray={slip.day === null ? '5 4' : undefined} />
          <path d="M-22-9H22" stroke={color.sauce} strokeWidth={5} />
          {slip.day !== null && <text y={15} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink}>{slip.day}</text>}
          {slip.day === null && question > 0 && <Unknown x={0} y={4} opacity={question} />}
        </g>
      </g>
      {slip.gone && <Mark x={0} y={14} ok={false} r={26} />}
    </g>
  )
}

function Unknown({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${2 - opacity})`} opacity={opacity}>
      <circle r={19} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
      <text y={9} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>?</text>
    </g>
  )
}

const spot = (i: number) => [250 + (i % 4) * 146, 92 + Math.floor(i / 4) * 170] as const

function SlipWall({ time, w }: Part) {
  const small = time >= at('recap') ? 1 : ramp(time, at('name'), 0.8)
  const recap = time >= at('recap')
  const spread = ramp(time, at('count') - 0.3, 0.6)
  const waiter = ramp(time, at('strange') + 1.2, 1.4) * (1 - ramp(time, at('name'), 1.2)) + (recap ? 1 : 0)
  const scale = mix(1, 0.82, small)
  const mood = time < at('count') ? 0.4 : time < at('twice') ? mix(0.4, -0.7, ramp(time, at('count') + 3.6)) : time < at('name') ? 0.2 : 1
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <g transform={`translate(469 346) scale(${scale}) translate(-469 -346)`}>
        <g opacity={spread}>
          <rect x={164} y={4} width={610} height={344} rx={8} fill={color.woodDark} />
          <rect x={174} y={12} width={590} height={328} rx={4} fill="#d9b27a" />
          <path d="M190 40h3M260 178h3M330 20h3M395 176h3M470 180h3M610 24h3M680 178h3M752 60h3M752 250h3M182 260h3M322 330h3M620 332h3" stroke="#b98e55" strokeWidth={4} strokeLinecap="round" />
        </g>
        {spread < 1 && <g opacity={1 - spread}><Bench x={300} width={340} /></g>}
        {originals.map((_, i) => {
          const fall = ease(clamp((time - at('open') - 0.2 - i * 0.55) / 0.7))
          if (fall <= 0) return null
          const go = ramp(time, lands(i) - 0.6, 0.6)
          const [gx, gy] = spot(i)
          const [px, py, pt] = [440 + ((i * 53) % 70), 178 - i * 5, ((i * 37) % 44) - 22]
          const slip = slipAt(i, time)
          const wobble = slip.ring ? Math.sin(time * 5) * 1.5 : 0
          return (
            <g key={i}>
              <BigSlip x={mix(px, gx, go)} y={mix(mix(-90, py, fall), gy, go)} turn={mix(pt, 0, go) + wobble} slip={slip} w={w} question={ramp(time, marked + (i === 7 ? 1 : 0), 0.4)} />
              {go === 1 && <circle cx={gx} cy={gy - 72} r={6} fill={color.sauce} stroke="#8f2a1d" strokeWidth={2} />}
              {time >= at('name') && i !== COPY && <Mark x={gx + 56} y={gy - 62} ok r={17} opacity={recap ? 1 : ramp(time, at('name') + 0.8 + i * 0.25)} />}
            </g>
          )
        })}
      </g>
      <Person x={OWNER_X} y={364} look={OWNER} time={time} mood={mood} arms={time > at('twice') && time < at('name') ? 'point' : 'down'} />
      {waiter > 0 && <Person x={mix(1020, WAITER_X, waiter)} y={364} look={WAITER} time={time} facing={-1} walking={waiter < 1} mood={0.7} arms={time > answered - 1 && time < at('missing') ? 'point' : 'down'} />}
      <Bubble x={OWNER_X} y={146} text={w.howMany} opacity={during(script, time, 'open', 'count')} />
      <Bubble x={OWNER_X} y={146} shift={-2} text={w.never} opacity={ramp(time, lands(7)) * during(script, time, 'count', 'twice')} />
      <Bubble x={OWNER_X} y={146} text={w.ask} opacity={ramp(time, at('strange') + 1) * during(script, time, 'strange', 'missing')} />
      <Bubble x={WAITER_X} y={176} shift={3} text={w.was} opacity={ramp(time, answered - 0.8) * during(script, time, 'strange', 'missing')} />
      <Bubble x={OWNER_X} y={146} shift={-2} text={w.good} opacity={ramp(time, at('recap') + 3)} />
    </g>
  )
}

function Question({ time, w }: Part) {
  return (
    <g>
      <Node x={210} y={452} width={240} height={82} size={36} text={w.slips} fill={color.counter} ink="#fff" />
      <Arrow from={[346, 452]} to={[470, 452]} grow={ramp(time, at('open') + 1.6)} width={6} />
      <Node x={660} y={452} width={330} height={82} size={36} text={`? ${w.pizzas.toLowerCase()}`} dashed stroke={color.muted} fill="#fff" opacity={ramp(time, at('open') + 2.2)} />
    </g>
  )
}

const cell = (i: number) => 178 + i * 80

/** The same slips as a table. The total always comes from what the table says now. */
function Table({ time, w }: Part) {
  const looks = originals.map((_, i) => slipAt(i, time))
  const seen = looks.filter((slip, i) => time >= lands(i) && !slip.gone)
  const sum = total(seen)
  const known = time >= marked
  const good = time >= marked + 1.4
  const box = (key: string, x: number, y: number, text: string, opts: { hot?: boolean; bad?: boolean; faded?: boolean } = {}) => (
    <g key={key} opacity={opts.faded ? 0.3 : 1}>
      <rect x={x - 38} y={y - 19} width={76} height={38} rx={5} fill={opts.hot ? color.cheese : opts.bad ? color.sauce : color.track} />
      <text x={x} y={y + 8} fontSize={21} fontWeight={650} textAnchor="middle" fill={opts.bad ? '#fff' : color.ink}>{text}</text>
    </g>
  )
  return (
    <g>
      {['Pizza', w.amount, w.day].map((label, r) => <RowLabel key={r} x={20} y={409 + r * 46}>{label}</RowLabel>)}
      {looks.map((slip, i) => time >= lands(i) && (
        <g key={i} opacity={ramp(time, lands(i), 0.3)}>
          {box('p', cell(i), 402, slip.pizza, { hot: slip.ring && time > at('twice') && time < at('strange'), faded: slip.gone })}
          {box('c', cell(i), 448, slip.count === null ? '?' : String(slip.count), { hot: slip.ring && (slip.count === null || slip.count < 100) && !(i === 7), bad: slip.count !== null && slip.count > 99, faded: slip.gone })}
          {box('d', cell(i), 494, slip.day === null ? (known ? '?' : '') : String(slip.day), { hot: slip.ring && i === 7, faded: slip.gone })}
          {slip.gone && <path d={`M${cell(i) - 32} 392L${cell(i) + 32} 504`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />}
        </g>
      ))}
      <path d="M784 386V514" stroke={color.muted} strokeWidth={3} />
      <text x={866} y={408} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.pizzas}</text>
      <text x={866} y={460} fontSize={50} fontWeight={750} textAnchor="middle" fill={good ? color.leaf : sum > 100 ? color.sauce : color.ink}>{sum}</text>
      {good
        ? <text x={866} y={504} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink}>+ {unknown(done)} ?</text>
        : <Mark x={866} y={494} ok={false} r={18} opacity={time >= lands(7) && sum > 100 ? ramp(time, lands(7) + 0.5) : 0} />}
    </g>
  )
}

/** Pizzas per name, before and after. */
function Names({ time, w }: Part) {
  const row = (slips: readonly Slip[], y: number, start: number, ok: boolean) => {
    let x = 158
    return perPizza(slips).map(([name, count], i) => {
      const text = `${name} ${count ?? '?'}`
      const width = textWidth(text, 22) + 20
      const middle = x + width / 2
      x += width + 8
      return <Node key={name} x={middle} y={y} width={width} height={48} size={22} text={text} fill={count === null ? color.cheese : ok ? '#dff1e7' : color.track} opacity={ramp(time, start + i * 0.2, 0.3)} />
    })
  }
  return (
    <g>
      <RowLabel y={427}>{w.before}</RowLabel>
      {row(originals, 418, at('name') + 0.2, false)}
      <RowLabel y={495}>{w.after}</RowLabel>
      {row(done, 486, at('name') + 2.6, true)}
      <text x={890} y={429} fontSize={34} fontWeight={750} textAnchor="end" fill={color.sauce}>{total(originals)}</text>
      <Mark x={922} y={418} ok={false} r={17} />
      <text x={890} y={497} fontSize={34} fontWeight={750} textAnchor="end" fill={color.leaf} opacity={ramp(time, at('name') + 3.4)}>{total(done)} + ?</text>
      <Mark x={922} y={486} ok r={17} opacity={ramp(time, at('name') + 3.6)} />
    </g>
  )
}

/** A book for the changes, a box for the originals. */
function Logbook({ time, w }: Part) {
  const start = at('log')
  const lines = clamp((time - start - 0.8) / 4) * 5
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <Bench x={190} width={700} />
      <Paper x={228} y={62} width={264} height={186}>
        <path d="M132 0V186" stroke="#dbe5e2" strokeWidth={3} />
        <rect width={264} height={38} rx={4} fill={color.sauce} />
        <text x={132} y={27} fontSize={23} fontWeight={700} textAnchor="middle" fill="#fff">{w.changes}</text>
        {[0, 1, 2, 3, 4].map((i) => {
          const part = clamp(lines - i)
          return part > 0 && (
            <g key={i}>
              <path d={`M20 ${62 + i * 27}h${part * 90}M148 ${62 + i * 27}h${Math.max(0, part - 0.3) * 120}`} stroke={color.inkSoft} strokeWidth={6} strokeLinecap="round" />
            </g>
          )
        })}
        {lines < 5 && <g transform={`translate(${20 + (lines % 1) * 90} ${58 + Math.floor(lines) * 27})`}><path d="M0 0L6-16L50-60L60-50L16-6Z" fill="#d9930d" stroke={color.ink} strokeWidth={2.5} /><path d="M0 0L6-16L16-6Z" fill={color.ink} /></g>}
      </Paper>
      {originals.map((slip, i) => {
        const fall = clamp((time - start - 2.6 - i * 0.35) / 0.8)
        return fall > 0 && fall < 1 && (
          <g key={i} transform={`translate(${690 + ((i * 29) % 60) - 30} ${mix(-30, 210, fall * fall)}) rotate(${((i * 37) % 50) - 25})`}>
            <rect x={-28} y={-34} width={56} height={68} rx={3} fill="#fffdf6" stroke="#cdbf98" />
            <rect x={-28} y={-34} width={56} height={16} rx={3} fill={color.counter} />
            <text y={15} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{slip.id}</text>
          </g>
        )
      })}
      <g transform="translate(690 254)">
        <path d="M-88-92H88V0H-88Z" fill="#d6a566" />
        <path d="M-88-92L-112-116H-60L-40-92ZM88-92L112-116H60L40-92Z" fill="#e9c48d" />
        <path d="M-88-92H88V-84H-88Z" fill="#b98548" />
        <rect x={-76} y={-66} width={152} height={42} rx={5} fill="#fffdf6" />
        <text y={-37} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.old}</text>
      </g>
      <Person x={104} y={364} look={OWNER} time={time} mood={0.9} arms="point" />
    </g>
  )
}

function Changes({ time, w }: Part) {
  const lines: [ids: string, text: string][] = [['2', w.logCopy], ['3, 4', w.logName], ['5', w.logAsk], ['6', w.logCount], ['7', w.logDay]]
  return (
    <g>
      {lines.map(([ids, text], i) => {
        const [x, y] = [30 + Math.floor(i / 3) * 460, 406 + (i % 3) * 48]
        return (
          <g key={ids} opacity={ramp(time, at('log') + 0.8 + i * 0.8, 0.4)}>
            <Node x={x + 58} y={y} width={116} height={40} size={22} text={`${w.no} ${ids}`} fill={color.counter} ink="#fff" />
            <text x={x + 132} y={y + 9} fontSize={26} fontWeight={650} fill={color.ink}>{text}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Endless rows on a screen. The ones that look odd are marked. */
function Screen({ time, w, lang }: Part) {
  const scroll = (time - at('computer')) * 46
  const first = Math.floor(scroll / 34)
  const kinds = { 3: w.twice, 7: w.gap, 10: w.huge } as Record<number, string>
  return (
    <g>
      <PlainWall tint="#c9d6e2" />
      <Bench x={230} width={500} />
      <Monitor x={480} y={258} width={470} height={204}>
        <clipPath id="rows"><rect y={40} width={470} height={164} /></clipPath>
        <rect width={470} height={40} fill={color.counter} />
        <text x={18} y={28} fontSize={23} fontWeight={700} fill="#fff">{fill(w.rows, { n: formatNumber(1_000_000, lang) })}</text>
        <g clipPath="url(#rows)">
          {Array.from({ length: 7 }, (_, k) => {
            const n = first + k
            const y = 46 + n * 34 - scroll
            const flag = kinds[n % 12]
            return (
              <g key={n} transform={`translate(0 ${y})`}>
                <rect x={8} width={454} height={30} rx={4} fill={flag ? color.cheese : n % 2 ? '#fff' : color.track} />
                <text x={20} y={22} fontSize={20} fill={color.inkSoft}>{n + 4120}</text>
                <rect x={96} y={10} width={70 + ((n * 23) % 50)} height={10} rx={5} fill={color.muted} />
                {n % 12 !== 7 && <rect x={240} y={10} width={n % 12 === 10 ? 74 : 26} height={10} rx={5} fill={n % 12 === 10 ? color.sauce : color.muted} />}
                {flag && <text x={450} y={22} fontSize={20} fontWeight={700} textAnchor="end" fill={color.ink}>{flag}</text>}
              </g>
            )
          })}
        </g>
      </Monitor>
      <Person x={130} y={364} look={OWNER} time={time} mood={0.6} arms="point" />
    </g>
  )
}

function Roles({ time, w }: Part) {
  const row = (y: number, who: string, verb: string, things: string[], tone: string, start: number) => (
    <g opacity={ramp(time, start)}>
      <Node x={120} y={y} width={184} height={52} size={26} text={who} fill={tone} ink="#fff" />
      <Arrow from={[222, y]} to={[272, y]} width={5} />
      <text x={290} y={y + 9} fontSize={26} fontWeight={650} fill={color.ink}>{verb}</text>
      {things.map((thing, i) => <Node key={thing} x={540 + i * 158} y={y} width={148} height={48} size={24} text={thing} fill={color.cheese} opacity={ramp(time, start + 0.6 + i * 0.4)} />)}
    </g>
  )
  return (
    <g>
      {row(418, w.computer, w.finds, [w.twice, w.gap, w.huge], color.counter, at('computer') + 0.3)}
      {row(486, w.person, w.decides, [`${w.mistake}?`], color.sauce, at('computer') + 4)}
    </g>
  )
}

function Party({ time, w }: Part) {
  const start = at('party')
  const tones = [color.sauce, color.cheese, color.leaf, '#4b6cb0', '#cf5f8a']
  return (
    <g>
      <PlainWall tint="#f0c9a0" />
      <path d="M0 22Q160 82 320 26T640 26T960 22" stroke={color.woodDark} strokeWidth={3} fill="none" />
      {Array.from({ length: 19 }, (_, i) => {
        const x = 26 + i * 50.5
        const y = 24 + Math.abs(Math.sin((x / 320) * Math.PI)) * 24
        return <path key={i} d={`M${x - 14} ${y}h28l-14 28Z`} fill={tones[i % 5]} transform={`rotate(${Math.sin(time * 3 + i) * 7} ${x} ${y})`} />
      })}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const enter = ramp(time, start + i * 0.25, 1)
        const x = 330 + i * 112
        return (
          <g key={i}>
            {i > 0 && <path d={`M${x + 46} 246Q${x + 40} 200 ${x + 50 + Math.sin(time * 2 + i) * 5} ${150 - (i % 2) * 20}`} stroke={color.inkSoft} strokeWidth={2} fill="none" opacity={enter} />}
            {i > 0 && <ellipse cx={x + 50 + Math.sin(time * 2 + i) * 5} cy={126 - (i % 2) * 20} rx={20} ry={25} fill={tones[i % 5]} opacity={enter} />}
            <Person x={mix(x + 640, x, enter)} y={364} look={[1, 4, 2, 5, 3, 6][i]!} time={time} facing={-1} walking={enter < 1} mood={1} arms={i % 2 ? 'wave' : 'down'} />
          </g>
        )
      })}
      <Person x={110} y={364} look={OWNER} time={time} mood={mix(0, 0.9, ramp(time, start + 4))} />
      <Bubble x={330} y={196} shift={-52} text={w.order} opacity={ramp(time, start + 1.4)} />
    </g>
  )
}

function Either({ time, w }: Part) {
  const start = at('party')
  return (
    <g>
      <Node x={130} y={452} width={170} height={84} size={48} text="300" fill={color.sauce} ink="#fff" />
      <Arrow from={[226, 440]} to={[376, 414]} grow={ramp(time, start + 0.8)} width={6} />
      <Arrow from={[226, 464]} to={[376, 490]} grow={ramp(time, start + 2.4)} width={6} />
      <Node x={500} y={412} width={224} height={56} size={28} text={`${w.mistake}?`} opacity={ramp(time, start + 1.2)} />
      <Node x={500} y={490} width={224} height={56} size={28} text={`${w.party}?`} opacity={ramp(time, start + 2.8)} />
      <path d="M628 412Q670 412 670 451T628 490" stroke={color.ink} strokeWidth={5} fill="none" opacity={ramp(time, start + 4)} />
      <Node x={808} y={452} width={236} height={72} size={32} text={w.askFirst} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 4.4)} />
    </g>
  )
}

/** Far more slips than eight. */
function Mountain({ time, w }: Part) {
  const start = at('work')
  const papers = Array.from({ length: 11 }, (_, row) => Array.from({ length: 13 - row }, (_, i) => ({ row, i }))).flat()
  const paper = (x: number, y: number, turn: number, i: number) => (
    <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect x={-22} y={-26} width={44} height={52} rx={3} fill={i % 4 ? '#fffdf6' : '#f1dfb4'} stroke="#cdbf98" strokeWidth={1.5} />
      <rect x={-22} y={-26} width={44} height={11} rx={3} fill={i % 7 === 3 ? color.sauce : color.counter} />
      {i % 7 === 3 ? <text y={14} fontSize={24} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text> : <path d="M-14-4H14M-14 6H8M-14 16H12" stroke={color.muted} strokeWidth={4} />}
    </g>
  )
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      {papers.map(({ row, i }, n) => paper(250 + row * 20.5 + i * 41 + ((n * 17) % 9), 336 - row * 25, ((n * 47) % 60) - 30, n))}
      {[0, 1, 2, 3].map((i) => {
        const fall = (time * 0.55 + i / 4) % 1
        return paper(420 + i * 44, mix(-40, 90, fall), Math.sin(time * 3 + i) * 30, i * 5 + 2)
      })}
      <Person x={112} y={364} look={OWNER} time={time} mood={-0.4} arms="hold" />
      <Person x={866} y={364} look={WAITER} time={time} facing={-1} mood={0} arms="hold" />
      {[112, 866].map((x, i) => paper(x, 300, Math.sin(time * 4 + i) * 6, i + 1))}
      <Bubble x={112} y={146} text={w.phew} opacity={ramp(time, start + 1.2)} />
    </g>
  )
}

function Work({ time, w }: Part) {
  const start = at('work')
  const [long, short] = [ease(clamp((time - start - 1.4) / 3.4)), ramp(time, start + 5)]
  return (
    <g>
      <rect x={40} y={414} width={880} height={76} rx={9} fill={color.track} />
      <rect x={40} y={414} width={640 * long} height={76} rx={9} fill={color.counter} />
      {long > 0.5 && <text x={360} y={463} fontSize={32} fontWeight={750} textAnchor="middle" fill="#fff" opacity={ramp(long, 0.5, 0.4)}>{w.cleaning}</text>}
      <rect x={686} y={414} width={234 * short} height={76} rx={9} fill={color.cheese} />
      <text x={803} y={462} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={short}>{w.adding}</text>
    </g>
  )
}
