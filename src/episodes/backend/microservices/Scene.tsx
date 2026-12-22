import type { ReactNode } from 'react'
import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y, Smoke, STAGE } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall, SteelOven } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { dough: 'Dough', oven: 'Oven', bike: 'Delivery', inside: 'In one program', between: 'Between servers', sec: 's', again: 'Try again' },
  tr: { dough: 'Hamur', oven: 'Fırın', bike: 'Teslimat', inside: 'Tek programda', between: 'Server’lar arası', sec: 'sn', again: 'Yeniden dene' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const ROOM = STAGE.width / 3
const OVEN = ROOM * 1.5
const fuse = at('stuck') + 1.8
const repaired = at('grow') + 0.3
const secondOven = at('alone') + 2
const powerCut = at('broken') + 1.2

/** Seconds of real work. They stand still while the whole kitchen is dark. */
const workTime = (time: number) => (time < fuse ? time : time < repaired ? fuse : time - (repaired - fuse))

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const big = time < at('split') || (time >= at('mono') && time < at('start'))
  const walls = time < at('mono') ? ramp(time, at('split') + 0.6, 1) : ramp(time, at('start') + 3.8, 1)
  const dark = time >= fuse && time < repaired
  const deliveryDark = time >= powerCut && time < at('name')
  const twin = time >= at('split') && time < at('mono') ? ramp(time, secondOven, 0.8) : time >= at('start') ? ramp(time, at('start') + 5.4, 0.8) : 0
  const work = workTime(time)
  const waiting = time < at('grow') || time >= at('mono') ? 0
    : time < secondOven ? Math.floor(clamp((time - repaired) / 5) * 6)
    : Math.ceil((1 - clamp((time - secondOven) / 4)) * 6)
  const stacked = deliveryDark ? Math.floor((time - powerCut) / 1.5) : 0
  const ovens = [OVEN - twin * 80, OVEN + 80]

  return (
    <>
      <PlainWall />
      <g opacity={walls}>
        <PlainWall width={ROOM} tint="#e3c27c" />
        <PlainWall x={ROOM} width={ROOM} tint="#dd8f6e" />
        <PlainWall x={ROOM * 2} width={ROOM} tint="#7fb0c9" />
      </g>
      <Wires shared={big || walls < 0.5} on={[!dark, !dark, !dark && !deliveryDark]} />

      <Cook x={86} time={time} pose={dark ? 'standing' : 'making'} mood={dark ? -0.7 : 0.8} />
      <Bench x={14} width={272} />
      {!dark && <ellipse cx={86} cy={COUNTER_Y - 13} rx={26 + Math.sin(time * 5) * 3} ry={9} fill={color.dough} stroke="#d9b77e" strokeWidth={2} />}
      <Mixer x={186} time={work} broken={time > at('stuck') + 0.8 && time < repaired} />
      {time > at('stuck') + 0.8 && time < repaired && <Smoke time={time} amount={0.9} x={186} y={196} />}
      <Heap count={waiting} />

      {ovens.map((x, i) => (i === 0 || twin > 0) && (
        <g key={i} opacity={i ? twin : 1} transform={`translate(${x} ${STAGE.shop - (i ? (1 - twin) * 60 : 0)}) scale(0.8) translate(${-x} ${-STAGE.shop})`}>
          <SteelOven x={x} time={dark ? 0 : time} degrees={dark ? 0 : 400}>
            <InOven work={work + i * 1.5} />
          </SteelOven>
        </g>
      ))}

      <Scooter x={880} />
      <Bench x={672} width={72} />
      {[0, 1].map((i) => <PizzaBox key={i} x={708} y={COUNTER_Y - 7 - i * 13} />)}
      <Person x={798} y={362} look={3} time={time} mood={dark || deliveryDark ? -0.7 : 0.8} arms="hold" />
      <PizzaBox x={798} y={304} />

      <Walls amount={walls} />
      {ovens.map((x, i) => (i === 0 || twin > 0.9) && !dark && <Moving key={i} work={work + i * 1.5} x={x} blocked={deliveryDark} />)}
      {Array.from({ length: stacked }, (_, i) => <Pizza key={i} x={ROOM * 2} y={226 - i * 11} size={30} order={i} baked={1} />)}

      {dark && <Night x={0} width={STAGE.width} time={time - fuse} />}
      {deliveryDark && <Night x={ROOM * 2 + 8} width={ROOM - 8} time={time - powerCut} />}
      {[w.dough, w.oven, w.bike].map((name, i) => <Plate key={i} x={ROOM * i + 92} y={50} size={24} text={name} fill={color.counter} opacity={walls} />)}
      <Plate x={STAGE.width / 2} y={128} size={34} text="Microservices" opacity={show('name', 'chain') + show('recap')} />
      <Plate x={STAGE.width / 2} y={128} size={34} text="Monolith" opacity={show('mono', 'start')} />

      <Board>
        {time < at('split') ? <Monolith time={time} w={w} dark={dark} />
          : time >= at('chain') && time < at('limit') ? <Calls time={time} w={w} />
          : time >= at('limit') && time < at('mono') ? <Limit time={time} w={w} />
          : time >= at('mono') && time < at('start') ? <Monolith time={time} w={w} dark={false} />
          : time >= at('start') && time < at('recap') ? <Growing time={time} w={w} />
          : <Services time={time} w={w} twin={twin} down={deliveryDark} />}
      </Board>
      <Cut time={time} at={[at('mono')]} />
    </>
  )
}

/** One shared line for all lamps, or a line for each room. */
function Wires({ shared, on }: { shared: boolean; on: boolean[] }) {
  return (
    <g>
      {shared && <path d={`M0 14H${STAGE.width}`} stroke={color.ink} strokeWidth={5} />}
      {on.map((lit, i) => {
        const x = ROOM * i + 236
        return (
          <g key={i}>
            <path d={`M${x} ${shared ? 14 : 0}V52`} stroke={color.ink} strokeWidth={4} />
            {lit && <ellipse cx={x} cy={92} rx={92} ry={78} fill="url(#lamp)" />}
            <path d={`M${x - 26} 72Q${x - 20} 50 ${x} 50T${x + 26} 72Z`} fill={color.counter} />
            <circle cx={x} cy={75} r={9} fill={lit ? '#ffe9a6' : '#70807c'} />
          </g>
        )
      })}
    </g>
  )
}

function Walls({ amount }: { amount: number }) {
  if (amount <= 0) return null
  return (
    <g transform={`translate(0 ${(amount - 1) * STAGE.shop})`}>
      {[ROOM, ROOM * 2].map((x) => (
        <g key={x}>
          <rect x={x - 9} width={18} height={STAGE.shop} fill={color.counterDark} />
          <rect x={x - 13} y={170} width={26} height={68} rx={4} fill="#f7e8c8" stroke={color.woodDark} strokeWidth={4} />
        </g>
      ))}
    </g>
  )
}

function Night({ x, width, time }: { x: number; width: number; time: number }) {
  const flicker = time < 0.5 && Math.sin(time * 45) > 0 ? 0.25 : 0.62
  return <rect x={x} width={width} height={STAGE.shop} fill="#0b1826" opacity={flicker} />
}

function Mixer({ x, time, broken }: { x: number; time: number; broken: boolean }) {
  const turn = broken ? 0 : Math.sin(time * 9) * 9
  return (
    <g transform={`translate(${x} ${COUNTER_Y - 7}) rotate(${broken ? 5 : 0})`}>
      <path d="M-34 0H34V-9H-34Z" fill="#7f9093" />
      <path d="M20-6H34V-72H20Z" fill="#a9b8b9" />
      <rect x={-34} y={-86} width={70} height={26} rx={12} fill={color.sauce} />
      <path d={`M${-10 + turn}-20L-10-62`} stroke="#dfe8e7" strokeWidth={6} strokeLinecap="round" />
      <path d="M-36-38H14Q12-9-4-9H-20Q-34-9-36-38Z" fill="#d3dedd" stroke="#8fa2a3" strokeWidth={2} />
      <ellipse cx={-11} cy={-38} rx={23} ry={6} fill={color.dough} />
      {broken && <path d="M36-92L46-106L48-94L60-100" stroke={color.fire} strokeWidth={4} fill="none" strokeLinejoin="round" />}
    </g>
  )
}

/** Dough that waits because the oven is too slow. */
function Heap({ count }: { count: number }) {
  const spots = [[238, -16], [260, -16], [282, -16], [249, -34], [271, -34], [260, -52]] as const
  return <>{spots.slice(0, count).map(([x, y], i) => <Dough key={i} x={x} y={COUNTER_Y + y} />)}</>
}

function Dough({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={13} ry={11} fill={color.dough} stroke="#d9b77e" strokeWidth={2} />
      <path d="M-6-4Q-2-8 3-7" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" fill="none" />
    </g>
  )
}

const ROUND = 3
const phaseOf = (work: number) => (work % ROUND) / ROUND

function InOven({ work }: { work: number }) {
  const p = phaseOf(work)
  return p > 0.28 && p < 0.74 ? <Pizza x={0} y={2} size={46} order={Math.floor(work / ROUND)} baked={(p - 0.28) / 0.46} /> : null
}

/** Dough flies to the oven, a pizza flies to delivery. */
function Moving({ work, x, blocked }: { work: number; x: number; blocked: boolean }): ReactNode {
  const p = phaseOf(work)
  if (p < 0.28) {
    const t = ease(p / 0.28)
    return <Dough x={mix(262, x, t)} y={mix(236, 262, t) - Math.sin(t * Math.PI) * 44} />
  }
  if (p > 0.74) {
    const t = ease((p - 0.74) / 0.26)
    return <Pizza x={mix(x, blocked ? ROOM * 2 : 708, t)} y={mix(262, blocked ? 222 : 226, t) - Math.sin(t * Math.PI) * 44} size={30} order={Math.floor(work / ROUND)} baked={1} />
  }
  return null
}

function PizzaBox({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-32} y={-12} width={64} height={12} rx={2} fill="#d9a866" stroke="#a87437" strokeWidth={2} />
      <rect x={-9} y={-9} width={18} height={6} rx={2} fill={color.sauce} />
    </g>
  )
}

function Scooter({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 358)`}>
      <ellipse rx={76} ry={7} fill="url(#ground)" />
      <rect x={-58} y={-92} width={50} height={42} rx={5} fill={color.cheese} stroke="#b8860b" strokeWidth={3} />
      <path d="M-58-46H-6Q0-20 22-20L36-74H48L36-14H-46Q-62-20-58-46Z" fill={color.sauce} />
      <path d="M40-74L30-96M22-96H40" stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
      <circle cx={47} cy={-68} r={7} fill="#ffe9a6" />
      {[-40, 46].map((wheel) => (
        <g key={wheel}>
          <circle cx={wheel} cy={-16} r={17} fill={color.ink} />
          <circle cx={wheel} cy={-16} r={7} fill="#c3cfcd" />
        </g>
      ))}
    </g>
  )
}

/** All the parts in one box, and what it costs to copy the box. */
function Monolith({ time, w, dark }: { time: number; w: Words; dark: boolean }) {
  const copy = time < at('mono') ? ramp(time, at('grow') + 2.6) : 0
  const slow = time >= at('grow') && time < at('split')
  const parts = [w.dough, w.oven, w.bike]
  const box = (x: number, second: boolean) => (
    <g key={x} opacity={second ? clamp(copy * 4 - 3) : 1}>
      <rect x={x} y={392} width={440} height={122} rx={12} fill={dark ? '#e4e9e7' : '#fff'} stroke={dark ? color.sauce : color.ink} strokeWidth={5} strokeDasharray={second ? '12 8' : undefined} />
      {parts.map((name, i) => (
        <g key={i}>
          <Node x={x + 80 + i * 140} y={440} width={126} height={52} size={24} text={name} fill={dark ? color.muted : slow && i === 1 ? color.cheese : color.counter} ink={slow && i === 1 && !dark ? color.ink : '#fff'} />
          <Mark x={x + 80 + i * 140} y={490} ok={!dark} r={14} opacity={dark || !slow || i !== 1 || second ? 1 : 0} />
          {slow && i === 1 && !second && <text x={x + 220} y={500} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink}>{'.'.repeat(1 + Math.floor((time * 2) % 3))}</text>}
        </g>
      ))}
    </g>
  )
  const middle = copy > 0 ? mix(260, 28, copy) : 260
  return <g>{box(middle, false)}{copy > 0 && box(492, true)}</g>
}

const boxes = [150, 480, 810] as const

/** A program of its own for each job, with calls between them. */
function Services({ time, w, twin, down }: { time: number; w: Words; twin: number; down: boolean }) {
  const apart = ease(clamp((time - at('split') - 0.8) / 1.2))
  const x = (i: number) => mix(480 + (i - 1) * 140, boxes[i]!, apart)
  const lost = down
  return (
    <g>
      {[0, 1].map((i) => {
        const [from, to] = [x(i) + 88, x(i + 1) - 88]
        const t = (time * 0.6 + i * 0.4) % 1
        const failing = lost && i === 1
        return apart > 0.9 && (
          <g key={i}>
            <Arrow from={[from + 8, 452]} to={[to - 8, 452]} stroke={failing ? color.sauce : color.muted} />
            <circle cx={mix(from + 8, failing ? (from + to) / 2 : to - 12, t)} cy={452} r={10} fill={failing ? color.sauce : color.leaf} opacity={Math.min(1, (1 - t) * 5)} />
          </g>
        )
      })}
      {[w.dough, w.oven, w.bike].map((name, i) => {
        const broken = lost && i === 2
        const lift = i === 1 ? twin * 32 : 0
        const height = 72 - (i === 1 ? twin * 18 : 0)
        return (
          <g key={i}>
            <Node x={x(i)} y={452 - lift} width={mix(126, 170, apart)} height={height} size={25} text={name} fill={broken ? '#e4e9e7' : color.counter} ink={broken ? color.ink : '#fff'} stroke={broken ? color.sauce : 'none'} dashed={broken} />
            {i === 1 && twin > 0 && <Node x={x(1)} y={484} width={170} height={54} size={25} text={`${name} 2`} fill={color.leaf} ink="#fff" opacity={twin} />}
            <Mark x={x(i) + (i === 1 && twin > 0.5 ? 0 : 70)} y={i === 1 && twin > 0.5 ? 398 - 6 : 414} ok={!broken} r={15} opacity={apart > 0.9 && time >= at('broken') && (i !== 1 || twin < 0.5) ? 1 : 0} />
          </g>
        )
      })}
    </g>
  )
}

/** The same call inside one program and across the network. */
function Calls({ time, w }: { time: number; w: Words }) {
  const t = time - at('chain')
  const near = (t * 1.6) % 1
  const trips = [{ start: 1, lost: false }, { start: 4, lost: true }]
  return (
    <g>
      <RowLabel y={424}>{w.inside}</RowLabel>
      <RowLabel y={496}>{w.between}</RowLabel>
      <Node x={350} y={416} width={120} height={48} size={24} text={w.dough} fill={color.counter} ink="#fff" />
      <Node x={530} y={416} width={120} height={48} size={24} text={w.oven} fill={color.counter} ink="#fff" />
      <Arrow from={[414, 416]} to={[466, 416]} stroke={color.muted} />
      <circle cx={mix(414, 464, near)} cy={416} r={9} fill={color.leaf} />
      <Mark x={622} y={416} ok r={16} />
      <Node x={350} y={488} width={120} height={48} size={24} text={w.dough} fill={color.counter} ink="#fff" />
      <Node x={846} y={488} width={120} height={48} size={24} text={w.oven} fill={color.counter} ink="#fff" />
      <path d="M418 488H778" stroke={color.track} strokeWidth={8} strokeLinecap="round" />
      {trips.map(({ start, lost }) => {
        const go = clamp((t - start) / 2.4)
        const x = mix(424, lost ? 610 : 772, go)
        return t > start && (lost || go < 1) && (
          <g key={start}>
            {go < 1 && <circle cx={x} cy={488} r={12} fill={lost ? color.sauce : color.leaf} />}
            {lost && <Mark x={610} y={488} ok={false} r={18} opacity={go >= 1 ? 1 : 0} />}
          </g>
        )
      })}
      <Mark x={926} y={488} ok r={16} opacity={t > 3.4 ? 1 : 0} />
    </g>
  )
}

/** The first call gets no answer. After two seconds we stop waiting and call again. */
function Limit({ time, w }: { time: number; w: Words }) {
  const t = time - at('limit')
  const waited = clamp((t - 0.6) / 2)
  const retry = clamp((t - 4) / 1.4)
  return (
    <g>
      {[0, 1].map((i) => {
        const y = 412 + i * 76
        return (
          <g key={i} opacity={i ? ramp(t, 3.4) : 1}>
            <Node x={102} y={y} width={156} height={50} size={i ? 21 : 24} text={i ? w.again : w.dough} fill={color.counter} ink="#fff" />
            <Node x={530} y={y} width={120} height={50} size={24} text={w.oven} fill={color.counter} ink="#fff" />
            <path d={`M190 ${y}H460`} stroke={color.track} strokeWidth={8} strokeLinecap="round" />
          </g>
        )
      })}
      {t > 0.4 && <circle cx={mix(190, 330, clamp((t - 0.4) / 0.9))} cy={412} r={12} fill={color.sauce} opacity={1 - clamp((t - 1.3) / 0.4)} />}
      <rect x={630} y={396} width={200} height={32} rx={7} fill={color.track} />
      <rect x={630} y={396} width={200 * waited} height={32} rx={7} fill="#e0a326" />
      <text x={730} y={421} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{Math.floor(waited * 2)} {w.sec}</text>
      <Mark x={870} y={412} ok={false} r={18} opacity={waited >= 1 ? 1 : 0} />
      {retry > 0 && retry < 1 && <circle cx={mix(190, 450, retry)} cy={488} r={12} fill={color.leaf} />}
      <Mark x={630} y={488} ok r={18} opacity={retry >= 1 ? 1 : 0} />
    </g>
  )
}

/** One program first. Later only the oven moves out and gets a copy. */
function Growing({ time, w }: { time: number; w: Words }) {
  const out = ease(clamp((time - at('start') - 3.8) / 1.2))
  const twin = ramp(time, at('start') + 5.4)
  return (
    <g>
      <rect x={60} y={392} width={440} height={122} rx={12} fill="#fff" stroke={color.ink} strokeWidth={5} />
      <Node x={140} y={453} width={126} height={56} size={24} text={w.dough} fill={color.counter} ink="#fff" />
      <Node x={mix(280, 740, out)} y={453 - twin * 32} width={mix(126, 170, out)} height={54} size={24} text={w.oven} fill={color.cheese} />
      <Node x={420} y={453} width={126} height={56} size={24} text={w.bike} fill={color.counter} ink="#fff" />
      {out > 0 && <rect x={217} y={425} width={126} height={56} rx={7} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="8 7" />}
      <Arrow from={[512, 453]} to={[632, 453]} stroke={color.muted} opacity={out >= 1 ? 1 : 0} />
      <Node x={740} y={485} width={170} height={54} size={24} text={`${w.oven} 2`} fill={color.cheese} opacity={twin} />
    </g>
  )
}
