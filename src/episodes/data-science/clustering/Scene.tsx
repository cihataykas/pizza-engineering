import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Flag, Graph, GuestHead } from '../../../shop/Lessons'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import { Entrance } from '../../../shop/Window'
import type { SceneProps } from '../../types'
import { ADA, guests, nearest, type Point, type Round, sizes, three, two } from './flags'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const TONE = ['#3f66b5', '#b8740a', '#c2447a'] as const
const NEXT: Point = [8, 3]
const lookOf = (i: number) => (i === ADA ? 1 : [0, 2, 3, 4, 5, 6][i % 6]!)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)

  return (
    <>
      {time < at('dots') ? <Street {...part} /> : <Map {...part} />}
      <Plate x={114} y={44} size={32} text="Clustering" opacity={show('name', 'unsupervised') + show('recap')} />
      <Plate x={114} y={96} size={27} text="k-means" fill={color.leaf} opacity={show('name', 'unsupervised') * ramp(time, at('name') + 4)} />

      <Board>
        {time < at('nobody') ? <Unknown {...part} />
          : time < at('dots') ? <NoKind {...part} />
          : time < at('flags') ? <OneGuest {...part} />
          : time < at('name') ? <Rounds {...part} />
          : time < at('unsupervised') ? <Loop {...part} />
          : time < at('people') ? <NoAnswers {...part} />
          : time < at('number') ? <Names {...part} />
          : time < at('truth') ? <HowMany {...part} />
          : time < at('recap') ? <Ada {...part} />
          : <Loop {...part} />}
      </Board>
      <Cut time={time} at={['nobody', 'dots', 'number', 'truth', 'recap'].map(at)} />
    </>
  )
}

/** People walk into the shop. Then they stand still, and nobody knows what kind they are. */
function Street({ time, w }: Part) {
  const signs = time >= at('nobody')
  const s = at('nobody')
  return (
    <Entrance open={signs ? 0 : 1} inside={<Person x={736} y={352} look={OWNER} time={time} mood={signs ? -0.2 : 0.5} />}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const walk = ((time * 74 + i * 138) % 828) - 60
        const x = signs ? 74 + i * 96 : walk
        const o = signs ? 1 : 1 - ramp(walk, 350, 40)
        if (o <= 0) return null
        return (
          <g key={i} opacity={o}>
            <Person x={x} y={362} look={i} time={time + i} walking={!signs} mood={0.5} scale={0.92} />
            {signs && (
              <g opacity={ramp(time, s + 1 + i * 0.35, 0.4)} transform={`translate(${x} ${152 + Math.sin(time * 2 + i) * 3})`}>
                <rect x={-27} y={-29} width={54} height={54} rx={8} fill="#fffefa" stroke={color.ink} strokeWidth={3} />
                <text y={13} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text>
              </g>
            )}
          </g>
        )
      })}
      <Bubble x={736} y={136} shift={8} text={w.kinds} opacity={signs ? 0 : ramp(time, 2.6) * (1 - ramp(time, s - 0.5, 0.4))} />
    </Entrance>
  )
}

function Unknown({ time }: Part) {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <Node key={i} x={170 + i * 310} y={454} width={270} height={100} size={54} text="?" dashed stroke={color.muted} fill="#fff" opacity={ramp(time, 0.6 + i * 0.7)} />
      ))}
    </g>
  )
}

/** What we know about the guests, and what we do not. */
function NoKind({ time, w }: Part) {
  const s = at('nobody')
  const X = [80, 330, 590, 830] as const
  return (
    <g fontWeight={650} textAnchor="middle" fill={color.ink}>
      <g fontSize={23} fill={color.inkSoft}>
        <text x={X[1]} y={400}>{w.visits}</text><text x={X[2]} y={400}>{w.pizzas}</text><text x={X[3]} y={400}>{w.kind}</text>
      </g>
      <path d="M30 412H924" stroke={color.track} strokeWidth={4} />
      {[1, 6].map((g, r) => {
        const y = 440 + r * 56
        return (
          <g key={g} fontSize={30} opacity={ramp(time, s + 0.5 + r * 0.8)}>
            <GuestHead x={X[0]} y={y} look={lookOf(g)} r={22} />
            <text x={X[1]} y={y + 11}>{Math.round(guests[g]![0])}</text>
            <text x={X[2]} y={y + 11}>{Math.round(guests[g]![1])}</text>
            <Node x={X[3]} y={y} width={130} height={44} size={32} text="?" dashed stroke={color.sauce} ink={color.sauce} fill="#fff" opacity={ramp(time, s + 2.4 + r * 0.6)} />
          </g>
        )
      })}
    </g>
  )
}

const FRAME = { x: 236, y: 10, width: 712, height: 346 }
const X = (visits: number) => FRAME.x + 42 + (visits / 12.4) * (FRAME.width - 60)
const Y = (pizzas: number) => FRAME.y + FRAME.height - 38 - (pizzas / 10.6) * (FRAME.height - 48)

/** The moments when the flags have moved (`flags`) and when the guests choose again (`group`). */
const STEPS = [
  { flags: at('flags') + 0.6, group: at('flags') + 4.2 },
  { flags: at('move') + 1, group: at('move') + 5 },
  { flags: at('repeat') + 0.5, group: at('repeat') + 1.7 },
  { flags: at('repeat') + 2.7, group: at('repeat') + 3.9 },
]
const last = three.at(-1)!

/** Where the flags are, and who belongs to which one, at any time. */
function stateAt(time: number): { flags: Point[]; round?: Round; chosen: number } {
  if (time >= at('number') && time < at('truth')) {
    const s = at('number')
    const i = time > s + 3.6 ? 1 : 0
    const go = i ? ramp(time, s + 3.6, 0.8) : 1
    const [from, to] = [two[Math.max(0, i - 1)]!, two[i]!]
    return { flags: to.flags.map((f, k) => between(from.flags[k]!, f, go)), round: time > s + 2.4 ? to : undefined, chosen: s + 2.4 }
  }
  if (time >= at('name')) return { flags: last.flags, round: last, chosen: 0 }
  const moved = STEPS.findLastIndex((step) => time >= step.flags)
  if (moved < 0) return { flags: [], chosen: 0 }
  const grouped = STEPS.findLastIndex((step) => time >= step.group)
  const to = three[moved]!.flags
  const go = ramp(time, STEPS[moved]!.flags, 0.9)
  return {
    flags: moved ? to.map((f, k) => between(three[moved - 1]!.flags[k]!, f, go)) : to,
    round: grouped < 0 ? undefined : three[grouped],
    chosen: grouped < 0 ? 0 : STEPS[grouped]!.group,
  }
}
const between = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)]

/** Every guest is a small head on the map. A line shows which flag they belong to. */
function Map({ time, w }: Part) {
  const [dots, flagsCue, people, number, truth, recap] = [at('dots'), at('flags'), at('people'), at('number'), at('truth'), at('recap')]
  const { flags, round, chosen } = stateAt(time)
  const isTruth = time >= truth && time < recap
  const shift = isTruth ? ramp(time, truth + 4.2, 1.2) : 0
  const named = time >= people && time < number
  const line = ramp(time, chosen, 0.5)
  /** A ring around each group, at the moment when it gets its name. */
  const rings = [[3, 2.6, 156, 76, 6.2], [2.4, 7.4, 112, 66, 4.6], [9.5, 2.1, 134, 62, 3.2]] as const
  const happy = time >= at('repeat') + 4.6 || time >= at('name')
  return (
    <g>
      <PlainWall tint="#d6c5e0" />
      <Graph {...FRAME} across={w.visits} up={w.pizzas}>
        {round && flags.length > 0 && guests.map((guest, i) => {
          const ada = i === ADA && isTruth
          const p = ada ? between(guest, NEXT, shift) : guest
          const g = ada ? nearest(p, flags) : round.group[i]!
          const f = flags[g]!
          return <path key={i} d={`M${X(p[0])} ${Y(p[1])}L${mix(X(p[0]), X(f[0]), line)} ${mix(Y(p[1]), Y(f[1]), line)}`} stroke={TONE[g]} strokeWidth={ada ? 7 : 4} opacity={isTruth && !ada ? 0.25 : 0.6} strokeLinecap="round" />
        })}
        {guests.map((guest, i) => {
          const come = ramp(time, dots + 1.2 + i * 0.22, 0.6)
          if (come <= 0) return null
          const ada = i === ADA && isTruth
          const p = ada ? between(guest, NEXT, shift) : guest
          const g = round ? (ada ? nearest(p, flags) : round.group[i]!) : undefined
          const before = round ? three[three.indexOf(round) - 1] : undefined
          const jumped = before && time < at('name') && before.group[i] !== g ? Math.sin(clamp((time - chosen) / 0.9) * Math.PI) : 0
          return (
            <GuestHead key={i} x={X(p[0])} y={mix(-30, Y(p[1]), ease(come)) - Math.sin(shift * Math.PI) * 20 * (ada ? 1 : 0) - jumped * 16} look={lookOf(i)}
              r={(ada ? 23 : 15) + jumped * 6} tone={g === undefined ? undefined : TONE[g]} opacity={isTruth && !ada ? 0.45 : 1} />
          )
        })}
        {flags.map((f, i) => {
          const drop = time < at('move') ? ramp(time, flagsCue + 0.6 + i * 0.7, 0.5) : time >= number && time < truth ? ramp(time, number + 0.6 + i * 0.6, 0.5) : 1
          return drop > 0 && (
            <g key={i} transform={`translate(${X(f[0])} ${Y(f[1]) - (1 - drop) * 90}) scale(0.86)`} opacity={drop * (isTruth ? 0.75 : 1)}>
              <Flag x={0} y={0} tone={TONE[i]!} text={String(i + 1)} time={time + i} />
            </g>
          )
        })}
        {isTruth && <circle cx={X(guests[ADA]![0])} cy={Y(guests[ADA]![1])} r={26} fill="none" stroke={color.ink} strokeWidth={4} strokeDasharray="7 7" opacity={shift} />}
        {named && rings.map(([x, y, rx, ry, start], i) => (
          <ellipse key={i} cx={X(x)} cy={Y(y)} rx={rx} ry={ry} fill={TONE[i]} fillOpacity={0.1} stroke={TONE[i]} strokeWidth={5} strokeDasharray="14 9" strokeDashoffset={-time * 14} opacity={ramp(time, people + start)} />
        ))}
      </Graph>
      {isTruth && <Plate x={X(mix(guests[ADA]![0], NEXT[0], shift))} y={Y(mix(guests[ADA]![1], NEXT[1], shift)) - 48} size={23} text="Ada" />}
      <Person x={112} y={364} look={OWNER} time={time} mood={happy ? 0.9 : 0.4} arms={named || (time >= flagsCue && time < flagsCue + 3) || (time >= number && time < number + 2.4) ? 'point' : 'down'} />
      <Bubble x={112} y={142} text={w.done} opacity={ramp(time, at('repeat') + 5) * (1 - ramp(time, at('name') - 0.4, 0.3))} />
    </g>
  )
}

/** Two numbers make one place on the map. */
function OneGuest({ time, w }: Part) {
  const s = at('dots')
  const [visits, pizzas] = guests[ADA]!
  return (
    <g>
      <GuestHead x={84} y={452} look={1} r={42} />
      <g opacity={ramp(time, s + 2.4)}>
        <text x={160} y={410} fontSize={24} fontWeight={650} fill={color.inkSoft}>{w.visits}</text>
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={160 + i * 42} y={420} width={35} height={26} rx={5} fill={i < visits ? TONE[0] : color.track} opacity={i < visits ? ramp(time, s + 2.6 + i * 0.12, 0.2) : 1} />)}
        <text x={612} y={444} fontSize={34} fontWeight={750} textAnchor="end" fill={color.ink}>{visits}</text>
      </g>
      <g opacity={ramp(time, s + 4.4)}>
        <text x={160} y={478} fontSize={24} fontWeight={650} fill={color.inkSoft}>{w.pizzas}</text>
        {Array.from({ length: pizzas }, (_, i) => <Pizza key={i} x={184 + i * 58} y={504} size={24} order={i} baked={1} />)}
        <text x={612} y={514} fontSize={34} fontWeight={750} textAnchor="end" fill={color.ink}>{pizzas}</text>
      </g>
      <Arrow from={[648, 454]} to={[716, 454]} width={7} grow={ramp(time, s + 5)} />
      <g opacity={ramp(time, s + 5.4)}>
        <path d="M752 392V516H924" stroke={color.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M824 516V460H752" stroke={color.muted} strokeWidth={4} strokeDasharray="6 6" fill="none" />
        <GuestHead x={824} y={460} look={1} r={18} />
      </g>
    </g>
  )
}

/** How many guests changed their flag in each round. */
function Rounds({ time, w }: Part) {
  return (
    <g>
      <text x={924} y={394} fontSize={21} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.changed}</text>
      {three.map((round, r) => {
        const y = 412 + r * 34
        const o = ramp(time, STEPS[r]!.group, 0.5)
        const movers = guests.map((_, i) => i).filter((i) => round.group[i] !== three[r - 1]?.group[i])
        return (
          <g key={r} opacity={0.25 + o * 0.75}>
            <text x={28} y={y + 8} fontSize={24} fontWeight={650} fill={color.ink}>{fill(w.round, { n: r + 1 })}</text>
            <rect x={176} y={y - 13} width={18 * 36} height={26} rx={6} fill={color.track} />
            {movers.slice(0, Math.round(round.changed * o)).map((who, i) => <GuestHead key={who} x={194 + i * 36} y={y} look={lookOf(who)} r={12} />)}
            {o > 0 && <text x={880} y={y + 10} fontSize={29} fontWeight={750} textAnchor="end" fill={round.changed ? color.sauce : color.leaf}>{round.changed}</text>}
            {round.changed === 0 && <Mark x={908} y={y} ok r={14} opacity={ramp(time, STEPS[r]!.group + 0.6)} />}
          </g>
        )
      })}
    </g>
  )
}

/** The two steps of k-means, again and again. */
function Loop({ time, w }: Part) {
  const s = time >= at('recap') ? at('recap') : at('name')
  const turn = ((time - s) / 2) % 2
  const box = (x: number, text: string, lit: boolean, i: number) => (
    <Node x={x} y={454} width={384} height={70} size={25} text={text} fill={lit ? color.cheese : color.track} opacity={ramp(time, s + 0.5 + i * 0.7)} />
  )
  const dot = turn < 1 ? [mix(250, 710, ease(turn)), 409 - Math.sin(turn * Math.PI) * 9] : [mix(710, 250, ease(turn - 1)), 499 + Math.sin((turn - 1) * Math.PI) * 9]
  const o = ramp(time, s + 1.6)
  return (
    <g>
      {box(222, w.nearest, turn < 1, 0)}
      {box(738, w.middle, turn >= 1, 1)}
      <g opacity={o}>
        <path d="M250 414Q480 384 700 408" stroke={color.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M684 396L702 408L684 418" stroke={color.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M710 494Q480 524 260 500" stroke={color.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M276 489L258 500L276 511" stroke={color.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={dot[0]} cy={dot[1]} r={9} fill={color.sauce} />
      </g>
      <text x={480} y={463} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.inkSoft} opacity={o}>{w.again}</text>
    </g>
  )
}

/** The same guests with answers and without them. */
function NoAnswers({ time, w }: Part) {
  const s = at('unsupervised')
  return (
    <g>
      {[0, 1].map((r) => {
        const y = 420 + r * 70
        const o = ramp(time, s + (r ? 0.5 : 3.4))
        return (
          <g key={r} opacity={o}>
            {r === 1 && <rect x={14} y={y - 31} width={932} height={62} rx={10} fill="#fff3cf" />}
            <RowLabel y={y + 9}>{r ? w.without : w.with}</RowLabel>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <GuestHead x={286 + i * 104} y={y} look={i + 2} r={21} />
                {r ? <text x={334 + i * 104} y={y + 11} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text> : <Mark x={334 + i * 104} y={y} ok={i !== 1} r={16} />}
              </g>
            ))}
            <Arrow from={[574, y]} to={[626, y]} width={5} />
            <Node x={786} y={y} width={300} height={48} size={25} text={r ? 'Unsupervised learning' : 'Supervised learning'} fill={r ? color.ink : '#fff'} ink={r ? '#fff' : color.ink} stroke={r ? 'none' : color.muted} opacity={r ? ramp(time, s + 2) : 1} />
          </g>
        )
      })}
    </g>
  )
}

/** The computer only knows numbers. The names come from people. */
function Names({ time, w }: Part) {
  const s = at('people')
  const names = [w.small, w.family, w.regular]
  return (
    <g>
      {names.map((name, i) => {
        const x = 168 + i * 312
        return (
          <g key={i}>
            <Node x={x} y={412} width={280} height={50} size={27} text={fill(w.group, { n: i + 1 })} fill={TONE[i]} ink="#fff" opacity={ramp(time, s + 0.5 + i * 0.4)} />
            <Arrow from={[x, 446]} to={[x, 474]} width={5} grow={ramp(time, s + [5.8, 4.2, 2.8][i]!, 0.4)} />
            <Node x={x} y={502} width={296} height={46} size={24} text={name} fill="#fff" stroke={TONE[i]} opacity={ramp(time, s + [6.2, 4.6, 3.2][i]!)} />
          </g>
        )
      })}
    </g>
  )
}

function HowMany({ time, w }: Part) {
  const s = at('number')
  return (
    <g>
      {[last, two.at(-1)!].map((round, r) => {
        const y = 420 + r * 70
        let left = 196
        return (
          <g key={r} opacity={ramp(time, r ? s + 3.6 : s + 0.4)}>
            <RowLabel y={y + 9}>{fill(w.flags, { n: round.flags.length })}</RowLabel>
            {sizes(round).map((size, i) => {
              const width = (size / guests.length) * 728 - 8
              const start = left
              left += width + 8
              return (
                <g key={i}>
                  <rect x={start} y={y - 27} width={width} height={54} rx={8} fill={TONE[i]} />
                  <text x={start + width / 2} y={y + 9} fontSize={26} fontWeight={750} textAnchor="middle" fill="#fff">{fill(w.guests, { n: size })}</text>
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

function Ada({ time, w }: Part) {
  const s = at('truth')
  const places = [guests[ADA]!, NEXT]
  return (
    <g>
      {places.map((p, i) => {
        const group = nearest(p, last.flags)
        const x = 250 + i * 470
        return (
          <g key={i} opacity={ramp(time, s + (i ? 4.8 : 0.8))}>
            <rect x={x - 200} y={392} width={400} height={124} rx={10} fill={color.track} />
            <GuestHead x={x - 140} y={456} look={1} r={36} tone={TONE[group]} />
            <text x={x - 80} y={434} fontSize={26} fontWeight={650} fill={color.inkSoft}>{i ? w.next : w.now}</text>
            <text x={x - 80} y={486} fontSize={36} fontWeight={750} fill={TONE[group]}>{fill(w.group, { n: group + 1 })}</text>
          </g>
        )
      })}
      <Arrow from={[460, 454]} to={[508, 454]} width={7} grow={ramp(time, s + 4.4)} />
    </g>
  )
}
