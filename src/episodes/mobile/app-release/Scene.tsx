import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Bench, PlainWall } from '../../../shop/Station'
import { MainKitchen, Park, Truck } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { menu: 'Menu', trucks: 'Trucks', kitchen: 'Kitchen', day: 'Day', on: 'on menu 2', inspector: 'Let me look…', yes: 'Approved', phones: 'Phones', never: 'never updated', fix: 'new fix' },
  tr: { menu: 'Menü', trucks: 'Kamyon', kitchen: 'Mutfak', day: 'Gün', on: 'menü 2’de', inspector: 'Bir bakayım…', yes: 'Onaylandı', phones: 'Telefon', never: 'hiç güncellemedi', fix: 'yeni düzeltme' },
} satisfies Record<Lang, Record<string, string>>

const TRUCKS = 5
const SIZE = 0.37
const KITCHEN = 846
const truckX = (i: number) => 76 + i * 148
const OLD = '#b87508'
const NEW = color.counter

/** The story starts again when the kitchen learns both menus. From then on, each truck changes once. */
const changes = [at('first') + 3.4, at('rest') + 1, at('rest') + 1.9, at('rest') + 2.8, at('rest') + 5.4] as const
/** The day on the calendar for each of those moments. */
const DAYS = [1, 2, 3, 3, 7] as const
const dayAt = (time: number) => follow([[changes[0], 1], [changes[1], 2], [changes[2], 3], [changes[3], 3], [changes[3] + 0.6, 3], [changes[4], 7]], time)
const updated = (time: number) => changes.filter((change) => time >= change).length

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const checking = time >= at('review') && time < at('broken')
  const both = time >= at('both')
  const onlyNew = time >= at('broken') && !both
  const count = updated(time)
  const back = time >= at('back') && time < at('recap')

  return (
    <>
      {checking ? <Office time={time} w={w} /> : (
        <Park>
          <MainKitchen x={KITCHEN} scale={0.96} time={time} signal={1} />
          <Menus x={KITCHEN} time={time} w={w} two={both ? ramp(time, at('both') + 1) : 0} only={onlyNew ? 2 : 1} />
          {Array.from({ length: TRUCKS }, (_, i) => {
            // The truck next to the kitchen goes first. The one on the left is on a long trip.
            const turn = TRUCKS - 1 - i
            const fresh = both && turn < count
            const trip = i === 0 && time >= at('first') ? 1 - ease(clamp((time - at('rest') - 3.4) / 1.8)) : 0
            const x = truckX(i) - trip * 180
            const hop = both ? Math.sin(clamp((time - changes[turn]!) / 0.7) * Math.PI) * 16 : 0
            const failed = onlyNew && time > at('broken') + 3 + i * 0.4
            return (
              <g key={i}>
                <Truck x={x} y={352 - hop} scale={SIZE} time={time} seed={i * 1.3} tone={fresh ? '#2f8f94' : color.sauce}
                  mood={failed ? -1 : 1} rolled={(-trip * 180) / SIZE} skin={['#e2ac84', '#8a5a3c', '#f3cba9', '#c98d64', '#6f4630'][i]} />
                <Version x={x - 18} y={230 - hop} version={fresh ? 2 : 1} />
                {failed && <Mark x={x + 34} y={230} ok={false} />}
                {trip === 0 && <Call from={x} time={time} start={callStart(time, i)} answered={!onlyNew} fresh={fresh} />}
              </g>
            )
          })}
          <Plate x={372} y={56} size={32} text={`✓ ${w.yes}`} fill={color.leaf} opacity={ramp(time, at('first') + 0.6) * show('first', 'rest')} />
          <Plate x={372} y={46} size={32} text="App release" opacity={show('name', 'staged') + show('recap')} />
          <Plate x={372} y={46} size={30} text="Staged rollout" fill={color.leaf} opacity={show('staged', 'stay')} />
        </Park>
      )}

      <Board>
        {checking ? <Hours time={time} /> :
          back ? <OneWay time={time} w={w} /> :
            time >= at('stay') && time < at('back') ? <Tail time={time} w={w} /> :
              time >= at('first') ? <Rollout time={time} w={w} count={count} /> :
                <Talk time={time} w={w} both={both} onlyNew={onlyNew} />}
      </Board>
      <Cut time={time} at={[at('review'), at('broken'), at('both'), at('first')]} />
    </>
  )
}

/** Trucks call the kitchen one after another, again and again. */
function callStart(time: number, i: number) {
  const base = i * 0.9
  return Math.floor((time - base) / 4.5) * 4.5 + base
}

/** An order that goes to the kitchen, and a pizza or nothing that comes back. */
function Call({ from, time, start, answered, fresh }: { from: number; time: number; start: number; answered: boolean; fresh: boolean }) {
  const p = clamp((time - start) / 1.5)
  if (time < 0.5 || start < 0 || p <= 0 || p >= 1) return null
  const out = clamp(p / 0.5)
  const home = clamp((p - 0.5) / 0.5)
  const t = home > 0 ? 1 - home : out
  const x = mix(from, KITCHEN - 70, t)
  const y = mix(196, 128, t) - Math.sin(t * Math.PI) * 30
  if (home > 0 && !answered) return <Mark x={KITCHEN - 116} y={132} ok={false} r={15} opacity={1 - home} />
  return home > 0
    ? <Pizza x={x} y={y} size={20} order={fresh ? 1 : 0} baked={1} />
    : <rect x={x - 12} y={y - 9} width={26} height={19} rx={3} fill="#fffdf6" stroke={fresh ? NEW : OLD} strokeWidth={4} />
}

function Version({ x, y, version }: { x: number; y: number; version: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-7 18L0 27L7 18Z" fill={version > 1 ? NEW : OLD} />
      <rect x={-21} y={-20} width={42} height={40} rx={7} fill={version > 1 ? NEW : OLD} />
      <text y={10} fontSize={28} fontWeight={750} textAnchor="middle" fill="#fff">{version}</text>
    </g>
  )
}

/** The menus on the kitchen roof. */
function Menus({ x, w, two, only }: { x: number; time: number; w: (typeof words)[Lang]; two: number; only: number }) {
  return (
    <g>
      <Plate x={x + 6 - two * 66} y={74} size={23} text={two > 0 ? `${w.menu} 1` : `${w.menu} ${only}`} fill={two > 0 || only === 1 ? OLD : NEW} />
      <Plate x={x + 54} y={74} size={23} text={`${w.menu} 2`} fill={NEW} opacity={two} />
    </g>
  )
}

/** The inspector's desk. */
function Office({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('review')
  const slide = ease(clamp(t / 1.4))
  return (
    <g>
      <PlainWall tint="#c9d3e6" />
      <rect x={60} y={50} width={170} height={150} rx={5} fill={color.woodDark} />
      <rect x={70} y={60} width={150} height={130} fill="url(#day)" />
      <path d="M145 60V190M70 125H220" stroke={color.woodDark} strokeWidth={7} />
      <g transform="translate(820 104)">
        <circle r={50} fill={color.ink} />
        <circle r={42} fill="#fffdf6" />
        <path d="M0 0V-22" stroke={color.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${t * 40})`} />
        <path d="M0 0V-33" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 480})`} />
        <circle r={5} fill={color.ink} />
      </g>
      <Person x={420} y={380} look={5} time={time} scale={1.25} mood={0.1} facing={1} arms="hold" />
      <g transform="translate(420 200)" stroke={color.ink} strokeWidth={4} fill="#fff" fillOpacity={0.25}>
        <circle cx={-7} cy={0} r={12} />
        <circle cx={18} cy={0} r={12} />
      </g>
      <Bench x={250} width={470} tone="#6b4a30" />
      <Paper x={mix(960, 508, slide)} y={140} width={112} height={120} turn={-3}>
        <rect width={112} height={32} rx={4} fill={NEW} />
        <text x={56} y={24} fontSize={22} fontWeight={700} textAnchor="middle" fill="#fff">{w.menu} 2</text>
        {[52, 78, 104].map((y, i) => (
          <g key={y}>
            <Pizza x={22} y={y} size={14} order={i} baked={0.9} />
            <rect x={44} y={y - 4} width={56} height={8} rx={4} fill={color.muted} />
          </g>
        ))}
      </Paper>
      <Magnifier x={580 + Math.sin(t * 1.5) * 26} y={208 + Math.cos(t * 1.1) * 22} opacity={ramp(t, 1.6)} />
      <Person x={862} y={366} look={WAITER} time={time} scale={0.95} facing={-1} mood={t > 4 ? -0.4 : 0.6} />
      <Bubble x={420} y={138} shift={-70} text={w.inspector} opacity={ramp(t, 1.4)} />
    </g>
  )
}

function Magnifier({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d="M18 18L44 44" stroke={color.woodDark} strokeWidth={11} strokeLinecap="round" />
      <circle r={25} fill="#cfe8f0" fillOpacity={0.55} stroke={color.ink} strokeWidth={6} />
      <path d="M-13-6Q-9-15 0-16" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** Time passes while the menu waits. */
function Hours({ time }: { time: number }) {
  const t = clamp((time - at('review') - 1.4) / 4.4)
  return (
    <g>
      <Node x={150} y={452} width={190} height={74} text="2.0" size={34} fill={NEW} ink="#fff" />
      <rect x={284} y={438} width={420} height={28} rx={14} fill={color.track} />
      <rect x={284} y={438} width={Math.max(28, 420 * t * 0.86)} height={28} rx={14} fill="#d9930d" />
      <Node x={826} y={452} width={200} height={74} text="App Store" size={27} dashed fill="#fff" stroke={color.muted} ink={color.inkSoft} />
    </g>
  )
}

/** Which menu the trucks speak, and which one the kitchen understands. */
function Talk({ time, w, both, onlyNew }: { time: number; w: (typeof words)[Lang]; both: boolean; onlyNew: boolean }) {
  const learned = both ? ramp(time, at('both') + 1) : 0
  const fails = onlyNew ? ramp(time, at('broken') + 2.4) : 0
  return (
    <g>
      <RowLabel y={462}>{w.trucks}</RowLabel>
      {Array.from({ length: TRUCKS }, (_, i) => (
        <Node key={i} x={182 + i * 66} y={452} width={54} height={60} text="1" size={30} fill={OLD} ink="#fff" />
      ))}
      <Arrow from={[494, 452]} to={[598, 452]} stroke={fails > 0.5 ? color.sauce : color.ink} />
      <Mark x={544} y={452} ok={fails < 0.5} opacity={Math.max(fails, learned)} r={20} />
      <text x={760} y={404} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.kitchen}</text>
      <rect x={620} y={416} width={280} height={84} rx={10} fill="#fff" stroke={color.muted} strokeWidth={3} />
      <Node x={onlyNew ? 760 : 760 - learned * 66} y={458} width={110} height={60} text={onlyNew ? '2' : '1'} size={32} fill={onlyNew ? NEW : OLD} ink="#fff" />
      <Node x={826} y={458} width={110} height={60} text="2" size={32} fill={NEW} ink="#fff" opacity={learned} />
    </g>
  )
}

/** The share of trucks with the new menu, day by day. */
function Rollout({ time, w, count }: { time: number; w: (typeof words)[Lang]; count: number }) {
  const replay = time >= at('staged') && time < at('stay')
  const day = replay ? follow([[at('staged') + 0.6, 1], [at('staged') + 5.6, 7]], time) : dayAt(time)
  const shareOn = (d: number) => DAYS.filter((when) => when <= d).length / TRUCKS
  const share = replay ? shareOn(Math.floor(day + 1e-6)) : count / TRUCKS
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => {
        const x = 150 + i * 86
        const shown = clamp(day - i, 0, 1)
        const value = (count > 0 || replay) && day >= i + 1 ? shareOn(i + 1) : 0
        return (
          <g key={i}>
            <rect x={x - 32} y={386} width={64} height={104} rx={5} fill={color.track} />
            <rect x={x - 32} y={490 - 104 * value * ramp(shown, 0.9, 0.1)} width={64} height={104 * value * ramp(shown, 0.9, 0.1)} rx={5} fill={NEW} />
            <text x={x} y={520} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{i + 1}</text>
          </g>
        )
      })}
      <RowLabel y={520}>{w.day}</RowLabel>
      <text x={828} y={452} fontSize={52} fontWeight={750} textAnchor="middle" fill={NEW}>{lang(w) === 'tr' ? `%${share * 100}` : `${share * 100}%`}</text>
      <text x={828} y={490} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.on}</text>
    </g>
  )
}
const lang = (w: (typeof words)[Lang]): Lang => (w === words.tr ? 'tr' : 'en')

/** On real phones the old version never disappears. */
function Tail({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = clamp((time - at('stay') - 0.5) / 2.8)
  const total = 60
  const stay = [7, 26, 44, 58]
  const switched = Math.floor(t * total)
  return (
    <g>
      <RowLabel y={452}>{w.phones}</RowLabel>
      {Array.from({ length: total }, (_, i) => {
        const x = 168 + (i % 20) * 31
        const y = 392 + Math.floor(i / 20) * 44
        const old = stay.includes(i) || i >= switched
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect width={22} height={36} rx={5} fill={old ? OLD : NEW} />
            <text x={11} y={25} fontSize={20} fontWeight={700} textAnchor="middle" fill="#fff">{old ? 1 : 2}</text>
          </g>
        )
      })}
      <g opacity={ramp(time, at('stay') + 3.2)}>
        <Node x={872} y={440} width={70} height={56} text={String(stay.length)} size={32} fill={OLD} ink="#fff" />
        {w.never.split(' ').map((word, i) => <text key={word} x={872} y={492 + i * 25} fontSize={21} fontWeight={650} textAnchor="middle" fill={color.ink}>{word}</text>)}
      </g>
    </g>
  )
}

function OneWay({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('back')
  return (
    <g>
      <Node x={180} y={436} width={150} height={74} text="2.0" size={33} fill={NEW} ink="#fff" />
      <Node x={480} y={436} width={150} height={74} text="2.1" size={33} fill={color.sauce} ink="#fff" opacity={ramp(t, 0.4)} />
      <Node x={780} y={436} width={150} height={74} text="2.2" size={33} fill={color.leaf} ink="#fff" opacity={ramp(t, 4.2)} />
      <path d="M452 480Q330 526 214 484" fill="none" stroke={color.muted} strokeWidth={5} strokeDasharray="10 8" opacity={ramp(t, 1.4)} />
      <Mark x={332} y={502} ok={false} opacity={ramp(t, 2.2)} r={19} />
      <Mark x={542} y={404} ok={false} opacity={ramp(t, 1)} r={15} />
      <Arrow from={[566, 436]} to={[694, 436]} grow={ramp(t, 3.6, 0.7)} />
      <Mark x={842} y={404} ok opacity={ramp(t, 4.8)} r={15} />
      <text x={780} y={506} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(t, 4.4)}>{w.fix}</text>
    </g>
  )
}
