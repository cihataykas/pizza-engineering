import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { fill } from '../../../engine/language'
import { Board, RowLabel } from '../../../shop/Board'
import { BigWindow, CakeStand, Caretaker, Sign, StreetWall } from '../../../shop/IosParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Branch, Tag } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const GLASS = { x: 326, y: 62, width: 598, height: 238 }
const SHELF = 296
/** Where the pizzas stand when there are two, and when there are three. */
const TWO = [486, 764]
const THREE = [430, 625, 820]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const steps = time < at('note')

  // When each step of the first chapter is done.
  const done = [at('open') + 1.8, at('open') + 3.8, at('open') + 5.6, at('more') + 2.4, at('more') + 3.8, at('more') + 5.2]
  const current = done.filter((moment) => time >= moment - 1.2).length - 1
  const built = ramp(time, at('build') + 2, 1.6)
  const grown = ramp(time, at('change') + 3.4, 1.2)

  const signed = steps ? ramp(time, done[0]! - 0.6) : built
  const slide = (i: number) => (steps ? ramp(time, done[3 + i]! - 0.7, 0.7) : grown)
  const xs = [mix(TWO[0]!, THREE[0]!, slide(0)), mix(TWO[1]!, THREE[2]!, slide(1)), THREE[1]!]
  const visible = steps ? [ramp(time, done[1]! - 0.6), ramp(time, done[2]! - 0.6), ramp(time, done[5]! - 0.6)] : [built, built, grown]
  const count = !steps && grown > 0.5 ? 3 : 2
  const fresh = !steps ? show('change', 'name') * ramp(time, at('change') + 3.4) : 0

  const named = show('views', 'light')
  const handed = steps ? 0 : ramp(time, time < at('change') ? at('build') + 0.2 : at('change') + 1.6, 1)
  const reading = time >= at('often') && time < at('recap')
  const noteX = time >= at('name') ? 226 : mix(62, 226, handed)
  const noteOn = steps ? 0 : time < at('change') ? ramp(time, at('note') + 0.8) : 1

  return (
    <>
      <StreetWall>
        <BigWindow {...GLASS}>
          <Sign x={625} y={mix(20, 76, signed)} text={fill(w.sign, { n: count })} width={250} opacity={signed} />
          {[0, 1, 2].map((i) => visible[i]! > 0 && (
            <g key={i} transform={`translate(0 ${(1 - visible[i]!) * -46})`} opacity={visible[i]}>
              <CakeStand x={xs[i]!} y={SHELF} width={150} />
              <Pizza x={xs[i]!} y={SHELF - 60} size={62} order={i} baked={0.9} />
            </g>
          ))}
          {fresh > 0 && (
            <g fill="none" stroke={color.sauce} strokeWidth={5} strokeDasharray="12 8" opacity={fresh}>
              <rect x={490} y={70} width={270} height={60} rx={10} />
              <rect x={538} y={180} width={174} height={118} rx={12} />
            </g>
          )}
          {named > 0 && (
            <g opacity={named}>
              <g fill="none" stroke="#4b6cb0" strokeWidth={4} strokeDasharray="10 7">
                <rect x={492} y={70} width={266} height={60} rx={9} />
                {THREE.map((x) => <rect key={x} x={x - 84} y={194} width={168} height={102} rx={9} />)}
              </g>
              <Tag x={446} y={100} text={w.view} fill="#4b6cb0" ink="#fff" width={70} />
              {THREE.map((x) => <Tag key={x} x={x} y={194} text={w.view} fill="#4b6cb0" ink="#fff" width={70} />)}
            </g>
          )}
        </BigWindow>
      </StreetWall>
      <Mark x={772} y={100} r={24} ok={false} opacity={steps ? ramp(time, at('wrong') + 1.6) : 0} />

      <Person x={62} y={362} look={OWNER} time={time} mood={steps && time >= at('wrong') ? -0.7 : 0.8} arms={steps ? 'point' : handed < 0.1 && noteOn > 0 ? 'hold' : 'down'} />
      <Caretaker x={226} y={362} time={time} mood={steps && time >= at('wrong') ? -0.4 : 0.7} facing={steps || built > 0 ? 1 : -1} arms={steps && current >= 0 && time < at('wrong') ? 'point' : handed > 0.9 ? 'hold' : 'down'} />
      {noteOn > 0 && time < at('light') && <Small x={noteX} y={270 - Math.sin(handed * Math.PI) * 40} count={count === 3 || time >= at('change') ? 3 : 2} opacity={noteOn} />}
      {time >= at('light') && time < at('often') && <Stream time={time - at('light')} />}
      {time >= at('often') && <Small x={226} y={270} count={3} opacity={1} />}
      {steps && current >= 0 && time < at('wrong') && <Bubble x={70} y={134} shift={62} size={24} text={w.steps[current]!} />}
      {reading && <Plate x={226} y={148} size={27} text={`${reads(time)}×`} fill="#4b6cb0" />}
      <Plate x={625} y={30} size={32} text="SwiftUI" opacity={show('name', 'views') + show('recap')} />
      <Plate x={625} y={30} size={32} text="View" opacity={show('views', 'often')} />

      <Board>
        {steps && (
          <g>
            {w.steps.map((step, i) => {
              const second = i > 2
              const x = second ? 128 + (i - 3) * 235 : 128 + i * 235
              const y = second ? 490 : 420
              const ok = i < 6 && time >= done[i]!
              const missed = i === 6
              return (
                <g key={i} opacity={second ? ramp(time, at('more') + 0.3 + (i - 3) * 0.3) : ramp(time, 0.2 + i * 0.3)}>
                  <Node x={x} y={y} width={214} height={50} size={24} text={`${i + 1}. ${step}`} dashed={missed} stroke={missed && time >= at('wrong') ? color.sauce : ok ? color.leaf : color.muted}
                    fill={ok ? '#e2f3e8' : missed && time >= at('wrong') ? '#fbe3df' : '#fff'} />
                  <Mark x={x + 98} y={y - 24} r={15} ok={!missed} opacity={missed ? ramp(time, at('wrong') + 0.6) : ramp(time, done[i] ?? 0, 0.3)} />
                </g>
              )
            })}
          </g>
        )}
        <g opacity={show('note', 'change')}>
          <Plan x={210} title={w.note} sign={fill(w.sign, { n: 2 })} count={2} opacity={ramp(time, at('note') + 0.5)} />
          <Arrow from={[330, 460]} to={[424, 460]} grow={ramp(time, at('build') + 1, 0.8)} />
          <Plan x={550} title={w.window} sign={fill(w.sign, { n: 2 })} count={2} empty={built} solid />
          <Mark x={704} y={460} r={24} ok opacity={ramp(time, at('build') + 4)} />
        </g>
        <g opacity={show('change', 'name')}>
          <Plan x={150} title={w.note} sign={fill(w.sign, { n: 2 })} count={2} />
          <Arrow from={[270, 460]} to={[322, 460]} opacity={ramp(time, at('change') + 0.8)} />
          <Plan x={440} title={w.newNote} sign={fill(w.sign, { n: 3 })} count={3} glow={ramp(time, at('change') + 2.4)} opacity={ramp(time, at('change') + 0.8)} />
          <Arrow from={[560, 460]} to={[612, 460]} opacity={ramp(time, at('change') + 3)} />
          <g opacity={ramp(time, at('change') + 3)}>
            <RowLabel x={650} y={414}>{w.changes}</RowLabel>
            <Node x={750} y={452} width={210} height={42} size={24} text={fill(w.sign, { n: 3 })} fill={color.cheese} />
            <Node x={750} y={504} width={210} height={42} size={24} text="+1" fill={color.cheese} />
          </g>
        </g>
        <g opacity={show('name', 'views') + show('recap')}>
          <Plan x={180} title={w.note} sign={fill(w.sign, { n: 3 })} count={3} />
          <Arrow from={[302, 460]} to={[362, 460]} opacity={ramp(time, at('name') + 1.6)} />
          <Node x={480} y={460} width={210} height={72} size={32} text="SwiftUI" fill={color.counter} ink="#fff" />
          <Arrow from={[598, 460]} to={[658, 460]} opacity={ramp(time, at('name') + 3)} />
          <Plan x={780} title={w.screen} sign={fill(w.sign, { n: 3 })} count={3} empty={time >= at('recap') ? 1 : ramp(time, at('name') + 3.4, 1)} solid />
        </g>
        <Tree time={time} w={w} opacity={show('views', 'light')} />
        <g opacity={show('light', 'often')}>
          <RowLabel x={60} y={432}>{w.notes}</RowLabel>
          <Tally x={350} y={404} total={10} done={(time - at('light')) * 1.7} size={40} gap={14} fill="#4b6cb0" />
          <RowLabel x={60} y={498}>{w.painted}</RowLabel>
          <Tally x={350} y={470} total={10} done={(time - at('light')) * 1.7 > 4 ? 1 : 0} size={40} gap={14} fill={color.sauce} />
        </g>
        <g opacity={show('often', 'recap')}>
          <Plan x={230} title={`${w.read}: ${reads(time)}×`} sign={fill(w.sign, { n: 3 })} count={3} />
          <Arrow from={[600, 460]} to={[366, 460]} stroke={color.sauce} opacity={ramp(time, at('often') + 2.4)} />
          <Node x={734} y={460} width={240} height={72} size={29} text={w.slow} dashed stroke={color.sauce} fill="#fbe3df" opacity={ramp(time, at('often') + 2.4)} />
          <Mark x={484} y={460} r={28} ok={false} opacity={ramp(time, at('often') + 3.4)} />
        </g>
      </Board>
      <Cut time={time} at={[at('note')]} />
    </>
  )
}

type Words = (typeof words)['en']

const reads = (time: number) => 1 + Math.floor(clamp((time - at('often') - 1) / 0.6, 0, 8))

/** The note in someone's hand: a sign above, pizzas in a row below. */
function Small({ x, y, count, opacity }: { x: number; y: number; count: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-34} y={3} width={74} height={56} rx={4} fill="#0d231e" opacity={0.2} />
      <rect x={-37} width={74} height={56} rx={4} fill="#fffdf6" stroke="#e6d9bb" strokeWidth={1.5} />
      <rect x={-20} y={9} width={40} height={12} rx={3} fill={color.ink} />
      {Array.from({ length: count }, (_, i) => <circle key={i} cx={(i - (count - 1) / 2) * 21} cy={38} r={8.5} fill={color.cheese} stroke={color.crust} strokeWidth={3} />)}
    </g>
  )
}

/** Note after note flies from the owner to the caretaker. */
function Stream({ time }: { time: number }) {
  return (
    <g>
      {[0, 1].map((i) => {
        const way = ((time * 0.85 + i * 0.5) % 1)
        return <Small key={i} x={mix(66, 222, ease(way))} y={270 - Math.sin(way * Math.PI) * 26} count={3} opacity={Math.min(1, way * 6, (1 - way) * 6)} />
      })}
    </g>
  )
}

/** A small picture of the window: drawn with a pen when it is a wish, in color when it is real. */
function Plan({ x, title, sign, count, solid = false, empty = 1, glow = 0, opacity = 1 }: {
  x: number; title: string; sign: string; count: number; solid?: boolean; empty?: number; glow?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const step = 60
  return (
    <g transform={`translate(${x} 0)`} opacity={opacity}>
      <text y={402} fontSize={fitSize(title, 24, 210)} fontWeight={700} textAnchor="middle" fill={color.ink}>{title}</text>
      <rect x={-106} y={412} width={212} height={116} rx={8} fill={solid ? '#fff4d8' : '#fffdf6'} stroke={solid ? color.counterDark : '#cdbf98'} strokeWidth={solid ? 5 : 2.5} />
      <g opacity={empty}>
        {glow > 0 && (
          <g fill={color.cheese} opacity={glow}>
            <rect x={-74} y={418} width={148} height={42} rx={8} />
            <ellipse cx={0} cy={494} rx={31} ry={22} />
          </g>
        )}
        <rect x={-70} y={422} width={140} height={34} rx={6} fill={solid ? color.ink : 'none'} stroke={color.ink} strokeWidth={2.5} strokeDasharray={solid ? undefined : '6 4'} />
        <text y={446} fontSize={fitSize(sign, 22, 130)} fontWeight={700} textAnchor="middle" fill={solid ? color.cheese : color.ink}>{sign}</text>
        {Array.from({ length: count }, (_, i) => {
          const cx = (i - (count - 1) / 2) * step
          return solid
            ? <Pizza key={i} x={cx} y={494} size={27} order={i === 1 && count === 3 ? 2 : i === 2 ? 1 : i} baked={0.9} />
            : <ellipse key={i} cx={cx} cy={494} rx={25} ry={16} fill="none" stroke={color.ink} strokeWidth={2.5} strokeDasharray="6 4" />
        })}
      </g>
    </g>
  )
}

/** Views inside views. */
function Tree({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const step = (i: number) => ramp(time, at('views') + i * 0.95)
  const box = { height: 38, size: 23, fill: '#e4eaf6', stroke: '#4b6cb0' }
  return (
    <g opacity={opacity}>
      <Branch from={[400, 412]} to={[200, 438]} opacity={step(1)} />
      <Branch from={[400, 412]} to={[600, 438]} opacity={step(1)} />
      {[0, 1, 2].map((i) => <Branch key={i} from={[600, 474]} to={[420 + i * 180, 494]} opacity={step(2)} />)}
      <Node x={400} y={394} width={190} {...box} text={w.column} opacity={step(0)} />
      <Node x={200} y={456} width={170} {...box} text={w.text} opacity={step(1)} />
      <Node x={600} y={456} width={170} {...box} text={w.row} opacity={step(1)} />
      {[0, 1, 2].map((i) => <Node key={i} x={420 + i * 180} y={512} width={160} {...box} text={w.picture} opacity={step(2)} />)}
    </g>
  )
}
