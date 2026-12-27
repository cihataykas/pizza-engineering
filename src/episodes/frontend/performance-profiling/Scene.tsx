import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { BrowserWindow, StepRow } from '../../../shop/InternetParts'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, minutes } from '../../../shop/palette'
import { Cook, OWNER, Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Pizza } from '../../../shop/Pizza'
import { Robot } from '../../../shop/Robot'
import { ADA, Cards, MIA, MiniOven } from '../../../shop/ScriptParts'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { WallClock } from '../../../shop/StructureParts'
import { CellarLamp } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W; lang: Lang }
const { at } = script
const STEPS = [['slip', 1, '#4b6cb0'], ['dough', 2, '#d9930d'], ['cheese', 12, color.sauce], ['oven', 4, '#8a5aa8'], ['serve', 1, color.leaf]] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('measure') ? <Complaint {...part} />
        : time < at('longest') ? <Follow {...part} />
        : time < at('name') ? <Way {...part} />
        : time < at('vitals') ? <Tab time={time} />
        : time < at('usual') ? <Vitals {...part} />
        : time < at('phone') ? <Usual time={time} />
        : time < at('budget') ? <TwoKitchens {...part} />
        : time < at('recap') ? <Budget {...part} />
        : <Follow {...part} />}
      <Plate x={250} y={36} size={30} text="Profiling" opacity={show('name', 'vitals') + show('recap')} />
      <Board>
        {time < at('guess') ? <Node x={480} y={452} width={420} height={92} size={52} text={`20 ${minutes[lang]}`} fill="#fbe3de" opacity={ramp(time, 2)} />
          : time < at('measure') ? <Saved {...part} />
          : time < at('name') ? <Bars {...part} />
          : time < at('vitals') ? <Bars {...part} />
          : time < at('usual') ? (
            <Cards items={[{ title: 'LCP', text: w.main }, { title: 'INP', text: w.answer }, { title: 'CLS', text: w.jump }].map((item, i) => ({ ...item, body: <text y={12} fontSize={38} fontWeight={800} textAnchor="middle" fill={color.leaf}>{[`≤ ${formatNumber(2.5, lang)} s`, `≤ ${formatNumber(0.2, lang)} s`, `≤ ${formatNumber(0.1, lang)}`][i]}</text>, fill: ['#dfe9fb', '#fff0bd', '#f1e3f3'][i] }))}
              shown={(i) => ramp(time, at('vitals') + 2.2 + i * 2.6)} />
          ) : time < at('phone') ? <Cards items={[w.script, w.pictures, w.list].map((title, i) => ({ title, body: <rect x={-120} y={-16} width={240 * ramp(time, at('usual') + 2.6 + i * 1.8, 1)} height={36} rx={6} fill={color.sauce} /> }))} shown={(i) => ramp(time, at('usual') + 2 + i * 1.8)} />
          : time < at('budget') ? (
            <g>{[[w.yours, 0.24, color.leaf], [w.theirs, 1, color.sauce]].map(([name, part_, tone], i) => <g key={i} opacity={ramp(time, at('phone') + 1.4 + i * 2)}><Word x={28} y={426 + i * 68} text={name as string} size={27} room={236} weight={700} /><rect x={280} y={396 + i * 68} width={640 * (part_ as number) * ramp(time, at('phone') + 1.6 + i * 2, 1.6)} height={46} rx={7} fill={tone as string} /></g>)}</g>
          ) : time < at('recap') ? <Node x={480} y={452} width={560} height={80} size={34} text={`${w.change}: ${w.measure}`} fill="#dcefe4" opacity={ramp(time, at('budget') + 5)} />
          : <StepRow y={424} steps={[w.measure, w.shorten, w.again]} now={clamp((time - at('recap') - 0.8) / 1.3, 0, 3)} />}
      </Board>
      <Cut time={time} at={[at('measure'), at('longest'), at('name'), at('vitals'), at('usual'), at('phone'), at('budget'), at('recap')]} />
    </>
  )
}

function Complaint({ time, w }: Part) {
  const guess = time >= at('guess')
  return (
    <g>
      <PlainWall />
      <WallClock x={90} y={74} hour={12} minute={(time * 9) % 60} r={38} />
      <Cook x={330} time={time} pose="making" mood={0.2} />
      <Bench x={170} width={420} /><MiniOven x={480} time={time} size={1.2} />
      {!guess && [ADA, MIA].map((look, i) => <Person key={look} x={700 + i * 130} y={362} look={look} time={time} facing={-1} mood={-0.7} />)}
      <Bubble x={700} y={166} shift={40} text={w.hungry} size={26} opacity={guess ? 0 : ramp(time, 1)} />
      {guess && (
        <g>
          <Person x={672} y={362} look={OWNER} time={time} mood={1} arms="point" />
          <Bubble x={672} y={144} shift={-20} text={w.faster} size={26} opacity={ramp(time, at('guess') + 0.4)} />
          <g opacity={ramp(time, at('guess') + 1)}>
            <rect x={778} y={122} width={150} height={236} rx={12} fill="#a9b8b9" /><rect x={794} y={176} width={118} height={112} rx={8} fill={color.soot} /><path d="M810 288Q830 236 853 262Q876 236 896 288Z" fill={color.fire} />
            {[0, 1, 2].map((i) => <circle key={i} cx={816 + i * 37} cy={150} r={11} fill={color.ink} />)}
            <path d="M812 306H894" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
            <path d="M794 134L778 92M778 92l-6 14M930 128L944 108M918 116L922 92" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
          </g>
          <g transform="translate(850 336) rotate(-5)" opacity={ramp(time, at('guess') + 2.4)}><rect x={-62} y={-24} width={124} height={48} rx={8} fill={color.cheese} /><text y={11} fontSize={32} fontWeight={800} textAnchor="middle" fill={color.ink}>€€€€</text></g>
        </g>
      )}
    </g>
  )
}

function Saved({ time, w, lang }: Part) {
  const start = at('guess')
  return (
    <g>
      {[[w.now, 20, color.sauce], [w.newOven, 18, '#d9930d']].map(([name, value, tone], i) => (
        <g key={i} opacity={ramp(time, start + 0.6 + i * 3.4)}>
          <Word x={28} y={426 + i * 68} text={name as string} size={28} room={172} weight={700} />
          <rect x={214} y={396 + i * 68} width={30 * (value as number)} height={46} rx={7} fill={tone as string} />
          <Word x={836} y={429 + i * 68} text={`${value} ${minutes[lang]}`} size={30} room={110} weight={800} />
        </g>
      ))}
    </g>
  )
}

/** One bar for every step, one after the other. */
function Bars({ time, w, lang }: Part) {
  const fixed = time >= at('fix')
  const short = ramp(time, at('fix') + 2.4, 1.6)
  const cheese = fixed ? mix(12, 1, ease(short)) : 12
  const start = at('measure') + 2.6
  const drawn = time >= at('longest') ? 20 : clamp((time - start) / 3.4) * 20
  const sizes = STEPS.map(([key, value]) => (key === 'cheese' ? cheese : value))
  const unit = 36
  return (
    <g>
      {STEPS.map(([key, , tone], i) => {
        const size = sizes[i]!
        const left = sizes.slice(0, i).reduce((sum, one) => sum + one, 0)
        const shown = clamp((drawn - left) / size)
        if (shown <= 0) return null
        const strong = key === 'cheese' && time >= at('longest') + 2.4
        return (
          <g key={key}>
            <rect x={196 + left * unit} y={376 + i * 30} width={size * unit * shown} height={26} rx={5} fill={tone} stroke={strong ? color.cheese : 'none'} strokeWidth={6} />
            <Word x={26} y={397 + i * 30} text={w[key]} size={23} room={160} weight={strong ? 800 : 650} />
            {shown >= 1 && <text x={206 + (left + size) * unit} y={397 + i * 30} fontSize={23} fontWeight={750} fill={color.ink}>{Math.round(size)}</text>}
          </g>
        )
      })}
      {time >= at('longest') && <Node x={846} y={410} width={180} height={62} size={33} text={`${Math.round(8 + cheese)} ${minutes[lang]}`} fill={short >= 1 ? '#dcefe4' : '#fbe3de'} opacity={ramp(time, at('longest') + 0.6)} />}
    </g>
  )
}

/** Somebody with a stopwatch walks along with one pizza. */
function Follow({ time }: Part) {
  const start = time >= at('recap') ? at('recap') : at('measure')
  const x = mix(180, 740, clamp((time - start - 0.8) / 5))
  const moving = x > 181 && x < 739
  return (
    <g>
      <PlainWall />
      <Bench x={60} width={840} />
      <MiniOven x={840} time={time} size={1.1} />
      <Pizza x={x} y={246} size={38} order={0} baked={0.1} />
      <g transform="translate(0 6)"><Person x={x - 90} y={362} look={WAITER} time={time} walking={moving} mood={0.7} arms="hold" /></g>
      <Stopwatch x={x - 90} y={270} time={time - start} />
    </g>
  )
}

function Stopwatch({ x, y, time, size = 1 }: { x: number; y: number; time: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x={-6} y={-42} width={12} height={14} rx={3} fill="#5d7378" /><circle r={31} fill={color.ink} /><circle r={24} fill="#fffdf6" />
      <path d="M0 0V-17" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" transform={`rotate(${time * 60})`} /><circle r={4} fill={color.ink} />
    </g>
  )
}

const Wheel = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}><path d="M-46-14V12Q-46 26 0 26T46 12V-14Z" fill="#e9b93c" /><ellipse cy={-14} rx={46} ry={14} fill={color.cheese} /><path d="M0-14L34-24M0-14L42-8" stroke="#c98f16" strokeWidth={3} /></g>
)

/** The shop cut open: the kitchen upstairs, the cheese far down in the cellar. */
function Way({ time, w }: Part) {
  const fixed = time >= at('fix')
  const near = fixed ? ease(clamp((time - at('fix') - 0.8) / 1.6)) : 0
  const trip = fixed ? 0 : (time - at('longest') - 2.2) / 5.8
  const down = clamp(trip) * 2
  const go = down < 1 ? down : 2 - down
  // Along the kitchen, down the stairs, along the cellar.
  const x = go < 0.35 ? mix(330, 560, go / 0.35) : go < 0.7 ? mix(560, 700, (go - 0.35) / 0.35) : mix(700, 830, (go - 0.7) / 0.3)
  const y = go < 0.35 ? 166 : go < 0.7 ? mix(166, 350, (go - 0.35) / 0.35) : 350
  const moving = trip > 0 && trip < 1
  return (
    <g>
      <rect width={960} height={178} fill={color.wall} /><rect width={960} height={178} fill="url(#bricks)" opacity={0.4} />
      <rect y={178} width={960} height={190} fill="#8d5a49" /><rect y={178} width={960} height={190} fill="url(#bricks)" />
      <rect y={168} width={540} height={18} fill={color.woodDark} /><rect x={740} y={168} width={220} height={18} fill={color.woodDark} />
      <rect y={352} width={960} height={16} fill="#5d4038" />
      <path d="M540 186V200H572V226H604V252H636V278H668V304H700V330H732V352" stroke={color.woodDark} strokeWidth={12} fill="none" />
      <CellarLamp x={860} y={210} />
      <Word x={40} y={330} text={w.cellar} size={30} room={240} weight={750} fill="#fff" />
      <g transform="translate(60 169) scale(0.62)"><rect x={0} y={-96} width={350} height={96} fill={color.counter} /><rect x={-8} y={-106} width={366} height={16} rx={4} fill={color.steel} /><MiniOven x={60} y={-106} time={time} size={1} /><Pizza x={176} y={-114} size={36} order={0} baked={0.1} /></g>
      {near < 1 && <Wheel x={mix(872, 240, near)} y={mix(330, 88, near) - Math.sin(near * Math.PI) * 30} />}
      {near >= 1 && <Wheel x={240} y={88} size={0.8} />}
      <Person x={x} y={y} look={WAITER} time={time} scale={0.78} walking={moving} facing={down > 1 ? -1 : 1} mood={fixed ? 1 : -0.2} arms={down > 1 ? 'hold' : 'down'} />
      {down > 1 && down < 2 && <Wheel x={x} y={y - 60} size={0.42} />}
      <Mark x={240} y={42} ok r={20} opacity={near >= 1 ? 1 : 0} />
    </g>
  )
}

/** The Performance tab of a browser: many bars, one of them far too long. */
function Tab({ time }: { time: number }) {
  const grow = clamp((time - at('name') - 1) / 4)
  const bars = [[0, 0, 0.1], [0, 0.12, 0.2], [0, 0.34, 0.54], [0, 0.9, 0.1], [1, 0.14, 0.12], [1, 0.36, 0.55], [2, 0.38, 0.5], [2, 0.16, 0.07], [3, 0.4, 0.44]] as const
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <BrowserWindow x={90} y={66} width={780} height={286} url="pizza.shop">
        <g>
          <rect width={768} height={42} fill="#e3e8e6" />
          <rect x={14} y={8} width={180} height={34} rx={6} fill="#fff" /><text x={104} y={33} fontSize={24} fontWeight={750} textAnchor="middle" fill={color.ink}>Performance</text>
          {[210, 300, 390].map((x) => <rect key={x} x={x} y={18} width={72} height={13} rx={6} fill="#b5c4c0" />)}
          {bars.map(([row, from, size], i) => <rect key={i} x={20 + from * 720} y={62 + row * 42} width={Math.max(0, Math.min(size, grow * 1.1 - from)) * 720} height={34} rx={5} fill={from > 0.3 && from < 0.5 ? color.sauce : ['#4b6cb0', '#d9930d', color.leaf, '#8a5aa8'][(row + i) % 4]} />)}
        </g>
      </BrowserWindow>
    </g>
  )
}

function Vitals({ time }: Part) {
  const start = at('vitals')
  const t = [0, 1, 2].map((i) => (time - start - 2.2 - i * 2.6) % 3.2)
  const on = (i: number) => time > start + 2.2 + i * 2.6
  const page = (i: number) => t[i]!
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={on(i) ? 1 : 0.35}>
          <Phone x={90 + i * 302} y={34} width={176} height={300}>
            <rect width={176} height={38} fill={color.counter} />
            {i === 0 && <g><rect x={14} y={52} width={148} height={120} rx={8} fill="#e3e8e6" />{on(0) && page(0) > 1 && <g opacity={ramp(page(0), 1)}><rect x={14} y={52} width={148} height={120} rx={8} fill="#f6dfb0" /><Pizza x={88} y={116} size={52} order={0} baked={0.9} /></g>}{[0, 1, 2].map((k) => <rect key={k} x={14} y={190 + k * 28} width={[148, 110, 130][k]} height={13} rx={6} fill="#c9d7d2" />)}</g>}
            {i === 1 && <g><rect x={28} y={120} width={120} height={56} rx={12} fill={on(1) && page(1) > 0.9 ? color.leaf : color.sauce} />{on(1) && page(1) > 0.9 ? <path d="M72 148L84 160L106 134" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : <path d="M66 148H110" stroke="#fff" strokeWidth={9} strokeLinecap="round" />}{on(1) && page(1) < 1.2 && <circle cx={100} cy={166} r={14 + page(1) * 16} fill="none" stroke={color.ink} strokeWidth={5} opacity={Math.max(0, 1 - page(1) * 0.8)} />}<path d="M96 158L96 208L108 196L118 218L128 213L118 192L134 190Z" fill={color.ink} stroke="#fff" strokeWidth={3} /></g>}
            {i === 2 && (() => { const push = on(2) && page(2) > 1 ? ramp(page(2), 1, 0.25) * 70 : 0; return <g><rect x={14} y={52} width={148} height={push} rx={6} fill={color.cheese} /><g transform={`translate(0 ${push})`}>{[0, 1].map((k) => <rect key={k} x={14} y={56 + k * 26} width={[148, 110][k]} height={13} rx={6} fill="#c9d7d2" />)}<rect x={28} y={120} width={120} height={48} rx={10} fill={color.leaf} /></g>{push > 0 && <path d={`M88 ${182 + push}V${206 + push}M76 ${194 + push}L88 ${206 + push}L100 ${194 + push}`} stroke={color.sauce} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />}</g> })()}
          </Phone>
        </g>
      ))}
    </g>
  )
}

function Usual({ time }: { time: number }) {
  const start = at('usual')
  const flash = Math.floor(time * 2) % 5
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <g transform="translate(168 340)" opacity={ramp(time, start + 1.6)}>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(${Math.sin(i * 2.4) * 10} ${-i * 46})`}><rect x={-86} y={-44} width={172} height={42} rx={6} fill="#f0d24a" stroke={color.ink} strokeOpacity={0.3} strokeWidth={2} /><text y={-13} fontSize={27} fontWeight={800} textAnchor="middle" fill={color.ink}>JS</text></g>)}</g>
      <g transform="translate(480 60)" opacity={ramp(time, start + 3.4)}><rect x={-128} width={256} height={276} rx={10} fill="#fffdf6" stroke={color.ink} strokeWidth={6} /><rect x={-112} y={16} width={224} height={244} fill="#9fd0e4" /><path d="M-112 260L-30 130L20 200L60 150L112 260Z" fill={color.leaf} /><circle cx={64} cy={64} r={26} fill={color.cheese} /><path d="M-86 60V34H-60M86 216V242H60" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
      <g transform="translate(790 66)" opacity={ramp(time, start + 5.2)}>{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={-126} y={i * 54} width={252} height={44} rx={8} fill={i === flash ? color.cheese : '#fffdf6'} /><circle cx={-100} cy={22 + i * 54} r={12} fill={color.sauce} /><rect x={-76} y={15 + i * 54} width={[170, 130, 180, 150, 120][i]} height={14} rx={7} fill="#c9d7d2" /></g>)}</g>
    </g>
  )
}

function TwoKitchens({ time }: Part) {
  const start = at('phone')
  const mine = clamp((time - start - 1.6) / 0.5), old = clamp((time - start - 3.6) / 4.4)
  const page = (part: number, width: number) => <g><rect width={width} height={34} fill={color.counter} />{[0, 1, 2, 3].map((i) => <rect key={i} x={14} y={52 + i * 34} width={(width - 28) * [1, 0.7, 0.9, 0.5][i]!} height={20} rx={6} fill={part > (i + 1) / 4 - 0.01 ? [color.sauce, '#d9930d', color.leaf, '#4b6cb0'][i] : '#e3e8e6'} />)}</g>
  return (
    <g>
      <PlainWall />
      <rect x={90} y={300} width={400} height={14} rx={4} fill={color.wood} /><path d="M120 314V364M460 314V364" stroke={color.woodDark} strokeWidth={12} />
      <Monitor x={290} y={300} width={300} height={190}>{page(mine, 300)}</Monitor>
      <Phone x={690} y={74} width={134} height={236}>{page(old, 134)}<path d="M20 0L58 70L40 110L78 170" stroke={color.ink} strokeOpacity={0.35} strokeWidth={3} fill="none" /></Phone>
      <Person x={890} y={362} look={ADA} time={time} facing={-1} mood={old < 1 ? -0.5 : 0.5} />
      <Mark x={444} y={74} ok r={22} opacity={mine >= 1 ? 1 : 0} />
      {old < 1 && <Stopwatch x={756} y={214} time={time} size={1.1} />}
    </g>
  )
}

/** Many small steps, a red line, and a robot that watches it. */
function Budget({ time, w }: Part) {
  const start = at('budget')
  const n = clamp((time - start - 0.6) / 0.42, 0, 9)
  const alarm = n >= 8.6
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      <rect x={60} y={36} width={600} height={296} rx={12} fill="#fffdf6" />
      <path d="M96 60V304H636" stroke={color.ink} strokeWidth={5} fill="none" />
      {Array.from({ length: 9 }, (_, i) => { const h = (60 + i * 17) * clamp(n - i); return <rect key={i} x={112 + i * 58} y={302 - h} width={44} height={h} rx={5} fill={i === 8 ? color.sauce : color.leaf} /> })}
      <path d="M96 118H640" stroke={color.sauce} strokeWidth={5} strokeDasharray="14 9" opacity={ramp(time, start + 3.6)} />
      <Node x={190} y={92} width={150} height={40} size={26} text={w.limit} fill={color.sauce} ink="#fff" opacity={ramp(time, start + 3.6)} />
      <Robot x={800} y={360} time={time} mood={alarm ? 0 : 0.8} look={-1} arms={alarm ? 'wave' : 'point'} size={1.15} />
      <Mark x={598} y={84} ok={false} r={26} opacity={alarm ? 1 : 0} />
    </g>
  )
}
