import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { BeltPizza, ServerBox, TunnelSide, TunnelTop, WallSheet } from '../../../shop/ChanceParts'
import { chartX, chartY, type ChartArea } from '../../../shop/Charts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { DiningWall } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import { WallClock } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const BLUE = '#2f7fb0'
const GOLD = '#b06f00'

/** Little's law: how many come in, times how long each one stays. */
const inside = (comeIn: number, stay: number) => comeIn * stay
const OVEN = { rate: 2, stay: 10 }
const SHOP = { inside: 30, rate: 1 }
const WEB = { rate: 50, stay: 0.2 }
/** Two pizzas start in minute 0, two in minute 1 and so on. This counts the ones in the oven. */
const inOven = (minute: number) => OVEN.rate * Math.min(OVEN.stay, Math.floor(minute + 1e-6) + (minute > 0 ? 1 : 0))

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  return (
    <>
      {time < at('fill') ? <Side time={time} w={w} />
        : time < at('name') ? <Above time={time} w={w} />
        : time < at('turn') ? <Three time={time} w={w} />
        : time < at('use1') ? <Guests time={time} w={w} />
        : time < at('use2') ? <Requests time={time} w={w} lang={lang} />
        : time < at('use3') ? <Database time={time} w={w} />
        : time < at('rush') ? <Longer time={time} />
        : time < at('recap') ? <Rush time={time} w={w} />
        : <Above time={time} w={w} />}
      <Board>
        {time < at('fill') ? <Question time={time} w={w} />
          : time < at('times') ? <Filling time={time} w={w} />
          : time < at('name') ? <Product time={time} start={at('times')} w={w} />
          : time < at('write') ? <InOut time={time} w={w} />
          : time < at('turn') ? <Formula time={time} w={w} />
          : time < at('use1') ? <Turned time={time} w={w} />
          : time < at('use2') ? <SameTime time={time} w={w} lang={lang} />
          : time < at('use3') ? <Lines time={time} w={w} />
          : time < at('rush') ? <Growing time={time} w={w} />
          : time < at('recap') ? <Peak time={time} w={w} />
          : <Product time={time} start={at('recap')} w={w} />}
      </Board>
      <Cut time={time} at={[at('fill'), at('name'), at('turn'), at('use1'), at('use2'), at('use3'), at('rush'), at('recap')]} />
    </>
  )
}

/** The closed oven from the side. Every minute two pizzas ride in. */
function Side({ time, w }: { time: number; w: Words }) {
  const minute = (time - at('open')) / 1.5 + 0.9
  const [x, width] = [560, 480]
  const speed = width / OVEN.stay
  const start = x - width / 2 - 156
  return (
    <g>
      <PlainWall tint="#ffe3b0" />
      <Person x={106} y={362} look={OWNER} time={time} mood={0.6} arms={time >= at('ask') ? 'point' : 'down'} />
      <Bubble x={106} y={156} shift={0} text={w.howMany} size={26} opacity={ramp(time, at('ask') + 1.4)} />
      <TunnelSide x={x} width={width} belt={226} run={minute * speed} time={time} closed>
        {Array.from({ length: 16 }, (_, k) => {
          const px = start + (minute - k) * speed
          const gone = px > x + width / 2 + 150
          return px > start - 1 && !gone && (
            <g key={k}>
              <Pizza x={px} y={223} size={21} order={k % 3} baked={clamp((px - x + width / 2) / width)} />
              <Pizza x={px} y={211} size={21} order={(k + 1) % 3} baked={clamp((px - x + width / 2) / width)} />
            </g>
          )
        })}
      </TunnelSide>
      <text x={x} y={203} fontSize={78} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('ask') + 1)}>?</text>
      <Plate x={218} y={62} size={25} text={fill(w.perMinute, { n: OVEN.rate })} fill={color.leaf} opacity={ramp(time, at('open') + 1)} />
      <g opacity={ramp(time, at('open') + 3.4)}>
        <path d={`M${x - width / 2} 62V74H${x + width / 2}V62`} stroke={color.ink} strokeWidth={5} fill="none" strokeLinejoin="round" />
        <Plate x={x} y={38} size={27} text={fill(w.minutes, { n: OVEN.stay })} fill={GOLD} />
      </g>
    </g>
  )
}

function Question({ time, w }: { time: number; w: Words }) {
  const show = (start: number) => ramp(time, start, 0.5)
  return (
    <g>
      <Node x={176} y={452} width={270} height={84} size={34} text={fill(w.perMinute, { n: OVEN.rate })} fill="#d6ebe0" ink={color.leaf} opacity={show(at('open') + 0.8)} />
      <Node x={480} y={452} width={210} height={84} size={40} text={fill(w.minutes, { n: OVEN.stay })} fill="#fff3cf" ink={GOLD} opacity={show(at('open') + 3.4)} />
      <Node x={786} y={452} width={260} height={84} size={40} text={`${w.inside}: ?`} fill="#fff" stroke={color.ink} dashed opacity={show(at('ask') + 0.6)} />
    </g>
  )
}

/** Minutes on the clock of the oven. */
function ovenMinute(time: number) {
  if (time >= at('recap')) return 20 + (time - at('recap')) * 0.7
  const [f, s] = [time - at('fill'), time - at('steady')]
  if (s < 0) return f < 2.4 ? 0.95 * ease(clamp((f - 0.3) / 1.6)) : mix(0.95, 4.95, ease(clamp((f - 2.4) / 2.4)))
  return s < 2.6 ? mix(4.95, 10, s / 2.6) : 10 + (s - 2.6) * 0.8
}

const TUNNEL = { from: 170, to: 790, y: 104, height: 164 }
const STEP = (TUNNEL.to - TUNNEL.from) / OVEN.stay

function Above({ time, w }: { time: number; w: Words }) {
  const m = ovenMinute(time)
  const recap = time >= at('recap')
  const many = Math.ceil(m) + 1
  return (
    <g>
      <TunnelTop {...TUNNEL} run={m * STEP} time={time}>
        {Array.from({ length: many + 4 }, (_, k) => {
          const x = TUNNEL.from + (m - k) * STEP
          return x > -30 && x < 990 && [0, 1].map((row) => (
            <BeltPizza key={`${k}${row}`} x={x} y={TUNNEL.y + 42 + row * 80} r={27} baked={(x - TUNNEL.from) / (TUNNEL.to - TUNNEL.from)} />
          ))
        })}
      </TunnelTop>
      <WallClock x={36} y={332} hour={6 + m / 60} minute={m} r={25} />
      <Plate x={118} y={332} size={24} text={fill(w.minutes, { n: Math.floor(m + 0.06) })} />
      {recap
        ? <Plate x={480} y={36} size={40} text="Little’s law" opacity={ramp(time, at('recap') + 0.3)} />
        : <Plate x={480} y={36} size={34} text={`${w.inside}: ${inOven(m)}`} fill={inOven(m) === 20 ? color.sauce : color.ink} />}
      {!recap && time >= at('times') && (
        <g opacity={ramp(time, at('times') + 0.3)}>
          <path d={`M${TUNNEL.from + 8} 306V318H${TUNNEL.to - 8}V306`} stroke={GOLD} strokeWidth={6} fill="none" strokeLinejoin="round" />
          <Plate x={560} y={336} size={27} text={fill(w.minutes, { n: OVEN.stay })} fill={GOLD} />
        </g>
      )}
    </g>
  )
}

/** How many are inside after each minute. */
function Filling({ time, w }: { time: number; w: Words }) {
  const m = ovenMinute(time)
  return (
    <g>
      <RowLabel y={424}>{w.inside}</RowLabel>
      <text x={28} y={526} fontSize={22} fontWeight={650} fill={color.inkSoft}>{fill(w.minutes, { n: '' }).trim()}</text>
      <path d="M150 412H920" stroke={color.muted} strokeWidth={3} strokeDasharray="8 8" />
      <path d="M150 502H920" stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
      {Array.from({ length: 14 }, (_, i) => {
        const minute = i + 1
        const n = OVEN.rate * Math.min(minute, OVEN.stay)
        // Once the oven is full, a new column stands there at once.
        const rise = clamp(m + 0.06 - i)
        const grow = minute > OVEN.stay ? Math.floor(rise) : rise
        return grow > 0 && (
          <g key={i}>
            <rect x={160 + i * 54} y={502 - n * 4.5 * grow} width={42} height={n * 4.5 * grow} rx={3} fill={n === 20 ? color.sauce : color.leaf} />
            <text x={181 + i * 54} y={502 - n * 4.5 * grow - 6} fontSize={22} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={grow >= 0.95 ? 1 : 0}>{n}</text>
            <text x={181 + i * 54} y={526} fontSize={21} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{minute}</text>
          </g>
        )
      })}
    </g>
  )
}

function Product({ time, start, w }: { time: number; start: number; w: Words }) {
  const show = (d: number) => ramp(time, start + d, 0.5)
  return (
    <g direction="ltr">
      <Node x={170} y={438} width={250} height={84} size={34} text={fill(w.perMinute, { n: OVEN.rate })} fill="#d6ebe0" ink={color.leaf} opacity={show(0.3)} />
      <text x={170} y={514} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.leaf} opacity={show(0.3)}>{w.comes}</text>
      <text x={336} y={454} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(1.4)}>×</text>
      <Node x={480} y={438} width={220} height={84} size={38} text={fill(w.minutes, { n: OVEN.stay })} fill="#fff3cf" ink={GOLD} opacity={show(1.4)} />
      <text x={480} y={514} fontSize={26} fontWeight={650} textAnchor="middle" fill={GOLD} opacity={show(1.4)}>{w.stays}</text>
      <text x={630} y={454} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(2.6)}>=</text>
      <Node x={780} y={438} width={200} height={90} size={56} text={`${inside(OVEN.rate, OVEN.stay)}`} fill={color.sauce} ink="#fff" opacity={show(2.6)} />
      <text x={780} y={514} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={show(2.6)}>{w.inside}</text>
    </g>
  )
}

/** Oven, shop and server: things go in, stay, and come out. */
function Three({ time, w }: { time: number; w: Words }) {
  const start = at('name')
  const written = time >= at('write')
  const plate = written ? 0 : ramp(time, start + 0.4)
  const boxes = [{ x: 170, name: w.oven, d: 0.8 }, { x: 480, name: w.shop, d: 3.4 }, { x: 790, name: w.server, d: 4.8 }]
  return (
    <g>
      <PlainWall tint="#d6e6c8" />
      <Plate x={480} y={42} size={42} text="Little’s law" opacity={written ? 1 : plate} />
      {boxes.map(({ x, name, d }, k) => {
        const seen = written ? 1 : ramp(time, start + d, 0.5)
        return (
          <g key={k} opacity={seen}>
            <rect x={x - 92} y={96} width={184} height={186} rx={14} fill={['#6b2a17', '#ffe2a8', '#33474b'][k]} stroke={color.ink} strokeWidth={6} />
            {k === 1 && <path d={`M${x - 104} 98H${x + 104}V120Q${x + 87} 142 ${x + 69} 120Q${x + 52} 142 ${x + 35} 120Q${x + 17} 142 ${x} 120Q${x - 17} 142 ${x - 35} 120Q${x - 52} 142 ${x - 69} 120Q${x - 87} 142 ${x - 104} 120Z`} fill={color.sauce} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />}
            {k === 2 && [0, 1, 2].map((i) => <circle key={i} cx={x + 74 - i * 18} cy={114} r={5.5} fill="#7be0a0" />)}
            {k === 0 && <path d={`M${x - 60} 110v158M${x} 110v158M${x + 60} 110v158`} stroke="#ff8f4a" strokeWidth={9} strokeLinecap="round" opacity={0.5} />}
            {Array.from({ length: 7 }, (_, i) => {
              const t = (time * 0.16 + i / 7) % 1
              const px = x - 144 + t * 288
              const py = [168, 214, 250][i % 3]!
              const fade = clamp(t * 8) * clamp((1 - t) * 8)
              return (
                <g key={i} opacity={fade}>
                  {k === 0 && <BeltPizza x={px} y={py - 10} r={18} baked={t} />}
                  {k === 1 && <GuestHead x={px} y={py} look={i} r={17} />}
                  {k === 2 && <rect x={px - 17} y={py - 15} width={34} height={24} rx={4} fill="#fffefa" stroke={BLUE} strokeWidth={4} />}
                </g>
              )
            })}
            <text x={x} y={326} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>
          </g>
        )
      })}
    </g>
  )
}

function InOut({ time, w }: { time: number; w: Words }) {
  const show = (d: number) => ramp(time, at('name') + d, 0.5)
  return (
    <g>
      <text x={150} y={464} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={show(0.3)}>{w.in}</text>
      <Arrow from={[220, 452]} to={[330, 452]} width={8} stroke={color.leaf} opacity={show(0.3)} />
      <g opacity={show(1)}>
        <rect x={350} y={394} width={260} height={116} rx={12} fill="#fbe3df" stroke={color.sauce} strokeWidth={5} />
        <text x={480} y={464} fontSize={fitSize(w.inside, 38, 230)} fontWeight={750} textAnchor="middle" fill={color.sauce}>{w.inside}</text>
      </g>
      <Arrow from={[630, 452]} to={[740, 452]} width={8} stroke={GOLD} opacity={show(1.8)} />
      <text x={812} y={464} fontSize={36} fontWeight={750} textAnchor="middle" fill={GOLD} opacity={show(1.8)}>{w.out}</text>
    </g>
  )
}

function Formula({ time, w }: { time: number; w: Words }) {
  const show = (d: number) => ramp(time, at('write') + d, 0.5)
  const signs = [
    { x: 190, sign: 'L', note: w.inside, tone: color.sauce, d: 1.4 }, { x: 340, sign: '=', note: '', tone: color.ink, d: 1.4 },
    { x: 480, sign: 'λ', note: w.comes, tone: color.leaf, d: 3.2 }, { x: 620, sign: '×', note: '', tone: color.ink, d: 3.2 },
    { x: 770, sign: 'W', note: w.stays, tone: GOLD, d: 5 },
  ]
  return (
    <g direction="ltr">
      {signs.map(({ x, sign, note, tone, d }) => (
        <g key={x} opacity={sign === 'L' || sign === '=' ? show(0.3) : show(sign === '×' || sign === 'λ' ? 0.7 : 1.1)}>
          <text x={x} y={464} fontSize={note ? 78 : 56} fontWeight={750} textAnchor="middle" fill={tone}>{sign}</text>
          {note && <text x={x} y={514} fontSize={29} fontWeight={700} textAnchor="middle" fill={tone} opacity={show(d)}>{note}</text>}
        </g>
      ))}
    </g>
  )
}

/** A full shop. One guest comes in each minute, and one goes out. */
function Guests({ time, w }: { time: number; w: Words }) {
  const t = (time - at('turn') - 2.6) / 1.6
  const turn = Math.max(0, Math.floor(t))
  const part = clamp(t - turn)
  const moving = t > 0
  const seat = (i: number) => [246 + (i % 10) * 52, 92 + Math.floor(i / 10) * 86] as const
  const leaving = (turn * 7 + 4) % SHOP.inside
  const [sx, sy] = seat(leaving)
  return (
    <g>
      <DiningWall />
      <rect x={196} y={34} width={568} height={300} rx={14} fill="#fffaf0" stroke={color.woodDark} strokeWidth={8} />
      {[0, 1, 2].map((row) => <rect key={row} x={216} y={120 + row * 86} width={528} height={16} rx={5} fill={color.wood} />)}
      {Array.from({ length: SHOP.inside }, (_, i) => {
        const [x, y] = seat(i)
        const seen = ramp(time, at('turn') + 0.3 + (i % 10) * 0.06, 0.3)
        return moving && i === leaving ? null : <GuestHead key={i} x={x} y={y} look={(i * 3 + (i < turn ? 1 : 0)) % 7} r={23} opacity={seen} />
      })}
      {moving && (
        <g>
          <GuestHead x={mix(sx, 1000, ease(clamp(part * 1.6)))} y={mix(sy, 290, ease(clamp(part * 1.6)))} look={(leaving * 3) % 7} r={23} />
          <GuestHead x={mix(-40, sx, ease(clamp((part - 0.35) / 0.65)))} y={mix(290, sy, ease(clamp((part - 0.35) / 0.65)))} look={(leaving * 3 + 1) % 7} r={23} />
        </g>
      )}
      <Plate x={98} y={210} size={25} text={fill(w.perMinute, { n: SHOP.rate })} fill={color.leaf} />
      <Arrow from={[40, 256]} to={[170, 256]} width={9} stroke={color.leaf} />
      <Arrow from={[790, 256]} to={[920, 256]} width={9} stroke={GOLD} />
    </g>
  )
}

function Turned({ time, w }: { time: number; w: Words }) {
  const show = (d: number) => ramp(time, at('turn') + d, 0.5)
  return (
    <g direction="ltr">
      <g opacity={show(0.3)}>
        <text x={140} y={452} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}><tspan fill={GOLD}>W</tspan> = <tspan fill={color.sauce}>L</tspan> ÷ <tspan fill={color.leaf}>λ</tspan></text>
      </g>
      <path d="M284 392V516" stroke={color.track} strokeWidth={5} />
      <Node x={380} y={438} width={124} height={80} size={48} text={`${SHOP.inside}`} fill="#fbe3df" ink={color.sauce} opacity={show(1.8)} />
      <text x={380} y={514} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={show(1.8)}>{w.inside}</text>
      <text x={478} y={454} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(3.2)}>÷</text>
      <Node x={576} y={438} width={124} height={80} size={48} text={`${SHOP.rate}`} fill="#d6ebe0" ink={color.leaf} opacity={show(3.2)} />
      <text x={576} y={514} fontSize={fitSize(w.comes, 26, 160)} fontWeight={650} textAnchor="middle" fill={color.leaf} opacity={show(3.2)}>{w.comes}</text>
      <text x={674} y={454} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(5)}>=</text>
      <Node x={816} y={438} width={210} height={84} size={44} text={fill(w.minutes, { n: SHOP.inside / SHOP.rate })} fill={GOLD} ink="#fff" opacity={show(5)} />
      <text x={816} y={514} fontSize={26} fontWeight={650} textAnchor="middle" fill={GOLD} opacity={show(5)}>{w.stays}</text>
    </g>
  )
}

/** Requests ride through the server, one every 0.02 seconds. Always ten are inside. */
function Requests({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  // One second of the film is 0.05 seconds in the server.
  const clock = 0.2 + (time - at('use1')) * 0.05
  const [from, to] = [250, 730]
  const pixels = (to - from) / WEB.stay
  const first = Math.floor((clock - 0.6) * WEB.rate)
  const all = Array.from({ length: 44 }, (_, i) => first + i).map((k) => ({ k, x: from + (clock - (k + 0.5) / WEB.rate) * pixels })).filter(({ x }) => x > -20 && x < 980)
  const now = all.filter(({ x }) => x >= from && x < to).length
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      <path d="M0 210H960" stroke={color.ink} strokeWidth={7} />
      <rect x={from - 12} y={84} width={to - from + 24} height={224} rx={16} fill="#33474b" stroke={color.ink} strokeWidth={6} />
      <path d={`M${from - 40} 330H${to + 40}`} stroke="#5d7378" strokeWidth={10} strokeLinecap="round" />
      <text x={from + 14} y={122} fontSize={28} fontWeight={700} fill="#fff">{w.server}</text>
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={to - 16 - i * 22} cy={112} r={6.5} fill={Math.sin(time * 8 + i * 2) > -0.3 ? '#7be0a0' : color.leaf} />)}
      <rect x={from} y={150} width={to - from} height={120} rx={8} fill="#22312d" />
      {all.map(({ k, x }) => {
        const inBox = x >= from && x < to
        return (
          <g key={k} transform={`translate(${x} 210)`}>
            <rect x={-19} y={-26} width={38} height={52} rx={5} fill={inBox ? '#ffe9ae' : '#fffefa'} stroke={inBox ? '#d9930d' : BLUE} strokeWidth={4} />
            <path d="M-10-12H10M-10 0H10M-10 12H3" stroke={inBox ? GOLD : BLUE} strokeWidth={4} strokeLinecap="round" />
          </g>
        )
      })}
      <Plate x={120} y={132} size={25} text={fill(w.perSecond, { n: WEB.rate })} fill={color.leaf} opacity={ramp(time, at('use1') + 0.6)} />
      <Plate x={480} y={40} size={29} text={`${w.inside}: ${now}`} fill={color.sauce} opacity={ramp(time, at('use1') + 4.6)} />
      <Plate x={846} y={132} size={25} text={fill(w.seconds, { n: formatNumber(WEB.stay, lang) })} fill={GOLD} opacity={ramp(time, at('use1') + 2.6)} />
    </g>
  )
}

function SameTime({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('use1') + d, 0.5)
  return (
    <g direction="ltr">
      <Node x={176} y={450} width={260} height={88} size={36} text={fill(w.perSecond, { n: WEB.rate })} fill="#d6ebe0" ink={color.leaf} opacity={show(0.4)} />
      <text x={344} y={466} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(2.4)}>×</text>
      <Node x={484} y={450} width={200} height={88} size={42} text={fill(w.seconds, { n: formatNumber(WEB.stay, lang) })} fill="#fff3cf" ink={GOLD} opacity={show(2.4)} />
      <text x={628} y={466} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={show(4.4)}>=</text>
      <Node x={786} y={450} width={200} height={94} size={60} text={`${inside(WEB.rate, WEB.stay)}`} fill={color.sauce} ink="#fff" opacity={show(4.4)} />
    </g>
  )
}

const FEW = 5
/** What five lines can do: each one is free again after 0.2 seconds. */
const SERVED = FEW / WEB.stay
/** Seconds that have passed in the picture with five lines. */
const pileTime = (time: number) => clamp((time - at('use2') - 3.4) / 2.6) * 1.6
const pile = (time: number) => Math.round((WEB.rate - SERVED) * pileTime(time))

function Database({ time, w }: { time: number; w: Words }) {
  const cut = ease(clamp((time - at('use2') - 3) / 0.5))
  const n = pile(time)
  return (
    <g>
      <PlainWall tint="#cfe6f2" />
      <path d="M190 330H560M690 344H900" stroke="#5d7378" strokeWidth={12} strokeLinecap="round" />
      <ServerBox x={500} y={330} width={130} height={280} time={time} load={cut > 0.5 ? 0.98 : 0.6} text={w.server} />
      {Array.from({ length: 10 }, (_, i) => {
        const y = 72 + i * 26
        const here = i % 2 === 0 ? 1 : 1 - cut
        const t = (time * 0.9 + i * 0.37) % 1
        return here > 0 && (
          <g key={i} opacity={here}>
            <path d={`M565 ${y}H722`} stroke={color.ink} strokeWidth={6} />
            <circle cx={565 + 157 * (t < 0.5 ? t * 2 : 2 - t * 2)} cy={y} r={8} fill="#d9930d" stroke={color.ink} strokeWidth={2.5} />
          </g>
        )
      })}
      <g>
        <path d="M716 72V312Q716 344 800 344T884 312V72Z" fill="#4b8fc4" stroke={color.ink} strokeWidth={5} />
        <path d="M716 152Q716 184 800 184T884 152M716 232Q716 264 800 264T884 232" stroke={color.ink} strokeWidth={5} fill="none" />
        <ellipse cx={800} cy={72} rx={84} ry={30} fill="#8fc0e4" stroke={color.ink} strokeWidth={5} />
      </g>
      <Plate x={644} y={34} size={26} text={`${cut > 0.5 ? FEW : 10} ${w.lines}`} fill={cut > 0.5 ? color.sauce : color.leaf} />
      {Array.from({ length: Math.max(n, 2) }, (_, i) => {
        const [x, y] = [398 - Math.floor(i / 5) * 44, 292 - (i % 5) * 50]
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-18} y={-20} width={36} height={40} rx={5} fill="#fffefa" stroke={n > 8 ? color.sauce : BLUE} strokeWidth={4} />
            <path d="M-9-7H9M-9 5H4" stroke={n > 8 ? color.sauce : BLUE} strokeWidth={4} strokeLinecap="round" />
          </g>
        )
      })}
      {n > 3 && <Plate x={250} y={40} size={26} text={`${w.waiting}: ${n}`} fill={color.sauce} />}
    </g>
  )
}

function Lines({ time, w }: { time: number; w: Words }) {
  const rows = [{ n: 10, served: WEB.rate, ok: true, d: 0.5 }, { n: FEW, served: SERVED, ok: false, d: 3.4 }]
  return (
    <g>
      {rows.map(({ n, served, ok, d }, i) => (
        <g key={n} opacity={ramp(time, at('use2') + d, 0.5)} direction="ltr">
          <Node x={126} y={418 + i * 74} width={196} height={58} size={30} text={`${n} ${w.lines}`} fill={ok ? '#d6ebe0' : '#fbe3df'} ink={ok ? color.leaf : color.sauce} />
          <text x={250} y={429 + i * 74} fontSize={30} fontWeight={700} fill={color.ink}>{WEB.rate} {w.in}</text>
          <Arrow from={[384, 418 + i * 74]} to={[444, 418 + i * 74]} />
          <rect x={466} y={396 + i * 74} width={(served / WEB.rate) * 200} height={44} rx={5} fill={ok ? color.leaf : color.sauce} />
          {!ok && <rect x={466} y={396 + i * 74} width={200} height={44} rx={5} fill="none" stroke={color.sauce} strokeWidth={3} strokeDasharray="8 6" />}
          <text x={690} y={429 + i * 74} fontSize={30} fontWeight={700} fill={ok ? color.leaf : color.sauce}>{served} {w.out}</text>
          <Mark x={888} y={418 + i * 74} ok={ok} r={23} />
        </g>
      ))}
    </g>
  )
}

/** Three guests come, two leave. So the line gets longer by one each time. */
const RATES = { in: 3, out: 2 }
const queueMinute = (time: number) => clamp((time - at('use3') - 0.3) / 4.6) * 9
const queueLength = (minute: number) => 2 + (RATES.in - RATES.out) * minute

function Longer({ time }: { time: number }) {
  const minute = queueMinute(time)
  const n = Math.floor(queueLength(minute))
  return (
    <g>
      <PlainWall tint="#ffd9c9" />
      <rect x={742} y={70} width={218} height={298} fill={color.woodDark} />
      <rect x={764} y={116} width={176} height={128} rx={6} fill="#ffe2a8" />
      <Person x={860} y={372} look={OWNER} time={time} mood={n > 7 ? -0.6 : 0.4} facing={-1} arms={n > 7 ? 'wave' : 'hold'} scale={1.12} />
      <rect x={742} y={240} width={218} height={128} fill={color.counter} />
      <rect x={730} y={232} width={230} height={16} rx={6} fill="#f4f8f7" />
      <path d="M730 70H960V96Q941 122 922 96Q903 122 884 96Q865 122 845 96Q826 122 807 96Q788 122 769 96Q750 122 730 96Z" fill={color.sauce} stroke="#fffefa" strokeWidth={4} />
      {Array.from({ length: n + 1 }, (_, i) => {
        const here = clamp(queueLength(minute) - i)
        const x = 682 - i * 62
        return here > 0 && <Person key={i} x={mix(x - 160, x, ease(here))} y={360} look={(i * 2 + 1) % 7} time={time + i} mood={i < 3 ? 0.2 : -0.5} walking={here < 1} scale={0.86} />
      })}
    </g>
  )
}

function Growing({ time, w }: { time: number; w: Words }) {
  const minute = queueMinute(time)
  const area: ChartArea = { x: 470, y: 392, width: 420, height: 106, maxX: 9, maxY: 11 }
  return (
    <g>
      <g direction="ltr">
        <Node x={110} y={420} width={160} height={58} size={32} text={`${RATES.in} ${w.in}`} fill="#d6ebe0" ink={color.leaf} />
        <text x={218} y={432} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>&gt;</text>
        <Node x={326} y={420} width={160} height={58} size={32} text={`${RATES.out} ${w.out}`} fill="#fff3cf" ink={GOLD} />
      </g>
      <text x={30} y={504} fontSize={32} fontWeight={700} fill={color.sauce}>{w.queue}: {Math.floor(queueLength(minute))}</text>
      <path d="M470 384V498H904" stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M470 498V${chartY(area, 2)}L${chartX(area, minute)} ${chartY(area, queueLength(minute))}V498Z`} fill="#fbe3df" />
      <path d={`M470 ${chartY(area, 2)}L${chartX(area, minute)} ${chartY(area, queueLength(minute))}`} stroke={color.sauce} strokeWidth={7} strokeLinecap="round" />
      <circle cx={chartX(area, minute)} cy={chartY(area, queueLength(minute))} r={9} fill={color.sauce} />
      <text x={900} y={526} fontSize={23} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.time}</text>
    </g>
  )
}

/** Guests in the shop at each hour, from 12 to 22. */
const HOURS = [12, 14, 8, 4, 3, 6, 16, 38, 26, 12, 4] as const
const NOON = 12
const RUSH = 19
const AVERAGE = HOURS.reduce<number>((a, b) => a + b, 0) / HOURS.length

function Rush({ time, w }: { time: number; w: Words }) {
  const start = at('rush')
  const shown = clamp((time - start - 0.4) / 0.42, 0, HOURS.length)
  const seven = ramp(time, start + 4.6, 0.5)
  const area = { x: 80, floor: 296, unit: 5.6, step: 58 }
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      <WallSheet x={30} y={14} width={700} height={336} />
      <path d={`M64 ${area.floor}H706`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
      {HOURS.map((n, i) => {
        const grow = ease(clamp(shown - i))
        const rush = i + NOON === RUSH
        const x = area.x + i * area.step
        return (
          <g key={i}>
            <rect x={x} y={area.floor - n * area.unit * grow} width={42} height={n * area.unit * grow} rx={3} fill={rush ? color.sauce : '#8fbfd9'} />
            <text x={x + 21} y={area.floor + 30} fontSize={23} fontWeight={rush ? 750 : 650} textAnchor="middle" fill={rush ? color.sauce : color.inkSoft}>{i + NOON}</text>
          </g>
        )
      })}
      <g opacity={ramp(time, start + 2)}>
        <path d={`M64 ${area.floor - AVERAGE * area.unit}H706`} stroke={color.ink} strokeWidth={4} strokeDasharray="12 9" />
        <Plate x={307} y={150} size={26} text={`${w.average}: ${Math.round(AVERAGE)}`} />
        <path d={`M307 174V${area.floor - AVERAGE * area.unit - 4}`} stroke={color.ink} strokeWidth={4} />
      </g>
      {HOURS.map((n, i) => shown >= i + 1 && (
        <text key={i} x={area.x + i * area.step + 21} y={area.floor - n * area.unit - 8} fontSize={23} fontWeight={750} textAnchor="middle" fill={i + NOON === RUSH ? color.sauce : color.ink} stroke="#fffefa" strokeWidth={7} paintOrder="stroke">{n}</text>
      ))}
      <WallClock x={846} y={92} hour={mix(0, 7, ease(clamp(shown / 7)))} minute={0} r={56} />
      {Array.from({ length: 5 }, (_, i) => <Person key={i} x={762 + i * 42} y={i % 2 ? 362 : 348} look={i + 1} time={time + i} mood={-0.4} scale={0.72} opacity={seven} />)}
    </g>
  )
}

function Peak({ time, w }: { time: number; w: Words }) {
  const peak = HOURS[RUSH - NOON]!
  const rows = [{ name: w.average, n: Math.round(AVERAGE), tone: color.ink, d: 1.8 }, { name: `${RUSH}:00`, n: peak, tone: color.sauce, d: 4.4 }]
  return (
    <g>
      {rows.map(({ name, n, tone, d }, i) => (
        <g key={i} opacity={ramp(time, at('rush') + (i ? d : 0.3), 0.4)}>
          <RowLabel y={426 + i * 74}>{name}</RowLabel>
          {Array.from({ length: n }, (_, k) => {
            const seen = ramp(time, at('rush') + d + k * 0.03, 0.2)
            return <circle key={k} cx={184 + (k % 20) * 27} cy={(n > 20 ? 404 : 416) + i * 74 + Math.floor(k / 20) * 27} r={10.5} fill={i ? tone : BLUE} opacity={seen} />
          })}
          <text x={744} y={430 + i * 74} fontSize={fitSize(`${n} ${w.guests}`, 34, 200)} fontWeight={750} fill={tone} opacity={ramp(time, at('rush') + d)}>{n} {w.guests}</text>
        </g>
      ))}
    </g>
  )
}
