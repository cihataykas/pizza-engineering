import { formatNumber, percent, type Lang } from '../../../engine/language'
import { clamp, during, ramp } from '../../../engine/timeline'
import { MapHouse, TownGround } from '../../../shop/AlgorithmParts'
import { Board, RowLabel } from '../../../shop/Board'
import { BigBattery, Curve, decimals, Dial, GlassPot, Under, WallSheet, WaterTap } from '../../../shop/ChanceParts'
import { chartX, chartY, type ChartArea } from '../../../shop/Charts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Slice } from '../../../shop/Pizza'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const BLUE = '#2f7fb0'
const LIGHT = '#9fcfe8'

/** Litres a minute, t minutes after the tap was opened. */
const flow = (t: number) => t * (6 - t)
/** Litres that have run by then. */
const water = (t: number) => 3 * t * t - t ** 3 / 3
/** The same with n slices. Every slice keeps the flow of its left edge. */
const sliced = (n: number) => Array.from({ length: n }, (_, i) => flow((i * 6) / n) * (6 / n))
const total = (values: readonly number[]) => values.reduce((a, b) => a + b, 0)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  return (
    <>
      {time < at('slices') ? <Pouring time={time} w={w} lang={lang} />
        : time < at('back') ? <Slices time={time} w={w} lang={lang} />
        : time < at('use1') ? <Both time={time} w={w} />
        : time < at('use2') ? <Data time={time} w={w} />
        : time < at('use3') ? <Power time={time} w={w} lang={lang} />
        : time < at('drift') ? <Game time={time} w={w} />
        : time < at('recap') ? <Drift time={time} w={w} />
        : <Slices time={time} w={w} lang={lang} />}
      <Board>
        {time < at('slices') ? <FlowChart time={time} w={w} />
          : time < at('thin') ? <Sum time={time} w={w} />
          : time < at('name') ? <Closer time={time} w={w} lang={lang} />
          : time < at('write') ? <Tries time={time} w={w} lang={lang} />
          : time < at('back') ? <Formula time={time} w={w} />
          : time < at('use1') ? <Table time={time} w={w} lang={lang} />
          : time < at('use2') ? <Used time={time} w={w} lang={lang} />
          : time < at('use3') ? <Taken time={time} w={w} lang={lang} />
          : time < at('drift') ? <Frames time={time} w={w} lang={lang} />
          : time < at('recap') ? <Error time={time} w={w} />
          : <Row time={time} w={w} lang={lang} />}
      </Board>
      <Cut time={time} at={[at('slices'), at('back'), at('use1'), at('use2'), at('use3'), at('drift'), at('recap')]} />
    </>
  )
}

const minute = (time: number) => clamp((time - at('open') - 0.5) / 0.85, 0, 6)
/** One litre in the pot. */
const LITRE = 2.6

function Pouring({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const t = minute(time)
  const rate = flow(t)
  const level = water(t) * LITRE
  const even = during(script, time, 'even', 'slices')
  const pot = { x: 500, y: COUNTER_Y - 8, width: 230, height: 164 }
  return (
    <g>
      <PlainWall tint="#cfe6f2" />
      <Cook x={306} time={time} pose={t > 0 && t < 6 ? 'reaching' : 'standing'} look={1} mood={t >= 6 ? 0.1 : 0.9} />
      <Bench x={150} width={780} />
      <WaterTap x={500} y={82} open={rate / 9} reach={pot.y - 82 - Math.max(6, level)} time={time} />
      <GlassPot {...pot} level={level} time={time}>
        <g opacity={even}>
          <path d={`M-108 ${-54 * LITRE}H108`} stroke={color.sauce} strokeWidth={5} strokeDasharray="13 10" />
          <text x={132} y={-54 * LITRE + 10} fontSize={30} fontWeight={750} fill={color.sauce}>54</text>
        </g>
      </GlassPot>
      <Dial x={792} y={126} r={92} value={rate} max={9} marks={[0, 3, 6, 9]} unit={w.perMinute} />
      <Plate x={112} y={52} size={30} text={`${decimals(t, 1, lang)} ${w.minutes}`} />
      <Bubble x={306} y={86} text={w.howMuch} size={25} opacity={during(script, time, 'ask', 'even') * ramp(time, at('ask') + 2.8)} />
    </g>
  )
}

const SMALL: ChartArea = { x: 116, y: 394, width: 420, height: 104, maxX: 6, maxY: 9 }

function FlowChart({ time, w }: { time: number; w: Words }) {
  const t = minute(time)
  const asked = time >= at('ask')
  const even = ramp(time, at('even') + 0.6, 1)
  return (
    <g>
      {even > 0 && <rect x={SMALL.x} y={SMALL.y} width={SMALL.width * even} height={SMALL.height} fill="#fbe3df" stroke={color.sauce} strokeWidth={4} strokeDasharray="12 9" />}
      <Under area={SMALL} f={flow} from={0} to={t} fill={LIGHT} opacity={asked ? 1 : 0.6} />
      <path d={`M${SMALL.x} 384V498H${SMALL.x + SMALL.width + 14}`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <text x={104} y={402} fontSize={23} fontWeight={650} textAnchor="end" fill={color.inkSoft}>9</text>
      <text x={104} y={504} fontSize={23} fontWeight={650} textAnchor="end" fill={color.inkSoft}>0</text>
      <text x={20} y={456} fontSize={fitSize(w.flow, 25, 84)} fontWeight={700} fill={BLUE}>{w.flow}</text>
      {[2, 4, 6].map((m) => <text key={m} x={chartX(SMALL, m)} y={525} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{m}</text>)}
      <text x={SMALL.x + SMALL.width + 22} y={525} fontSize={22} fontWeight={650} fill={color.inkSoft}>{w.minutes}</text>
      <Curve area={SMALL} f={flow} from={0} to={6} grow={t / 6} stroke={BLUE} />
      <circle cx={chartX(SMALL, t)} cy={chartY(SMALL, flow(t))} r={8} fill={color.sauce} />
      {even <= 0 && <Node x={770} y={450} width={230} height={86} size={44} text={`? ${w.litres}`} fill="#dcedf6" ink={BLUE} opacity={ramp(time, at('ask') + 2.4)} />}
      {even > 0 && (
        <g direction="ltr">
          <Node x={758} y={440} width={250} height={80} size={42} text="9 × 6 = 54" fill="#fbe3df" ink={color.sauce} opacity={ramp(time, at('even') + 1.8)} />
          <Mark x={912} y={440} r={23} ok={false} opacity={ramp(time, at('even') + 3.8)} />
        </g>
      )}
    </g>
  )
}

const BIG: ChartArea = { x: 330, y: 52, width: 550, height: 238, maxX: 6, maxY: 9.6 }
const sliceCount = (time: number) =>
  time >= at('recap') ? 12
    : time >= at('name') ? [12, 24, 48, 96][Math.floor(clamp((time - at('name') - 0.2) / 0.9, 0, 3))]!
    : time >= at('thin') + 2.4 ? 12
    : time >= at('thin') ? 6 : 3

/** The time cut into slices, and what they add up to in the glass. */
function Slices({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const n = sliceCount(time)
  const parts = sliced(n)
  const first = time < at('thin')
  const grown = (i: number) => (first ? ramp(time, at('slices') + 0.8 + i * 1.1, 0.7) : 1)
  const sum = parts.reduce((all, part, i) => all + part * grown(i), 0)
  const unit = 5.4
  const smooth = n >= 96
  return (
    <g>
      <PlainWall tint="#cfe6f2" />
      <Bench x={16} width={200} />
      <GlassPot x={116} y={COUNTER_Y - 8} width={132} height={222} level={sum * unit} time={time}>
        <path d={`M-72 ${-36 * unit}H72`} stroke={color.sauce} strokeWidth={5} strokeDasharray="11 8" />
        <text x={0} y={-sum * unit + 44} fontSize={33} fontWeight={750} textAnchor="middle" fill="#fff" opacity={sum > 10 ? 1 : 0}>{formatNumber(smooth ? 36 : Math.round(sum * 100) / 100, lang)}</text>
      </GlassPot>
      <text x={204} y={COUNTER_Y - 8 - 36 * unit + 9} fontSize={27} fontWeight={750} fill={color.sauce}>36</text>
      <WallSheet x={250} y={16} width={692} height={336} />
      {parts.map((part, i) => {
        const x = chartX(BIG, (i * 6) / n)
        const rate = part / (6 / n)
        return <rect key={i} x={x} y={chartY(BIG, rate * grown(i))} width={BIG.width / n} height={(BIG.height * rate * grown(i)) / 9.6} fill={i % 2 && !smooth ? '#7fbfe0' : LIGHT} stroke={n < 48 ? BLUE : 'none'} strokeWidth={3} />
      })}
      <path d={`M${BIG.x} 34V${BIG.y + BIG.height}H${BIG.x + BIG.width + 16}`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Curve area={BIG} f={flow} from={0} to={6} stroke={BLUE} width={8} />
      {[0, 2, 4, 6].map((m) => <text key={m} x={chartX(BIG, m)} y={BIG.y + BIG.height + 32} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{m}</text>)}
      <text x={BIG.x + BIG.width + 18} y={BIG.y + BIG.height + 32} fontSize={22} fontWeight={650} fill={color.inkSoft}>{w.minutes}</text>
      <text x={318} y={chartY(BIG, 9) + 8} fontSize={24} fontWeight={650} textAnchor="end" fill={color.inkSoft}>9</text>
      <Plate x={605} y={218} size={42} text="Integral" opacity={during(script, time, 'name', 'write') * ramp(time, at('name') + 0.4) + during(script, time, 'recap')} />
      <Plate x={846} y={50} size={25} text={`${w.slices}: ${n}`} fill={BLUE} opacity={time < at('write') ? 1 : 0} />
    </g>
  )
}

/** The three slices as numbers: 2 minutes each, times the flow at their left edge. */
function Sum({ time, w }: { time: number; w: Words }) {
  const parts = sliced(3)
  const seen = (d: number) => ramp(time, at('slices') + d, 0.4)
  return (
    <g direction="ltr">
      {parts.map((part, i) => (
        <g key={i} opacity={seen(1.1 + i * 1.1)}>
          <text x={136 + i * 200} y={410} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>2 × {part / 2}</text>
          <Node x={136 + i * 200} y={468} width={130} height={72} size={42} text={`${part}`} fill={LIGHT} />
          {i < 2 && <text x={236 + i * 200} y={482} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>}
        </g>
      ))}
      <text x={644} y={482} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={seen(4.4)}>=</text>
      <Node x={800} y={468} width={226} height={80} size={42} text={`${total(parts)} ${w.litres}`} fill={BLUE} ink="#fff" opacity={seen(4.4)} />
    </g>
  )
}

const COUNTS = [3, 6, 12] as const

function Closer({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const starts = [0, at('thin') + 0.6, at('thin') + 2.6]
  return (
    <g>
      <RowLabel y={414}>{w.slices}</RowLabel>
      <RowLabel y={490}>{w.litres}</RowLabel>
      {COUNTS.map((n, i) => (
        <g key={n} opacity={ramp(time, starts[i]!, 0.4)}>
          <text x={240 + i * 190} y={414} fontSize={30} fontWeight={700} textAnchor="middle" fill={color.ink}>{n}</text>
          <Node x={240 + i * 190} y={480} width={128} height={66} size={38} text={formatNumber(total(sliced(n)), lang)} fill={LIGHT} />
          <Arrow from={[312 + i * 190, 480]} to={[358 + i * 190, 480]} stroke={color.muted} opacity={i === 2 ? ramp(time, at('thin') + 4.2) : 1} />
        </g>
      ))}
      <Node x={838} y={470} width={140} height={90} size={60} text="36" fill={color.sauce} ink="#fff" opacity={ramp(time, at('thin') + 4.3)} />
    </g>
  )
}

/** The error gets smaller and smaller. */
function Tries({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const y = (v: number) => 500 - (v - 30) * 15
  return (
    <g>
      <RowLabel y={526}>{w.slices}</RowLabel>
      <RowLabel y={450}>{w.litres}</RowLabel>
      {[3, 6, 12, 24, 48, 96].map((n, i) => {
        const value = total(sliced(n))
        const x = 200 + i * 116
        const seen = i < 3 ? 1 : ramp(time, at('name') + 0.4 + (i - 2) * 0.9, 0.4)
        return (
          <g key={n} opacity={seen}>
            <rect x={x - 38} y={y(value)} width={76} height={500 - y(value)} rx={3} fill={BLUE} />
            <text x={x} y={490} fontSize={fitSize(decimals(value, 2, lang), 23, 72)} fontWeight={700} textAnchor="middle" fill="#fff">{formatNumber(Math.round(value * 100) / 100, lang)}</text>
            <text x={x} y={526} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{n}</text>
          </g>
        )
      })}
      <path d={`M150 ${y(36)}H846`} stroke={color.sauce} strokeWidth={5} strokeDasharray="13 9" strokeLinecap="round" />
      <text x={862} y={y(36) + 13} fontSize={38} fontWeight={750} fill={color.sauce}>36</text>
    </g>
  )
}

function Formula({ time, w }: { time: number; w: Words }) {
  const show = (d: number) => ramp(time, at('write') + d, 0.5)
  const note = (x: number, text: string, tone: string, width: number) => <text x={x} y={522} fontSize={fitSize(text, 23, width)} fontWeight={650} textAnchor="middle" fill={tone}>{text}</text>
  return (
    <g direction="ltr">
      <g opacity={show(0.6)}>
        <path d="M196 392Q180 378 170 402L148 478Q140 502 122 490" stroke={color.ink} strokeWidth={8} strokeLinecap="round" fill="none" />
        <text x={206} y={394} fontSize={24} fontWeight={700} fill={color.inkSoft}>6</text>
        <text x={166} y={492} fontSize={24} fontWeight={700} fill={color.inkSoft}>0</text>
        {note(138, w.sum, color.ink, 160)}
      </g>
      <g opacity={show(2.6)}>
        <text x={350} y={460} fontSize={58} fontWeight={750} textAnchor="middle" fill={BLUE}>f(t)</text>
        {note(350, w.flowNote, BLUE, 170)}
      </g>
      <g opacity={show(3.8)}>
        <text x={528} y={460} fontSize={58} fontWeight={750} textAnchor="middle" fill="#b06f00">dt</text>
        {note(528, w.tiny, '#8a5a00', 190)}
      </g>
      <g opacity={show(4.8)}>
        <text x={650} y={458} fontSize={52} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
        <text x={800} y={462} fontSize={62} fontWeight={750} textAnchor="middle" fill={color.sauce}>36</text>
        {note(800, w.whole, color.sauce, 230)}
      </g>
    </g>
  )
}

const backTime = (time: number) => clamp((time - at('back') - 0.6) / 0.8, 0, 6)

/** Two sheets for the same water: how much there is, and how fast it runs. */
function Both({ time, w }: { time: number; w: Words }) {
  const t = backTime(time)
  const left: ChartArea = { x: 62, y: 92, width: 270, height: 180, maxX: 6, maxY: 38 }
  const right: ChartArea = { x: 634, y: 92, width: 270, height: 180, maxX: 6, maxY: 9.6 }
  return (
    <g>
      <PlainWall tint="#cfe6f2" />
      {[{ area: left, name: w.much, f: water, tone: color.sauce }, { area: right, name: w.fast, f: flow, tone: BLUE }].map(({ area, name, f, tone }, i) => (
        <g key={i}>
          <WallSheet x={area.x - 34} y={20} width={336} height={300} />
          <text x={area.x + 134} y={64} fontSize={fitSize(name, 29, 290)} fontWeight={750} textAnchor="middle" fill={tone}>{name}</text>
          {i === 1 && <Under area={area} f={f} from={0} to={t} fill={LIGHT} />}
          <path d={`M${area.x} 86V272H${area.x + 280}`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
          <Curve area={area} f={f} from={0} to={6} stroke={tone} width={5} opacity={0.25} />
          <Curve area={area} f={f} from={0} to={6} grow={t / 6} stroke={tone} width={8} />
          <circle cx={chartX(area, t)} cy={chartY(area, f(t))} r={10} fill={tone} stroke="#fffefa" strokeWidth={3} />
        </g>
      ))}
      <g opacity={ramp(time, at('back') + 0.3)}>
        <Plate x={480} y={82} size={24} text="Derivative" fill={BLUE} />
        <Arrow from={[384, 124]} to={[578, 124]} width={8} stroke={BLUE} />
      </g>
      <g opacity={ramp(time, at('back') + 3)}>
        <Arrow from={[578, 208]} to={[384, 208]} width={8} stroke={color.sauce} />
        <Plate x={480} y={254} size={24} text="Integral" fill={color.sauce} />
      </g>
    </g>
  )
}

function Table({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const now = Math.floor(backTime(time))
  return (
    <g>
      <text x={28} y={414} fontSize={25} fontWeight={650} fill={color.inkSoft}>{w.minutes}</text>
      <text x={28} y={462} fontSize={fitSize(w.much, 25, 180)} fontWeight={650} fill={color.sauce}>{w.much}</text>
      <text x={28} y={512} fontSize={fitSize(w.fast, 25, 180)} fontWeight={650} fill={BLUE}>{w.fast}</text>
      {[0, 1, 2, 3, 4, 5, 6].map((m) => (
        <g key={m} opacity={m <= now ? 1 : 0.18} fontSize={28} fontWeight={700} textAnchor="middle">
          {m === now && <rect x={218 + m * 102} y={382} width={94} height={146} rx={8} fill="#fff3cf" />}
          <text x={265 + m * 102} y={414} fill={color.inkSoft}>{m}</text>
          <text x={265 + m * 102} y={463} fill={color.sauce}>{formatNumber(Math.round(water(m) * 10) / 10, lang)}</text>
          <text x={265 + m * 102} y={513} fill={BLUE}>{flow(m)}</text>
        </g>
      ))}
    </g>
  )
}

/** Megabytes a second while a film loads, and the sum of them. */
const load = (s: number) => 5 + 2.6 * Math.sin(s * 0.42) + 1.7 * Math.sin(s * 1.13 + 1)
const LOADS = Array.from({ length: 601 }).reduce<number[]>((list, _, i) => [...list, (list.at(-1) ?? 0) + (i ? load(i / 20 - 0.025) / 20 : 0)], [])
const netTime = (time: number) => clamp((time - at('use1') - 0.4) / 5, 0, 1) * 30
const loaded = (s: number) => LOADS[Math.round(s * 20)]!

function Data({ time, w }: { time: number; w: Words }) {
  const s = netTime(time)
  const area: ChartArea = { x: 62, y: 46, width: 520, height: 136, maxX: 30, maxY: 10 }
  return (
    <g>
      <PlainWall tint="#e6dcf2" />
      <Bench x={250} width={690} />
      <Person x={118} y={362} look={4} time={time} mood={0.8} arms="hold" />
      <rect x={98} y={276} width={42} height={64} rx={6} fill={color.ink} transform="translate(0 -14)" />
      <rect x={103} y={268} width={32} height={48} rx={3} fill={LIGHT} />
      <Monitor x={596} y={COUNTER_Y - 2} width={620} height={206}>
        <text x={62} y={32} fontSize={fitSize(w.speed, 24, 300)} fontWeight={700} fill={BLUE}>{w.speed} (MB/s)</text>
        <Under area={area} f={load} from={0} to={s} fill={LIGHT} />
        <path d={`M62 42V182H596`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        <Curve area={area} f={load} from={0} to={30} grow={s / 30} stroke={BLUE} width={6} />
        {[5, 10].map((v) => <text key={v} x={50} y={chartY(area, v) + 8} fontSize={22} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{v}</text>)}
        <circle cx={chartX(area, s)} cy={chartY(area, load(s))} r={9} fill={color.sauce} />
      </Monitor>
    </g>
  )
}

function Used({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const s = netTime(time)
  const used = loaded(s)
  return (
    <g>
      <RowLabel y={418}>{w.speed}</RowLabel>
      <rect x={190} y={392} width={500} height={36} rx={6} fill={color.track} />
      <rect x={190} y={392} width={50 * load(s)} height={36} rx={6} fill={BLUE} />
      <text x={714} y={421} fontSize={30} fontWeight={750} fill={BLUE} direction="ltr">{decimals(load(s), 1, lang)} MB/s</text>
      <RowLabel y={492}>{w.used}</RowLabel>
      <rect x={190} y={458} width={500} height={54} rx={6} fill={color.track} />
      {Array.from({ length: Math.ceil(s / 2) }, (_, i) => {
        const [a, b] = [loaded(i * 2), loaded(Math.min(s, i * 2 + 2))]
        return <rect key={i} x={190 + (a / 160) * 500} y={458} width={((b - a) / 160) * 500} height={54} fill={i % 2 ? '#7fbfe0' : LIGHT} />
      })}
      <text x={714} y={496} fontSize={34} fontWeight={750} fill={color.ink} direction="ltr">{Math.round(used)} MB</text>
    </g>
  )
}

/** What the phone does: hours and milliamperes. The battery holds 4,000 mAh. */
const DAY = [{ kind: 'pause', hours: 2, ma: 100 }, { kind: 'video', hours: 2, ma: 400 }, { kind: 'pause', hours: 1, ma: 100 }, { kind: 'game', hours: 1.5, ma: 900 }] as const
const HOURS = total(DAY.map((d) => d.hours))
const BATTERY = 4000
const spent = (hour: number) => DAY.reduce((sum, d, i) => {
  const start = total(DAY.slice(0, i).map((e) => e.hours))
  return sum + d.ma * clamp(hour - start, 0, d.hours)
}, 0)
const hourAt = (time: number) => clamp((time - at('use2') - 0.4) / 5) * HOURS

function Power({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const hour = hourAt(time)
  const area: ChartArea = { x: 356, y: 78, width: 520, height: 200, maxX: HOURS, maxY: 1000 }
  const left = 1 - spent(hour) / BATTERY
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      <BigBattery x={132} y={352} full={left} text={percent(Math.round(left * 100), lang)} height={262} width={142} />
      <WallSheet x={260} y={16} width={680} height={334} />
      <text x={356} y={56} fontSize={fitSize(w.current, 25, 220)} fontWeight={700} fill="#8a5a00">{w.current} (mA)</text>
      {[400, 900].map((v) => <text key={v} x={344} y={chartY(area, v) + 8} fontSize={22} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{v}</text>)}
      {DAY.map((d, i) => {
        const start = total(DAY.slice(0, i).map((e) => e.hours))
        const done = clamp(hour - start, 0, d.hours)
        const [x, wide] = [chartX(area, start), (d.hours / HOURS) * area.width]
        return (
          <g key={i}>
            {done > 0 && <rect x={x} y={chartY(area, d.ma)} width={(done / HOURS) * area.width} height={(d.ma / 1000) * area.height} fill={color.cheese} stroke="#d9930d" strokeWidth={4} />}
            <text x={x + wide / 2} y={310} fontSize={fitSize(w[d.kind], 23, wide - 6)} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={done > 0 ? 1 : 0.35}>{w[d.kind]}</text>
          </g>
        )
      })}
      <path d={`M${area.x} 66V278H${area.x + area.width + 14}`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  )
}

function Taken({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const hour = hourAt(time)
  const x = (mah: number) => 150 + (mah / BATTERY) * 600
  const left = BATTERY - spent(hour)
  return (
    <g>
      <text x={28} y={470} fontSize={fitSize(w.left, 26, 112)} fontWeight={650} fill={color.ink}>{w.left}</text>
      <rect x={150} y={426} width={600} height={72} rx={8} fill={color.track} stroke={color.ink} strokeWidth={4} />
      <rect x={152} y={428} width={x(left) - 152} height={68} fill={left > BATTERY / 2 ? color.leaf : '#d9930d'} />
      {DAY.map((d, i) => {
        const start = total(DAY.slice(0, i).map((e) => e.hours))
        const [a, b] = [spent(start), spent(Math.min(hour, start + d.hours))]
        return hour > start && (
          <g key={i}>
            <rect x={x(BATTERY - b)} y={428} width={x(b) - x(a)} height={68} fill={color.cheese} stroke="#d9930d" strokeWidth={3} />
            {b - a > 250 && <text x={(x(BATTERY - b) + x(BATTERY - a)) / 2} y={472} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>−{formatNumber(Math.round(b - a), lang)}</text>}
          </g>
        )
      })}
      <text x={772} y={474} fontSize={31} fontWeight={750} fill={color.ink} direction="ltr">{formatNumber(Math.round(left), lang)} mAh</text>
    </g>
  )
}

/** 6 metres a second, 60 pictures a second: a tenth of a metre for each picture. */
const SPEED = 6
const picturesAt = (time: number) => Math.floor(clamp((time - at('use3') - 0.5) / 5) * 60)

function Game({ time, w }: { time: number; w: Words }) {
  const n = picturesAt(time)
  const metres = (n * SPEED) / 60
  const x = 60 + metres * 82
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      <Bench x={60} width={840} />
      <Monitor x={480} y={COUNTER_Y - 2} width={640} height={206}>
        <rect width={640} height={206} rx={4} fill="#2b3566" />
        {[[40, 30], [130, 62], [260, 24], [350, 70], [470, 36], [590, 60]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={2.5} fill="#fff" />)}
        <rect y={160} width={640} height={46} fill="#5fa86f" />
        {[0, 1, 2, 3, 4, 5, 6].map((m) => (
          <g key={m}>
            <path d={`M${60 + m * 82} 160v12`} stroke="#fff" strokeWidth={4} />
            <text x={60 + m * 82} y={196} fontSize={22} fontWeight={700} textAnchor="middle" fill="#fff">{m}</text>
          </g>
        ))}
        {Array.from({ length: n }, (_, i) => <circle key={i} cx={60 + ((i * SPEED) / 60) * 82} cy={118} r={2.6} fill={color.cheese} />)}
        <path d={`M${x - 62} 100h-34M${x - 58} 130h-26`} stroke="#fff" strokeOpacity={n > 6 && n < 60 ? 0.6 : 0} strokeWidth={5} strokeLinecap="round" />
        <g transform={`rotate(-90 ${x} 118)`}><Slice x={x} y={118} size={44} /></g>
        <text x={620} y={36} fontSize={26} fontWeight={700} textAnchor="end" fill="#fff" direction="ltr">{w.speed}: {SPEED} m/s</text>
      </Monitor>
    </g>
  )
}

function Frames({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const n = picturesAt(time)
  return (
    <g>
      <RowLabel y={432}>{w.pictures}</RowLabel>
      {Array.from({ length: 60 }, (_, i) => (
        <rect key={i} x={160 + (i % 30) * 19} y={398 + Math.floor(i / 30) * 26} width={15} height={21} rx={3} fill={i < n ? color.cheese : color.track} stroke={i < n ? '#d9930d' : 'none'} strokeWidth={2} />
      ))}
      <text x={756} y={432} fontSize={32} fontWeight={750} fill={color.ink} direction="ltr">{n} / 60</text>
      <RowLabel y={506}>{w.way}</RowLabel>
      <text x={160} y={508} fontSize={fitSize(`${w.step}: + ${decimals(0.1, 1, lang)} m`, 30, 420)} fontWeight={700} fill="#8a5a00">{w.step}: + {decimals(SPEED / 60, 1, lang)} m</text>
      <Node x={814} y={494} width={150} height={60} size={36} text={`${decimals((n * SPEED) / 60, 1, lang)} m`} fill={BLUE} ink="#fff" />
    </g>
  )
}

/** A walk through the town. The phone turns a tiny bit too far at each step, and adds that up. */
const WALK = 90
const turnAt = (i: number) => 0.32 * Math.sin(i / 9) - 0.1
const walkTo = (error: number) => Array.from({ length: WALK }).reduce<(readonly [number, number])[]>((list, _, i) => {
  const [x, y] = list.at(-1)!
  const angle = turnAt(i) + error * i
  return [...list, [x + Math.cos(angle) * 6.6, y + Math.sin(angle) * 6.6] as const]
}, [[270, 128]])
const REAL = walkTo(0)
const COUNTED = walkTo(0.0075)
const walked = (time: number) => Math.floor(clamp((time - at('drift') - 0.5) / 5.4) * WALK)
const trail = (points: readonly (readonly [number, number])[], n: number) => points.slice(0, n + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

function Drift({ time, w }: { time: number; w: Words }) {
  const n = walked(time)
  const [a, b] = [REAL[n]!, COUNTED[n]!]
  return (
    <g>
      <TownGround />
      <MapHouse x={222} y={124} size={1.25} />
      <path d={trail(REAL, n)} stroke={color.leaf} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={trail(COUNTED, n)} stroke={color.sauce} strokeWidth={7} strokeDasharray="4 13" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {n > 30 && <path d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} stroke={color.ink} strokeWidth={4} strokeDasharray="7 7" />}
      <circle cx={a[0]} cy={a[1]} r={15} fill={color.leaf} stroke="#fff" strokeWidth={5} />
      <circle cx={b[0]} cy={b[1]} r={15} fill={color.sauce} stroke="#fff" strokeWidth={5} />
      <Plate x={a[0] - 20} y={a[1] - 50} size={24} text={w.real} fill={color.leaf} opacity={ramp(n, 58, 14)} />
      <Plate x={b[0] - 160} y={b[1] + 26} size={24} text={w.counted} fill={color.sauce} opacity={ramp(n, 58, 14)} />
    </g>
  )
}

/** Ten steps of the way are about 7 metres. */
const wrongBy = (n: number) => (Math.hypot(REAL[n]![0] - COUNTED[n]![0], REAL[n]![1] - COUNTED[n]![1]) / 6.6) * 0.7

function Error({ time, w }: { time: number; w: Words }) {
  const n = walked(time)
  const most = wrongBy(WALK)
  return (
    <g>
      <RowLabel y={456}>{w.off}</RowLabel>
      {[15, 30, 45, 60, 75, 90].map((step, i) => {
        const value = wrongBy(step)
        const high = (value / most) * 88
        return (
          <g key={step} opacity={n >= step ? 1 : 0.12}>
            <rect x={206 + i * 122} y={496 - Math.max(3, high)} width={74} height={Math.max(3, high)} rx={3} fill={color.sauce} />
            <text x={243 + i * 122} y={488 - Math.max(3, high)} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink} direction="ltr">{Math.round(value)} m</text>
            <text x={243 + i * 122} y={524} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{step}</text>
          </g>
        )
      })}
      <text x={28} y={524} fontSize={fitSize(w.steps, 23, 140)} fontWeight={650} fill={color.inkSoft}>{w.steps}</text>
    </g>
  )
}

/** All twelve slices next to each other: one long bar. */
function Row({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const parts = sliced(12)
  const x = (litres: number) => 60 + (litres / 36) * 700
  const shown = clamp((time - at('recap') - 0.3) / 0.32, 0, 12)
  return (
    <g>
      {parts.map((part, i) => {
        const from = total(parts.slice(0, i))
        const seen = clamp(shown - i)
        return seen > 0 && part > 0 && (
          <g key={i}>
            <rect x={x(from)} y={418 - (1 - seen) * 24} width={x(part) - 60} height={74} fill={i % 2 ? '#7fbfe0' : LIGHT} stroke={BLUE} strokeWidth={3} opacity={seen} />
            <text x={x(from + part / 2)} y={464} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={seen}>{part >= 2.7 ? decimals(part, 1, lang) : ''}</text>
          </g>
        )
      })}
      <path d={`M${x(36)} 402V508`} stroke={color.sauce} strokeWidth={5} strokeDasharray="11 8" strokeLinecap="round" />
      <text x={784} y={468} fontSize={fitSize(`≈ 36 ${w.litres}`, 34, 164)} fontWeight={750} fill={color.sauce} direction="ltr">≈ 36 {w.litres}</text>
    </g>
  )
}
