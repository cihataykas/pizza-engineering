import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { Photo, TestBox, TopPizza } from '../../../shop/Lessons'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Robot } from '../../../shop/Robot'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { exam, memorizer, mixed, practised, type Shot, shots, split, TRAIN, unseen } from './split'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const TEST = shots.length - TRAIN
const BLUE = '#4b7fae'
const says = memorizer(practised)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)

  return (
    <>
      <PlainWall tint={time >= at('computer') && time < at('mix') ? '#b9cfd6' : '#d9bfa3'} />
      {time < at('box') ? <TenPizzas {...part} />
        : time >= at('computer') && time < at('mix') ? <Memory {...part} />
        : time >= at('time') && time < at('recap') ? <Calendar {...part} />
        : <Boxed {...part} />}
      <Plate x={456} y={36} size={32} text="Train & test split" opacity={show('name', 'computer') + show('recap')} />

      <Board>
        {time < at('why') ? <Scores {...part} />
          : time < at('box') ? <ByHeart {...part} />
          : time < at('exam') ? <Shares {...part} />
          : time < at('name') ? <Exam {...part} />
          : time < at('computer') ? <Shares {...part} names />
          : time < at('mix') ? <Worth {...part} />
          : time < at('peek') ? <Kinds {...part} />
          : time < at('time') ? <ThreeParts {...part} />
          : time < at('recap') ? <Later {...part} />
          : <Shares {...part} names />}
      </Board>
      <Cut time={time} at={['new', 'box', 'name', 'computer', 'mix', 'time', 'recap'].map(at)} />
    </>
  )
}

const Trainee = ({ time, mood = 0.6, look = 0.9 }: { time: number; mood?: number; look?: number }) => (
  <g>
    <Cook x={108} time={time} pose="standing" scarf="#d9930d" skin="#f0c29c" look={look} mood={mood} />
    <Bench x={-10} width={230} />
  </g>
)

/** When each answer is checked, in the first and in the second test. */
const checkedAt = (second: boolean, i: number) => (second ? at('new') + 1.2 + i * 0.32 : at('open') + 5 + i * 0.24)
const checked = (time: number, second: boolean) => Array.from({ length: 10 }, (_, i) => i).filter((i) => time >= checkedAt(second, i)).length

function TenPizzas({ time, w }: Part) {
  const second = time >= at('new')
  const pizzas = second ? unseen : practised
  const done = checked(time, second) === 10
  const why = time >= at('why')
  return (
    <g>
      <Trainee time={time} mood={!done ? 0.4 : second ? -0.7 : 1} />
      {[0, 1].map((row) => <rect key={row} x={246} y={142 + row * 152} width={564} height={12} rx={4} fill={color.woodDark} />)}
      {pizzas.map((pizza, i) => {
        const [x, y] = [302 + (i % 5) * 113, 88 + Math.floor(i / 5) * 152]
        const right = says(pizza) === pizza.ready
        const practising = !second && time < at('open') + 4.4 && Math.floor((time - 0.6) / 0.38) === i
        return (
          <g key={pizza.id} transform={`translate(0 ${practising ? -8 : 0})`}>
            <TopPizza x={x} y={y} r={40} baked={pizza.ready ? 1 : 0.12} bubbles={pizza.ready ? 5 : 0} />
            {practising && <circle cx={x} cy={y} r={54} fill="none" stroke={color.cheese} strokeWidth={6} />}
            <rect x={x - 24} y={y + 40} width={48} height={28} rx={6} fill={color.ink} />
            <text x={x} y={y + 61} fontSize={21} fontWeight={700} textAnchor="middle" fill="#fff">{pizza.id}</text>
            <Mark x={x + 38} y={y - 34} ok={right} r={19} opacity={ramp(time, checkedAt(second, i), 0.25)} />
          </g>
        )
      })}
      <Person x={888} y={364} look={OWNER} time={time} facing={-1} mood={done && second ? -0.3 : 0.7} arms={done ? 'down' : 'point'} />
      <Bubble x={108} y={92} text={w.all} opacity={second ? 0 : ramp(time, at('open') + 7.5) * (1 - ramp(time, at('new') - 0.4, 0.3))} />
      <Bubble x={108} y={92} text={w.hm} opacity={why ? 1 - ramp(time, at('box') - 0.5, 0.4) : second ? ramp(time, at('new') + 4.6) : 0} />
    </g>
  )
}

function Scores({ time, w }: Part) {
  const rows = [[w.same, practised, false], [w.fresh, unseen, true]] as const
  return (
    <g>
      {rows.map(([label, pizzas, second], r) => {
        const y = 418 + r * 70
        const done = checked(time, second)
        const right = pizzas.slice(0, done).filter((p) => says(p) === p.ready).length
        if (second && time < at('new')) return null
        return (
          <g key={r}>
            <RowLabel y={y + 9}>{label}</RowLabel>
            {pizzas.map((p, i) => (
              <g key={i}>
                <rect x={190 + i * 50} y={y - 20} width={42} height={40} rx={7} fill={color.track} />
                <Mark x={211 + i * 50} y={y} ok={says(p) === p.ready} r={15} opacity={ramp(time, checkedAt(second, i), 0.25)} />
              </g>
            ))}
            <text x={920} y={y + 12} fontSize={34} fontWeight={750} textAnchor="end" fill={second ? color.sauce : color.leaf}>{right} / 10</text>
          </g>
        )
      })}
    </g>
  )
}

/** Seen pizzas have an answer in the head of the trainee. New ones do not. */
function ByHeart({ time, w }: Part) {
  const s = at('why')
  return (
    <g>
      {[practised[2]!, unseen[2]!].map((pizza, r) => {
        const y = 418 + r * 70
        return (
          <g key={r} opacity={ramp(time, s + 0.4 + r * 2.2)}>
            <Node x={106} y={y} width={140} height={54} size={28} text={fill(w.no, { n: pizza.id })} fill={color.ink} ink="#fff" />
            <Arrow from={[190, y]} to={[266, y]} width={5} />
            <Node x={390} y={y} width={230} height={54} size={25} text={r ? w.never : w.seen} fill={r ? '#fff' : '#dff1e7'} stroke={r ? color.muted : 'none'} dashed={r === 1} />
            <Arrow from={[518, y]} to={[594, y]} width={5} grow={ramp(time, s + 1 + r * 2.2)} />
            <Node x={706} y={y} width={200} height={54} size={27} text={r ? '?' : w.ready} fill={r ? color.track : color.cheese} opacity={ramp(time, s + 1.4 + r * 2.2)} />
            <Mark x={846} y={y} ok={!r} r={21} opacity={ramp(time, s + 1.9 + r * 2.2)} />
          </g>
        )
      })}
    </g>
  )
}

/** A very small photo. The three kinds have their own color and their own shape. */
function Card({ x, y, kind, size = 1, opacity = 1 }: { x: number; y: number; kind: Shot['kind']; size?: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <rect x={-10.5} y={-13} width={21} height={26} rx={3} fill="#fffefa" stroke="#b9a88c" strokeWidth={1.2} />
      <circle r={7.6} cy={-1} fill={color.crust} />
      {kind === 0 && <circle r={5.6} cy={-1} fill={color.sauce} />}
      {kind === 1 && <rect x={-4.6} y={-5.6} width={9.2} height={9.2} fill="#ffe9a8" />}
      {kind === 2 && <path d="M0-7.4L5.6 3H-5.6Z" fill="#362c3d" />}
    </g>
  )
}

const GRID = { x: 258, y: 90, dx: 22.5, dy: 33, columns: 20 }
const spot = (i: number) => [GRID.x + (i % GRID.columns) * GRID.dx, GRID.y + Math.floor(i / GRID.columns) * GRID.dy] as const
const BOX = { x: 856, y: 356 }

/** A hundred photos, the box, and everything that happens to them. */
function Boxed({ time, w }: Part) {
  const [box, practice, open, mixing, peek, recap] = [at('box'), at('practice'), at('exam'), at('mix'), at('peek'), at('recap')]
  const boxing = time < practice
  const mixCue = time >= mixing && time < peek
  // In the "mix" part, the photos first go in without mixing. Then we do it again, properly.
  const again = mixCue && time >= mixing + 3.4
  const shuffle = boxing ? ramp(time, box + 1.4, 1.6) : mixCue ? (again ? 1 : 0) : 1
  const goFrom = boxing ? box + 4 : mixCue ? (again ? mixing + 4.2 : mixing + 0.9) : -99
  const examining = time >= open && time < at('name')
  const lookIn = time >= peek && time < peek + 5.2 ? Math.max(0, Math.sin(((time - peek - 0.4) / 1.6) * Math.PI * 2 - Math.PI / 2)) : 0
  const lid = boxing || mixCue ? ramp(time, goFrom - 0.6, 0.5) * (1 - ramp(time, goFrom + 1.9, 0.5)) : examining ? ramp(time, open + 0.8, 0.7) : lookIn
  const now = clamp((time - practice - 0.4) / 5.2) * TRAIN
  const practising = time >= practice && time < open
  const third = time >= peek && time < recap ? ramp(time, peek + 5.8, 1) : 0
  const order = shuffle > 0 ? mixed : shots
  const flown = (i: number) => ease(clamp((time - goFrom - (i - TRAIN) * 0.05) / 0.8))
  return (
    <g>
      <Trainee time={time} mood={examining ? 0.6 + ramp(time, open + 5) * 0.4 : 0.6} look={practising ? 0.9 : 0.6} />
      {order.map((shot, i) => {
        const [mx, my] = spot(i)
        const [sx, sy] = spot(shot.id)
        const inBox = i >= TRAIN
        const go = inBox ? flown(i) : 0
        if (go >= 1) return null
        const wave = Math.sin(shuffle * Math.PI) * 18 * Math.sin(shot.id * 1.7)
        const x = mix(mix(sx, mx, shuffle), BOX.x + ((i % 5) - 2) * 14, go)
        const y = mix(mix(sy, my, shuffle) + wave, BOX.y - 112, go) - Math.sin(go * Math.PI) * 90
        const lit = practising && Math.floor(now) === i
        const spare = third > 0 && i >= 60 ? third * 16 : 0
        return (
          <g key={shot.id}>
            {lit && <rect x={x - 15} y={y - 18} width={30} height={36} rx={5} fill={color.cheese} />}
            <Card x={x} y={y + spare} kind={shot.kind} size={lit ? 1.2 : 1} opacity={examining ? 1 - ramp(time, open + 0.6) : practising && i > now ? 0.55 : 1} />
          </g>
        )
      })}
      {examining && split(mixed).test.map((shot, i) => {
        const out = ramp(time, open + 1.2 + i * 0.07, 0.7)
        const x = mix(BOX.x, 272 + (i % 10) * 45, out)
        const y = mix(BOX.y - 100, 134 + Math.floor(i / 10) * 104, out) - Math.sin(out * Math.PI) * 60
        return out > 0 && (
          <g key={shot.id}>
            <Card x={x} y={y} kind={shot.kind} size={1.9} />
            <Mark x={x} y={y + 38} ok={exam[i]!} r={14} opacity={ramp(time, open + 2.9 + i * 0.09, 0.2)} />
          </g>
        )
      })}
      {practising && (
        <Photo x={500} y={276} width={96} height={106} flip={(now / 8) % 2 < 1 ? 0 : 1} turn={-2} back={<Mark x={0} y={0} ok={mixed[Math.floor(now)]?.ready ?? true} r={24} />}>
          <TopPizza x={0} y={0} r={30} baked={mixed[Math.min(TRAIN - 1, Math.floor(now))]!.ready ? 1 : 0.12} />
        </Photo>
      )}
      {third > 0 && <rect x={GRID.x - 16} y={GRID.y + 3 * GRID.dy - 2} width={GRID.columns * GRID.dx + 8} height={38} rx={7} fill="none" stroke={color.leaf} strokeWidth={5} opacity={third} />}
      <TestBox x={BOX.x} y={BOX.y} width={168} open={lid} text={String(TEST)} />
      {time >= peek && time < recap && <Person x={730} y={364} look={OWNER} time={time} facing={1} mood={third > 0.5 ? 0.8 : 0.3} arms={lookIn > 0.2 ? 'point' : 'down'} />}
      <Mark x={BOX.x + 62} y={BOX.y - 84} ok={again} r={21} opacity={mixCue ? (again ? ramp(time, goFrom + 2.2) : ramp(time, goFrom + 1.9, 0.3)) : 0} />
      <Plate x={BOX.x} y={184} size={24} text={w.closed} fill={BLUE} opacity={practising ? ramp(time, practice + 2.6) : 0} />
      {mixCue && <Plate x={496} y={36} size={26} text={again ? w.mixed : w.unmixed} fill={again ? color.leaf : color.sauce} />}
      {(time >= recap || (time >= at('name') && time < at('computer'))) && (
        <g>
          <Plate x={496} y={260} size={28} text="Training set" fill={color.leaf} opacity={ramp(time, (time >= recap ? recap : at('name')) + 2.8)} />
          <Plate x={BOX.x} y={176} size={28} text="Test set" fill={BLUE} opacity={ramp(time, (time >= recap ? recap : at('name')) + (time >= recap ? 3 : 5.4))} />
        </g>
      )}
    </g>
  )
}

/** 80 on the left, 20 on the right. */
function Shares({ time, w, names = false }: Part & { names?: boolean }) {
  const [box, practice] = [at('box'), at('practice')]
  const cut = names ? 1 : ramp(time, box + 4, 1)
  const done = names ? 0 : clamp((time - practice - 0.4) / 5.2)
  const [X, W] = [40, 860]
  const big = (W * TRAIN) / 100
  const gap = cut * 20
  return (
    <g>
      <rect x={X} y={424} width={big} height={54} rx={8} fill={names ? color.leaf : '#cfe6da'} />
      {done > 0 && <rect x={X} y={424} width={big * done} height={54} rx={8} fill={color.leaf} />}
      <rect x={X + big + gap} y={424} width={W - big} height={54} rx={8} fill={cut > 0.5 ? BLUE : '#cfe6da'} />
      {cut < 0.5
        ? <text x={X + W / 2} y={461} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.photos}</text>
        : (
          <g fontWeight={750} textAnchor="middle" opacity={cut}>
            <text x={X + big / 2} y={462} fontSize={34} fill={names || done > 0.6 ? '#fff' : color.ink}>{TRAIN}</text>
            <text x={X + big + gap + (W - big) / 2} y={462} fontSize={34} fill="#fff">{TEST}</text>
            <text x={X + big / 2} y={514} fontSize={26} fill={color.ink}>{names ? 'Training set' : w.practise}</text>
            <text x={X + big + gap + (W - big) / 2} y={514} fontSize={26} fill={color.ink}>{names ? 'Test set' : w.box}</text>
          </g>
        )}
      {done > 0 && done < 1 && <circle cx={X + big * done} cy={451} r={9} fill={color.cheese} stroke={color.ink} strokeWidth={3} />}
      {names && <text x={X + big / 2} y={406} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.train}</text>}
      {names && <text x={X + big + gap + (W - big) / 2} y={406} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.exam}</text>}
    </g>
  )
}

function Exam({ time, w }: Part) {
  const shown = clamp(Math.floor((time - at('exam') - 2.9) / 0.09) + 1, 0, TEST)
  const right = exam.slice(0, shown).filter(Boolean).length
  return (
    <g>
      <text x={40} y={424} fontSize={30} fontWeight={700} fill={color.ink}>{w.end}</text>
      <text x={920} y={426} fontSize={40} fontWeight={750} textAnchor="end" fill={color.leaf}>{right} / {TEST}</text>
      <Tally x={40} y={456} total={TEST} done={right} size={36} gap={8.2} fill={color.leaf} />
    </g>
  )
}

/** A computer that remembers everything it has seen. */
function Memory({ time, w, lang }: Part) {
  const s = at('computer')
  const count = Math.floor(ease(clamp((time - s - 0.4) / 4)) * 3_000_000)
  const offset = (time * 60) % 44
  return (
    <g>
      <rect x={222} y={330} width={500} height={38} fill="url(#front)" />
      <rect x={210} y={320} width={524} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={472} y={322} width={430} height={220}>
        <clipPath id="split-screen"><rect width={430} height={132} /></clipPath>
        <g clipPath="url(#split-screen)">
          {Array.from({ length: 55 }, (_, i) => (
            <Card key={i} x={18 + (i % 11) * 40} y={-20 + Math.floor(i / 11) * 44 + offset} kind={((i * 7 + 2) % 3) as Shot['kind']} size={1.35} />
          ))}
        </g>
        <rect y={132} width={430} height={88} fill={color.ink} />
        <text x={215} y={166} fontSize={23} fontWeight={650} textAnchor="middle" fill="#cfe4de">{w.remembered}</text>
        <text x={215} y={204} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.cheese}>{formatNumber(count, lang)}</text>
      </Monitor>
      <Robot x={846} y={362} time={time} look={-0.9} mood={0.9} arms="work" size={1.12} />
      <Person x={106} y={364} look={OWNER} time={time} mood={0.6} />
    </g>
  )
}

function Worth({ time, w }: Part) {
  const s = at('computer')
  return (
    <g>
      {[0, 1].map((r) => {
        const y = 418 + r * 70
        return (
          <g key={r} opacity={ramp(time, s + 1 + r * 3)}>
            <Node x={160} y={y} width={260} height={56} size={27} text={r ? w.news : w.old} fill={r ? BLUE : color.track} ink={r ? '#fff' : color.ink} />
            <Arrow from={[304, y]} to={[386, y]} width={5} grow={ramp(time, s + 1.6 + r * 3)} />
            <Node x={610} y={y} width={420} height={56} size={27} text={r ? w.learned : w.little} fill={r ? '#dff1e7' : '#fff'} dashed={!r} stroke={r ? 'none' : color.muted} opacity={ramp(time, s + 2 + r * 3)} />
            <Mark x={862} y={y} ok={r === 1} r={21} opacity={ramp(time, s + 2.5 + r * 3)} />
          </g>
        )
      })}
    </g>
  )
}

/** What lies in the box, without mixing and with it. */
function Kinds({ time, w }: Part) {
  const s = at('mix')
  return (
    <g>
      {[split(shots).test, split(mixed).test].map((test, r) => {
        const y = 420 + r * 72
        return (
          <g key={r} opacity={ramp(time, s + (r ? 4.4 : 1.2))}>
            <RowLabel y={y + 9}>{r ? w.mixed : w.unmixed}</RowLabel>
            {test.map((shot, i) => <Card key={i} x={238 + i * 31} y={y} kind={shot.kind} size={1.32} opacity={ramp(time, s + (r ? 4.6 : 1.4) + i * 0.05, 0.3)} />)}
            <Mark x={894} y={y} ok={r === 1} r={21} opacity={ramp(time, s + (r ? 6 : 2.6))} />
          </g>
        )
      })}
    </g>
  )
}

function ThreeParts({ time, w }: Part) {
  const s = at('peek')
  const three = ramp(time, s + 5.6, 0.8)
  const peeks = clamp(Math.floor((time - s - 0.4) / 1.6 + 0.5), 0, 3)
  if (three < 0.5) {
    return (
      <g opacity={1 - three * 2}>
        <text x={40} y={468} fontSize={32} fontWeight={700} fill={color.ink}>{w.peeks}</text>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${250 + i * 96} 456)`} opacity={peeks > i ? 1 : 0.2}>
            <path d="M-34 0Q0-34 34 0Q0 34-34 0Z" fill="#fff" stroke={color.ink} strokeWidth={5} />
            <circle r={11} fill={color.ink} />
          </g>
        ))}
        <Node x={650} y={456} width={230} height={64} size={30} text={w.honest} fill={color.track} />
        <Mark x={806} y={456} ok={peeks < 2} r={26} />
      </g>
    )
  }
  const parts = [[60, color.leaf, 'Training set', ''], [20, '#c47f06', 'Validation set', w.third], [20, BLUE, 'Test set', '']] as const
  let x = 40
  return (
    <g opacity={three * 2 - 1}>
      {parts.map(([size, fillColor, name, hint]) => {
        const width = size === 60 ? 372 : 236
        const left = x
        x += width + 16
        return (
          <g key={name} fontWeight={750} textAnchor="middle">
            <rect x={left} y={400} width={width} height={54} rx={8} fill={fillColor} />
            <text x={left + width / 2} y={438} fontSize={34} fill="#fff">{size}</text>
            <text x={left + width / 2} y={488} fontSize={27} fill={color.ink}>{name}</text>
            <text x={left + width / 2} y={520} fontSize={23} fontWeight={650} fill={color.inkSoft}>{hint}</text>
          </g>
        )
      })}
    </g>
  )
}

const DAYS = 10
/** The weather of ten days, from a warm autumn to the first snow. */
function Calendar({ time, w }: Part) {
  const s = at('time')
  return (
    <g>
      {Array.from({ length: DAYS }, (_, i) => {
        const [x, y] = [152 + (i % 5) * 164, 92 + Math.floor(i / 5) * 152]
        const later = i >= DAYS - 2
        const lit = ramp(time, s + (later ? 5.2 : 2.4) + i * 0.08, 0.4)
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(time * 1.3 + i) * 1})`} opacity={ramp(time, s + i * 0.1, 0.4)}>
            {lit > 0 && <rect x={-66} y={-68} width={132} height={138} rx={12} fill={later ? BLUE : color.leaf} opacity={lit} />}
            <rect x={-58} y={-60} width={116} height={122} rx={7} fill="#fffefa" />
            <path d="M-58-53Q-58-60-51-60H51Q58-60 58-53V-26H-58Z" fill={color.sauce} />
            <text y={-35} fontSize={22} fontWeight={750} textAnchor="middle" fill="#fff">{w.day} {i + 1}</text>
            <Weather kind={i < 4 ? 'sun' : i < 7 ? 'rain' : 'snow'} time={time + i} />
          </g>
        )
      })}
    </g>
  )
}

function Weather({ kind, time }: { kind: 'sun' | 'rain' | 'snow'; time: number }) {
  if (kind === 'sun') {
    return (
      <g transform={`translate(0 18) rotate(${time * 14})`}>
        <path d="M0-32V-24M0 24V32M-32 0H-24M24 0H32M-23-23L-17-17M17 17L23 23M23-23L17-17M-17 17L-23 23" stroke="#e8a417" strokeWidth={5} strokeLinecap="round" />
        <circle r={17} fill={color.cheese} stroke="#e8a417" strokeWidth={3} />
      </g>
    )
  }
  return (
    <g transform="translate(0 6)">
      <path d="M-26 10Q-34-8-16-11Q-9-26 6-19Q20-24 24-9Q36-3 28 10Z" fill="#a9bcc4" />
      {[-15, 1, 17].map((x, i) => {
        const y = 17 + ((time * (kind === 'rain' ? 26 : 12) + i * 9) % 24)
        return kind === 'rain'
          ? <path key={x} d={`M${x} ${y}l-3 9`} stroke={BLUE} strokeWidth={4} strokeLinecap="round" />
          : <path key={x} d={`M${x - 5} ${y + 3}h10M${x - 2.5} ${y - 1}l5 8M${x + 2.5} ${y - 1}l-5 8`} stroke={BLUE} strokeWidth={2} strokeLinecap="round" />
      })}
    </g>
  )
}

function Later({ time, w }: Part) {
  const s = at('time')
  const old = ramp(time, s + 2.2, 1.6)
  const late = ramp(time, s + 5.4, 0.8)
  return (
    <g fontWeight={750} textAnchor="middle">
      <Arrow from={[40, 496]} to={[924, 496]} width={6} stroke={color.inkSoft} />
      <rect x={40} y={400} width={660 * old} height={60} rx={8} fill={color.leaf} />
      <rect x={716} y={400} width={184 * late} height={60} rx={8} fill={BLUE} />
      <g opacity={old}><text x={370} y={440} fontSize={30} fill="#fff">{w.train}</text><text x={370} y={530} fontSize={24} fill={color.ink}>{w.earlier}</text></g>
      <g opacity={late}><text x={808} y={440} fontSize={30} fill="#fff">{w.exam}</text><text x={808} y={530} fontSize={24} fill={color.ink}>{w.later}</text></g>
    </g>
  )
}
