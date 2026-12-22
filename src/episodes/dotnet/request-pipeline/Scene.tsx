import { fill } from '../../../engine/language'
import { clamp, during, follow, mix, ramp, type Keyframe } from '../../../engine/timeline'
import { Slip } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { TeamCook, WallDoor } from '../../../shop/DotnetParts'
import { COUNTER_Y, Smoke } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const DOOR1 = 236
const DOOR2 = 468
const KITCHEN = 700
const IN = 762
const STREET = 66

/** The walk of the waiter for the lines that show the whole way. */
interface Walk { path: Keyframe[]; stopped?: boolean; turn: number }
function walkAt(time: number): Walk {
  const there = (from: number, speed = 1): Keyframe[] => [
    [from, STREET], [from + 0.9 / speed, 170], [from + 1.5 / speed, 170], [from + 2.6 / speed, 404], [from + 3.3 / speed, 404], [from + 4.6 / speed, IN],
  ]
  const back = (from: number, speed = 1): Keyframe[] => [
    [from, IN], [from + 1.4 / speed, 530], [from + 1.8 / speed, 530], [from + 2.9 / speed, 300], [from + 3.5 / speed, 300], [from + 4.6 / speed, STREET],
  ]
  if (time < at('out')) return { path: there(at('in') + 1), turn: Infinity }
  if (time < at('back')) return { path: back(at('out') + 0.8), turn: at('out') + 0.6 }
  if (time < at('name') || (time >= at('middle') && time < at('order'))) {
    const from = time < at('name') ? at('back') : at('middle')
    return { path: [[from, STREET], [from + 0.8, 170], [from + 1.2, 170], [from + 2.2, 404], [from + 4, 404], [from + 5.6, STREET]], stopped: true, turn: from + 3.6 }
  }
  const from = time < at('middle') ? at('name') : time < at('lines') ? at('order') : time < at('recap') ? at('lines') : at('recap')
  const speed = time >= at('recap') ? 1.75 : 1.4
  const enter = there(from + 0.1, speed)
  const last = enter.at(-1)![0]
  return { path: [...enter, ...back(last + 0.3, speed)], turn: last + 0.3 }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const old = time < at('in')
  return (
    <>
      {old ? <Straight time={time} w={w} /> : <Corridor time={time} w={w} />}
      <Plate x={468} y={34} size={29} text="Request pipeline" opacity={show('name', 'middle') + show('recap')} />
      <Plate x={468} y={34} size={29} text="Middleware" opacity={show('middle', 'order')} />
      <Board>
        <CookTime time={time} w={w} opacity={old ? 1 : 0} />
        <Path time={time} w={w} opacity={show('in', 'middle') + show('recap')} />
        <Can time={time} w={w} opacity={show('middle', 'order')} />
        <Order time={time} w={w} opacity={show('order', 'lines')} />
        <Lines time={time} w={w} opacity={show('lines', 'recap')} />
      </Board>
      <Cut time={time} at={[at('in')]} />
    </>
  )
}

type Words = (typeof words)['en']
interface PartProps { time: number; w: Words }

/** First part: no doors at all. Everybody hands the order to the cook. */
function Straight({ time, w }: PartProps) {
  const t = time - at('checks')
  const burnt = ramp(time, at('forget') + 0.8, 1.6)
  const guests = [{ look: 0, n: '1' }, { look: 4, n: '2' }, { look: 5, n: '?' }]
  const duty = t < 0 ? -1 : Math.floor(t / 1.1) % 2
  return (
    <g>
      <PlainWall />
      <OvenAt x={842} scale={0.84} time={time} heat={1} smoke={burnt * 1.2}>
        <Pizza x={818} y={258} size={46} order={0} baked={0.4 + clamp((time - at('checks')) / 5) * 0.6 + burnt} />
      </OvenAt>
      {burnt > 0 && <Smoke time={time} amount={burnt} x={842} y={200} />}
      <Note x={510} y={30} width={96} height={92} tone="#4b6cb0" size={26} lines={['Ada', 'Can']} opacity={ramp(time, at('checks') - 0.4)} />
      <g transform="translate(724 74)" opacity={ramp(time, at('checks') - 0.4)}>
        <circle r={38} fill={color.ink} />
        <circle r={31} fill="#fffdf6" />
        <path d="M0 0V-22" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" transform={`rotate(${time * 30})`} />
        <path d="M0 0H15" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      </g>
      <TeamCook x={640} y={312} n={1} time={time} mood={burnt > 0.4 ? -1 : t > 0 ? -0.4 : 0.6} facing={duty === 1 ? 1 : -1} pose={t > 0 && burnt < 0.3 ? 'make' : 'down'} />
      <Bench x={440} width={250} />
      {guests.map((g, i) => {
        const come = ramp(time, 0.2 + i * 1.2, 1)
        const x = mix(-60, 330 - i * 118, come)
        const gone = ramp(time, 2 + i * 1.2, 0.8)
        return (
          <g key={g.n}>
            <Person x={x} y={360} look={g.look} time={time} mood={burnt > 0.5 ? -0.6 : 0.5} walking={come > 0 && come < 1} arms={gone < 0.1 ? 'hold' : 'down'} />
            <Slip x={mix(x, 474 + i * 56, gone)} y={mix(276, 198, gone) - Math.sin(gone * Math.PI) * 70} text={g.n} tone={g.n === '?' ? '#8f9d99' : [color.sauce, '#8a5aa8'][i]} opacity={come} />
          </g>
        )
      })}
      <Bubble x={842} y={104} shift={0} text={w.burnt} size={27} opacity={ramp(time, at('forget') + 2)} />
    </g>
  )
}

/** Second part: a corridor from the street to the kitchen. */
function Corridor({ time, w }: PartProps) {
  const walk = walkAt(time)
  const x = follow(walk.path, time)
  const moving = Math.abs(follow(walk.path, time + 0.06) - follow(walk.path, time - 0.06)) > 0.4
  const back = time >= walk.turn
  const near = (door: number) => clamp(1.6 - Math.abs(x - door) / 62)
  const held = Boolean(walk.stopped)
  const refuse = held ? ramp(time, walk.turn - 1.2, 0.4) * (1 - ramp(time, walk.turn + 1.6, 0.4)) : 0
  const pizza = back && !held
  const inKitchen = !held && (x > 740 || (time >= at('in') && time < at('back')))
  const cooked = time < at('out') ? clamp((time - at('in') - 5.6) / 1.2) : 1
  const noted = back || x > 150
  const seen = back || x > 380
  const done = pizza && x < 330
  const alone = time >= at('back') && time < at('name')
  return (
    <g>
      <PlainWall width={DOOR1} tint="#a9d3e6" />
      <PlainWall x={DOOR1} width={DOOR2 - DOOR1} />
      <PlainWall x={DOOR2} width={KITCHEN - DOOR2} tint="#ffe9c4" />
      <PlainWall x={KITCHEN} width={960 - KITCHEN} tint="#f3c7b4" />
      <g transform="translate(296 118)">
        <circle r={33} fill={color.ink} />
        <circle r={27} fill="#fffdf6" />
        <path d="M0 0V-19" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" transform={`rotate(${time * 24})`} />
        <path d="M0 0H13" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      </g>
      <Note x={386} y={84} width={84} height={76} tone="#4b6cb0" size={24} lines={[noted ? '12:00' : '', done ? w.min : '']} />
      <Note x={584} y={78} width={132} height={86} tone="#d9930d">
        {['Ada', 'Can'].map((name, i) => (
          <g key={name}>
            <text x={-50} y={42 + i * 31} fontSize={25} fontWeight={700} fill={color.ink}>{name}</text>
            <Mark x={40} y={34 + i * 31} ok r={13} opacity={!held && i === 0 && seen ? 1 : 0.18} />
          </g>
        ))}
      </Note>
      <TeamCook x={880} y={312} n={1} time={time} mood={0.8} facing={-1} pose={inKitchen && !back && x > 740 ? 'make' : 'down'} />
      <Bench x={818} width={170} />
      <Plate x={846} y={36} size={26} text={w.kitchen} fill={color.brickDark} />
      {!alone && !held && !back && cooked > 0 && x > 740 && <Pizza x={878} y={COUNTER_Y - 12} size={34} order={0} made={time < at('out') ? cooked : 1} baked={cooked} />}
      <WallDoor x={DOOR1} open={near(DOOR1)} sign="1" tone="#4b6cb0" />
      <WallDoor x={DOOR2} open={held ? 0 : near(DOOR2)} sign="2" tone="#d9930d" stop={refuse} />
      <WallDoor x={KITCHEN} open={near(KITCHEN)} tone={color.brickDark} />
      <Person x={x} y={362} look={WAITER} time={time} mood={refuse > 0.3 ? -0.6 : 0.8} facing={back ? -1 : 1} arms="hold" walking={moving} />
      {pizza
        ? <Pizza x={x} y={290} size={34} order={0} baked={0.9} steam={time} />
        : <Slip x={x} y={274} width={62} text={held ? '?' : 'Ada'} tone={held ? '#8f9d99' : color.sauce} />}
      <Plate x={584} y={206} size={24} text={w.not} fill={color.sauce} opacity={time < at('name') ? refuse : 0} />
    </g>
  )
}

/** What the cook does with every ten minutes. */
function CookTime({ time, w, opacity }: PartProps & { opacity: number }) {
  const checking = time >= at('checks')
  const grown = clamp((time - at('checks')) / 5.4)
  const blocks = [w.check, w.clock, w.cook, w.check, w.clock, w.cook, w.check, w.clock]
  const forgot = ramp(time, at('forget') + 2.8)
  return (
    <g opacity={opacity}>
      <text x={40} y={416} fontSize={fitSize(w.job, 27, 400)} fontWeight={700} fill={color.ink}>{w.job}</text>
      <rect x={40} y={436} width={880} height={64} rx={8} fill={color.track} />
      {!checking && <g><rect x={40} y={436} width={880 * clamp(time / at('checks'))} height={64} rx={8} fill={color.leaf} /><text x={66} y={478} fontSize={29} fontWeight={700} fill="#fff">{w.cook}</text></g>}
      {checking && blocks.map((text, i) => {
        const seen = clamp(grown * blocks.length - i)
        const cook = text === w.cook
        const lost = i === 6 && forgot > 0
        return seen > 0 && (
          <g key={i} opacity={seen} transform={`translate(${40 + i * 110} 436)`}>
            <rect width={107} height={64} rx={7} fill={lost ? '#fff' : cook ? color.leaf : i % 3 === 0 ? '#d9930d' : '#4b6cb0'} stroke={lost ? color.sauce : 'none'} strokeWidth={4} strokeDasharray="8 6" />
            <text x={53} y={41} fontSize={fitSize(text, 26, 96)} fontWeight={700} textAnchor="middle" fill={lost ? color.sauce : '#fff'}>{text}</text>
            {lost && <Mark x={53} y={-2} ok={false} r={19} opacity={forgot} />}
          </g>
        )
      })}
      <text x={702} y={526} fontSize={fitSize(w.forgot, 23, 200)} fontWeight={700} textAnchor="middle" fill={color.sauce} opacity={forgot}>{w.forgot}</text>
    </g>
  )
}

/** The doors as boxes. Above the way in, below the way out. */
function Path({ time, w, opacity }: PartProps & { opacity: number }) {
  const walk = walkAt(time)
  const x = follow(walk.path, time)
  const back = time >= walk.turn
  const held = Boolean(walk.stopped)
  const boxes = [[fill(w.door, { n: 1 }), 250, '#4b6cb0'], [fill(w.door, { n: 2 }), 500, '#d9930d'], [w.kitchen, 780, color.brickDark]] as const
  // From the stage to the board: the street, door 1, door 2 and the kitchen.
  const map = follow([[STREET, 90], [DOOR1, 250], [DOOR2, 500], [KITCHEN, 700], [IN, 760]], x)
  const reached = held ? 440 : back ? 2000 : map
  return (
    <g opacity={opacity}>
      {boxes.map(([name, bx, tone], i) => (
        <g key={i}>
          <rect x={bx - (i === 2 ? 100 : 66)} y={386} width={i === 2 ? 220 : 132} height={142} rx={10} fill={i === 2 ? '#f6dcd2' : i ? '#fdeccb' : '#dfe7f6'} stroke={tone} strokeWidth={held && i === 1 && back ? 6 : 3} />
          <text x={bx + (i === 2 ? 10 : 0)} y={465} fontSize={fitSize(name, 26, 120)} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>
        </g>
      ))}
      <Arrow from={[70, 414]} to={[Math.max(86, Math.min(reached, 720)), 414]} stroke={color.leaf} width={6} />
      {back && !held && <Arrow from={[720, 502]} to={[Math.min(716, Math.max(74, map)), 502]} stroke={color.sauce} width={6} />}
      {held && back && (
        <g>
          <Mark x={452} y={414} ok={false} r={20} />
          <Arrow from={[420, 502]} to={[Math.min(416, Math.max(74, map)), 502]} stroke={color.sauce} width={6} />
        </g>
      )}
      {!held && back && <Pizza x={840} y={502} size={26} order={0} baked={0.9} />}
      {held && back && <Node x={790} y={414} text="0" size={26} width={60} height={40} fill="#fff" ink={color.brickDark} />}
    </g>
  )
}

/** The four things a middleware can do. */
function Can({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('middle')
  return (
    <g opacity={opacity}>
      {[w.look, w.add, w.pass, w.stop].map((name, i) => (
        <g key={name} transform={`translate(${36 + i * 226} 392)`} opacity={0.2 + ramp(t, 1.4 + i * 0.9) * 0.8}>
          <rect width={210} height={130} rx={10} fill={i === 3 ? '#fbe3df' : color.track} />
          <g transform="translate(105 50)" fill="none" stroke={i === 3 ? color.sauce : color.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
            {i === 0 && <><path d="M-34 0Q0-32 34 0Q0 32-34 0Z" /><circle r={8} fill={color.ink} /></>}
            {i === 1 && <><rect x={-26} y={-26} width={38} height={52} rx={4} strokeWidth={4.5} fill="#fffdf6" /><path d="M-16-12H2M-16 0H2" strokeWidth={4} /><circle cx={24} cy={16} r={14} fill={color.leaf} stroke="none" /><path d="M17 16H31M24 9V23" stroke="#fff" strokeWidth={5} /></>}
            {i === 2 && <path d="M-36 0H30M12-18L32 0L12 18" stroke={color.leaf} strokeWidth={8} />}
            {i === 3 && <><path d="M-38 0H-8M-22-14L-6 0L-22 14" /><path d="M14-28V28" strokeWidth={11} /></>}
          </g>
          <text x={105} y={112} fontSize={fitSize(name, 27, 190)} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
        </g>
      ))}
    </g>
  )
}

/** Who first, then the permission. The other way round makes no sense. */
function Order({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('order')
  return (
    <g opacity={opacity}>
      {[[w.who, w.may], [w.may, w.who]].map(([first, second], i) => (
        <g key={i} transform={`translate(0 ${422 + i * 68})`} opacity={ramp(t, 0.6 + i * 2.6)}>
          <Arrow from={[60, 0]} to={[122, 0]} />
          <Node x={250} y={0} width={226} height={54} size={27} text={first!} fill={i ? '#4b6cb0' : '#d9930d'} ink="#fff" />
          <Arrow from={[374, 0]} to={[432, 0]} />
          <Node x={560} y={0} width={226} height={54} size={27} text={second!} fill={i ? '#d9930d' : '#4b6cb0'} ink="#fff" />
          <Arrow from={[684, 0]} to={[742, 0]} />
          <Mark x={796} y={0} ok={i === 0} r={24} opacity={ramp(t, 1.6 + i * 2.4)} />
          {i === 1 && <text x={836} y={14} fontSize={40} fontWeight={800} fill={color.sauce} opacity={ramp(t, 4)}>?</text>}
        </g>
      ))}
    </g>
  )
}

/** The same lines in two orders. In the second one the kitchen comes before the check. */
function Lines({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('lines')
  const swap = ramp(t, 2.6, 1)
  const items = [[w.clock, '#4b6cb0'], [w.name, '#d9930d'], [w.kitchen, color.brickDark]] as const
  const place = [0, 1 + swap, 2 - swap]
  return (
    <g opacity={opacity}>
      {[0, 1, 2].map((i) => <text key={i} x={70} y={418 + i * 47} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.muted}>{i + 1}</text>)}
      {items.map(([name, tone], i) => (
        <g key={name} transform={`translate(${i === 1 ? Math.sin(swap * Math.PI) * 50 : 0} 0)`}>
          <Node x={260} y={410 + place[i]! * 47} width={310} height={41} size={26} text={name} fill={tone} ink="#fff" />
        </g>
      ))}
      <Arrow from={[446, 396]} to={[446, 516]} stroke={color.leaf} width={5} />
      <g opacity={ramp(t, 4)}>
        <Mark x={520} y={504} ok={false} r={22} />
        <text x={556} y={513} fontSize={fitSize(w.late, 28, 330)} fontWeight={750} fill={color.sauce}>{w.late}</text>
        <Pizza x={600} y={424} size={46} order={0} baked={0.9} />
        <Arrow from={[668, 424]} to={[740, 424]} width={5} />
        <GuestHead x={800} y={420} look={5} r={33} />
        <Node x={872} y={420} width={46} height={50} size={34} text="?" fill="#8f9d99" ink="#fff" />
      </g>
      <Mark x={520} y={457} ok r={22} opacity={1 - swap} />
    </g>
  )
}
