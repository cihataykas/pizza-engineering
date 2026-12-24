import type { ReactNode } from 'react'
import type { Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { BLUE, GOLD, nice, plot, trace, Word, type Point } from '../../../shop/GeometryParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

/** The three machines: how many waves fit on the paper, and how strong they are. */
const MACHINES = [
  { name: 'fridge', tone: 2, strong: 0.5, fill: BLUE },
  { name: 'mixer', tone: 5, strong: 1, fill: color.sauce },
  { name: 'kettle', tone: 12, strong: 0.3, fill: GOLD },
] as const
type Wave = (part: number) => number
const clean = (tone: number, strong = 1): Wave => (part) => Math.sin(part * Math.PI * 2 * tone) * strong
const added = (waves: readonly Wave[]): Wave => (part) => waves.reduce((sum, wave) => sum + wave(part), 0)
const NOISE = added(MACHINES.map(({ tone, strong }) => clean(tone, strong)))

/** The Fourier transform itself: how strong each tone is in a wave that was measured 96 times. */
const SAMPLES = 96
const TONES = 15
function strengths(wave: Wave, tones = TONES): number[] {
  const values = Array.from({ length: SAMPLES }, (_, i) => wave(i / SAMPLES))
  return Array.from({ length: tones }, (_, k) => {
    let [across, up] = [0, 0]
    values.forEach((value, i) => {
      const angle = (2 * Math.PI * (k + 1) * i) / SAMPLES
      across += value * Math.cos(angle)
      up += value * Math.sin(angle)
    })
    return (2 * Math.hypot(across, up)) / SAMPLES
  })
}
const FOUND = strengths(NOISE)
const owner = (tone: number) => MACHINES.find((m) => m.tone === tone)

/** A wave on a line. `y` is its middle and `size` the height of a one. */
function Curve({ wave, x, y, width, size, stroke = color.ink, strokeWidth = 5, to = 1, opacity = 1, steps = 260 }: {
  wave: Wave; x: number; y: number; width: number; size: number; stroke?: string; strokeWidth?: number; to?: number; opacity?: number; steps?: number
}) {
  if (opacity <= 0 || to <= 0) return null
  return <path d={trace(plot(wave, 0, to, Math.max(2, Math.round(steps * to))).map(([p, v]): Point => [x + p * width, y - v * size]))} stroke={stroke} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />
}

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('alone') ? <Kitchen {...part} />
        : time < at('back') || time >= at('recap') ? <Rows {...part} />
        : time < at('name') ? <Bars {...part} />
        : time < at('how') ? <Named {...part} />
        : time < at('use1') ? <Cancel {...part} />
        : time < at('use2') ? <Smaller {...part} />
        : time < at('use3') ? <Hum {...part} />
        : time < at('when') ? <Radio {...part} />
        : <When {...part} />}
      <Plate x={480} y={42} size={30} fill={color.cheese} ink={color.ink} text="Fourier transform" opacity={show('name', 'how')} />
      <Plate x={480} y={34} size={27} text="Fourier transform" opacity={show('recap')} />
      <Board>
        {time < at('alone') ? <Paper {...part} />
          : time < at('sum') ? <Alone {...part} />
          : time < at('name') ? <Whole {...part} />
          : time < at('how') || time >= at('recap') ? <Tones {...part} />
          : time < at('use1') ? <LeftOver {...part} />
          : time < at('use2') ? <Kept {...part} />
          : time < at('use3') ? <HumBars {...part} />
          : time < at('when') ? <Bits {...part} />
          : <Pieces {...part} />}
      </Board>
      <Cut time={time} at={[at('alone'), at('back'), at('name'), at('how'), at('use1'), at('use2'), at('use3'), at('when'), at('recap')]} />
    </>
  )
}

/** Small pictures of the three machines. The lowest point is at `y`. */
function Machine({ kind, x, y, size = 1, time = 0, on = false }: { kind: number; x: number; y: number; size?: number; time?: number; on?: boolean }) {
  const shake = on ? Math.sin(time * [16, 46, 60][kind]!) * [0.6, 2, 1][kind]! : 0
  return (
    <g transform={`translate(${x + shake} ${y}) scale(${size})`}>
      {kind === 0 && (
        <g>
          <rect x={-34} y={-104} width={68} height={100} rx={8} fill="#d9e6ea" stroke={color.ink} strokeWidth={4} />
          <path d="M-34-68H34M-22-92V-78M-22-56V-30" stroke={color.ink} strokeWidth={4} strokeLinecap="round" /><path d="M-26 0V-4M26 0V-4" stroke={color.ink} strokeWidth={8} />
        </g>
      )}
      {kind === 1 && (
        <g>
          <path d="M-46 0V-10H-8V-62H22V-10H34V0Z" fill={color.sauce} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" transform="translate(12 0)" />
          <rect x={-50} y={-86} width={86} height={30} rx={14} fill={color.sauce} stroke={color.ink} strokeWidth={4} />
          <path d={`M-28-56V-44M${-38 + (on ? Math.sin(time * 40) * 4 : 0)}-42Q-28-10 ${-18 + (on ? Math.sin(time * 40) * 4 : 0)}-42Z`} stroke={color.ink} strokeWidth={4} fill="none" />
          <path d="M-58-36H2Q0-6-28-6T-58-36Z" fill="#eef4f2" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
        </g>
      )}
      {kind === 2 && (
        <g>
          <path d="M-34 0Q-40-46-14-56H14Q40-46 34 0Z" fill={GOLD} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M32-32L54-50L58-42L38-14Z" fill={GOLD} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M-24-52Q-22-92 0-92T24-52" stroke={color.ink} strokeWidth={7} fill="none" /><path d="M-8-58H8V-66H-8Z" fill={color.ink} />
          {on && <path d={`M62-56q${8 + shake * 3}-12 2-22t8-24M74-52q12-10 8-20`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />}
        </g>
      )}
    </g>
  )
}

function Kitchen({ time, w }: Part) {
  const who = time >= at('who')
  const arcs = (x: number, y: number, fill: string, speed: number, strong: number) => [0, 1, 2].map((i) => {
    const far = ((time * speed + i / 3) % 1)
    return <path key={i} d={`M${x + far * 60} ${y - 18 - far * 22}Q${x + 14 + far * 66} ${y} ${x + far * 60} ${y + 18 + far * 22}`} stroke={fill} strokeWidth={3 + strong * 6} fill="none" strokeLinecap="round" opacity={1 - far} />
  })
  return (
    <>
      <PlainWall tint="#f1e0b8" />
      <Bench x={236} width={430} />
      <g transform="translate(120 362) scale(2.6)"><Machine kind={0} x={0} y={0} time={time} on /></g>
      <Machine kind={1} x={330} y={262} size={1.35} time={time} on />
      <Machine kind={2} x={520} y={262} size={1.2} time={time} on />
      {arcs(216, 190, BLUE, 0.5, 0.5)}
      {arcs(394, 176, color.sauce, 1.1, 1)}
      {arcs(596, 130, GOLD, 2, 0.3)}
      {who && MACHINES.map(({ name }, i) => <Node key={name} x={[120, 330, 520][i]!} y={[58, 104, 104][i]!} width={52} height={52} size={36} text="?" fill={color.cheese} opacity={ramp(time, at('who') + 1.6 + i * 0.4)} />)}
      <g transform="translate(702 0)">
        <path d="M0 362V196" stroke={color.ink} strokeWidth={9} /><path d="M-30 362H30" stroke={color.ink} strokeWidth={10} strokeLinecap="round" />
        <rect x={-19} y={130} width={38} height={68} rx={19} fill="#8aa0a4" stroke={color.ink} strokeWidth={5} /><path d="M-18 152H18M-18 168H18" stroke={color.ink} strokeWidth={3} />
      </g>
      <Person x={838} y={362} look={OWNER} time={time} facing={-1} arms={who ? 'point' : 'down'} mood={-0.5} scale={1.12} />
      <Bubble x={834} y={134} shift={who ? 0 : 0} text={w.which} size={25} opacity={who ? ramp(time, at('who') + 2.6) : 0} />
    </>
  )
}
/** The paper of the microphone. */
function Paper({ time }: Part) {
  const go = clamp((time - at('open') - 0.4) / 4)
  const who = time >= at('who')
  return (
    <g>
      <rect x={20} y={378} width={920} height={154} rx={8} fill="#fffaf0" />
      <path d="M30 455H930" stroke={color.muted} strokeWidth={2.5} />
      <Curve wave={NOISE} x={34} y={455} width={892} size={39} to={go} />
      <g opacity={who ? ramp(time, at('who') + 3.4) : 0}><circle cx={480} cy={455} r={44} fill={color.cheese} stroke={GOLD} strokeWidth={5} /><text x={480} y={476} fontSize={60} fontWeight={750} textAnchor="middle" fill={color.ink}>?</text></g>
    </g>
  )
}

/** Each machine with its own wave. In "sum" a line runs over all three. */
function Rows({ time }: Part) {
  const recap = time >= at('recap')
  const sum = time >= at('sum') && !recap
  const [x, width] = [230, 680]
  const middle = (i: number) => (recap ? 130 + i * 92 : 70 + i * 114)
  const run = clamp((time - at('sum') - 0.4) / 4)
  return (
    <>
      <PlainWall tint="#cfe0ea" />
      {MACHINES.map(({ name, tone, strong, fill }, i) => {
        const y = middle(i)
        const seen = recap ? ramp(time, at('recap') + 0.8 + i * 0.6) : ramp(time, at('alone') + [0.2, 1, 3.6][i]!)
        return (
          <g key={name} opacity={seen}>
            <rect x={24} y={y - (recap ? 42 : 52)} width={912} height={recap ? 84 : 104} rx={10} fill="#fffdf6" />
            <Machine kind={i} x={118} y={y + (recap ? 34 : 42)} size={(recap ? 0.68 : 0.86) * (i === 2 ? 0.95 : 1)} time={time} on={!sum && !recap} />
            <path d={`M${x} ${y}H${x + width}`} stroke={color.muted} strokeWidth={2.5} />
            <Curve wave={clean(tone, strong)} x={x} y={y} width={width} size={recap ? 34 : 42} stroke={fill} strokeWidth={6} to={recap ? 1 : clamp((time - at('alone') - [0.6, 1.4, 4][i]!) / 1.6)} />
            {sum && <circle cx={x + run * width} cy={y - clean(tone, strong)(run) * 42} r={11} fill={fill} stroke="#fff" strokeWidth={4} />}
          </g>
        )
      })}
      {sum && <path d={`M${x + run * width} 14V354`} stroke={color.ink} strokeWidth={4} strokeDasharray="8 7" />}
    </>
  )
}
function Alone({ time, w }: Part) {
  return (
    <g>
      {MACHINES.map(({ name, tone, fill }, i) => {
        const x = 170 + i * 310
        return (
          <g key={name} opacity={ramp(time, at('alone') + [0.4, 1.2, 3.8][i]!)}>
            <Node x={x} y={420} width={250} height={62} size={32} text={w[name]} fill={fill} ink="#fff" />
            <text x={x} y={500} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{tone} ×</text>
            <Curve wave={clean(1)} x={x + 46} y={486} width={44} size={16} stroke={fill} strokeWidth={6} />
            {i !== 1 && <Word x={x - (i ? 60 : 46)} y={498} text={i ? w.fast : w.slow} size={26} room={86} anchor="end" fill={color.inkSoft} />}
          </g>
        )
      })}
    </g>
  )
}
/** The three together, drawn while the line runs. */
function Whole({ time, w }: Part) {
  const sum = time < at('back')
  const run = sum ? clamp((time - at('sum') - 0.4) / 4) : 1
  const [x, width, y] = [230, 680, 454]
  return (
    <g>
      <Word x={28} y={464} text={sum ? w.sum : w.wave} size={32} room={170} weight={750} />
      <path d={`M${x} ${y}H${x + width}`} stroke={color.muted} strokeWidth={2.5} />
      <Curve wave={NOISE} x={x} y={y} width={width} size={39} strokeWidth={6} to={run} />
      <circle cx={x + run * width} cy={y - NOISE(run) * 39} r={11} fill={color.ink} stroke="#fff" strokeWidth={4} opacity={sum ? 1 : 0} />
    </g>
  )
}

/** Bars for the tones 1 to 15. */
function Spectrum({ x, y, width, height, values, grow = 1, fill, names = true, size = 22 }: {
  x: number; y: number; width: number; height: number; values: readonly number[]; grow?: number; fill: (tone: number) => string; names?: boolean; size?: number
}) {
  const step = width / values.length
  return (
    <g>
      {values.map((value, i) => {
        const h = Math.max(3, value * height * grow)
        return (
          <g key={i}>
            <rect x={x + i * step + step * 0.14} y={y - h} width={step * 0.72} height={h} rx={3} fill={fill(i + 1)} />
            {names && <text x={x + (i + 0.5) * step} y={y + size + 4} fontSize={size} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{i + 1}</text>}
          </g>
        )
      })}
      <path d={`M${x - 6} ${y}H${x + width + 6}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}
const toneFill = (tone: number) => owner(tone)?.fill ?? color.muted

function Bars({ time, w }: Part) {
  const grow = ramp(time, at('back') + 0.8, 2)
  const [x, width, y, height] = [110, 750, 312, 210]
  const step = width / TONES
  const top = ramp(time, at('back') + 5)
  return (
    <>
      <PlainWall tint="#d6ead0" />
      <rect x={40} y={12} width={880} height={344} rx={8} fill="#fffdf6" />
      <Word x={64} y={50} text={w.strong} size={26} room={330} />
      <Word x={900} y={50} text={w.tones} size={26} room={200} anchor="end" />
      {top > 0 && <rect x={x + (MACHINES[1].tone - 1) * step - 8} y={70} width={step + 16} height={244} rx={8} fill={color.cheese} opacity={top} />}
      <Spectrum x={x} y={y} width={width} height={height} values={FOUND} grow={grow} fill={toneFill} />
      {MACHINES.map(({ name, tone, strong }, i) => {
        const cx = x + (tone - 0.5) * step
        return <g key={name} opacity={ramp(time, at('back') + 2.8 + i * 0.5)}><Machine kind={i} x={cx + (i === 1 ? 92 : i ? 2 : -2)} y={i === 1 ? 176 : y - strong * height - 12} size={i === 1 ? 0.9 : 0.72} time={time} on={i === 1 && top > 0} /></g>
      })}
      <Node x={x + 4.5 * step + 262} y={134} width={230} height={56} size={28} text={w.loudest} fill={color.sauce} ink="#fff" opacity={top} />
    </>
  )
}

/** A wave goes into the box, bars come out. */
function Named({ time }: Part) {
  const go = (time - at('name')) * 0.16
  const grow = ramp(time, at('name') + 3.6, 1.6)
  return (
    <>
      <rect width={960} height={368} fill="#22304a" />
      <clipPath id="fourier-in"><rect x={20} y={90} width={330} height={240} /></clipPath>
      <rect x={20} y={90} width={330} height={240} rx={8} fill="#fffaf0" />
      <g clipPath="url(#fourier-in)"><Curve wave={(p) => NOISE(p - go)} x={20} y={210} width={600} size={56} strokeWidth={6} to={0.56} steps={320} /></g>
      <Arrow from={[356, 210]} to={[398, 210]} stroke="#fff" width={9} />
      <g>
        <rect x={406} y={112} width={148} height={196} rx={18} fill={color.cheese} stroke={GOLD} strokeWidth={7} />
        <Curve wave={clean(2)} x={430} y={164} width={100} size={20} strokeWidth={6} />
        <path d="M480 196V222M470 214L480 226L490 214" stroke={color.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {[0.5, 1, 0.3, 0.7].map((h, i) => <rect key={i} x={436 + i * 24} y={286 - h * 42} width={16} height={h * 42} rx={2} fill={color.ink} />)}
      </g>
      <Arrow from={[562, 210]} to={[604, 210]} stroke="#fff" width={9} />
      <rect x={612} y={90} width={330} height={240} rx={8} fill="#fffdf6" />
      <Spectrum x={628} y={290} width={298} height={170} values={FOUND} grow={grow} fill={toneFill} names={false} />
      {MACHINES.map(({ name, tone, fill }) => <text key={name} x={628 + (tone - 0.5) * (298 / TONES)} y={318} fontSize={24} fontWeight={750} textAnchor="middle" fill={fill}>{tone}</text>)}
    </>
  )
}
/** Which tones were found, and how strong they are. */
function Tones({ time, w, lang }: Part) {
  const recap = time >= at('recap')
  const from = recap ? at('recap') + 0.8 : at('name') + 4.4
  return (
    <g>
      {MACHINES.map(({ name, tone, fill }, i) => {
        const x = 24 + i * 308
        return (
          <g key={name} opacity={ramp(time, from + i * 0.6)}>
            <rect x={x} y={386} width={296} height={138} rx={10} fill={color.track} />
            <Word x={x + 148} y={424} text={w[name]} size={28} room={270} anchor="middle" weight={750} fill={fill} />
            <Curve wave={clean(tone, 1)} x={x + 20} y={478} width={130} size={24} stroke={fill} strokeWidth={5} />
            <text x={x + 222} y={494} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>{nice(FOUND[tone - 1]!, lang)}</text>
          </g>
        )
      })}
      {!recap && <Word x={480} y={466} text={w.tones} size={40} room={400} anchor="middle" fill={color.muted} opacity={1 - ramp(time, from - 0.6)} />}
    </g>
  )
}

/** The noise times a clean tone. What lies above the line is gold, below it is blue. */
const TESTS = [{ tone: 5, wave: NOISE }, { tone: 7, wave: NOISE }] as const
function Product({ wave, x, y, width, size, to }: { wave: Wave; x: number; y: number; width: number; size: number; to: number }) {
  const area = (sign: 1 | -1) => {
    const points = plot((p) => Math.max(0, wave(p) * sign) * sign, 0, Math.max(0.01, to), 200).map(([p, v]): Point => [x + p * width, y - v * size])
    return trace([[x, y], ...points, [x + to * width, y]], true)
  }
  return <g><path d={area(1)} fill={GOLD} /><path d={area(-1)} fill={BLUE} /><path d={`M${x} ${y}H${x + width}`} stroke={color.ink} strokeWidth={3} /></g>
}
const howAt = (time: number, i: number) => clamp((time - at('how') - (i ? 4.4 : 1)) / 1.8)
function Cancel({ time }: Part) {
  return (
    <>
      <PlainWall tint="#d9d2f0" />
      {TESTS.map(({ tone, wave }, i) => {
        const x = 24 + i * 468
        const go = howAt(time, i)
        const seen = i ? ramp(time, at('how') + 3.8) : 1
        const test = clean(tone)
        const inside = owner(tone)
        return (
          <g key={tone} opacity={seen}>
            <rect x={x} y={10} width={444} height={346} rx={8} fill="#fffdf6" />
            <Curve wave={wave} x={x + 60} y={62} width={366} size={23} />
            <text x={x + 32} y={148} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>×</text>
            <Curve wave={test} x={x + 60} y={136} width={366} size={24} stroke={inside ? inside.fill : '#7a5ba6'} />
            <path d={`M${x + 20} 182H${x + 424}`} stroke={color.muted} strokeWidth={3} />
            <text x={x + 32} y={276} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
            <Product wave={(p) => wave(p) * test(p)} x={x + 60} y={278} width={366} size={46} to={go} />
          </g>
        )
      })}
    </>
  )
}
function LeftOver({ time, w, lang }: Part) {
  return (
    <g>
      {TESTS.map(({ tone, wave }, i) => {
        const x = 24 + i * 468
        const go = howAt(time, i)
        const values = Array.from({ length: SAMPLES }, (_, k) => wave(k / SAMPLES) * clean(tone)(k / SAMPLES))
        const [above, below] = [1, -1].map((sign) => values.reduce((sum, v) => sum + Math.max(0, v * sign!), 0) / SAMPLES) as [number, number]
        const unit = 370
        const seen = i ? ramp(time, at('how') + 3.8) : 1
        return (
          <g key={tone} opacity={seen}>
            <rect x={x} y={394} width={above * unit * go} height={36} rx={5} fill={GOLD} />
            <rect x={x} y={438} width={below * unit * go} height={36} rx={5} fill={BLUE} />
            <text x={x + above * unit * go + 12} y={422} fontSize={30} fontWeight={750} fill={GOLD}>+</text>
            <text x={x + below * unit * go + 12} y={466} fontSize={30} fontWeight={750} fill={BLUE}>−</text>
            <g opacity={ramp(time, at('how') + (i ? 6.2 : 2.8))}>
              <Word x={x} y={516} text={w.left} size={28} room={150} />
              <Node x={x + 226} y={506} width={116} height={46} size={33} text={nice(above - below, lang)} fill={i ? color.track : color.leaf} ink={i ? color.ink : '#fff'} />
              <Mark x={x + 320} y={506} ok={!i} r={20} />
            </g>
          </g>
        )
      })}
    </g>
  )
}

/** The relative that JPEG uses: a small picture as 64 patterns, of which the strongest stay. */
const SIDE = 8
const PICTURE = Array.from({ length: SIDE * SIDE }, (_, i) => {
  const [x, y] = [(i % SIDE) - 3.5, Math.floor(i / SIDE) - 3.5]
  const spots = [[-1.3, -1.1], [1.5, -0.5], [-0.3, 1.7]].reduce((sum, [a, b]) => sum + Math.exp(-((x - a!) ** 2 + (y - b!) ** 2) / 0.9), 0)
  return clamp(0.95 - 0.35 * clamp(4.6 - Math.hypot(x, y)) - 0.6 * spots)
})
const wide = (k: number) => (k ? Math.sqrt(2 / SIDE) : Math.sqrt(1 / SIDE))
const pattern = (u: number, v: number, x: number, y: number) => wide(u) * wide(v) * Math.cos(((2 * x + 1) * u * Math.PI) / (2 * SIDE)) * Math.cos(((2 * y + 1) * v * Math.PI) / (2 * SIDE))
const PARTS = Array.from({ length: SIDE * SIDE }, (_, k) => PICTURE.reduce((sum, value, i) => sum + value * pattern(k % SIDE, Math.floor(k / SIDE), i % SIDE, Math.floor(i / SIDE)), 0))
const KEEP = 24
const LIMIT = [...PARTS].map(Math.abs).sort((a, b) => b - a)[KEEP - 1]!
const stays = (k: number) => Math.abs(PARTS[k]!) >= LIMIT
const AGAIN = PICTURE.map((_, i) => PARTS.reduce((sum, value, k) => (stays(k) ? sum + value * pattern(k % SIDE, Math.floor(k / SIDE), i % SIDE, Math.floor(i / SIDE)) : sum), 0))
const grey = (value: number) => `color-mix(in srgb, #fff4d8 ${Math.round(clamp(value) * 100)}%, #5b1f16)`
/** A song: loud and quiet tones. The quiet ones next to loud ones are hard to hear. */
const SONG = [0.5, 0.92, 0.2, 0.08, 0.7, 0.14, 0.42, 0.06, 0.1, 0.55, 0.12, 0.05, 0.3, 0.07, 0.04]
const heard = (value: number) => value >= 0.18
function Picture8({ x, y, size, values }: { x: number; y: number; size: number; values: readonly number[] }) {
  return <g>{values.map((value, i) => <rect key={i} x={x + (i % SIDE) * size} y={y + Math.floor(i / SIDE) * size} width={size + 0.4} height={size + 0.4} fill={grey(value)} />)}</g>
}
function Smaller({ time, w }: Part) {
  const drop = ramp(time, at('use1') + 1.6, 1)
  const drop2 = ramp(time, at('use1') + 3.6, 1)
  return (
    <>
      <PlainWall tint="#f1cfd8" />
      <rect x={24} y={10} width={440} height={346} rx={8} fill="#fffdf6" />
      <Word x={48} y={50} text={w.sound} size={27} room={180} weight={750} />
      <Node x={394} y={42} width={104} height={44} size={27} text="MP3" fill={color.ink} ink={color.cheese} />
      {SONG.map((value, i) => {
        const x = 48 + i * 26.4
        const keep = heard(value)
        const h = value * 238
        return <g key={i}><rect x={x} y={326 - h * (keep ? 1 : 1 - drop)} width={20} height={h * (keep ? 1 : 1 - drop)} rx={3} fill={keep ? BLUE : color.sauce} />{!keep && <rect x={x} y={326 - Math.max(8, h)} width={20} height={Math.max(8, h)} rx={3} fill="none" stroke={color.sauce} strokeWidth={2.5} strokeDasharray="4 4" />}</g>
      })}
      <path d="M42 328H446" stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
      <rect x={496} y={10} width={440} height={346} rx={8} fill="#fffdf6" />
      <Word x={520} y={50} text={w.picture} size={27} room={180} weight={750} />
      <Node x={860} y={42} width={116} height={44} size={27} text="JPEG" fill={color.ink} ink={color.cheese} />
      <Picture8 x={508} y={122} size={16.6} values={PICTURE} />
      {PARTS.map((value, k) => {
        const [x, y] = [665 + (k % SIDE) * 13.2, 136 + Math.floor(k / SIDE) * 13.4]
        const keep = stays(k)
        return <rect key={k} x={x} y={y} width={11.6} height={11.6} rx={2} fill={keep ? BLUE : color.sauce} fillOpacity={keep ? 0.4 + 0.6 * clamp(Math.abs(value)) : 0.65 * (1 - drop2)} stroke={keep ? BLUE : color.muted} strokeWidth={1.2} />
      })}
      <g opacity={ramp(time, at('use1') + 4.6)}><Picture8 x={794} y={122} size={16.6} values={AGAIN} /></g>
      <Arrow from={[644, 189]} to={[661, 189]} width={5} /><Arrow from={[773, 189]} to={[790, 189]} width={5} opacity={ramp(time, at('use1') + 4.4)} />
      <Word x={574} y={296} text={w.before} size={25} room={120} anchor="middle" fill={color.inkSoft} />
      <Word x={861} y={296} text={w.after} size={25} room={120} anchor="middle" fill={color.inkSoft} opacity={ramp(time, at('use1') + 4.6)} />
    </>
  )
}
function Kept({ time }: Part) {
  const values = [[SONG.length, SONG.filter(heard).length, 1.8], [SIDE * SIDE, KEEP, 3.8]] as const
  return (
    <g>
      {values.map(([all, kept, d], i) => {
        const x = 24 + i * 472
        const go = ramp(time, at('use1') + d, 1)
        return (
          <g key={i}>
            <rect x={x} y={400} width={440} height={34} rx={8} fill={color.track} />
            <rect x={x} y={400} width={440 * mix(1, kept / all, go)} height={34} rx={8} fill={BLUE} />
            <text x={x + 220} y={502} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink}>{all}<tspan opacity={go}> → {kept}</tspan></text>
          </g>
        )
      })}
    </g>
  )
}

/** A voice with a hum under it. */
const VOICE = [{ tone: 4, strong: 0.32 }, { tone: 6, strong: 0.5 }, { tone: 7, strong: 0.36 }, { tone: 9, strong: 0.24 }, { tone: 11, strong: 0.14 }]
const HUM = { tone: 1, strong: 0.95 }
const DIRTY = added([...VOICE, HUM].map(({ tone, strong }) => clean(tone, strong)))
const DIRTY_BARS = strengths(DIRTY)
const humLeft = (time: number) => 1 - ramp(time, at('use2') + 2.2, 1.2)
/** The wave is put together again from the bars that are left. */
const cleaned = (left: number): Wave => (part) => DIRTY_BARS.reduce((sum, strong, i) => sum + strong * (i + 1 === HUM.tone ? left : 1) * clean(i + 1)(part), 0)
function Hum({ time, w }: Part) {
  const left = humLeft(time)
  const again = clamp((time - at('use2') - 3.6) / 1.6)
  return (
    <>
      <PlainWall tint="#cfe0ea" />
      <Bench x={0} width={960} />
      <Monitor x={560} y={264} width={650} height={210}>
        <rect width={650} height={210} fill="#1d2c44" />
        {[[w.before, DIRTY, 1, '#ff9c8d'], [w.after, cleaned(left), again, '#9fdcb0']].map(([text, wave, to, stroke], i) => (
          <g key={i} transform={`translate(0 ${i * 104})`}>
            {i === 1 && <path d="M0 0H650" stroke="#41547a" strokeWidth={3} />}
            <Word x={16} y={60} text={String(text)} size={25} room={104} fill="#fff" weight={750} />
            <path d="M132 53H632" stroke="#41547a" strokeWidth={2.5} />
            <Curve wave={wave as Wave} x={132} y={53} width={500} size={21} stroke={String(stroke)} to={Number(to)} />
          </g>
        ))}
      </Monitor>
      <g transform="translate(118 0)">
        <path d="M0 262V178" stroke={color.ink} strokeWidth={9} /><path d="M-34 260H34" stroke={color.ink} strokeWidth={11} strokeLinecap="round" />
        <rect x={-30} y={64} width={60} height={116} rx={30} fill="#8aa0a4" stroke={color.ink} strokeWidth={6} /><path d="M-28 100H28M-28 120H28M-28 140H28" stroke={color.ink} strokeWidth={4} />
      </g>
    </>
  )
}
function HumBars({ time, w }: Part) {
  const left = humLeft(time)
  return (
    <g>
      <Spectrum x={250} y={506} width={680} height={112} values={DIRTY_BARS.map((v, i) => (i + 1 === HUM.tone ? v * left : v))} fill={(tone) => (tone === HUM.tone ? color.sauce : color.leaf)} names={false} />
      <rect x={256} y={506 - DIRTY_BARS[0]! * 112} width={33} height={DIRTY_BARS[0]! * 112} rx={3} fill="none" stroke={color.sauce} strokeWidth={3} strokeDasharray="6 5" />
      <Word x={28} y={444} text={w.hum} size={32} room={128} fill={color.sauce} weight={750} />
      <Arrow from={[180, 432]} to={[238, 432]} stroke={color.sauce} width={6} />
      <text x={104} y={510} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={1 - left}>0</text>
    </g>
  )
}

/** Eight tones at once, each one strong or weak: that is a small model of what Wi-Fi does. */
const BITS = [1, 0, 1, 1, 0, 1, 0, 0]
const RADIO = added(BITS.map((bit, i) => clean(i + 2, bit ? 0.42 : 0.07)))
const HEARD = strengths(RADIO, 10).slice(1, 9)
const rainbow = ['#d8412f', '#e07a2c', '#d9930d', '#6f8f2f', '#2b8a57', '#2f8f94', '#2f6f94', '#7a5ba6']
function Radio({ time }: Part) {
  const fly = ramp(time, at('use3') + 0.3, 1.4)
  const mixed = ramp(time, at('use3') + 2)
  const grow = ramp(time, at('use3') + 3.6, 1.4)
  const move = (time - at('use3')) * 0.09
  return (
    <>
      <PlainWall tint="#d9d2f0" />
      <g transform="translate(110 346)">
        <path d="M-52-50V-150M52-50V-150" stroke={color.ink} strokeWidth={10} strokeLinecap="round" />
        <rect x={-78} y={-60} width={156} height={56} rx={12} fill="#fffdf6" stroke={color.ink} strokeWidth={5} />
        {[-44, -18, 8].map((x, i) => <circle key={x} cx={x} cy={-32} r={7} fill={Math.sin(time * 9 + i * 2) > 0 ? color.leaf : color.muted} />)}
        <path d="M-32-206Q0-238 32-206M-20-186Q0-206 20-186" stroke={BLUE} strokeWidth={8} fill="none" strokeLinecap="round" /><circle cy={-164} r={7} fill={BLUE} />
      </g>
      {BITS.map((bit, i) => {
        const y = 40 + i * 41
        return <Curve key={i} wave={(p) => clean(i + 2)(p - move)} x={210} y={y} width={320} size={bit ? 14 : 3.5} stroke={rainbow[i]} strokeWidth={5} to={fly} />
      })}
      <Arrow from={[548, 184]} to={[592, 184]} width={7} opacity={mixed} />
      <Phone x={620} y={26} width={290} height={318} fill="#fffdf6">
        <Curve wave={(p) => RADIO(p - move)} x={14} y={70} width={262} size={30} opacity={mixed} />
        <path d="M145 124V146M135 138L145 150L155 138" stroke={color.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={mixed} />
        {HEARD.map((value, i) => <rect key={i} x={17 + i * 33} y={300 - value * 300 * grow} width={25} height={Math.max(2, value * 300 * grow)} rx={3} fill={rainbow[i]} />)}
        <path d="M10 302H280" stroke={color.ink} strokeWidth={4} />
      </Phone>
    </>
  )
}
function Bits({ time }: Part) {
  return (
    <g>
      {HEARD.map((value, i) => {
        const x = 76 + i * 116
        const h = value * 150
        return (
          <g key={i} opacity={ramp(time, at('use3') + 4 + i * 0.16)}>
            <rect x={x - 46} y={386} width={92} height={140} rx={8} fill={color.track} />
            <rect x={x - 32} y={512 - h} width={22} height={h} rx={3} fill={rainbow[i]} />
            <text x={x + 18} y={486} fontSize={56} fontWeight={750} textAnchor="middle" fill={color.ink}>{value > 0.2 ? 1 : 0}</text>
          </g>
        )
      })}
      {time < at('use3') + 4.2 && <text x={480} y={480} fontSize={74} fontWeight={750} textAnchor="middle" fill={color.muted} opacity={1 - ramp(time, at('use3') + 3.6)}>1 0 ?</text>}
    </g>
  )
}

/** The same two sounds in two orders: the bars of the whole are the same. */
const [LOW, HIGH] = [4, 10]
const ORDERS: readonly Wave[] = [[LOW, HIGH], [HIGH, LOW]].map(([a, b]) => (part) => clean(part < 0.5 ? a! : b!, 0.9)(part))
const PAIR_BARS = ORDERS.map((wave) => strengths(wave, 12))
const CUTS = 4
function When({ time }: Part) {
  const cut = ramp(time, at('when') + 5, 1)
  return (
    <>
      <PlainWall tint="#f1e0b8" />
      {ORDERS.map((wave, i) => {
        const x = 24 + i * 468
        const tone = (half: number) => ((half === 0) === (i === 0) ? BLUE : color.sauce)
        return (
          <g key={i} opacity={i ? ramp(time, at('when') + 1.2) : 1}>
            <rect x={x} y={10} width={444} height={346} rx={8} fill="#fffdf6" />
            <Curve wave={(p) => wave(p / 2)} x={x + 18} y={74} width={204} size={42} stroke={tone(0)} />
            <Curve wave={(p) => wave(0.5 + p / 2)} x={x + 222} y={74} width={204} size={42} stroke={tone(1)} />
            {[1, 2, 3].map((k) => <path key={k} d={`M${x + 18 + k * 102} 22V${22 + 106 * cut}`} stroke={color.ink} strokeWidth={5} strokeDasharray="9 7" opacity={cut > 0 ? 1 : 0} />)}
            <Arrow from={[x + 222, 140]} to={[x + 222, 168]} width={6} />
            <Spectrum x={x + 40} y={316} width={364} height={230} values={PAIR_BARS[i]!} grow={ramp(time, at('when') + 1.8 + i * 0.6, 1)} fill={(k) => (Math.abs(k - LOW) < 3 ? BLUE : color.sauce)} size={20} />
          </g>
        )
      })}
      <circle cx={480} cy={248} r={34} fill={color.ink} opacity={ramp(time, at('when') + 3.4)} /><text x={480} y={264} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.cheese} opacity={ramp(time, at('when') + 3.4)}>=</text>
    </>
  )
}
/** The tones of each short piece. */
function Pieces({ time, w }: Part) {
  const cut = at('when') + 5.4
  if (time < cut) {
    return (
      <g opacity={ramp(time, at('when') + 2.4)}>
        <Word x={480} y={432} text={w.whole} size={34} room={500} anchor="middle" weight={750} />
        <Word x={446} y={500} text={w.time} size={34} room={220} anchor="end" /><text x={490} y={502} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text><Mark x={550} y={488} ok={false} r={23} />
      </g>
    )
  }
  return (
    <g>
      {ORDERS.map((wave, i) => (
        <g key={i}>
          {Array.from({ length: CUTS }, (_, k) => {
            const x = 42 + i * 468 + k * 102
            const values = strengths((part) => wave((k + part) / CUTS), 4)
            const high = values[0]! < values[2]!
            return (
              <g key={k} opacity={ramp(time, cut + 0.1 + k * 0.4)}>
                <rect x={x + 3} y={382} width={96} height={104} rx={7} fill={color.track} />
                <Little x={x + 15} y={476} values={values} fill={high ? color.sauce : BLUE} />
              </g>
            )
          })}
          <Arrow from={[50 + i * 468, 506]} to={[330 + i * 468, 506]} width={5} />
          <Word x={350 + i * 468} y={515} text={w.time} size={26} room={100} />
        </g>
      ))}
    </g>
  )
}
function Little({ x, y, values, fill }: { x: number; y: number; values: readonly number[]; fill: string }): ReactNode {
  return <g>{values.map((value, i) => <rect key={i} x={x + i * 18.5} y={y - Math.max(4, value * 84)} width={14} height={Math.max(4, value * 84)} rx={3} fill={value > 0.4 ? fill : color.muted} />)}</g>
}
