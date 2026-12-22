import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { type ChartArea, chartX, chartY, DotRow, Easel } from '../../../shop/Charts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { gifts, mean, median, orders, otherDay, places, shared, sorted, sum } from './orders'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const [MEAN, MEDIAN, TOTAL] = [mean(orders), median(orders), sum(orders)]
const order = places(orders)
const swaps = gifts(orders)
const [FLOOR, BOX] = [356, 6.2] as const
const slot = (place: number) => 176 + place * 116
/** The number of the party guest, who starts in the third place. */
const PARTY = orders.indexOf(50)
const GUESTS = [1, 0, 4, 2, 5, 3, 6] as const
/** In the middle of this line, the picture changes from the dough to a guest. */
const guestTurn = at('both') + 5.6

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const row = time < at('both') || time >= at('recap')

  return (
    <>
      {row ? <Row {...part} />
        : time < guestTurn ? <Dough {...part} />
        : time < at('computer') ? <Typical {...part} />
        : time < at('shape') ? <Website {...part} />
        : <TwoDays {...part} />}
      {time >= at('name') && time < at('both') && <Names time={time} />}
      <Plate x={450} y={44} size={32} text="Mean & median" opacity={show('recap')} />
      <Board>
        {time < at('mean') || (time >= at('nobody') && time < at('line')) || (time >= at('name') && time < at('both')) ? <Dots {...part} />
          : time < at('nobody') ? <Share {...part} />
          : time < at('name') ? <Sorted {...part} />
          : time < at('computer') ? <Uses {...part} />
          : time < at('shape') ? <Dots {...part} />
          : time < at('picture') ? <SameNumbers {...part} />
          : time < at('recap') ? <Shapes time={time} />
          : <Recap {...part} />}
      </Board>
      <Cut time={time} at={[at('both'), guestTurn, at('computer'), at('shape'), at('recap')]} />
    </>
  )
}

/** A stack of flat pizza boxes with its number on top. */
function Stack({ x, count, label, tone = color.ink, opacity = 1 }: { x: number; count: number; label?: string; tone?: string; opacity?: number }) {
  const top = FLOOR - count * BOX
  return (
    <g opacity={opacity}>
      <ellipse cx={x} cy={FLOOR} rx={30} ry={5} fill="url(#ground)" />
      {Array.from({ length: count }, (_, i) => (
        <g key={i}>
          <rect x={x - 25} y={FLOOR - (i + 1) * BOX} width={50} height={BOX - 0.8} rx={1.2} fill={i % 2 ? '#e2b87c' : '#eccb98'} />
          <rect x={x - 25} y={FLOOR - (i + 1) * BOX} width={7} height={BOX - 0.8} fill={color.sauce} />
        </g>
      ))}
      {label && <Node x={x} y={top - 21} width={48} height={33} size={25} text={label} fill={tone} ink="#fff" />}
    </g>
  )
}

/** Seven guests with their boxes. They come in, share, and line up. */
function Row({ time, w }: Part) {
  const line = time >= at('recap') ? 1 : clamp((time - at('line') - 0.6) / 3)
  const moved = time < at('nobody') ? clamp((time - at('mean') - 1.8) / 4.2) * swaps.length : (1 - ramp(time, at('nobody'), 0.8)) * swaps.length
  const sharing = time >= at('mean') && time < at('line')
  const stacks = sharing ? shared(orders, Math.floor(moved)) : orders
  const flying = sharing && time < at('nobody') && moved > 0 && moved < swaps.length ? swaps[Math.floor(moved)] : undefined
  const level = during(script, time, 'nobody', 'line') + during(script, time, 'name', 'both')
  const middle = time >= at('middle')
  const spotlight = middle ? ramp(time, at('middle') + 3.4) : 0
  const levelY = FLOOR - MEAN * BOX
  const x = (i: number) => mix(slot(i), slot(order[i]!), ease(line))
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      {spotlight > 0 && (
        <g opacity={spotlight}>
          <path d={`M${slot(3) - 24} 0H${slot(3) + 34}L${slot(3) + 68} 366H${slot(3) - 58}Z`} fill={color.cheese} opacity={0.5} />
        </g>
      )}
      {orders.map((_, i) => {
        const enter = ramp(time, at('open') + 0.2 + i * 0.5, 0.9)
        if (enter <= 0) return null
        const px = mix(1040, x(i), enter)
        const now = stacks[i]!
        const walking = enter < 1 || (line > 0 && line < 1 && order[i] !== i)
        const quiet = middle && order[i] !== 3 ? 1 - 0.55 * spotlight * (time < at('name') ? 1 : 0) : 1
        const sad = time >= at('nobody') && time < at('line')
        return (
          <g key={i} opacity={quiet}>
            <Person x={px - 26} y={FLOOR + 4} look={GUESTS[i]!} time={time} scale={0.72} walking={walking} mood={sad ? -0.3 : 0.7} arms={i === PARTY && time < at('question') ? 'wave' : 'down'} />
            <Stack x={px + 32} count={now} label={String(now)} tone={sharing && now === MEAN ? color.leaf : i === PARTY ? color.sauce : color.ink} />
            {time >= at('nobody') && time < at('line') && <Mark x={px + 32} y={levelY - (now > MEAN ? 0 : 40)} ok={false} r={15} opacity={ramp(time, at('nobody') + 1.6 + i * 0.35)} />}
          </g>
        )
      })}
      {flying !== undefined && [0, 0.5].map((shift) => {
        const t = (moved + shift) % 1
        const [fromX, toX] = [slot(PARTY) + 32, slot(flying) + 32]
        const [fromY, toY] = [FLOOR - stacks[PARTY]! * BOX, FLOOR - (stacks[flying]! + 1) * BOX]
        return <rect key={shift} x={mix(fromX, toX, t) - 25} y={mix(fromY, toY, t * t) - 14} width={50} height={BOX} rx={1.5} fill="#eccb98" stroke={color.sauce} strokeWidth={1.5} />
      })}
      {level > 0 && (
        <g opacity={level}>
          <path d={`M130 ${levelY}H948`} stroke={color.leaf} strokeWidth={5} strokeDasharray="14 9" />
          <Node x={110} y={levelY - 6} width={34} height={36} size={26} text={String(MEAN)} fill={color.leaf} ink="#fff" />
        </g>
      )}
      <Person x={62} y={364} look={OWNER} time={time} mood={time >= at('nobody') && time < at('line') ? -0.6 : time < at('mean') ? 0.1 : 0.8} arms={time >= at('line') && time < at('middle') ? 'point' : 'down'} />
      <Bubble x={slot(PARTY) - 26} y={228} shift={-38} text={w.party} opacity={ramp(time, at('open') + 3) * during(script, time, 'open', 'question')} />
      <Bubble x={62} y={146} shift={10} text={w.normal} opacity={during(script, time, 'question', 'mean')} />
      <Bubble x={62} y={146} shift={10} text={w.nobody} opacity={ramp(time, at('nobody') + 1.4) * during(script, time, 'nobody', 'line')} />
      {middle && time < at('name') && [0, 1].map((side) => {
        const [from, to] = side ? [slot(4) - 46, slot(6) + 56] : [slot(0) - 46, slot(2) + 56]
        const shown = ramp(time, at('middle') + 1.6 + side * 0.9)
        return (
          <g key={side} opacity={shown}>
            <path d={`M${from} 214V202H${side ? slot(5) + 48 : to}V214`} stroke={color.ink} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <Node x={side ? slot(4.5) : slot(1)} y={172} width={140} height={42} size={25} text={side ? w.right : w.left} fill="#fff" />
          </g>
        )
      })}
    </g>
  )
}

function Names({ time }: { time: number }) {
  const [a, b] = [ramp(time, at('name') + 1), ramp(time, at('name') + 4.2)]
  return (
    <g>
      <Arrow from={[slot(1) + 61, 98]} to={[slot(1) + 61, FLOOR - MEAN * BOX - 6]} grow={a} stroke={color.leaf} width={6} />
      <Plate x={slot(1) + 40} y={66} size={33} text={`Mean ${MEAN}`} fill={color.leaf} opacity={a} />
      <Arrow from={[slot(3) + 4, 98]} to={[slot(3) + 4, 218]} grow={b} width={6} />
      <Plate x={slot(3) + 26} y={66} size={33} text={`Median ${MEDIAN}`} opacity={b} />
    </g>
  )
}

const LINE = { x: 62, width: 834, max: 50 }
const lineX = (value: number) => LINE.x + (value / LINE.max) * LINE.width

/** Every order as one dot. The two answers are flags on the same line. */
function Dots({ time, w }: Part) {
  const pages = time >= at('computer')
  const shown = pages ? clamp((time - at('computer') - 1) / 3) * 7 : time < at('question') ? clamp((time - at('open') - 0.8) / 3.5) * 7 : 7
  const flag = (value: number, y: number, name: string, tone: string, opacity: number, foot = 484) => opacity > 0 && (
    <g opacity={opacity}>
      <path d={`M${lineX(value)} ${foot}V${y - 16}`} stroke={tone} strokeWidth={5} strokeLinecap="round" />
      <Node x={lineX(value) + 78} y={y} width={156} height={34} size={23} text={name} fill={tone} ink="#fff" />
    </g>
  )
  const both = time >= at('name')
  return (
    <g>
      <text x={932} y={408} fontSize={24} fontWeight={650} textAnchor="end" fill={color.ink}>{pages ? w.seconds : w.perOrder}</text>
      <DotRow {...LINE} y={486} values={pages ? sorted(orders) : orders} ticks={[0, 10, 20, 30, 40, 50]} shown={shown} fill={pages ? '#4b6cb0' : color.sauce} />
      {flag(MEAN, both ? 442 : 430, both ? `Mean ${MEAN}` : `${MEAN} ?`, color.leaf, both ? ramp(time, at(pages ? 'computer' : 'name') + (pages ? 4.4 : 1)) : time >= at('nobody') ? 1 : 0)}
      {flag(MEDIAN, 398, `Median ${MEDIAN}`, color.ink, both ? ramp(time, at(pages ? 'computer' : 'name') + (pages ? 5.6 : 4.2)) : 0, 428)}
    </g>
  )
}

function Share({ time, w }: Part) {
  const start = at('mean')
  const box = (x: number, value: string, name: string, delay: number, tone: string, ink = '#fff') => (
    <g opacity={ramp(time, start + delay)}>
      <Node x={x} y={432} width={170} height={76} size={46} text={value} fill={tone} ink={ink} />
      <text x={x} y={506} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
    </g>
  )
  return (
    <g>
      {box(170, String(TOTAL), w.pizzas, 2, color.sauce)}
      <text x={325} y={450} fontSize={50} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 3.2)}>÷</text>
      {box(480, String(orders.length), w.orders, 3.4, color.cheese, color.ink)}
      <text x={635} y={450} fontSize={50} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 5)}>=</text>
      {box(790, String(MEAN), w.each, 5.2, color.leaf)}
    </g>
  )
}

/** The orders as numbers: first as they came, then by size. */
function Sorted({ time, w }: Part) {
  const go = ease(clamp((time - at('line') - 0.6) / 3))
  const found = time >= at('middle') ? ramp(time, at('middle') + 3.4) : 0
  const x = (place: number) => 156 + place * 108
  return (
    <g>
      {orders.map((count, i) => {
        const place = mix(i, order[i]!, go)
        const hot = found > 0 && order[i] === 3
        return (
          <g key={i} transform={`translate(${x(place)} ${444 - Math.sin(go * Math.PI) * (order[i]! > i ? 26 : order[i]! < i ? -26 : 0)}) scale(${hot ? 1 + found * 0.16 : 1})`}>
            <Node x={0} y={0} width={88} height={70} size={38} text={String(count)} fill={hot ? color.cheese : color.track} stroke={hot ? color.ink : 'none'} />
          </g>
        )
      })}
      {found === 0 && (
        <g opacity={ramp(time, at('line') + 3.4)}>
          <text x={x(0)} y={522} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.small}</text>
          <Arrow from={[x(0) + 80, 513]} to={[x(6) - 80, 513]} stroke={color.muted} width={5} />
          <text x={x(6)} y={522} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.big}</text>
        </g>
      )}
      <text x={x(3)} y={524} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={found}>{w.middle}</text>
    </g>
  )
}

/** Seven trays with nine balls of dough each. */
function Dough({ time }: Part) {
  const made = clamp((time - at('both') - 0.6) / 3.6) * TOTAL
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <Cook x={480} time={time} pose="making" />
      <Bench x={30} width={900} />
      {orders.map((_, tray) => (
        <g key={tray} transform={`translate(${93 + tray * 129} 306)`}>
          <rect x={-56} y={-62} width={112} height={112} rx={7} fill={color.woodDark} />
          <rect x={-50} y={-56} width={100} height={100} rx={4} fill={color.wood} />
          {Array.from({ length: MEAN }, (_, i) => {
            const grown = clamp(made - tray * MEAN - i)
            return grown > 0 && (
              <g key={i} transform={`translate(${-31 + (i % 3) * 31} ${-36 + Math.floor(i / 3) * 31}) scale(${grown})`}>
                <ellipse cy={3} rx={13} ry={12} fill="#c99a5c" />
                <circle r={12.5} fill={color.dough} />
                <path d="M-6-5Q-2-9 3-7" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
              </g>
            )
          })}
        </g>
      ))}
    </g>
  )
}

function Typical({ time, w }: Part) {
  const served = ramp(time, guestTurn + 1.2, 0.8)
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <Bench x={420} width={420} />
      <Person x={330} y={364} look={1} time={time} mood={1} arms={served > 0.5 ? 'down' : 'wave'} />
      {[0, 1].map((i) => <Pizza key={i} x={mix(900, 530 + i * 170, served)} y={248} size={60} order={0} baked={1} steam={time} />)}
      <Bubble x={330} y={180} shift={-40} text={w.two} opacity={ramp(time, guestTurn + 0.3)} />
    </g>
  )
}

function Uses({ time, w }: Part) {
  const second = ramp(time, guestTurn + 0.3)
  return (
    <g>
      <Node x={140} y={418} width={200} height={54} size={29} text={`Mean ${MEAN}`} fill={color.leaf} ink="#fff" />
      <text x={270} y={428} fontSize={30} fontWeight={700} fill={color.ink} opacity={ramp(time, at('both') + 3)}>× {orders.length} = {TOTAL}</text>
      <text x={468} y={428} fontSize={27} fontWeight={650} fill={color.ink} opacity={ramp(time, at('both') + 3.6)}>{w.dough}</text>
      <g opacity={second}>
        <Node x={140} y={488} width={200} height={54} size={29} text={`Median ${MEDIAN}`} fill={color.ink} ink="#fff" />
        <text x={270} y={498} fontSize={27} fontWeight={650} fill={color.ink}>{w.typical}</text>
      </g>
    </g>
  )
}

/** Seven visits to the same website. One of them takes forever. */
function Website({ time, w }: Part) {
  const start = at('computer')
  const seconds = sorted(orders)
  return (
    <g>
      <PlainWall tint="#c9d6e2" />
      <Bench x={210} width={560} />
      <Monitor x={490} y={258} width={520} height={206}>
        {seconds.map((s, i) => {
          const y = 8 + i * 28
          const grow = clamp((time - start - 0.8 - i * 0.3) / (i === 6 ? 4 : 0.5))
          return (
            <g key={i}>
              <text x={16} y={y + 19} fontSize={20} fontWeight={650} fill={color.ink}>{w.page} {i + 1}</text>
              <rect x={124} y={y + 3} width={300} height={20} rx={4} fill={color.track} />
              <rect x={124} y={y + 3} width={Math.max(3, (s / 50) * 300 * grow)} height={20} rx={4} fill={i === 6 ? color.sauce : color.leaf} />
              <text x={504} y={y + 20} fontSize={20} fontWeight={700} textAnchor="end" fill={color.ink}>{Math.max(1, Math.round(s * grow))} {w.sec}</text>
            </g>
          )
        })}
      </Monitor>
      <Person x={118} y={364} look={2} time={time} mood={mix(0.5, -0.7, ramp(time, start + 3))} />
      <Bubble x={118} y={180} text={w.slow} opacity={ramp(time, start + 3.4)} />
    </g>
  )
}

const day = (x: number): ChartArea => ({ x: x + 34, y: 74, width: 296, height: 206, maxX: 7, maxY: 50 })

/** The same two numbers, two very different pictures. */
function TwoDays({ time, w }: Part) {
  const drawn = time < at('picture') ? 0.0 : 1
  return (
    <g>
      <PlainWall tint="#c9d6e2" />
      {[orders, otherDay].map((values, d) => {
        const left = 178 + d * 392
        const area = day(0)
        const cover = d === 0 ? 1 - ramp(time, at('picture') + 0.3, 1) : 1 - ramp(time, at('picture') + 0.9, 1)
        return (
          <Easel key={d} x={left} width={364} height={306}>
            <text x={182} y={40} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{fill(w.day, { n: d + 1 })}</text>
            <path d={`M${area.x} ${area.y + area.height}h${area.width}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
            {sorted(values).map((value, i) => {
              const x = chartX(area, i) + 5
              const grow = drawn * ramp(time, at('picture') + 0.8 + d * 0.6 + i * 0.12)
              const y = mix(area.y + area.height, chartY(area, value), grow)
              return (
                <g key={i}>
                  <rect x={x} y={y} width={32} height={area.y + area.height - y} rx={3} fill={value > 10 ? color.sauce : color.counter} />
                  <text x={x + 16} y={y - 7} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={grow}>{value}</text>
                </g>
              )
            })}
            {cover > 0 && (
              <g opacity={cover}>
                <rect x={20} y={66} width={324} height={224} rx={8} fill={color.track} />
                <Node x={182} y={128} width={236} height={60} size={33} text={`Mean ${mean(values)}`} fill={color.leaf} ink="#fff" opacity={ramp(time, at('shape') + 1 + d * 0.8)} />
                <Node x={182} y={222} width={236} height={60} size={33} text={`Median ${median(values)}`} fill={color.ink} ink="#fff" opacity={ramp(time, at('shape') + 3 + d * 0.8)} />
              </g>
            )}
          </Easel>
        )
      })}
      <Person x={84} y={364} look={OWNER} time={time} mood={time < at('picture') ? 0 : 0.9} arms={time < at('picture') ? 'down' : 'point'} />
      <Bubble x={84} y={146} shift={2} text={w.same} opacity={ramp(time, at('shape') + 3) * during(script, time, 'shape', 'picture')} />
      <Bubble x={84} y={146} shift={2} text={w.different} opacity={ramp(time, at('picture') + 2) * during(script, time, 'picture', 'recap')} />
    </g>
  )
}

function SameNumbers({ time, w }: Part) {
  return (
    <g>
      {[orders, otherDay].map((values, d) => {
        const y = 418 + d * 70
        return (
          <g key={d}>
            <RowLabel y={y + 9}>{fill(w.day, { n: d + 1 })}</RowLabel>
            {[mean(values), median(values)].map((value, k) => (
              <Node key={k} x={296 + k * 270} y={y} width={230} height={42} size={27} text={`${k ? 'Median' : 'Mean'} ${value}`} fill={k ? color.ink : color.leaf} ink="#fff" opacity={ramp(time, at('shape') + 1 + k * 2 + d * 0.8)} />
            ))}
          </g>
        )
      })}
      {[0, 1].map((k) => <text key={k} x={296 + k * 270} y={462} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('shape') + 2.2 + k * 2)}>=</text>)}
      <Mark x={790} y={452} ok r={26} opacity={ramp(time, at('shape') + 4.8)} />
    </g>
  )
}

function Shapes({ time }: { time: number }) {
  return (
    <g>
      {[orders, otherDay].map((values, d) => (
        <g key={d}>
          <DotRow x={56 + d * 468} y={484} width={380} max={50} values={sorted(values)} ticks={[0, 10, 20, 30, 40, 50]} r={7.5} shown={clamp((time - at('picture') - 0.8 - d * 0.6) / 1.2) * 7} />
        </g>
      ))}
      <path d="M480 392V516" stroke={color.track} strokeWidth={4} />
    </g>
  )
}

function Recap({ time, w }: Part) {
  const start = at('recap')
  return (
    <g>
      {([['Mean', w.share, color.leaf], ['Median', w.stand, color.ink]] as const).map(([name, text, tone], i) => (
        <g key={name} opacity={ramp(time, start + 1.6 + i * 2)}>
          <Node x={140} y={418 + i * 70} width={200} height={54} size={30} text={name} fill={tone} ink="#fff" />
          <text x={270} y={428 + i * 70} fontSize={29} fontWeight={650} fill={color.ink}>{text}</text>
          <Node x={850} y={418 + i * 70} width={110} height={54} size={34} text={String(i ? MEDIAN : MEAN)} fill={color.cheese} />
        </g>
      ))}
    </g>
  )
}
