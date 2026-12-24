import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Scooter } from '../../../shop/AlgorithmParts'
import { Board, RowLabel } from '../../../shop/Board'
import { Curve, decimals, Dial, Term, WallSheet } from '../../../shop/ChanceParts'
import { chartX, chartY, type ChartArea } from '../../../shop/Charts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { OvenKnob } from '../../../shop/Machine'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Bell, Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']

/** Metres after t seconds. */
const way = (t: number) => t * t
/** The average speed from second 3 on. */
const pace = (piece: number) => (way(3 + piece) - way(3)) / piece
/** The derivative of t². */
const speed = (t: number) => 2 * t

const roadX = (metres: number) => 70 + metres * 50

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  return (
    <>
      {time < at('half') ? <Ride time={time} w={w} lang={lang} />
        : time < at('slope') ? <Paper time={time} w={w} lang={lang} />
        : time < at('write') ? <Lenses time={time} />
        : time < at('use1') ? <Paper time={time} w={w} lang={lang} />
        : time < at('use2') ? <Alarm time={time} w={w} />
        : time < at('use3') ? <Game time={time} />
        : time < at('jump') ? <Knobs time={time} w={w} />
        : time < at('recap') ? <Rough time={time} w={w} />
        : <Now time={time} />}
      <Board>
        {time < at('half') ? <WayChart time={time} w={w} />
          : time < at('name') ? <Pieces time={time} w={w} lang={lang} />
          : time < at('slope') ? <EveryMoment time={time} w={w} />
          : time < at('write') ? <Wedges time={time} w={w} />
          : time < at('use1') ? <Formula time={time} w={w} />
          : time < at('use2') ? <Limits time={time} w={w} />
          : time < at('use3') ? <Three time={time} w={w} />
          : time < at('jump') ? <Loss time={time} w={w} />
          : time < at('recap') ? <Slopes time={time} w={w} />
          : <EveryMoment time={time} w={w} still />}
      </Board>
      <Cut time={time} at={[at('half'), at('slope'), at('write'), at('use1'), at('use2'), at('use3'), at('jump'), at('recap')]} />
    </>
  )
}

/** Four seconds on the road. All places are the real t². */
const rideTime = (time: number) => clamp((time - at('open') - 0.6) / 1.15, 0, 4)

function Ride({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const t = time < at('one') ? rideTime(time) : 4
  const one = ramp(time, at('one') + 0.4)
  const but = time >= at('but')
  return (
    <g>
      <Street />
      {[1, 2, 3, 4].map((s) => (
        <g key={s} opacity={t >= s ? 1 : 0.25}>
          <path d={`M${roadX(way(s)) + 44} 328V238`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
          <rect x={roadX(way(s)) + 18} y={204} width={52} height={38} rx={6} fill={s === 3 ? color.sauce : color.ink} />
          <text x={roadX(way(s)) + 44} y={232} fontSize={26} fontWeight={750} textAnchor="middle" fill="#fff">{s}</text>
        </g>
      ))}
      <g opacity={0.5 * one}><Scooter x={roadX(9)} y={352} time={0} /></g>
      <Scooter x={roadX(way(t))} y={352} time={time} moving={time < at('one') && t > 0 && t < 4} />
      <Plate x={92} y={128} size={30} text={`${decimals(t, 1, lang)} s`} />
      <Bubble x={roadX(9) + 44} y={194} text={w.howFast} size={25} opacity={ramp(time, at('open') + 4.6) * (1 - ramp(time, at('one') - 0.3, 0.3))} />
      <g opacity={one}>
        <Arrow from={[roadX(9) + 48, 168]} to={[roadX(16) + 40, 168]} grow={ramp(time, at('one') + 0.8, 0.8)} stroke={color.sauce} width={6} />
        <path d={`M${roadX(9) + 44} 152v32M${roadX(16) + 44} 152v32`} stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />
        <Plate x={roadX(12.5) + 44} y={128} size={30} text="7 m" fill={color.sauce} opacity={ramp(time, at('one') + 1.8)} />
      </g>
      {but && [3, 3.5, 4].map((s, i) => (
        <g key={s} opacity={ramp(time, at('but') + 0.5 + i * 0.8, 0.4)}>
          <path d={`M${[578, 650, 730][i]} 272H${[578, 650, 730][i]! + speed(s) * 7}`} stroke={color.leaf} strokeWidth={9} />
          <path d={`M0-12L18 0L0 12Z`} fill={color.leaf} transform={`translate(${[578, 650, 730][i]! + speed(s) * 7 - 2} 272)`} />
        </g>
      ))}
    </g>
  )
}

const SMALL: ChartArea = { x: 96, y: 390, width: 380, height: 108, maxX: 4, maxY: 16 }

function WayChart({ time, w }: { time: number; w: Words }) {
  const t = time < at('one') ? rideTime(time) : 4
  const seen = (d: number) => ramp(time, at('one') + d, 0.4)
  const points = time >= at('one')
  return (
    <g>
      <path d={`M${SMALL.x} 384V498H${SMALL.x + SMALL.width + 10}`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      {[1, 2, 3, 4].map((s) => <text key={s} x={chartX(SMALL, s)} y={524} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{s}</text>)}
      <text x={SMALL.x + SMALL.width + 24} y={524} fontSize={fitSize(w.seconds, 22, 130)} fill={color.inkSoft} fontWeight={650}>{w.seconds}</text>
      <text x={86} y={406} fontSize={22} fontWeight={650} textAnchor="end" fill={color.inkSoft}>16</text>
      <text x={86} y={chartY(SMALL, 9) + 8} fontSize={22} fontWeight={650} textAnchor="end" fill={color.inkSoft}>9</text>
      <Curve area={SMALL} f={way} from={0} to={4} grow={t / 4} />
      {points && <path d={`M${chartX(SMALL, 3)} ${chartY(SMALL, 9)}L${chartX(SMALL, 4)} ${chartY(SMALL, 16)}`} stroke={color.sauce} strokeWidth={5} opacity={seen(3)} />}
      {[3, 4].map((s) => t >= s && <circle key={s} cx={chartX(SMALL, s)} cy={chartY(SMALL, way(s))} r={8} fill={color.sauce} />)}
      {!points && <text x={760} y={476} fontSize={84} fontWeight={750} textAnchor="middle" fill={color.muted} opacity={ramp(time, at('open') + 4.6)}>?</text>}
      {points && (
        <g direction="ltr">
          <text x={620} y={424} fontSize={32} fontWeight={700} fill={color.ink} opacity={seen(2)}>16 m − 9 m = 7 m</text>
          <Node x={704} y={474} width={170} height={60} size={36} text="7 m/s" fill={color.sauce} ink="#fff" opacity={seen(3.4)} />
          <text x={804} y={483} fontSize={fitSize(w.average, 25, 146)} fontWeight={650} fill={color.sauce} opacity={ramp(time, at('but') + 2.6)}>{w.average}</text>
        </g>
      )}
    </g>
  )
}

const BIG: ChartArea = { x: 330, y: 44, width: 560, height: 248, minX: 1, maxX: 4.2, minY: 0, maxY: 17.7 }
const line = (slope: number) => (t: number) => 9 + slope * (t - 3)

/** The curve around second 3. The second point comes closer and closer. */
function Paper({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const named = time >= at('name')
  const writing = time >= at('write')
  const piece = writing ? mix(1, 0.4, ramp(time, at('write') + 1.2, 3)) : named ? 0.001
    : time >= at('tiny') + 2.6 ? mix(0.1, 0.01, ramp(time, at('tiny') + 2.6, 0.9))
    : time >= at('tiny') ? mix(0.5, 0.1, ramp(time, at('tiny') + 0.3, 0.9))
    : mix(1, 0.5, ramp(time, at('half') + 1.2, 1.2))
  const slope = named ? speed(3) : pace(piece)
  const [x0, y0] = [chartX(BIG, 3), chartY(BIG, 9)]
  const [x1, y1] = [chartX(BIG, 3 + piece), chartY(BIG, way(3 + piece))]
  const legs = writing ? 1 : named ? 0 : ramp(time, at('half') + 0.4)
  const reach = Math.min(1.2, (17.7 - 9) / slope)
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      <WallSheet x={250} y={16} width={690} height={336} />
      <Dial x={124} y={86} r={66} value={slope} max={8} marks={[0, 2, 4, 6, 8]} unit="m/s" />
      <Person x={124} y={364} look={OWNER} time={time} mood={0.7} arms="down" scale={0.9} />
      <path d={`M${BIG.x} 34V${BIG.y + BIG.height}H${BIG.x + BIG.width + 14}`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      {[2, 3, 3.5, 4].map((s) => (
        <g key={s}>
          <path d={`M${chartX(BIG, s)} ${BIG.y + BIG.height}v8`} stroke={color.ink} strokeWidth={4} />
          <text x={chartX(BIG, s)} y={BIG.y + BIG.height + 32} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{formatNumber(s, lang)}</text>
        </g>
      ))}
      <text x={BIG.x} y={BIG.y + BIG.height + 32} fontSize={fitSize(w.seconds, 23, 120)} fontWeight={650} fill={color.inkSoft}>{w.seconds}</text>
      <text x={BIG.x + 14} y={52} fontSize={fitSize(w.metres, 23, 120)} fontWeight={650} fill={color.inkSoft}>{w.metres}</text>
      <Curve area={BIG} f={way} from={1} to={4.2} width={8} />
      <Curve area={BIG} f={line(slope)} from={1.7} to={3 + reach} stroke={color.sauce} width={5} dashed={!named} />
      {legs > 0 && (
        <g opacity={legs}>
          <path d={`M${x0} ${y0}H${x1}V${y1}`} stroke={writing ? '#4b6cb0' : '#d9930d'} strokeWidth={6} fill="none" strokeLinejoin="round" />
          {writing && <path d={`M${x1} ${y0}V${y1}`} stroke={color.leaf} strokeWidth={8} />}
          {writing && (
            <g fontSize={34} fontWeight={750} textAnchor="middle">
              <text x={(x0 + x1) / 2} y={y0 + 36} fill="#4b6cb0">dx</text>
              <text x={x1 + 34} y={(y0 + y1) / 2 + 12} fill={color.leaf}>dy</text>
            </g>
          )}
          <circle cx={x1} cy={y1} r={9} fill="#d9930d" stroke="#fffefa" strokeWidth={2} />
        </g>
      )}
      <circle cx={x0} cy={y0} r={11} fill={color.sauce} stroke="#fffefa" strokeWidth={3} />
      <Plate x={520} y={110} size={36} text="Derivative" opacity={during(script, time, 'name', 'slope')} />
    </g>
  )
}

const PIECES = [1, 0.5, 0.1, 0.01] as const

/** The shorter the piece, the closer the number comes to 6. */
function Pieces({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const starts = [at('half') - 1, at('half') + 2.4, at('tiny') + 1.2, at('tiny') + 3.4]
  return (
    <g>
      <RowLabel y={418}>{w.piece}</RowLabel>
      <RowLabel y={492}>{w.speed}</RowLabel>
      {PIECES.map((piece, i) => (
        <g key={piece} opacity={ramp(time, starts[i]!, 0.4)}>
          <text x={208 + i * 158} y={418} fontSize={29} fontWeight={650} textAnchor="middle" fill={color.ink} direction="ltr">{formatNumber(piece, lang)} s</text>
          <Node x={208 + i * 158} y={483} width={106} height={60} size={36} text={formatNumber(Math.round(pace(piece) * 100) / 100, lang)} fill="#fff3cf" stroke="#d9930d" />
          <Arrow from={[268 + i * 158, 483]} to={[302 + i * 158, 483]} stroke={color.muted} opacity={i === 3 ? ramp(time, at('tiny') + 4.2) : 1} />
        </g>
      ))}
      <Node x={862} y={472} width={128} height={86} size={62} text="6" fill={color.sauce} ink="#fff" opacity={ramp(time, at('tiny') + 4.3)} />
    </g>
  )
}

/** The speed at every moment, as an arrow of the right length. */
function EveryMoment({ time, w, still = false }: { time: number; w: Words; still?: boolean }) {
  return (
    <g>
      <RowLabel y={414}>{w.seconds}</RowLabel>
      <RowLabel y={474}>{w.speed}</RowLabel>
      <text x={28} y={504} fontSize={22} fill={color.inkSoft} fontWeight={650} direction="ltr">m/s</text>
      {[1, 2, 3, 4].map((s, i) => {
        const seen = still ? 1 : ramp(time, at('name') + 0.6 + i * 0.8, 0.5)
        const length = speed(s) * 15
        const x = 176 + [0, 154, 344, 566][i]!
        return (
          <g key={s} opacity={seen}>
            <text x={x + 8} y={414} fontSize={27} fontWeight={700} fill={s === 3 ? color.sauce : color.ink}>{s}</text>
            <path d={`M${x} 466H${x + length * seen}`} stroke={s === 3 ? color.sauce : color.leaf} strokeWidth={14} />
            <path d="M0-20L28 0L0 20Z" fill={s === 3 ? color.sauce : color.leaf} transform={`translate(${x + length * seen - 2} 466)`} />
            <text x={x + 8} y={516} fontSize={34} fontWeight={750} fill={s === 3 ? color.sauce : color.leaf}>{speed(s)}</text>
          </g>
        )
      })}
    </g>
  )
}

const LENSES = [{ span: 6, zoom: 1 }, { span: 1.5, zoom: 4 }, { span: 0.3, zoom: 20 }] as const

/** The same curve through three lenses, each with the real piece of it. */
function Lenses({ time }: { time: number }) {
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      {LENSES.map(({ span, zoom }, i) => {
        const [x, y, r] = [170 + i * 310, 180, 126]
        const area: ChartArea = { x: x - r, y: y - r, width: r * 2, height: r * 2, minX: 3 - span / 2, maxX: 3 + span / 2, minY: 9 - span * 3.6, maxY: 9 + span * 3.6 }
        const seen = ramp(time, at('slope') + 0.3 + i * 1.5, 0.6)
        return (
          <g key={zoom} opacity={seen}>
            <circle cx={x + 3} cy={y + 6} r={r + 9} fill="#0d231e" opacity={0.2} />
            <clipPath id={`derivative-lens-${i}`}><circle cx={x} cy={y} r={r} /></clipPath>
            <g clipPath={`url(#derivative-lens-${i})`}>
              <circle cx={x} cy={y} r={r} fill="#fffefa" />
              <Curve area={area} f={way} from={3 - span / 2} to={3 + span / 2} width={9} />
              <Curve area={area} f={line(6)} from={3 - span / 2} to={3 + span / 2} width={4} stroke={color.sauce} dashed opacity={ramp(time, at('slope') + 0.8 + i * 1.5, 0.5)} />
              <circle cx={x} cy={y} r={11} fill={color.sauce} stroke="#fffefa" strokeWidth={3} />
            </g>
            <circle cx={x} cy={y} r={r + 4} fill="none" stroke={color.ink} strokeWidth={10} />
            <Plate x={x + 76} y={318} size={27} text={`× ${zoom}`} />
            {i < 2 && <Arrow from={[x + 142, y]} to={[x + 168, y]} width={6} opacity={ramp(time, at('slope') + 1.4 + i * 1.5, 0.4)} />}
          </g>
        )
      })}
    </g>
  )
}

/** Steep means fast. One second to the side, and the real metres up. */
function Wedges({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <RowLabel y={462}>{w.slope}</RowLabel>
      {[1, 2, 3].map((s, i) => {
        const x = 190 + i * 262
        const high = speed(s) * 21
        return (
          <g key={s} opacity={ramp(time, at('slope') + 0.6 + i * 1.2, 0.5)}>
            <path d={`M${x} 518H${x + 60}V${518 - high}Z`} fill={s === 3 ? '#fbe3df' : '#d6ebe0'} stroke={s === 3 ? color.sauce : color.leaf} strokeWidth={4} strokeLinejoin="round" />
            <text x={x + 82} y={482} fontSize={40} fontWeight={750} fill={s === 3 ? color.sauce : color.leaf} direction="ltr">{speed(s)}</text>
            <text x={x + 82} y={514} fontSize={23} fontWeight={650} fill={color.inkSoft} direction="ltr">m/s</text>
          </g>
        )
      })}
    </g>
  )
}

function Formula({ time, w }: { time: number; w: Words }) {
  const show = (d: number) => ramp(time, at('write') + d, 0.5)
  return (
    <g direction="ltr">
      <text x={200} y={432} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={show(2)}>dy</text>
      <path d="M156 450H244" stroke={color.ink} strokeWidth={5} strokeLinecap="round" opacity={show(1)} />
      <text x={200} y={500} fontSize={50} fontWeight={750} textAnchor="middle" fill="#4b6cb0" opacity={show(3.6)}>dx</text>
      <g opacity={show(2)}>
        <path d="M262 418H300" stroke={color.leaf} strokeWidth={3} />
        <text x={312} y={426} fontSize={fitSize(w.way, 26, 270)} fontWeight={650} fill={color.leaf}>{w.way}</text>
      </g>
      <g opacity={show(3.6)}>
        <path d="M262 488H300" stroke="#4b6cb0" strokeWidth={3} />
        <text x={312} y={496} fontSize={fitSize(w.time, 26, 270)} fontWeight={650} fill="#4b6cb0">{w.time}</text>
      </g>
      <Term x={630} y={466} size={50} text="=" opacity={show(4.6)} />
      <Term x={786} y={460} size={50} text="6 m/s" tone={color.sauce} note={w.here} width={270} opacity={show(4.6)} />
    </g>
  )
}

/** Errors stay at 2 a minute, and then they grow like a square. */
const errors = (t: number) => 2 + (t > 5 ? (t - 5) ** 2 : 0)
const growth = (t: number) => (t > 5 ? 2 * (t - 5) : 0)
const TOO_FAST = 5
const RINGS = 5 + TOO_FAST / 2
const ERRORS: ChartArea = { x: 60, y: 24, width: 470, height: 176, maxX: 12, maxY: 44 }
const errorTime = (time: number) => clamp((time - at('use1') - 0.4) * 2.1, 0, 8)

function Alarm({ time, w }: { time: number; w: Words }) {
  const t = errorTime(time)
  const rings = t >= RINGS
  const slopeLine = (x: number) => errors(t) + growth(t) * (x - t)
  const end = Math.min(12, t + (44 - errors(t)) / Math.max(1, growth(t)))
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      <Bench x={30} width={900} />
      <Monitor x={360} y={COUNTER_Y - 2} width={560} height={204}>
        <path d={`M${ERRORS.x} 16V200H545`} stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M${ERRORS.x} ${chartY(ERRORS, 40)}H545`} stroke={color.inkSoft} strokeWidth={4} strokeDasharray="12 10" />
        <text x={76} y={chartY(ERRORS, 40) + 29} fontSize={fitSize(w.old, 22, 190)} fontWeight={650} fill={color.inkSoft}>{w.old}: 40</text>
        <Curve area={ERRORS} f={errors} from={0} to={12} grow={t / 12} stroke={color.counter} width={7} />
        {rings && <Curve area={ERRORS} f={slopeLine} from={t - 1.4} to={end} stroke={color.sauce} width={5} dashed />}
        {t > 0 && <circle cx={chartX(ERRORS, t)} cy={chartY(ERRORS, errors(t))} r={9} fill={color.sauce} />}
        <text x={76} y={150} fontSize={fitSize(w.errors, 22, 150)} fontWeight={700} fill={color.counter}>{w.errors}</text>
      </Monitor>
      <Bell x={806} y={COUNTER_Y - 6} time={time} ring={rings ? 1 : 0} scale={1.5} />
      <Bubble x={806} y={160} shift={-10} text={w.rings} size={26} opacity={ramp(time, at('use1') + 0.4 + RINGS / 2.1)} />
    </g>
  )
}

function Limits({ time, w }: { time: number; w: Words }) {
  const t = errorTime(time)
  const rows = [[w.errors, errors(t), 40, 50], [w.slope, growth(t), TOO_FAST, 7]] as const
  return (
    <g>
      {rows.map(([name, value, limit, max], i) => {
        const over = value >= limit
        const x = (v: number) => 180 + (v / max) * 520
        return (
          <g key={i}>
            <RowLabel y={424 + i * 74}>{name}</RowLabel>
            <rect x={180} y={394 + i * 74} width={520} height={44} rx={6} fill={color.track} />
            <rect x={180} y={394 + i * 74} width={x(value) - 180} height={44} rx={6} fill={over ? color.sauce : color.counter} />
            <path d={`M${x(limit)} ${386 + i * 74}v60`} stroke={color.ink} strokeWidth={5} strokeDasharray="9 7" />
            <text x={724} y={426 + i * 74} fontSize={fitSize(fill(w.perMinute, { n: 6 }), 30, 220)} fontWeight={750} fill={over ? color.sauce : color.ink}>{i ? fill(w.perMinute, { n: Math.round(value) }) : Math.round(value)}</text>
          </g>
        )
      })}
    </g>
  )
}

/** One round of the game: pressed down for four seconds. */
const gameTime = (time: number) => clamp((time - at('use2') - 0.5) / 5.4) * 4

function Game({ time }: { time: number }) {
  const t = gameTime(time)
  const x = 90 + way(t) * 26
  const pressed = t > 0 && t < 4
  return (
    <g>
      <PlainWall tint="#e6dcf2" />
      <Bench x={30} width={900} />
      <Monitor x={400} y={COUNTER_Y - 2} width={620} height={206}>
        <rect width={620} height={206} rx={4} fill="#8fd0ea" />
        <path d="M0 150L70 96L140 140L230 70L330 146L420 88L520 144L620 92V206H0Z" fill="#6fb77e" />
        <rect y={156} width={620} height={50} fill="#4a4a5a" />
        <path d="M0 182H620" stroke="#ffd66b" strokeWidth={5} strokeDasharray="26 20" />
        <path d="M560 60V158" stroke="#fff" strokeWidth={5} />
        <path d="M560 60h44v30h-44Z" fill={color.sauce} />
        {Array.from({ length: Math.ceil(t / 0.5) }, (_, i) => <circle key={i} cx={90 + way(i * 0.5) * 26} cy={150} r={5} fill="#fff" />)}
        <Scooter x={x} y={176} time={time} moving={pressed} size={0.95} />
      </Monitor>
      <g transform="translate(822 196)">
        <path d="M-66-26Q-66-50-40-50H40Q66-50 66-26L74 34Q74 56 54 50L30 26H-30L-54 50Q-74 56-74 34Z" fill={color.ink} />
        <path d="M-50-16h12v-12h12v12h12v12h-12v12h-12v-12h-12Z" fill="#8aa0a4" />
        <circle cx={36} cy={pressed ? -9 : -12} r={17} fill={pressed ? '#ff8f70' : color.sauce} />
        {pressed && <circle cx={36} cy={-9} r={26} fill="none" stroke={color.cheese} strokeWidth={5} />}
      </g>
    </g>
  )
}

/** Three charts of the same moment. Each one is the slope of the one before. */
function Three({ time, w }: { time: number; w: Words }) {
  const t = gameTime(time)
  const charts = [
    { name: w.place, f: way, maxY: 16, tone: color.counter },
    { name: w.speed, f: speed, maxY: 8, tone: '#d9930d' },
    { name: w.gas, f: () => 2, maxY: 4, tone: '#8a5aa8' },
  ]
  return (
    <g>
      {charts.map(({ name, f, maxY, tone }, i) => {
        const area: ChartArea = { x: 44 + i * 320, y: 416, width: 220, height: 104, maxX: 4, maxY }
        return (
          <g key={i} opacity={ramp(time, at('use2') + 0.2 + i * 1.6, 0.5)}>
            <text x={area.x} y={402} fontSize={fitSize(name, 25, 240)} fontWeight={700} fill={tone}>{name}</text>
            <path d={`M${area.x} 412V520H${area.x + 226}`} stroke={color.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
            <Curve area={area} f={f} from={0} to={4} grow={t / 4} stroke={tone} />
            <circle cx={chartX(area, t)} cy={chartY(area, f(t))} r={8} fill={tone} />
            {i < 2 && (
              <g>
                <Arrow from={[area.x + 240, 470]} to={[area.x + 304, 470]} stroke={color.muted} />
                <text x={area.x + 270} y={452} fontSize={fitSize(w.slope, 22, 84)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.slope}</text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

/** Three knobs. Mistakes = steep × (knob − best)², and each step goes against the slope. */
const KNOBS = [{ start: 1, best: 7, steep: 0.9 }, { start: 9.5, best: 4, steep: 1.2 }, { start: 2, best: 5.5, steep: 1.6 }] as const
const RATE = 0.16
const mistakes = (k: (typeof KNOBS)[number], x: number) => k.steep * (x - k.best) ** 2
const PATHS = KNOBS.map((k) => Array.from({ length: 8 }).reduce<number[]>((list) => [...list, list.at(-1)! - RATE * 2 * k.steep * (list.at(-1)! - k.best)], [k.start]))
const TOTALS = PATHS[0]!.map((_, step) => KNOBS.reduce((sum, k, i) => sum + mistakes(k, PATHS[i]![step]!), 0))
const stepAt = (time: number) => clamp((time - at('use3') - 1.6) / 0.6, 0, 8)

function Knobs({ time, w }: { time: number; w: Words }) {
  const step = stepAt(time)
  const whole = Math.min(7, Math.floor(step))
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      {KNOBS.map((k, i) => {
        const x = step >= 8 ? PATHS[i]![8]! : mix(PATHS[i]![whole]!, PATHS[i]![whole + 1]!, ease(step - whole))
        const area: ChartArea = { x: 58 + i * 306, y: 34, width: 232, height: 128, maxX: 11, maxY: 44 }
        const slope = 2 * k.steep * (x - k.best)
        const reach = 20 / Math.hypot(slope * (128 / 44) / (232 / 11), 1) / (232 / 11) * 3
        return (
          <g key={i}>
            <WallSheet x={34 + i * 306} y={16} width={280} height={336} pins={false} />
            <path d={`M${area.x - 6} 30V166H${area.x + 240}`} stroke={color.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
            <Curve area={area} f={(v) => Math.min(46, mistakes(k, v))} from={Math.max(0, k.best - Math.sqrt(44 / k.steep))} to={Math.min(11, k.best + Math.sqrt(44 / k.steep))} width={6} />
            <Curve area={area} f={(v) => mistakes(k, x) + slope * (v - x)} from={x - reach} to={x + reach} stroke={color.sauce} width={6} steps={1} />
            <circle cx={chartX(area, x)} cy={chartY(area, mistakes(k, x))} r={9} fill={color.sauce} stroke="#fffefa" strokeWidth={2.5} />
            <OvenKnob x={174 + i * 306} y={258} r={40} value={x} max={12} every={4} />
          </g>
        )
      })}
      <Plate x={786} y={60} size={21} text={w.flat} fill={color.leaf} opacity={ramp(time, at('use3') + 5.4)} />
    </g>
  )
}

function Loss({ time, w }: { time: number; w: Words }) {
  const step = stepAt(time)
  return (
    <g>
      <RowLabel y={462}>{w.wrong}</RowLabel>
      <path d="M196 520H930" stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
      {TOTALS.map((total, i) => {
        const high = (total / TOTALS[0]!) * 108
        const seen = clamp(step - i + 1)
        return (
          <g key={i} opacity={seen}>
            <rect x={210 + i * 80} y={518 - Math.max(3, high)} width={58} height={Math.max(3, high)} rx={3} fill={i === 0 ? color.sauce : i < 3 ? '#d9930d' : color.leaf} />
            <text x={239 + i * 80} y={510 - Math.max(3, high)} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{Math.round(total)}</text>
          </g>
        )
      })}
    </g>
  )
}

/** A measured curve: the real one plus a shake that is always the same. */
const calm = (x: number) => 3 + 1.6 * Math.sin(x * 0.55)
const NOISY = Array.from({ length: 25 }, (_, i) => calm(i / 2.4) + (((Math.sin(i * 12.9898) * 43758.5453) % 1) * 0.95))
/** The middle value of up to five neighbors. */
const SMOOTH = NOISY.map((_, i) => {
  const part = NOISY.slice(Math.max(0, i - 3), i + 4)
  return part.reduce((a, b) => a + b, 0) / part.length
})
const ROUGH: ChartArea = { x: 60, y: 60, width: 400, height: 240, maxX: 24, maxY: 6 }
const path = (values: readonly number[]) => values.map((v, i) => `${i ? 'L' : 'M'}${chartX(ROUGH, i)} ${chartY(ROUGH, v)}`).join('')

function Rough({ time, w }: { time: number; w: Words }) {
  const smooth = ramp(time, at('jump') + 1.8, 1)
  const corner = ramp(time, at('jump') + 3.8, 0.6)
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      <WallSheet x={30} y={16} width={460} height={334} />
      <WallSheet x={520} y={16} width={410} height={334} />
      <path d={path(NOISY)} stroke={color.muted} strokeWidth={4} fill="none" strokeLinejoin="round" />
      {NOISY.map((v, i) => <circle key={i} cx={chartX(ROUGH, i)} cy={chartY(ROUGH, v)} r={5} fill={color.inkSoft} />)}
      <path d={path(SMOOTH)} stroke={color.leaf} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - smooth} opacity={smooth > 0 ? 1 : 0} />
      <text x={64} y={334} fontSize={fitSize(w.measured, 24, 180)} fontWeight={700} fill={color.inkSoft}>{w.measured}</text>
      <text x={270} y={334} fontSize={fitSize(w.smooth, 24, 200)} fontWeight={700} fill={color.leaf} opacity={smooth}>{w.smooth}</text>
      <path d="M560 90L725 270L890 90" stroke={color.counter} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="miter" />
      <g opacity={corner} strokeWidth={5} strokeDasharray="13 10" strokeLinecap="round">
        <path d="M725 270L780 330" stroke={color.sauce} />
        <path d="M725 270L670 330" stroke="#4b6cb0" />
        <path d="M640 270H810" stroke="#d9930d" />
      </g>
      <circle cx={725} cy={270} r={12} fill={color.ink} />
      <Plate x={725} y={110} size={25} text={w.corner} opacity={corner} />
    </g>
  )
}

/** How much each value differs from the one before: wild for the measured line, calm for the smooth one. */
function Slopes({ time, w }: { time: number; w: Words }) {
  const bars = (values: readonly number[], y: number, fillTone: string, start: number) => values.slice(1).map((v, i) => {
    const high = (v - values[i]!) * 17
    return <rect key={i} x={210 + i * 29} y={high > 0 ? y - high : y} width={21} height={Math.max(2, Math.abs(high))} fill={fillTone} opacity={ramp(time, start + i * 0.04, 0.3)} />
  })
  return (
    <g>
      <RowLabel y={420}>{w.slope}</RowLabel>
      <text x={28} y={450} fontSize={fitSize(w.measured, 22, 170)} fontWeight={650} fill={color.inkSoft}>{w.measured}</text>
      <text x={28} y={506} fontSize={fitSize(w.smooth, 22, 170)} fontWeight={650} fill={color.leaf} opacity={ramp(time, at('jump') + 1.8)}>{w.smooth}</text>
      {bars(NOISY, 424, color.sauce, at('jump') + 0.3)}
      {bars(SMOOTH, 498, color.leaf, at('jump') + 2)}
      <Mark x={926} y={424} ok={false} r={18} opacity={ramp(time, at('jump') + 1.4)} />
      <Mark x={926} y={498} ok r={18} opacity={ramp(time, at('jump') + 3.2)} />
    </g>
  )
}

function Now({ time }: { time: number }) {
  return (
    <g>
      <Street />
      <path d={`M${roadX(9) - 100} 306h-50M${roadX(9) - 90} 322h-80`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <Scooter x={roadX(9)} y={352} time={time} moving size={1.5} />
      <Dial x={760} y={150} r={100} value={speed(3) + Math.sin(time * 9) * 0.03} max={8} marks={[0, 2, 4, 6, 8]} unit="m/s" />
      <Plate x={250} y={128} size={38} text="Derivative" opacity={ramp(time, at('recap') + 0.2)} />
    </g>
  )
}
