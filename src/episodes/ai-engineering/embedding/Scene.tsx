import { memo } from 'react'
import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CleanPlate } from '../../../shop/Dishes'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Flame } from '../../../shop/Library'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Pizza, Slice } from '../../../shop/Pizza'
import { NotePaper, Robot } from '../../../shop/Robot'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { menu, neighbors, pizzas, type PizzaName } from './taste'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const ADA = 6
const TOPPING: Record<PizzaName, number> = { volcano: 0, dragon: 0, sunny: 2, garden: 1, cloud: 2 }
/** The map uses the same scale in both directions, so that a ruler tells the truth. */
const MAP = { x: 520, y: 14, width: 412, height: 340, left: 584, bottom: 308, unit: 26 }
const spot = ([spicy, cheesy]: readonly [number, number]) => [MAP.left + spicy * MAP.unit, MAP.bottom - cheesy * MAP.unit] as const
const near = neighbors('volcano')

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      <PlainWall tint="#dcc8e6" />
      {time < at('taste') ? <Showcase {...part} />
        : time < at('meaning') ? <Tasting {...part} />
        : time < at('model') ? <Sentences {...part} />
        : time < at('nameless') ? <NumberMaker {...part} />
        : time < at('similar') ? <Nameless {...part} />
        : time < at('recap') ? <Ovens {...part} />
        : <Tasting {...part} />}
      <Plate x={262} y={44} size={34} text="Embedding" opacity={show('name', 'meaning') + show('recap')} />
      <Board>
        {time < at('names') ? <Wanted {...part} />
          : time < at('taste') ? <Names {...part} />
          : time < at('near') ? <Table {...part} />
          : time < at('name') ? <Distances {...part} />
          : time < at('meaning') ? <AsList {...part} />
          : time < at('model') ? <SameMeaning {...part} />
          : time < at('nameless') ? <Many {...part} />
          : time < at('similar') ? <NoNames {...part} />
          : time < at('recap') ? <OnlySimilar {...part} />
          : <Recap {...part} />}
      </Board>
      <Cut time={time} at={[at('taste'), at('meaning'), at('model'), at('nameless'), at('similar'), at('recap')]} />
    </>
  )
}

/** Five pizzas on the counter. The first one is gone. */
function Showcase({ time, w }: Part) {
  const names = time >= at('names')
  const x = (i: number) => 306 + i * 136
  const hop = (i: number) => (names ? 0 : Math.max(0, Math.sin(time * 2.4 - i * 0.9)) * 5)
  return (
    <g>
      <Robot x={646} y={314} time={time} look={names ? -0.8 : -0.4} arms={names ? 'shrug' : 'down'} mood={0.3} />
      <Bench x={236} width={712} />
      {menu.map((name, i) => (
        <g key={name}>
          {name === 'volcano'
            ? <><CleanPlate x={x(i)} y={COUNTER_Y - 8} size={44} /><Plate x={x(i)} y={COUNTER_Y - 42} size={21} text={w.soldOut} fill={color.sauce} opacity={ramp(time, 1.4)} /></>
            : <Pizza x={x(i)} y={COUNTER_Y - 12 - hop(i)} size={44} order={TOPPING[name]} baked={1} />}
          <Plate x={x(i)} y={318} size={24} text={w[name]} fill="#fffdf6" ink={color.ink} />
          {names && (name === 'volcano' || name === 'dragon') && <Flame x={x(i) + (name === 'volcano' ? 46 : 0)} y={COUNTER_Y - 40} time={time} size={1.1} opacity={name === 'volcano' ? 0 : ramp(time, at('names') + 3.8)} />}
        </g>
      ))}
      {names && <Flame x={x(0)} y={COUNTER_Y - 66} time={time} size={1.1} opacity={ramp(time, at('names') + 3.8)} />}
      <Person x={106} y={364} look={ADA} time={time} mood={names ? 0 : -0.4} arms={names ? 'down' : 'point'} />
      <Bubble x={106} y={182} shift={6} text={w.more} opacity={during(script, time, 'open', 'taste')} />
    </g>
  )
}

const Grid = memo(function Grid({ spicy, cheesy }: { spicy?: string; cheesy?: string }) {
  const { x, y, width, height, left, bottom, unit } = MAP
  const lines = Array.from({ length: 10 }, (_, i) => `M${left + (i + 1) * unit} ${bottom}v${-10 * unit}M${left} ${bottom - (i + 1) * unit}h${10 * unit}`).join('')
  return (
    <g>
      <rect x={x + 4} y={y + 6} width={width} height={height} rx={8} fill="#0d231e" opacity={0.2} />
      <rect x={x} y={y} width={width} height={height} rx={8} fill={color.wood} />
      <rect x={x + 9} y={y + 9} width={width - 18} height={height - 18} rx={4} fill="#fffaf0" />
      <path d={lines} stroke="#eadfc6" strokeWidth={2} />
      <path d={`M${left} ${bottom - 10 * unit - 8}V${bottom}H${left + 10 * unit + 10}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {spicy && <text x={left + 3.4 * unit} y={bottom + 28} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>{spicy} →</text>}
      {cheesy && <text transform={`translate(${left - 16} ${bottom - 10 * unit}) rotate(-90)`} fontSize={22} fontWeight={700} textAnchor="end" fill={color.ink}>{cheesy} →</text>}
    </g>
  )
})

/** Which pizza the robot tastes, and when. */
const TASTE = { first: at('taste') + 0.3, step: 1.25 }
const placedAt = (name: PizzaName) => (name === 'volcano' ? at('place') + 1 : at('place') + 3.6 + menu.indexOf(name) * 0.45)
const LABEL: Record<PizzaName, readonly [number, number]> = { volcano: [-22, 32], dragon: [6, -17], sunny: [0, 32], garden: [34, 32], cloud: [44, 32] }

function Tasting({ time, w }: Part) {
  const recap = time >= at('recap')
  const tasting = time < at('place')
  const index = clamp(Math.floor((time - TASTE.first) / TASTE.step), 0, menu.length - 1)
  const name = menu[index]!
  const moment = clamp((time - TASTE.first - index * TASTE.step) / TASTE.step)
  const fly = ease(clamp((time - placedAt('volcano')) / 1.2))
  const measuring = time >= at('near')
  const served = recap ? ramp(time, at('recap') + 3.4) : ramp(time, at('near') + 5.2)
  const happy = served > 0.5 || time >= at('name')
  const [vx, vy] = spot(pizzas.volcano)
  return (
    <g>
      <Grid spicy={w.spicy} cheesy={w.cheesy} />
      {time >= at('place') && fly > 0.9 && time < at('near') && (
        <g opacity={during(script, time, 'place', 'near')}>
          <path d={`M${MAP.left} ${vy}H${vx}V${MAP.bottom}`} stroke={color.sauce} strokeWidth={4} strokeDasharray="8 7" fill="none" />
          <Node x={vx} y={MAP.bottom} width={34} height={32} size={22} text="8" fill={color.sauce} ink="#fff" />
          <Node x={MAP.left} y={vy} width={34} height={32} size={22} text="3" fill={color.sauce} ink="#fff" />
        </g>
      )}
      {measuring && near.map(({ name: other }, i) => {
        const [x, y] = spot(pizzas[other])
        const grow = recap ? (i ? 0 : 1) : ramp(time, at('near') + 1.4 + i * 0.5)
        return grow > 0 && <path key={other} d={`M${vx} ${vy}L${mix(vx, x, grow)} ${mix(vy, y, grow)}`} stroke={i ? color.muted : color.leaf} strokeWidth={i ? 3 : 7} strokeDasharray={i ? '6 7' : undefined} strokeLinecap="round" />
      })}
      {measuring && <circle cx={(vx + spot(pizzas.dragon)[0]) / 2} cy={(vy + spot(pizzas.dragon)[1]) / 2} r={48 + Math.sin(time * 4) * 2} fill={color.leaf} fillOpacity={0.12} stroke={color.leaf} strokeWidth={4} opacity={recap ? 1 : ramp(time, at('near') + 3.4)} />}
      {!tasting && menu.map((pizza) => {
        const shown = recap ? 1 : pizza === 'volcano' ? fly : ramp(time, placedAt(pizza), 0.5)
        if (shown <= 0) return null
        const [px, py] = spot(pizzas[pizza])
        const x = pizza === 'volcano' && !recap ? mix(300, px, fly) : px
        const y = pizza === 'volcano' && !recap ? mix(250, py, fly) - Math.sin(fly * Math.PI) * 60 : py - (1 - shown) * 20
        const [lx, ly] = LABEL[pizza]
        return (
          <g key={pizza} opacity={shown}>
            <Pizza x={x} y={y} size={20} order={TOPPING[pizza]} baked={1} />
            {(pizza !== 'volcano' || fly > 0.95 || recap) && <text x={x + lx} y={y + ly} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink} stroke="#fffaf0" strokeWidth={5} paintOrder="stroke">{w[pizza]}</text>}
          </g>
        )
      })}
      <Robot x={300} y={364} time={time} look={tasting ? 0 : 0.8} mood={0.8} arms={tasting || fly === 0 ? 'hold' : 'point'}
        holding={tasting ? <Pizza x={0} y={-4} size={34} order={TOPPING[name]} baked={1} /> : fly === 0 && !recap ? <Pizza x={0} y={-4} size={34} order={0} baked={1} /> : undefined} />
      {tasting && (
        <g>
          <Plate x={300} y={34} size={24} text={w[name]} fill={color.counter} />
          {[w.spicy, w.cheesy].map((label, i) => (
            <Node key={i} x={300 + (i ? 88 : -88)} y={88} width={162} height={44} size={22} text={`${label} ${pizzas[name][i]}`} fill="#fffdf6" opacity={ramp(moment, 0.25 + i * 0.2, 0.2)} />
          ))}
        </g>
      )}
      <Person x={96} y={364} look={ADA} time={time} facing={1} mood={happy ? 1 : 0.3} arms={happy ? 'hold' : 'down'} />
      {happy && <Slice x={96} y={292} size={24} />}
      <Bubble x={96} y={182} shift={24} text={w.yum} opacity={recap ? served : Math.min(served, during(script, time, 'near', 'name'))} />
    </g>
  )
}

/** The same kind of map, now with sentences. */
function Sentences({ time, w }: Part) {
  const start = at('meaning')
  const dots = [
    { text: w.hungry, x: 696, y: 104, tone: color.sauce, when: 1.6, under: 0 },
    { text: w.eat, x: 752, y: 142, tone: color.sauce, when: 3.4, under: 1 },
    { text: w.rain, x: 676, y: 294, tone: '#4b6cb0', when: 5.2, under: 0 },
    { text: w.bike, x: 804, y: 250, tone: '#8a5aa8', when: 5.8, under: 0 },
  ]
  const close = ramp(time, start + 4.4)
  return (
    <g>
      <Grid />
      <ellipse cx={724} cy={123} rx={(112 + Math.sin(time * 4) * 2) * close} ry={72 * close} fill={color.leaf} fillOpacity={0.14} stroke={color.leaf} strokeWidth={4} />
      <path d={`M696 104L${mix(696, 752, close)} ${mix(104, 142, close)}`} stroke={color.leaf} strokeWidth={6} strokeLinecap="round" opacity={close} />
      {dots.map((dot) => {
        const shown = ramp(time, start + dot.when)
        return (
          <g key={dot.text} opacity={shown} transform={`translate(0 ${(1 - shown) * -16})`}>
            <circle cx={dot.x} cy={dot.y} r={11} fill={dot.tone} stroke="#fff" strokeWidth={3} />
            <text x={dot.x} y={dot.y + (dot.under ? 33 : -19)} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink} stroke="#fffaf0" strokeWidth={5} paintOrder="stroke">{dot.text}</text>
          </g>
        )
      })}
      <Person x={96} y={364} look={ADA} time={time} mood={0} />
      <Robot x={330} y={364} time={time} look={0.8} arms="point" mood={0.8} />
      <Bubble x={96} y={182} shift={10} text={w.hungry} opacity={ramp(time, start + 0.5)} />
      <Bubble x={330} y={128} shift={-6} text={w.eat} opacity={ramp(time, start + 2.6)} />
    </g>
  )
}

const sample = ['0.12', '-0.48', '0.93', '0.07', '-0.31', '0.66', '-0.85', '0.24', '0.51', '-0.19', '0.38', '-0.72']

/** Text goes in on the left, numbers come out on the right, on one belt. */
function NumberMaker({ time, w }: Part) {
  const start = at('model')
  const enter = clamp((time - start) / 2.2)
  const flow = Math.max(0, time - start - 2.2) * 118
  return (
    <g>
      <rect x={0} y={262} width={960} height={20} rx={4} fill={color.ink} />
      {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={((i * 46 + (time - start) * 118) % 1000) - 20} cy={272} r={6} fill="#5d7378" />)}
      <path d="M60 282V346M300 282V346M660 282V346M900 282V346" stroke="#5d7378" strokeWidth={12} />
      {enter < 1 && <NotePaper x={mix(70, 400, enter)} y={194} width={176} height={62} size={23} text={w.hungry} />}
      <clipPath id="numbers-out"><rect x={530} y={150} width={430} height={112} /></clipPath>
      <g clipPath="url(#numbers-out)">
        {Array.from({ length: 40 }, (_, i) => {
          const x = 480 + flow - i * 92
          return x > 480 && x < 1010 ? <Node key={i} x={x} y={236} width={82} height={44} size={22} text={sample[i % sample.length]!} fill={i % 2 ? '#fffdf6' : '#dff1e7'} /> : null
        })}
      </g>
      <Robot x={470} y={364} size={1.25} time={time} look={enter < 1 ? -0.7 : 0.7} arms="work" mood={0.9} />
      <Plate x={150} y={60} size={26} text={w.text} />
      <Plate x={470} y={40} size={26} text={w.model} fill={color.counter} />
      <Plate x={780} y={60} size={26} text="Embedding" />
    </g>
  )
}

function Nameless({ time, w }: Part) {
  const start = at('nameless')
  const shown = ramp(time, start + 3.4)
  return (
    <g>
      <Person x={110} y={364} look={ADA} time={time} mood={shown > 0.5 ? -0.1 : 0.6} arms="point" />
      <NotePaper x={290} y={108} width={190} height={172} size={26} text={`${w.volcano}\n${w.spicy} 8\n${w.cheesy} 3`} turn={-3 + Math.sin(time * 1.5)} lines={1} />
      <NotePaper x={560} y={66} width={150} height={262} size={26} tone={color.counter} text={['0.12 ?', '-0.48 ?', '0.93 ?', '0.07 ?', '-0.31 ?', '…'].join('\n')} turn={3 + Math.sin(time * 1.3)} opacity={shown} />
      <Robot x={800} y={364} time={time} look={-0.6} arms={shown > 0.5 ? 'shrug' : 'down'} mood={shown > 0.5 ? 0 : 0.7} />
      <Bubble x={800} y={128} text="?" size={32} opacity={ramp(time, start + 4.4)} />
    </g>
  )
}

function Ovens({ time, w }: Part) {
  const start = at('similar')
  return (
    <g>
      <OvenAt x={270} scale={0.82} time={time} heat={1}><Pizza x={818} y={258} size={34} order={0} baked={0.8} /></OvenAt>
      <OvenAt x={690} scale={0.82} time={time} heat={0}><Pizza x={818} y={258} size={34} order={0} baked={0} /></OvenAt>
      <Plate x={270} y={38} size={26} text={w.on} fill={color.sauce} opacity={ramp(time, start + 0.5)} />
      <Plate x={690} y={38} size={26} text={w.off} fill={color.inkSoft} opacity={ramp(time, start + 1.3)} />
      <Robot x={480} y={364} time={time} look={Math.sin(time * 1.6)} arms="shrug" mood={0} />
      <Person x={890} y={364} look={ADA} time={time} facing={-1} mood={-0.3} />
    </g>
  )
}

function Wanted({ time, w }: Part) {
  return (
    <g>
      <Node x={210} y={452} width={210} height={80} size={34} text={w.volcano} fill="#fff" stroke={color.ink} />
      <Arrow from={[330, 452]} to={[424, 452]} grow={ramp(time, 1.2)} width={6} />
      <Pizza x={480} y={452} size={40} order={0} baked={1} />
      <Arrow from={[536, 452]} to={[630, 452]} grow={ramp(time, 2.6)} width={6} />
      <Node x={740} y={452} width={190} height={80} size={44} text="?" fill={color.cheese} opacity={ramp(time, 3)} />
    </g>
  )
}

function Names({ time, w }: Part) {
  const start = at('names')
  return (
    <g>
      {[w.name, w.taste].map((label, i) => {
        const y = 420 + i * 72
        const shown = ramp(time, start + (i ? 3.6 : 1.4))
        return (
          <g key={i} opacity={shown}>
            <RowLabel x={60} y={y + 9}>{label}</RowLabel>
            {(['volcano', 'dragon'] as const).map((name, j) => <Node key={name} x={330 + j * 290} y={y} width={200} height={54} size={28} text={i ? w.hot : w[name]} fill={i ? '#ffe0c8' : color.track} />)}
            {i === 1 && [262, 552].map((x) => <Flame key={x} x={x} y={y + 18} size={0.75} time={time} />)}
            <text x={475} y={y + 12} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>{i ? '=' : '≠'}</text>
            <Mark x={800} y={y} ok={i === 1} r={22} />
          </g>
        )
      })}
    </g>
  )
}

/** The five pizzas as rows of numbers. */
function Table({ time, w }: Part) {
  const placing = time >= at('place')
  return (
    <g>
      <RowLabel y={462}>{w.spicy}</RowLabel>
      <RowLabel y={514}>{w.cheesy}</RowLabel>
      {menu.map((name, i) => {
        const x = 244 + i * 148
        const shown = placing ? 1 : ramp(time, TASTE.first + i * TASTE.step + 0.3, 0.3)
        const lit = placing && name === 'volcano'
        return (
          <g key={name}>
            {lit && <rect x={x - 68} y={380} width={136} height={154} rx={9} fill={color.cheese} opacity={0.6} />}
            <text x={x} y={412} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{w[name]}</text>
            {pizzas[name].map((value, j) => <Node key={j} x={x} y={454 + j * 52} width={70} height={42} size={26} text={String(value)} fill={lit ? '#fff' : j ? '#fff2c4' : '#ffe0c8'} opacity={shown} />)}
          </g>
        )
      })}
    </g>
  )
}

function Distances({ time, w, lang }: Part) {
  return (
    <g>
      <RowLabel y={404}>{`${w.away}: ${w.volcano} →`}</RowLabel>
      {near.map(({ name, away }, i) => {
        const y = 420 + i * 30
        const grow = ramp(time, at('near') + 1.4 + i * 0.5, 0.8)
        const text = away.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
        return (
          <g key={name} opacity={0.25 + grow * 0.75}>
            <text x={410} y={y + 7} fontSize={23} fontWeight={i ? 600 : 750} textAnchor="end" fill={color.ink}>{w[name]}</text>
            <rect x={426} y={y - 11} width={away * 46 * grow} height={23} rx={5} fill={i ? color.muted : color.leaf} />
            <text x={438 + away * 46 * grow} y={y + 8} fontSize={23} fontWeight={750} fill={color.ink}>{text}</text>
            {i === 0 && <Mark x={438 + away * 46 + 62} y={y} ok r={13} opacity={ramp(time, at('near') + 3.4)} />}
          </g>
        )
      })}
    </g>
  )
}

function AsList({ time, w }: Part) {
  const start = at('name')
  return (
    <g>
      <Node x={170} y={438} width={210} height={76} size={32} text={w.volcano} fill="#fff" stroke={color.ink} />
      <Arrow from={[288, 438]} to={[372, 438]} grow={ramp(time, start + 1.4)} width={6} />
      <g opacity={ramp(time, start + 2)}>
        <rect x={390} y={396} width={190} height={84} rx={10} fill={color.cheese} />
        <Node x={438} y={438} width={74} height={60} size={36} text="8" fill="#fff" />
        <Node x={532} y={438} width={74} height={60} size={36} text="3" fill="#fff" />
        <text x={485} y={516} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>embedding</text>
      </g>
      <Arrow from={[600, 438]} to={[684, 438]} grow={ramp(time, start + 3.8)} width={6} />
      <g opacity={ramp(time, start + 4.4)}>
        <path d="M720 392V492H880" stroke={color.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M720 460H832V492" stroke={color.muted} strokeWidth={3} strokeDasharray="6 6" fill="none" />
        <circle cx={832} cy={460} r={11 + Math.sin(time * 5) * 1.5} fill={color.sauce} />
      </g>
    </g>
  )
}

function SameMeaning({ time, w }: Part) {
  const start = at('meaning')
  return (
    <g>
      <Node x={210} y={422} width={270} height={62} size={27} text={w.hungry} fill="#ffe0c8" />
      <Node x={750} y={422} width={270} height={62} size={27} text={w.eat} fill="#ffe0c8" opacity={ramp(time, start + 2.4)} />
      <path d={`M360 422H${mix(360, 600, ramp(time, start + 4.2))}`} stroke={color.leaf} strokeWidth={8} strokeLinecap="round" opacity={ramp(time, start + 4.2)} />
      <text x={480} y={406} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={ramp(time, start + 4.6)}>{w.near}</text>
      <text x={480} y={504} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 6)}>{w.shared}</text>
    </g>
  )
}

/** 1,024 little squares: an ordinary size for a real embedding. */
const REAL = 1024
const Dots = memo(function Dots() {
  let path = ''
  for (let i = 0; i < REAL; i++) path += `M${300 + (i % 128) * 4.9} ${456 + Math.floor(i / 128) * 8.4}h3.6v6h-3.6z`
  return <path d={path} fill={color.counter} />
})

function Many({ time, w, lang }: Part) {
  const start = at('model')
  const grow = clamp((time - start - 3) / 3)
  return (
    <g>
      <RowLabel y={417}>{w.ours}</RowLabel>
      <rect x={300} y={398} width={24} height={24} rx={4} fill={color.sauce} />
      <rect x={330} y={398} width={24} height={24} rx={4} fill={color.sauce} />
      <text x={372} y={418} fontSize={26} fontWeight={750} fill={color.ink}>2 {w.numbers}</text>
      <RowLabel y={480}>{w.real}</RowLabel>
      <text x={28} y={512} fontSize={22} fontWeight={600} fill={color.inkSoft}>{w.example} {formatNumber(REAL, lang)}</text>
      <clipPath id="embedding-size"><rect x={296} y={440} width={632 * grow} height={96} /></clipPath>
      <g clipPath="url(#embedding-size)"><Dots /></g>
    </g>
  )
}

function NoNames({ time, w }: Part) {
  const start = at('nameless')
  return (
    <g>
      <RowLabel y={427}>{w.ours}</RowLabel>
      {[`8 = ${w.spicy}`, `3 = ${w.cheesy}`].map((text, i) => <Node key={i} x={370 + i * 220} y={418} width={200} height={50} size={25} text={text} fill="#ffe0c8" opacity={ramp(time, start + 0.6 + i * 0.6)} />)}
      <Mark x={740} y={418} ok r={19} opacity={ramp(time, start + 1.8)} />
      <RowLabel y={499}>{w.real}</RowLabel>
      {['0.12 = ?', '-0.48 = ?', '0.93 = ?'].map((text, i) => <Node key={i} x={350 + i * 172} y={490} width={156} height={50} size={25} text={text} opacity={ramp(time, start + 3.4 + i * 0.5)} />)}
      <text x={806} y={498} fontSize={32} fontWeight={700} fill={color.muted} opacity={ramp(time, start + 5)}>…</text>
    </g>
  )
}

function OnlySimilar({ time, w }: Part) {
  const start = at('similar')
  const judged = [w.similar, w.same]
  return (
    <g>
      <Node x={160} y={454} width={264} height={64} size={26} text={w.on} fill="#ffe0c8" opacity={ramp(time, start + 0.5)} />
      <path d="M296 454H334" stroke={color.leaf} strokeWidth={8} strokeLinecap="round" opacity={ramp(time, start + 2)} />
      <Node x={470} y={454} width={264} height={64} size={26} text={w.off} opacity={ramp(time, start + 1.3)} />
      {judged.map((text, i) => (
        <g key={text} opacity={ramp(time, start + 2.2 + i * 1.6)}>
          <Mark x={668} y={424 + i * 60} ok={i === 0} r={20} />
          <text x={702} y={434 + i * 60} fontSize={28} fontWeight={700} fill={color.ink}>{text}</text>
        </g>
      ))}
    </g>
  )
}

function Recap({ time, w }: Part) {
  const start = at('recap')
  return (
    <g>
      {[w.meaning, w.place, w.neighbors].map((text, i) => (
        <g key={text}>
          <Node x={170 + i * 310} y={452} width={216} height={82} size={30} text={text} fill={[color.cheese, color.counter, color.leaf][i]} ink={i ? '#fff' : color.ink} opacity={ramp(time, start + 1.4 + i * 1.3)} />
          {i < 2 && <Arrow from={[288 + i * 310, 452]} to={[362 + i * 310, 452]} grow={ramp(time, start + 2.2 + i * 1.3)} width={6} />}
        </g>
      ))}
    </g>
  )
}
