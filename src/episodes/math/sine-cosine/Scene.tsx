import type { Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { NumberDisc } from '../../../shop/AlgorithmParts'
import { Board } from '../../../shop/Board'
import { BLUE, GOLD, nice, plot, radians, RoundPizza, trace, Word, type Point } from '../../../shop/GeometryParts'
import { Arrow, Bubble, Cut, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

const RED = color.sauce
const sin = (degrees: number) => Math.sin(radians(degrees))
const cos = (degrees: number) => Math.cos(radians(degrees))
/** The middle of the pizza in the window, and how far the olive is from it. */
const MIDDLE: Point = [246, 200]
const R = 122
const HERE = 50

/** How far the pizza has turned, in degrees. Counted against the clock, from the right. */
function turned(time: number) {
  if (time < at('rails')) return HERE - 34 * Math.max(0, at('rails') - 0.8 - time)
  if (time < at('two')) return HERE
  if (time < at('wave')) return HERE + 75 * ramp(time, at('two') + 5, 1.4)
  if (time < at('name')) return clamp((time - at('wave') - 0.5) / 4.6) * 360
  if (time < at('half')) return HERE
  if (time < at('use1')) return mix(HERE, 30, ramp(time, at('half') + 0.6, 1.2))
  return clamp((time - at('recap') - 0.3) / 5) * 360
}

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('use1') || time >= at('recap') ? <Window {...part} />
        : time < at('use2') ? <Loading {...part} />
        : time < at('use3') ? <Throw {...part} />
        : time < at('radians') ? <Tone {...part} />
        : <Around {...part} />}
      <Plate x={690} y={52} size={30} text="Sine & cosine" opacity={show('name', 'half')} />
      <Plate x={690} y={25} size={25} text="Sine & cosine" opacity={show('recap')} />
      <Board>
        {time < at('two') ? <Rails {...part} />
          : time < at('wave') ? <Numbers {...part} />
          : time < at('name') ? <Table {...part} />
          : time < at('half') || time >= at('recap') ? <Names {...part} />
          : time < at('use1') ? <Half {...part} />
          : time < at('use2') ? <Dots {...part} />
          : time < at('use3') ? <Speeds {...part} />
          : time < at('radians') ? <Samples {...part} />
          : <Turns {...part} />}
      </Board>
      <Cut time={time} at={[at('wave'), at('name'), at('use1'), at('use2'), at('use3'), at('radians'), at('recap')]} />
    </>
  )
}

/** The dark window of the shop with the turning pizza, the olive and the lamp on its rails. */
function Window({ time, w }: Part) {
  const angle = turned(time)
  const recap = time >= at('recap')
  const [x, y] = MIDDLE
  const spot: Point = [x + cos(angle) * R, y - sin(angle) * R]
  const calm = time < at('two')
  // Before the two numbers are known, the lamp waits in one place.
  const found = ramp(time, at('two') + 4)
  const [lx, ly] = [mix(x - 60, spot[0], found), mix(y - 40, spot[1], found)]
  const lines = time < at('two') ? 0 : time < at('wave') ? ramp(time, at('two') + 1) : 1
  const waves = (time >= at('wave') && time < at('name')) || recap
  const half = time >= at('half') && time < at('use1')
  const named = time >= at('name') && time < at('half')
  return (
    <>
      <rect width={960} height={368} fill="#6d3d2c" />
      <rect width={960} height={368} fill="url(#bricks)" opacity={0.5} />
      <rect x={28} y={10} width={436} height={340} rx={6} fill="#1d2c44" />
      <rect x={18} y={346} width={456} height={16} rx={4} fill="#d8c39a" />
      <path d={`M${x} ${y}V346`} stroke="#5d7378" strokeWidth={14} />
      <path d={`M${x - 52} 346L${x} 318L${x + 52} 346Z`} fill="#5d7378" />
      <RoundPizza x={x} y={y} r={R + 14} turn={-angle} order={0} />
      <circle cx={x} cy={y} r={R} fill="none" stroke="#fff" strokeOpacity={0.65} strokeWidth={3} strokeDasharray="5 9" />
      {/* The rails: one stays at the top, the other one hangs from it. */}
      <g opacity={calm ? 1 : 0.45}>
        <path d="M40 26H452" stroke="#aebfc4" strokeWidth={9} strokeLinecap="round" />
        <path d={`M${lx} 26V338`} stroke="#aebfc4" strokeWidth={7} strokeLinecap="round" />
        <rect x={lx - 16} y={16} width={32} height={20} rx={5} fill="#5d7378" />
      </g>
      {lines > 0 && (
        <g strokeLinecap="round" opacity={lines}>
          <path d={`M${x} ${y}H${x + R + 14}`} stroke="#fff" strokeWidth={3} strokeDasharray="7 8" />
          <path d={`M${x} ${y}L${spot[0]} ${spot[1]}`} stroke="#fff" strokeWidth={5} />
          <path d={`M${x} ${y}H${spot[0]}`} stroke={RED} strokeWidth={11} />
          <path d={`M${spot[0]} ${y}V${spot[1]}`} stroke="#57a9dc" strokeWidth={11} />
          {!waves && (
            <g>
              <path d={`M${x + 38} ${y}A38 38 0 0 0 ${x + cos(angle) * 38} ${y - sin(angle) * 38}`} stroke={color.cheese} strokeWidth={7} fill="none" />
            </g>
          )}
          <circle cx={x} cy={y} r={7} fill="#fff" />
        </g>
      )}
      <circle cx={lx} cy={ly} r={32} fill="#fff3b8" opacity={calm ? 0.35 : 0.4} />
      <circle cx={spot[0]} cy={spot[1]} r={13} fill="#4e7d2c" stroke="#fff" strokeWidth={3} />
      <circle cx={spot[0]} cy={spot[1]} r={4.5} fill="#1d2c1a" />
      <circle cx={lx} cy={ly} r={26} fill="none" stroke={color.ink} strokeWidth={13} />
      <circle cx={lx} cy={ly} r={26} fill="none" stroke="#fff3b8" strokeWidth={8} />
      {time < at('rails') && <Arrow from={[92, 118]} to={[62, 178]} stroke="#fff" width={6} />}
      {!waves && !calm && !half && <Side {...{ time, w, named }} spot={spot} />}
      {half && <HalfHeight time={time} spot={spot} />}
      {calm && (
        <g>
          <Person x={650} y={362} look={OWNER} time={time} facing={-1} arms="point" mood={time < at('rails') ? 0.7 : 0} scale={1.25} />
          <Bubble x={690} y={126} shift={70} text={w.where} size={28} opacity={time < at('rails') ? 0 : ramp(time, at('rails') + 3.4)} />
          <g opacity={time < at('rails') ? 0 : 1} strokeLinecap="round">
            <Arrow from={[lx + 40, 52]} to={[lx + 116, 52]} stroke={color.cheese} width={8} grow={ramp(time, at('rails') + 1)} />
            <Arrow from={[lx - 40, 52]} to={[lx - 106, 52]} stroke={color.cheese} width={8} grow={ramp(time, at('rails') + 1)} />
            <Arrow from={[lx - 48, 250]} to={[lx - 48, 318]} stroke={color.cheese} width={8} grow={ramp(time, at('rails') + 2)} />
            <Arrow from={[lx - 48, 230]} to={[lx - 48, 160]} stroke={color.cheese} width={8} grow={ramp(time, at('rails') + 2)} />
          </g>
        </g>
      )}
      {waves && <Waves time={time} angle={angle} both={recap} />}
    </>
  )
}

/** What the two lines are called, on the wall beside the window. */
function Side({ time, w, named, spot }: { time: number; w: Part['w']; named: boolean; spot: Point }) {
  const from = named ? at('name') + 0.6 : at('two') + 1.4
  const middle = MIDDLE[1]
  return (
    <g>
      <g opacity={ramp(time, from)}>
        <path d={`M${spot[0] + 14} ${(middle + spot[1]) / 2}H560`} stroke="#bfe3f7" strokeWidth={3} strokeDasharray="5 7" />
        <Node x={670} y={(middle + spot[1]) / 2} width={220} height={72} size={named ? 42 : 34} text={named ? 'sin' : w.high} fill="#bfe3f7" stroke={BLUE} />
      </g>
      <g opacity={ramp(time, from + (named ? 1.8 : 0.9))}>
        <path d={`M${(MIDDLE[0] + spot[0]) / 2} ${middle + 10}V276H560`} stroke="#ffc2b8" strokeWidth={3} strokeDasharray="5 7" fill="none" />
        <Node x={670} y={276} width={220} height={72} size={named ? 42 : 34} text={named ? 'cos' : w.side} fill="#ffd9d2" stroke={RED} />
      </g>
    </g>
  )
}

/** A measure for the height, with a half in the middle. */
function HalfHeight({ time, spot }: { time: number; spot: Point }) {
  const [, y] = MIDDLE
  const left = 560
  return (
    <g opacity={ramp(time, at('half') + 0.8)}>
      <path d={`M${spot[0] + 30} ${spot[1]}H${left}M${MIDDLE[0]} ${y - R}H${left}M${spot[0] + 8} ${y}H${left}`} stroke="#fff" strokeOpacity={0.8} strokeWidth={3} strokeDasharray="6 8" />
      <rect x={left} y={y - R} width={34} height={R} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
      <rect x={left} y={spot[1]} width={34} height={y - spot[1]} fill="#57a9dc" stroke={color.ink} strokeWidth={4} />
      {[['1', y - R], ['½', y - R / 2], ['0', y]].map(([text, ty]) => (
        <Node key={text} x={left + 82} y={Number(ty)} width={64} height={48} size={32} text={String(text)} fill={text === '½' ? color.cheese : '#fffdf6'} />
      ))}
      <Node x={800} y={y - R / 2} width={170} height={86} size={52} text="30°" fill={color.ink} ink={color.cheese} />
    </g>
  )
}

/** The height of the olive for every moment, unrolled to the right. */
function Waves({ time, angle, both }: { time: number; angle: number; both: boolean }) {
  const [, y] = MIDDLE
  const [left, wide] = [508, 400]
  const place = (degrees: number, f: (d: number) => number): Point => [left + (degrees / 360) * wide, y - f(degrees) * R]
  const line = (f: (d: number) => number) => trace(plot((d) => f(d), 0, Math.max(1, angle), 90).map(([d]) => place(d, f)))
  const [hx, hy] = place(angle, sin)
  const top = y - sin(angle) * R
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <rect x={left - 24} y={52} width={wide + 60} height={304} rx={6} fill="#fffdf6" />
      <path d={`M${left} ${y}H${left + wide + 14}M${left} ${y - R - 6}V${y + R + 6}`} stroke={color.ink} strokeWidth={4} />
      <g stroke={color.muted} strokeWidth={2.5} strokeDasharray="4 7">{[90, 180, 270, 360].map((d) => <path key={d} d={`M${place(d, sin)[0]} ${y - R}V${y + R}`} />)}</g>
      <path d={`M${MIDDLE[0] + cos(angle) * R + 30} ${top}H${hx}`} stroke="#57a9dc" strokeWidth={4} strokeDasharray="5 8" />
      {both && <path d={line(cos)} stroke={RED} strokeWidth={8} strokeDasharray="16 9" />}
      <path d={line(sin)} stroke={BLUE} strokeWidth={9} />
      <path d={`M${hx} ${y}V${hy}`} stroke={BLUE} strokeOpacity={0.45} strokeWidth={6} />
      <circle cx={hx} cy={hy} r={11} fill="#4e7d2c" stroke="#fff" strokeWidth={3} />
      {!both && [90, 180, 270, 360].map((d) => <text key={d} x={place(d, sin)[0] - (d === 360 ? 6 : 0)} y={y + R + 27} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={clamp((angle - d + 30) / 30)}>{d}°</text>)}
      {both && time > 0 && (
        <g fontSize={32} fontWeight={750} textAnchor="middle">
          <text x={place(90, sin)[0]} y={y - R + 40} fill={BLUE} opacity={clamp((angle - 90) / 30)}>sin</text>
          <text x={place(180, cos)[0]} y={y + R - 16} fill={RED} opacity={clamp((angle - 180) / 30)}>cos</text>
        </g>
      )}
    </g>
  )
}

function LampRing({ x, y, r = 30 }: { x: number; y: number; r?: number }) {
  return <g><circle cx={x} cy={y} r={r + 7} fill={color.cheese} opacity={0.35} /><circle cx={x} cy={y} r={r} fill="none" stroke={GOLD} strokeWidth={9} /></g>
}
/** What the lamp can do, and what we do not know yet. */
function Rails({ time, w }: Part) {
  const rails = time >= at('rails')
  const seen = (d: number) => ramp(time, at('rails') + d)
  if (!rails) {
    return (
      <g>
        <LampRing x={330} y={454} />
        <Arrow from={[388, 454]} to={[526, 454]} grow={ramp(time, at('open') + 2)} width={6} />
        <g opacity={ramp(time, at('open') + 3)}><circle cx={590} cy={454} r={34} fill="#4e7d2c" stroke={color.ink} strokeWidth={4} /><circle cx={590} cy={454} r={12} fill="#1d2c1a" /></g>
      </g>
    )
  }
  return (
    <g>
      <LampRing x={110} y={454} />
      {[[w.sideways, RED, 1], [w.up, BLUE, 2.2]].map(([text, fill, d], i) => (
        <g key={i} opacity={seen(Number(d))}>
          {i === 0
            ? <g><Arrow from={[300, 454]} to={[366, 454]} stroke={RED} width={7} /><Arrow from={[280, 454]} to={[214, 454]} stroke={RED} width={7} /></g>
            : <g><Arrow from={[640, 446]} to={[640, 396]} stroke={BLUE} width={7} /><Arrow from={[640, 462]} to={[640, 514]} stroke={BLUE} width={7} /></g>}
          <Word x={i ? 736 : 290} y={i ? 512 : 512} text={String(text)} size={28} room={160} anchor="middle" fill={String(fill)} />
          <Node x={i ? 740 : 446} y={444} width={86} height={72} size={48} text="?" fill={color.cheese} />
        </g>
      ))}
    </g>
  )
}

function Numbers({ time, w, lang }: Part) {
  const angle = turned(time)
  const seen = (d: number) => ramp(time, at('two') + d)
  return (
    <g>
      <Node x={150} y={438} width={190} height={82} size={50} text={`${Math.round(angle)}°`} fill={color.ink} ink={color.cheese} />
      <Word x={150} y={514} text={w.angle} size={27} room={200} anchor="middle" />
      <Arrow from={[268, 438]} to={[352, 438]} width={6} opacity={seen(1.4)} />
      {[[w.side, cos(angle), RED], [w.high, sin(angle), BLUE]].map(([text, value, fill], i) => (
        <g key={i} opacity={seen(2.3 - i * 0.9)}>
          <text x={500 + i * 270} y={456} fontSize={56} fontWeight={750} textAnchor="middle" fill={String(fill)}>{nice(Number(value), lang, 2)}</text>
          <Word x={500 + i * 270} y={514} text={String(text)} size={28} room={240} anchor="middle" fill={String(fill)} />
        </g>
      ))}
    </g>
  )
}

const STEPS = [0, 30, 90, 180, 270, 360]
function Table({ time, w, lang }: Part) {
  const angle = turned(time)
  return (
    <g>
      <Word x={28} y={426} text={w.angle} size={27} room={130} />
      <Word x={28} y={504} text={w.high} size={27} room={130} fill={BLUE} />
      {STEPS.map((d, i) => {
        const seen = clamp((angle - d + 12) / 12)
        return (
          <g key={d}>
            <Node x={234 + i * 129} y={416} width={116} height={58} size={33} text={`${d}°`} fill={color.track} />
            <Node x={234 + i * 129} y={494} width={116} height={58} size={33} text={nice(sin(d), lang)} fill="#dcebf3" ink={BLUE} opacity={seen} />
          </g>
        )
      })}
    </g>
  )
}

/** sin and cos of the angle that is in the window. */
function Names({ time, w, lang }: Part) {
  const recap = time >= at('recap')
  const angle = Math.round(turned(time))
  const seen = (d: number) => (recap ? 1 : ramp(time, at('name') + d))
  return (
    <g>
      <Node x={130} y={438} width={176} height={82} size={48} text={`${angle}°`} fill={color.ink} ink={color.cheese} />
      <Word x={130} y={514} text={w.angle} size={27} room={190} anchor="middle" />
      {[['sin', sin(angle), BLUE, w.high, 0.8], ['cos', cos(angle), RED, w.side, 2.6]].map(([name, value, fill, text, d], i) => (
        <g key={i} opacity={seen(Number(d))}>
          <text x={424 + i * 354} y={454} fontSize={recap ? 36 : 43} fontWeight={750} textAnchor="middle" fill={String(fill)}>{`${name}(${angle}°) = ${nice(Number(value), lang, 2)}`}</text>
          <Word x={424 + i * 354} y={514} text={String(text)} size={28} room={300} anchor="middle" fill={String(fill)} />
        </g>
      ))}
    </g>
  )
}
function Half({ time, lang }: Part) {
  const seen = (d: number) => ramp(time, at('half') + d)
  const angle = Math.round(turned(time))
  return (
    <g>
      <Node x={190} y={452} width={190} height={90} size={52} text={`${angle}°`} fill={color.ink} ink={color.cheese} />
      <Arrow from={[304, 452]} to={[372, 452]} width={6} opacity={seen(1)} />
      <Node x={466} y={452} width={164} height={104} size={50} text="sin" fill="#dcebf3" ink={BLUE} stroke={BLUE} opacity={seen(1)} />
      <Arrow from={[566, 452]} to={[634, 452]} width={6} opacity={seen(2)} />
      <Node x={760} y={452} width={216} height={90} size={54} text={nice(sin(angle), lang, 2)} fill={color.cheese} opacity={seen(2)} />
    </g>
  )
}

/** Eight dots in a circle. The bright one runs around. */
const DOTS = 8
const active = (time: number) => (time < at('use1') + 1 ? 0 : Math.min(DOTS * 5, Math.floor((time - at('use1') - 1) / 0.55)) % DOTS)
function Loading({ time, w }: Part) {
  const now = active(time)
  const angle = (now / DOTS) * 360
  const r = 112
  const [x, y] = [640, 186]
  const small = 54
  return (
    <>
      <PlainWall tint="#d9d2f0" />
      <rect x={140} y={352} width={190} height={14} rx={6} fill="#0d231e" opacity={0.2} />
      <Phone x={150} y={34} width={170} height={300} fill="#1d5a4a">
        {Array.from({ length: DOTS }, (_, i) => {
          const a = (i / DOTS) * 360
          const old = (now - i + DOTS) % DOTS
          return <circle key={i} cx={85 + cos(a) * small} cy={124 - sin(a) * small} r={11} fill={color.cheese} opacity={1 - old * 0.11} />
        })}
        <Word x={85} y={236} text={w.loading} size={24} room={150} anchor="middle" fill="#fff" />
      </Phone>
      <Arrow from={[364, 186]} to={[440, 186]} width={7} />
      <circle cx={x} cy={y} r={164} fill="#1d5a4a" />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={3} strokeDasharray="5 9" />
      <path d={`M${x - 146} ${y}H${x + 146}M${x} ${y - 146}V${y + 146}`} stroke="#fff" strokeOpacity={0.3} strokeWidth={3} />
      <path d={`M${x} ${y}L${x + cos(angle) * r} ${y - sin(angle) * r}`} stroke="#fff" strokeWidth={4} />
      <path d={`M${x} ${y}h${cos(angle) * r}`} stroke="#ff8f7d" strokeWidth={10} strokeLinecap="round" />
      <path d={`M${x + cos(angle) * r} ${y}v${-sin(angle) * r}`} stroke="#8ccbef" strokeWidth={10} strokeLinecap="round" />
      {Array.from({ length: DOTS }, (_, i) => {
        const a = (i / DOTS) * 360
        return <NumberDisc key={i} x={x + cos(a) * r} y={y - sin(a) * r} r={23} text={`${i}`} fill={i === now ? color.cheese : '#8fb0a5'} ink={color.ink} />
      })}
    </>
  )
}
function Dots({ time, lang }: Part) {
  const now = active(time)
  return (
    <g fontWeight={750} textAnchor="middle">
      {Array.from({ length: DOTS }, (_, i) => {
        const x = 134 + i * 107
        const a = (i / DOTS) * 360
        return (
          <g key={i}>
            <rect x={x - 51} y={378} width={102} height={154} rx={8} fill={i === now ? '#fff0c4' : color.track} stroke={i === now ? GOLD : 'none'} strokeWidth={4} />
            <text x={x} y={414} fontSize={29} fill={color.ink}>{a}°</text>
            <text x={x} y={464} fontSize={30} fill={RED}>{nice(cos(a), lang)}</text>
            <text x={x} y={514} fontSize={30} fill={BLUE}>{nice(sin(a), lang)}</text>
          </g>
        )
      })}
      <text x={42} y={463} fontSize={27} fill={RED}>cos</text>
      <text x={42} y={513} fontSize={27} fill={BLUE}>sin</text>
    </g>
  )
}

/** The throw: 40 degrees, with a speed of 10. */
const THROW = 40
const SPEED = 10
const START: Point = [196, 286]
const flight = (t: number): Point => [START[0] + cos(THROW) * 236 * t, START[1] - sin(THROW) * 236 * t + 49 * t * t]
const LAND = (sin(THROW) * 236 + Math.sqrt((sin(THROW) * 236) ** 2 + 4 * 49 * 8)) / 98
function Throw({ time }: Part) {
  const go = clamp((time - at('use2') - 4.6) / 1.9) * LAND
  const seen = (d: number) => ramp(time, at('use2') + d)
  const [bx, by] = flight(go)
  const long = 190
  const tip: Point = [START[0] + cos(THROW) * long, START[1] - sin(THROW) * long]
  return (
    <>
      <rect width={960} height={368} fill="#aedcf0" />
      <path d="M0 260Q160 170 330 250T700 220T960 250V368H0Z" fill="#bfe3c0" />
      <g fill="#fff"><rect x={600} y={54} width={110} height={26} rx={13} /><rect x={628} y={38} width={56} height={30} rx={15} /><rect x={820} y={96} width={90} height={22} rx={11} /></g>
      <path d="M0 326H960V368H0Z" fill="#8a5a3a" /><path d="M0 326H960V340H0Z" fill="#5fa86f" />
      {[...Array(20)].map((_, i) => <path key={i} d={`M${i * 48} 340v28`} stroke="#744a2d" strokeWidth={3} />)}
      <g transform="translate(130 326)">
        <ellipse rx={34} ry={6} fill="#0d231e" opacity={0.2} />
        <rect x={-27} y={-66} width={54} height={56} rx={14} fill={GOLD} />
        <rect x={-22} y={-14} width={16} height={14} rx={4} fill={color.ink} /><rect x={6} y={-14} width={16} height={14} rx={4} fill={color.ink} />
        <rect x={-30} y={-86} width={60} height={26} rx={8} fill="#fff" />
        <circle cx={6} cy={-44} r={4.5} fill={color.ink} /><circle cx={19} cy={-44} r={4.5} fill={color.ink} />
        <path d="M20-28L52-38" stroke={GOLD} strokeWidth={13} strokeLinecap="round" />
      </g>
      <g transform={`translate(${flight(LAND)[0]} 326)`}>
        <path d="M-52 0L-40-46H40L52 0Z" fill="#9c6a3c" stroke="#6c4423" strokeWidth={4} strokeLinejoin="round" />
        <path d="M-46-22H46" stroke="#6c4423" strokeWidth={4} />
      </g>
      {go === 0 && (
        <g>
          <path d={`M${START[0]} ${START[1]}H${START[0] + 200}`} stroke={color.ink} strokeWidth={3} strokeDasharray="7 8" />
          <path d={`M${START[0] + 64} ${START[1]}A64 64 0 0 0 ${START[0] + cos(THROW) * 64} ${START[1] - sin(THROW) * 64}`} stroke={color.ink} strokeWidth={5} fill="none" />
          <text x={START[0] + 76} y={START[1] - 16} fontSize={31} fontWeight={750} fill={color.ink}>{THROW}°</text>
        </g>
      )}
      <g opacity={go === 0 ? 1 : 0.3}>
        <Arrow from={[START[0], START[1]]} to={[tip[0], START[1]]} stroke={RED} width={10} grow={seen(1.6)} />
        <Arrow from={[tip[0], START[1]]} to={tip} stroke={BLUE} width={10} grow={seen(2.8)} />
        <Arrow from={START} to={tip} width={8} grow={seen(0.5)} />
      </g>
      {go > 0 && Array.from({ length: 24 }, (_, i) => (i + 1) * 0.17 < go && <circle key={i} cx={flight((i + 1) * 0.17)[0]} cy={flight((i + 1) * 0.17)[1]} r={5} fill="#fff" />)}
      <g transform={`translate(${bx} ${by}) rotate(${go * 120})`}>
        <circle r={20} fill={RED} stroke={color.ink} strokeWidth={3} /><path d="M0-14L5-24L-2-21L-8-25L-6-16Z" fill="#2b8a57" />
      </g>
    </>
  )
}
function Speeds({ time, w, lang }: Part) {
  const seen = (d: number) => ramp(time, at('use2') + d)
  return (
    <g>
      <Word x={30} y={440} text={w.speed} size={28} room={120} />
      <text x={30} y={494} fontSize={46} fontWeight={750} fill={color.ink}>{SPEED}</text>
      {[['cos', cos(THROW), RED, w.sideways, 1.6], ['sin', sin(THROW), BLUE, w.up, 2.8]].map(([name, value, fill, text, d], i) => (
        <g key={i} opacity={seen(Number(d))}>
          <Word x={190} y={426 + i * 76} text={String(text)} size={28} room={150} fill={String(fill)} />
          <text x={352} y={428 + i * 76} fontSize={33} fontWeight={750} fill={String(fill)}>{`${SPEED} × ${name}(${THROW}°) = ${nice(Number(value) * SPEED, lang)}`}</text>
          <rect x={752} y={400 + i * 76} width={Number(value) * 190} height={34} rx={6} fill={String(fill)} />
        </g>
      ))}
    </g>
  )
}

/** Air that is pushed together and apart, as the sine says. */
function Tone({ time }: Part) {
  const beat = Math.sin(time * 7)
  const [left, wide, y] = [430, 480, 172]
  const f = (x: number) => y - Math.sin(((x - left) / wide) * Math.PI * 4) * 92
  const go = clamp((time - at('use3') - 0.4) / 3)
  const count = 48
  return (
    <>
      <PlainWall tint="#f1e0b8" />
      <rect x={60} y={40} width={190} height={306} rx={12} fill="#5b3a24" stroke="#3d2415" strokeWidth={5} />
      <circle cx={155} cy={98} r={36} fill="#22312d" /><circle cx={155} cy={98} r={14 + beat * 1.5} fill="#7d908a" />
      <circle cx={155} cy={232} r={76} fill="#22312d" /><circle cx={155} cy={232} r={62 + beat * 3} fill="#41544e" /><circle cx={155} cy={232} r={24 + beat * 3} fill="#7d908a" />
      <g fill="none" stroke={BLUE} strokeWidth={6} strokeLinecap="round">
        {[0, 1, 2].map((i) => {
          const far = ((time * 0.55 + i / 3) % 1) * 120
          return <path key={i} d={`M${262 + far} ${232 - 34 - far * 0.35}Q${276 + far * 1.1} 232 ${262 + far} ${232 + 34 + far * 0.35}`} opacity={1 - far / 125} />
        })}
      </g>
      <rect x={left - 30} y={36} width={wide + 60} height={272} rx={10} fill="#22312d" />
      <path d={`M${left - 10} ${y}H${left + wide + 10}`} stroke="#5d7378" strokeWidth={3} />
      <path d={trace(plot(f, left, left + wide * Math.max(0.01, go), 100))} stroke="#8ccbef" strokeWidth={5} fill="none" strokeLinecap="round" />
      {Array.from({ length: count + 1 }, (_, i) => {
        const x = left + (i / count) * wide
        const seen = clamp((time - at('use3') - 2.6 - i * 0.045) / 0.2)
        return seen > 0 && <g key={i} opacity={seen}><path d={`M${x} ${y}V${f(x)}`} stroke={color.cheese} strokeOpacity={0.6} strokeWidth={3} /><circle cx={x} cy={f(x)} r={5.5} fill={color.cheese} /></g>
      })}
    </>
  )
}
function Samples({ time, w, lang }: Part) {
  const count = 7
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <Node key={i} x={70 + i * 92} y={424} width={84} height={56} size={27} text={nice(sin((i * 360) / 24), lang, 2)} fill="#dcebf3" ink={BLUE} opacity={ramp(time, at('use3') + 2.6 + i * 0.16)} />
      ))}
      <text x={704} y={420} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.ink}>…</text>
      <g opacity={ramp(time, at('use3') + 4.2)}>
        <path d="M30 484V502H640V484" stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Word x={335} y={492} text={w.second} size={26} room={240} anchor="middle" />
        <Node x={822} y={484} width={220} height={78} size={48} text={nice(48000, lang, 0)} fill={BLUE} ink="#fff" />
      </g>
    </g>
  )
}

/** The radius laid around the edge: it fits a bit more than six times. */
const FULL = 2 * Math.PI
const LAID = ['#d8412f', '#d9930d', '#2b8a57', '#2f6f94', '#7a5ba6', '#a8703f', '#17302b']
const laid = (time: number) => clamp((time - at('radians') - 1.2) / 3.4) * FULL
function Around({ time }: Part) {
  const [x, y, r] = [480, 185, 124]
  const done = laid(time)
  const spot = (a: number, far = r): Point => [x + Math.cos(a) * far, y - Math.sin(a) * far]
  return (
    <>
      <rect width={960} height={368} fill="#b98a5a" />
      <path d={[0, 1, 2, 3, 4, 5].map((i) => `M0 ${i * 74 - 2}H960M${(i * 337) % 900 + 40} ${i * 74}v74`).join('')} stroke="#94683c" strokeWidth={4} />
      <RoundPizza x={x} y={y} r={r} order={1} />
      {Array.from({ length: 7 }, (_, i) => {
        if (done <= i) return null
        const to = Math.min(done, i + 1)
        const [a, b] = [spot(i), spot(to)]
        const full = i < 6
        const [tx, ty] = spot(i + (full ? 0.5 : 0.14), r + 38)
        return (
          <g key={i}>
            <path d={`M${a[0]} ${a[1]}A${r} ${r} 0 0 0 ${b[0]} ${b[1]}`} stroke={LAID[i]} strokeWidth={17} fill="none" />
            <path d={`M${spot(i, r - 12).join(' ')}L${spot(i, r + 12).join(' ')}`} stroke="#fff" strokeWidth={5} />
            <NumberDisc x={tx} y={ty} r={20} text={full ? `${i + 1}` : '+'} fill={LAID[i]} opacity={clamp((done - i) * 3)} />
          </g>
        )
      })}
      <path d={`M${x} ${y}H${x + r}`} stroke={color.ink} strokeWidth={10} strokeLinecap="round" />
      <circle cx={x} cy={y} r={9} fill={color.ink} />
      <Node x={x + r / 2} y={y + 28} text="r" size={30} width={44} height={40} fill={color.ink} ink="#fff" />
    </>
  )
}
function Turns({ time, w, lang }: Part) {
  const seen = (d: number) => ramp(time, at('radians') + d)
  return (
    <g>
      <Word x={36} y={466} text={w.turn} size={32} room={190} />
      <Word x={350} y={416} text={w.people} size={27} room={230} anchor="middle" />
      <Node x={350} y={480} width={190} height={82} size={48} text="360°" fill={color.track} />
      <Word x={710} y={416} text={w.most} size={27} room={320} anchor="middle" opacity={seen(1)} />
      <g opacity={seen(1.4)}>
        <Node x={620} y={480} width={140} height={82} size={48} text="2π" fill={color.cheese} />
        <text x={722} y={496} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>≈</text>
        <Node x={832} y={480} width={156} height={82} size={48} text={nice(laid(time), lang, 2)} fill={color.cheese} />
      </g>
    </g>
  )
}
