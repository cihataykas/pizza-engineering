import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Cellar, CellarLamp, CountPanel, Door, RopeLoop } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const SEAT = [236, 372, 512]
const LOOKS = [0, 1, 4]
const DOOR = 872

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const early = time < at('count')
  const real = time >= at('name')
  const stay = time >= at('stay') && time < at('recap')

  // How far everybody is on the way to the door: 0 is at the table, 1 is outside.
  const gone = LOOKS.map((_, i) => {
    if (time < at('early')) return 0
    if (time < at('late')) return i === 0 ? 0 : 1
    if (early) return 1
    if (!real) {
      const inside = 1 - ramp(time, at('count') + 0.6 + (2 - i) * 0.7, 1.1)
      const leave = i === 2 ? ramp(time, at('count') + 3.9, 0.9) : i === 1 ? ramp(time, at('zero') + 0.2, 1.1) : ramp(time, at('zero') + 1.6, 1.4)
      return Math.max(inside, leave)
    }
    if (time < at('free')) return 0
    if (time < at('class')) return ramp(time, at('free') + [2, 1, 0][i]! * 0.7, 1.3)
    if (stay) return i === 2 ? ramp(time, at('stay') + 1, 1.3) : 0
    if (time >= at('recap')) return ramp(time, at('recap') + 0.3 + (2 - i) * 0.6, 1.2)
    return 0
  })
  const inRoom = gone.filter((g) => g < 0.6).length
  const count = !real && time < at('count') ? 3 : inRoom
  const on = time < at('early') ? 1 : time < at('late') ? 1 - ramp(time, at('early') + 1.4, 0.15) : early ? 1 : time < at('count') + 0.6 ? 0 : inRoom > 0 ? 1 : 0
  const counted = !early
  const opened = Math.max(...gone.map((g) => (g > 0.35 && g < 0.99 ? Math.sin(clamp((g - 0.35) / 0.64) * Math.PI) : 0)))
  const changed = gone.some((g) => g > 0.5 && g < 0.75) ? 1 : 0
  const owner = ramp(time, at('compiler') + 0.2, 0.8) * (1 - ramp(time, at('free') - 0.5, 0.4))

  return (
    <>
      <Cellar>
        <g transform="translate(0 0)">
          {[80, 128].map((y) => <rect key={y} x={28} y={y} width={132} height={9} rx={3} fill={color.woodDark} />)}
          {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${46 + i * 32} 80)`}><path d="M-9 0V-24Q-9-30-4-32V-46H4V-32Q9-30 9-24V0Z" fill={['#5d7a2f', '#7a2f3b', '#5d7a2f', '#3f5a75'][i]} /></g>)}
          {[0, 1].map((i) => <g key={i} transform={`translate(${66 + i * 54} 128)`}><rect x={-20} y={-30} width={40} height={30} rx={14} fill="#a8703f" /><path d="M-10-30V0M10-30V0" stroke={color.woodDark} strokeWidth={4} /></g>)}
        </g>
      </Cellar>
      <CellarLamp x={376} y={84} on={on} />
      <Door x={DOOR} open={opened * 0.9} light="#ffe7b0" />
      {counted && <CountPanel x={752} y={124} value={count} flash={changed} />}

      {LOOKS.map((look, i) => {
        const g = gone[i]!
        if (g >= 0.99 || (stay && i < 2)) return null
        return <Person key={look} x={mix(SEAT[i]!, DOOR, clamp(g / 0.85))} y={mix(334, 350, clamp(g * 3))} look={look} time={time} walking={g > 0.02 && g < 0.95} opacity={1 - clamp((g - 0.82) / 0.15)}
          mood={on < 0.5 ? -0.8 : 0.9} facing={g > 0 ? 1 : i === 2 ? -1 : 1} />
      })}
      <Table x={170} width={410} />
      {(stay ? [1] : [0, 1, 2]).map((i) => <Pizza key={i} x={SEAT[i]!} y={246} size={34} order={i} baked={0.9} />)}
      {stay && (
        <g>
          {[0, 1].map((i) => <Person key={i} x={[270, 460][i]!} y={360} look={LOOKS[i]!} time={time} mood={0.4} facing={i ? -1 : 1} arms="hold" />)}
          <RopeLoop x={270} y={360} tone="#7fc4ff" up={52} />
          <RopeLoop x={460} y={360} tone={color.cheese} up={70} />
          <path d="M294 298Q364 318 430 290" stroke={color.cheese} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M436 298Q364 332 300 308" stroke="#7fc4ff" strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      )}
      {owner > 0 && <Person x={640} y={354} look={OWNER} time={time} mood={1} arms="point" opacity={owner} />}

      <rect width={STAGE.width} height={STAGE.shop} fill="#0a1322" opacity={(1 - on) * 0.6} />
      <Bubble x={SEAT[0]! + 2} y={146} shift={0} text={w.hey} size={27} opacity={show('early', 'late') * ramp(time, at('early') + 1.8, 0.3)} />
      <Plate x={614} y={52} size={36} text="ARC" opacity={show('name', 'compiler') + show('recap')} />

      <Board>
        <Bars time={time} w={w} gone={gone} count={count} opacity={real ? 0 : 1} />
        <g opacity={show('name', 'compiler')}>
          {LOOKS.map((look, i) => (
            <g key={look} opacity={ramp(time, at('name') + 1 + i * 0.8)}>
              <Node x={130} y={402 + i * 52} width={120} height={44} size={27} text={'abc'[i]!} fill={[color.sauce, color.leaf, '#8a5aa8'][i]} ink="#fff" />
              <Arrow from={[202, 402 + i * 52]} to={[374, 436 + i * 18]} />
            </g>
          ))}
          <Node x={500} y={454} width={230} height={96} size={32} text={w.object} fill={color.cheese} />
          <text x={740} y={464} fontSize={fitSize(w.count, 28, 140)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.count}</text>
          <Node x={858} y={454} width={90} height={84} size={50} text={`${[0, 1, 2].filter((i) => time > at('name') + 1.3 + i * 0.8).length}`} fill={color.ink} ink="#fff" />
        </g>
        <CodeLines time={time} w={w} opacity={show('compiler', 'free')} />
        <g opacity={show('free', 'class')}>
          <text x={140} y={464} fontSize={fitSize(w.count, 28, 140)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.count}</text>
          <Node x={266} y={454} width={90} height={84} size={50} text={`${count}`} fill={count ? color.ink : color.sauce} ink="#fff" />
          <Arrow from={[336, 454]} to={[424, 454]} />
          <text x={530} y={464} fontSize={fitSize(w.memory, 28, 150)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.memory}</text>
          <Node x={740} y={454} width={230} height={84} size={31} text={count ? w.object : w.free} fill={count ? color.cheese : '#fff'} stroke={count ? 'none' : color.leaf} ink={count ? color.ink : color.leaf} dashed={!count} />
          <Mark x={896} y={454} r={24} ok opacity={count ? 0 : 1} />
        </g>
        <g opacity={show('class', 'stay')}>
          <g opacity={ramp(time, at('class') + 0.3)}>
            <Node x={130} y={414} width={170} height={52} size={29} text="class" fill={color.ink} ink="#fff" />
            <Node x={326} y={414} width={170} height={52} size={27} text={w.object} fill={color.cheese} />
            <Node x={450} y={414} width={56} height={52} size={32} text="2" fill={color.ink} ink="#fff" />
            <Arrow from={[620, 402]} to={[496, 408]} /><Arrow from={[620, 428]} to={[496, 420]} />
            <Node x={670} y={394} width={80} height={36} size={25} text="a" /><Node x={670} y={434} width={80} height={36} size={25} text="b" />
          </g>
          <g opacity={ramp(time, at('class') + 3)}>
            <Node x={130} y={498} width={170} height={52} size={29} text="struct" fill={color.sauce} ink="#fff" />
            <Node x={296} y={498} width={110} height={52} size={27} text="a" fill="#f6d9d3" />
            <Node x={430} y={498} width={110} height={52} size={27} text="b" fill="#f6d9d3" />
            <text x={530} y={507} fontSize={fitSize(w.none, 27, 300)} fontWeight={650} fill={color.inkSoft}>{w.none}</text>
          </g>
        </g>
        <g opacity={show('stay', 'recap')}>
          {['A', 'B'].map((name, i) => (
            <g key={name}>
              <Node x={270 + i * 330} y={454} width={150} height={76} size={34} text={name} fill={i ? '#7fc4ff' : color.cheese} />
              <Node x={270 + i * 330 + (i ? 116 : -116)} y={454} width={60} height={60} size={36} text="1" fill={color.ink} ink="#fff" />
            </g>
          ))}
          <Arrow from={[354, 438]} to={[516, 438]} stroke="#b0720a" />
          <Arrow from={[516, 472]} to={[354, 472]} stroke="#2f7dbf" />
          <text x={842} y={464} fontSize={fitSize(w.never, 27, 170)} fontWeight={700} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('stay') + 3)}>{w.never}</text>
        </g>
        <g opacity={show('recap')}>
          <text x={300} y={464} fontSize={fitSize(w.count, 30, 150)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.count}</text>
          <Node x={430} y={454} width={90} height={84} size={50} text={`${count}`} fill={count ? color.ink : color.sauce} ink="#fff" />
          <Arrow from={[500, 454]} to={[590, 454]} />
          <Node x={712} y={454} width={210} height={76} size={31} text={w.light} fill={count ? color.cheese : '#33413d'} ink={count ? color.ink : '#fff'} />
        </g>
      </Board>
      <Cut time={time} at={[at('early'), at('late'), at('count'), at('name'), at('class'), at('stay'), at('recap')]} />
    </>
  )
}

/** Who is in the room, and how long the light is on. */
function Bars({ time, w, gone, count, opacity }: { time: number; w: Words; gone: number[]; count: number; opacity: number }) {
  if (opacity <= 0) return null
  const counted = time >= at('count')
  const lane = { x: 170, width: 740 }
  if (counted) {
    // One step for every number: 0 1 2 3 2 1 0.
    const steps = [0, 1, 2, 3, 2, 1, 0]
    const times = [at('count') + 0.2, at('count') + 1.07, at('count') + 1.77, at('count') + 2.47, at('count') + 4.4, at('zero') + 0.85, at('zero') + 2.4]
    return (
      <g opacity={opacity}>
        <RowLabel x={36} y={440}>{w.people}</RowLabel>
        <RowLabel x={36} y={510}>{w.light}</RowLabel>
        {steps.map((n, i) => time >= times[i]! && (
          <g key={i}>
            <rect x={lane.x + i * 106} y={454 - n * 19} width={100} height={n * 19 + 5} rx={5} fill={n ? color.counter : color.sauce} />
            <text x={lane.x + 50 + i * 106} y={n === 3 ? 422 : 446 - n * 19} fontSize={26} fontWeight={750} textAnchor="middle" fill={n === 3 ? '#fff' : color.ink}>{n}</text>
            <rect x={lane.x + i * 106} y={478} width={100} height={44} rx={6} fill={n ? color.cheese : '#33413d'} stroke={n ? '#d9930d' : 'none'} strokeWidth={2.5} />
          </g>
        ))}
      </g>
    )
  }
  const now = clamp((time - at('open')) / (at('count') - 0.6))
  const left = time < at('early') ? 1 : time < at('late') ? 0.62 : 0.4
  const lit = time < at('early') ? 1 : time < at('late') ? 0.4 : 1
  const part = time < at('early') ? ramp(time, at('open') + 0.5, 4) * 0.36 : time < at('late') ? ramp(time, at('early'), 3) : ramp(time, at('late'), 4)
  const a = lane.width * Math.min(part, left)
  const b = lane.width * Math.min(part, lit)
  return (
    <g opacity={opacity * clamp(now * 60)}>
      <RowLabel x={36} y={427}>{w.people}</RowLabel>
      <RowLabel x={36} y={495}>{w.light}</RowLabel>
      <Track x={lane.x} y={394} width={lane.width} height={48} />
      <Track x={lane.x} y={462} width={lane.width} height={48} />
      <rect x={lane.x} y={394} width={a} height={48} rx={6} fill={color.counter} />
      <text x={lane.x + 18} y={427} fontSize={26} fontWeight={700} fill="#fff" opacity={a > 60 ? 1 : 0}>{gone.length && time < at('early') ? count : time < at('late') ? 1 : ''}</text>
      <rect x={lane.x} y={462} width={b} height={48} rx={6} fill={color.cheese} stroke="#d9930d" strokeWidth={2.5} />
      {b > a + 40 && (
        <g>
          <rect x={lane.x + a} y={462} width={b - a} height={48} rx={6} fill={color.sauce} />
          {b > a + 200 && <text x={lane.x + (a + b) / 2} y={495} fontSize={26} fontWeight={700} textAnchor="middle" fill="#fff">{w.wasted}</text>}
          <Mark x={lane.x + b} y={486} r={20} ok={false} />
        </g>
      )}
      {a > b + 60 && <Mark x={lane.x + (a + b) / 2} y={486} r={22} ok={false} />}
    </g>
  )
}

/** Lines of code as grey bars. The compiler puts plus and minus between them. */
function CodeLines({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const signs = [['+1', 402], ['+1', 402], ['−1', 402], ['−1', 402]] as const
  return (
    <g opacity={opacity}>
      <Node x={134} y={420} width={210} height={50} size={26} text={w.code} />
      <Node x={134} y={488} width={210} height={50} size={26} text={w.compiler} fill={color.cheese} opacity={ramp(time, at('compiler') + 1.6)} />
      <rect x={270} y={388} width={650} height={136} rx={10} fill={color.ink} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={294 + (i === 1 || i === 2 ? 26 : 0)} y={404 + i * 28} width={[300, 230, 270, 180][i]} height={14} rx={7} fill="#7fa69b" />
        </g>
      ))}
      {signs.map(([sign], i) => {
        const go = ramp(time, at('compiler') + 2 + i * 0.6, 0.5)
        return go > 0 && (
          <g key={i} transform={`translate(${mix(560, 668 + i * 66, go)} ${456})`} opacity={go}>
            <circle r={29} fill={i < 2 ? color.leaf : color.sauce} stroke="#fff" strokeWidth={3} />
            <text y={9} fontSize={27} fontWeight={750} textAnchor="middle" fill="#fff">{sign}</text>
          </g>
        )
      })}
    </g>
  )
}
