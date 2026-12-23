import type { Lang } from '../../../engine/language'
import { clamp, during, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Lemonade } from '../../../shop/SwiftParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import { Bulb, EveningFront, GuestBook } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

export const LAMPS = 12
/** The three lamps of a name: from its first letter, its second letter and all letters together. */
export function lampsOf(name: string) {
  const letters = [...name.toLowerCase()].map((letter) => letter.charCodeAt(0) - 96)
  const sum = letters.reduce((a, b) => a + b, 0)
  const values = [letters[0]!, letters[1]!, sum]
  // Lamp 12 stands for 0: we start again from 1 after 12.
  return values.map((value) => ({ value, lamp: value % LAMPS || LAMPS }))
}
export const HERE = ['Ada', 'Leo', 'Mia']
export const lit = (names: string[]) => new Set(names.flatMap((name) => lampsOf(name).map(({ lamp }) => lamp)))
const ON = lit(HERE)
/** Who turned on a lamp. */
export const by = (lamp: number) => HERE.filter((name) => lampsOf(name).some((item) => item.lamp === lamp))
const LOOK: Record<string, number> = { Ada: 1, Leo: 0, Mia: 3, Eva: 4, Tim: 5 }

const lampX = (lamp: number) => 480 + (lamp - 6.5) * 76
const WIRE = 24
const turnOn = (name: string) => at('light') + 1.5 + HERE.indexOf(name) * 1.4

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time >= at('real') && time < at('remove') ? <Database {...part} /> : <Door {...part} />}
      <Plate x={806} y={182} size={29} text="Bloom filter" opacity={show('name', 'real') + show('recap')} />
      <Board>
        {time < at('book') ? <TwoAnswers {...part} />
          : time < at('want') ? <Slow {...part} />
          : time < at('light') ? <MostlyNew {...part} />
          : time < at('no') ? <Table {...part} />
          : time < at('maybe') ? <Check {...part} name="Eva" start={at('no') + 1} />
          : time < at('name') ? <Check {...part} name="Tim" start={at('maybe') + 1} />
          : time < at('hash') || time >= at('recap') ? <Answers {...part} />
          : time < at('wrong') ? <Hash {...part} />
          : time < at('real') ? <WhoLitIt {...part} />
          : time < at('remove') ? <Skip {...part} />
          : <Shared {...part} />}
      </Board>
      <Cut time={time} at={[at('light'), at('real'), at('remove'), at('recap')]} />
    </>
  )
}

/** The door of the shop, the lamps above it, the book on the left, the guests on the right. */
function Door({ time, w }: Part) {
  const lamps = time >= at('light')
  const no = during(script, time, 'no', 'maybe')
  const maybe = during(script, time, 'maybe', 'name')
  const hash = during(script, time, 'hash', 'wrong')
  const wrong = during(script, time, 'wrong', 'real')
  const remove = during(script, time, 'remove', 'recap')
  const recap = time >= at('recap')
  const who = time < at('no') ? HERE.filter((name) => time >= turnOn(name) - 0.5).at(-1) ?? 'Ada'
    : time < at('maybe') ? 'Eva' : time < at('remove') ? 'Tim' : recap ? (time < at('recap') + 3 ? 'Eva' : 'Tim') : 'Mia'
  const checking = no ? at('no') + 1 : maybe ? at('maybe') + 1 : recap ? (who === 'Eva' ? at('recap') + 0.6 : at('recap') + 3.4) : 0
  const own = lampsOf(who).map((item) => item.lamp)
  const on = (lamp: number) => {
    if (time >= at('no')) return ON.has(lamp) ? 1 : 0
    return Math.max(0, ...by(lamp).map((name) => ramp(time, turnOn(name) + lampsOf(name).findIndex((item) => item.lamp === lamp) * 0.25, 0.2)))
  }
  const ring = (lamp: number) => {
    const i = own.indexOf(lamp)
    if (checking) return i < 0 ? 0 : ramp(time, checking + i * (recap ? 0.4 : 0.8), 0.2)
    if (lamps && time < at('no')) return i < 0 ? 0 : ramp(time, turnOn(who) + i * 0.25, 0.2)
    if (wrong || hash) return i < 0 ? 0 : 1
    if (remove) return lamp === 1 ? ramp(time, at('remove') + 3) : 0
    return 0
  }
  const bookOpen = (time >= at('book') && time < at('want')) || (maybe && time > at('maybe') + 4.8) || wrong || remove ? 1 : 0
  const bits = hash * ramp(time, at('hash') + 1.2)
  const line = time < at('book') ? 1 : time < at('want') ? 1 + Math.floor(clamp((time - at('book') - 1.4) / 4) * 3.01) : time < at('light') ? 4 : 1
  const guest = lamps ? LOOK[who]! : 2
  return (
    <EveningFront>
      {lamps
        ? (
          <g>
            <path d={`M0 ${WIRE - 3}H960`} stroke={color.ink} strokeWidth={6} />
            {Array.from({ length: LAMPS }, (_, i) => {
              const lamp = i + 1
              const hung = ramp(time, at('light') + 0.1 + i * 0.07, 0.3)
              return (
                <g key={lamp} opacity={hung}>
                  <g opacity={1 - bits}><Bulb x={lampX(lamp)} y={WIRE} n={lamp} on={on(lamp)} ring={ring(lamp)} tone={checking && !ON.has(lamp) ? '#ff8d78' : '#fff'} /></g>
                  {bits > 0 && (
                    <g opacity={bits}>
                      <rect x={lampX(lamp) - 26} y={WIRE + 6} width={52} height={46} rx={6} fill={ON.has(lamp) ? '#ffe27a' : '#c9d3d6'} stroke={own.includes(lamp) ? '#fff' : color.ink} strokeWidth={own.includes(lamp) ? 6 : 3} />
                      <text x={lampX(lamp)} y={WIRE + 41} fontSize={33} fontWeight={750} textAnchor="middle" fill={color.ink}>{ON.has(lamp) ? 1 : 0}</text>
                      <text x={lampX(lamp)} y={WIRE + 78} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{lamp}</text>
                    </g>
                  )}
                </g>
              )
            })}
            {checking > 0 && own.map((lamp, i) => <Mark key={lamp} x={lampX(lamp) + 24} y={WIRE + 14} r={14} ok={ON.has(lamp)} opacity={ramp(time, checking + 0.3 + i * (recap ? 0.4 : 0.8), 0.2)} />)}
            {wrong > 0 && own.map((lamp, i) => <Plate key={lamp} x={lampX(lamp)} y={126} size={22} fill="#fffdf6" ink={color.ink} text={by(lamp).join(', ')} opacity={wrong * ramp(time, at('wrong') + 1.8 + i * 0.7)} />)}
            {remove > 0 && <Plate x={lampX(1) + 8} y={119} size={22} fill="#fffdf6" ink={color.ink} text={by(1).join(', ')} opacity={remove * ramp(time, at('remove') + 3.4)} />}
          </g>
        )
        : null}
      <GuestBook x={150} open={bookOpen} names={HERE} out="Ada" cross={remove ? ramp(time, at('remove') + 0.6, 0.8) : 0} missing={(maybe || wrong) ? 'Tim' : undefined} />
      <Person x={290} y={362} look={WAITER} time={time} facing={bookOpen ? -1 : 1} arms={bookOpen ? 'point' : 'down'} mood={bookOpen && !lamps ? -0.4 : 0.7} />
      {time < at('book') && (
        <g>
          <Lemonade x={372} y={262} />
          <rect x={344} y={262} width={56} height={9} rx={3} fill={color.wood} />
          <path d="M353 270V350M391 270V350" stroke={color.woodDark} strokeWidth={8} />
        </g>
      )}
      {Array.from({ length: line }, (_, i) => {
        const come = i === 0 || time >= at('want') ? 1 : ramp(time, at('book') + 1.4 + (i / 3) * 4, 0.4)
        return <Person key={i} x={628 + i * 92} y={362} look={i === 0 ? guest : [2, 5, 6, 3][i]!} time={time} facing={-1} mood={time >= at('book') && time < at('want') ? -0.2 - i * 0.2 : 0.7} opacity={come} />
      })}
      {lamps && <Plate x={724} y={262} size={27} fill="#fffdf6" ink={color.ink} text={who} />}
      {time < at('book') && <Bubble x={292} y={182} shift={-10} size={25} text={w.which} opacity={ramp(time, at('open') + 3.4)} />}
      {time >= at('want') && time < at('light') && <Plate x={480} y={118} size={34} fill={color.cheese} ink={color.ink} text="?" opacity={ramp(time, at('want') + 2.4)} />}
      {(no || maybe || recap) && checking > 0 && <Plate x={806} y={318} size={fitSize(who === 'Eva' ? w.no : w.maybe, 26, 200)} fill={who === 'Eva' ? color.leaf : '#b8720a'} text={who === 'Eva' ? w.no : w.maybe} opacity={ramp(time, checking + (recap ? 1.3 : 2.6))} />}
    </EveningFront>
  )
}

function TwoAnswers({ time, w }: Part) {
  return (
    <g>
      {[w.first, w.before].map((name, i) => {
        const on = ramp(time, at('open') + (i ? 4 : 0.4))
        const x = 250 + i * 460
        return (
          <g key={i} opacity={0.12 + on * 0.88}>
            <rect x={x - 200} y={394} width={400} height={116} rx={14} fill={i ? color.track : '#d5efdf'} />
            <text x={x - 178} y={462} fontSize={fitSize(name, 29, 240)} fontWeight={700} fill={color.ink}>{name}</text>
            {i ? <path d="M850 452H880" stroke={color.inkSoft} strokeWidth={8} strokeLinecap="round" /> : <Lemonade x={x + 138} y={502} />}
          </g>
        )
      })}
    </g>
  )
}

/** While someone reads the book, the line grows. */
function Slow({ time, w }: Part) {
  const minutes = clamp((time - at('book') - 1) / 4.6) * 8
  const line = 1 + Math.floor(clamp((time - at('book') - 1.4) / 4) * 3.01)
  return (
    <g>
      <RowLabel y={428}>{w.minutes}</RowLabel>
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={190 + i * 74} y={398} width={66} height={42} rx={6} fill={minutes > i ? color.sauce : color.track} />)}
      <text x={840} y={430} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.sauce}>{Math.floor(minutes + 0.01)}</text>
      <RowLabel y={502}>{w.line}</RowLabel>
      {Array.from({ length: line }, (_, i) => <GuestHead key={i} x={216 + i * 74} y={492} look={[2, 5, 6, 3][i]!} r={26} />)}
      <text x={840} y={504} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink}>{line}</text>
    </g>
  )
}

function MostlyNew({ time, w }: Part) {
  const known = [2, 7]
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const old = known.includes(i)
        const on = ramp(time, at('want') + 0.1 + i * 0.2, 0.3)
        const x = 78 + i * 89
        return (
          <g key={i} opacity={on}>
            <rect x={x - 40} y={392} width={80} height={122} rx={10} fill={old ? '#fff2c4' : '#d5efdf'} />
            <GuestHead x={x} y={432} look={i} r={27} />
            <text x={x} y={496} fontSize={fitSize(old ? w.known : w.fresh, 24, 74)} fontWeight={700} textAnchor="middle" fill={color.ink}>{old ? w.known : w.fresh}</text>
          </g>
        )
      })}
    </g>
  )
}

const Chip = ({ x, y, lamp, on = true, opacity = 1 }: { x: number; y: number; lamp: number; on?: boolean; opacity?: number }) => (
  <g opacity={opacity}>
    <circle cx={x} cy={y} r={26} fill={on ? '#ffe27a' : '#c9d3d6'} stroke={on ? '#d9930d' : '#71808a'} strokeWidth={4} />
    <text x={x} y={y + 10} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{lamp}</text>
  </g>
)

/** Every name and its three lamps. */
function Table({ time }: Part) {
  return (
    <g>
      {HERE.map((name, n) => {
        const x = 166 + n * 314
        const on = ramp(time, turnOn(name) - 0.3)
        return (
          <g key={name} opacity={0.15 + on * 0.85}>
            <rect x={x - 144} y={388} width={288} height={134} rx={14} fill={color.track} />
            <text x={x} y={430} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>
            {lampsOf(name).map(({ lamp }, i) => <Chip key={i} x={x + (i - 1) * 78} y={480} lamp={lamp} opacity={ramp(time, turnOn(name) + i * 0.25, 0.2)} />)}
          </g>
        )
      })}
    </g>
  )
}

/** Three lamps to look at, and the answer. */
function Check({ time, w, name, start }: Part & { name: string; start: number }) {
  const lamps = lampsOf(name)
  const all = lamps.every(({ lamp }) => ON.has(lamp))
  const done = ramp(time, start + 2.6)
  return (
    <g>
      <text x={104} y={466} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>
      <Arrow from={[166, 452]} to={[222, 452]} width={7} />
      {lamps.map(({ lamp }, i) => {
        const x = 282 + i * 108
        const on = ramp(time, start + i * 0.8, 0.25)
        return (
          <g key={i}>
            <Chip x={x} y={438} lamp={lamp} on={ON.has(lamp)} opacity={0.2 + on * 0.8} />
            <Mark x={x} y={496} r={17} ok={ON.has(lamp)} opacity={on} />
          </g>
        )
      })}
      <Arrow from={[572, 452]} to={[628, 452]} width={7} grow={done} />
      <Node x={786} y={452} width={286} height={88} size={36} text={all ? w.maybe : w.no} fill={all ? '#fff2c4' : '#d5efdf'} stroke={all ? '#d9930d' : color.leaf} opacity={done} />
    </g>
  )
}

function Answers({ time, w }: Part) {
  const start = time >= at('recap') ? at('recap') + 1.4 : at('name') + 3.4
  const second = time >= at('recap') ? at('recap') + 4.2 : at('name') + 4.6
  const card = (x: number, text: string, on: number, lamps: boolean[], tone: string, stroke: string) => (
    <g opacity={0.4 + on * 0.6}>
      <rect x={x - 212} y={388} width={424} height={132} rx={14} fill={tone} stroke={stroke} strokeWidth={4} />
      {lamps.map((lamp, i) => <Chip key={i} x={x - 160 + i * 62} y={454} lamp={lampsOf(lamps.every(Boolean) ? 'Tim' : 'Eva')[i]!.lamp} on={lamp} />)}
      <text x={x + 104} y={466} fontSize={fitSize(text, 34, 200)} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
    </g>
  )
  const states = (name: string) => lampsOf(name).map(({ lamp }) => ON.has(lamp))
  return (
    <g>
      {card(248, w.no, ramp(time, start), states('Eva'), '#d5efdf', color.leaf)}
      {card(712, w.maybe, ramp(time, second), states('Tim'), '#fff2c4', '#d9930d')}
    </g>
  )
}

/** How a name becomes three numbers. After 12 we start again from 1. */
function Hash({ time, w }: Part) {
  const values = lampsOf('Tim')
  const names = [w.one, w.two, w.all]
  const letters = ['T', 'I', 'T + I + M']
  return (
    <g>
      <text x={80} y={450} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>Tim</text>
      <text x={80} y={488} fontSize={20} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>Hash</text>
      {values.map(({ value, lamp }, i) => {
        const x = 270 + i * 266
        const on = ramp(time, at('hash') + 2 + i * 1)
        const less = value - lamp
        return (
          <g key={i} opacity={0.12 + on * 0.88}>
            <rect x={x - 124} y={386} width={248} height={138} rx={14} fill={color.track} />
            <text x={x} y={416} fontSize={fitSize(names[i]!, 23, 230)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{names[i]}</text>
            <text x={x} y={449} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{letters[i]} = {value}</text>
            <text x={less ? x - 34 : x - 30} y={500} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{less ? `${value} − ${less} =` : `${value} =`}</text>
            <Chip x={x + 78} y={490} lamp={lamp} />
          </g>
        )
      })}
    </g>
  )
}

/** The lamps of Tim were turned on by three other guests. */
function WhoLitIt({ time, w }: Part) {
  return (
    <g>
      {lampsOf('Tim').map(({ lamp }, i) => {
        const x = 90 + i * 178
        const on = ramp(time, at('wrong') + 1.8 + i * 0.7)
        return (
          <g key={lamp}>
            <Chip x={x} y={422} lamp={lamp} />
            <Arrow from={[x, 480]} to={[x, 454]} width={5} grow={on} />
            <Node x={x} y={502} width={130} height={42} size={26} text={by(lamp).join(', ')} fill="#fff" stroke={color.ink} opacity={on} />
          </g>
        )
      })}
      <path d="M572 392V520" stroke={color.muted} strokeWidth={3} />
      <Node x={666} y={452} width={132} height={74} size={36} text="Tim" fill="#fbe3df" stroke={color.sauce} />
      <Mark x={730} y={416} r={19} ok={false} opacity={ramp(time, at('wrong') + 0.5)} />
      <text x={752} y={462} fontSize={fitSize(w.only, 27, 186)} fontWeight={700} fill={color.sauce} opacity={ramp(time, at('wrong') + 0.5)}>{w.only}</text>
    </g>
  )
}

/** The question goes through the small filter first. Only a “maybe” goes on to the disk. */
function Database({ time, w }: Part) {
  const [ask, no] = [ramp(time, at('real') + 0.6, 1), ramp(time, at('real') + 2.6, 1)]
  const second = ramp(time, at('real') + 4.2, 1.2)
  return (
    <g>
      <PlainWall tint="#cfdcf0" />
      <rect y={346} width={960} height={22} fill="#5d7378" />
      <rect x={292} y={24} width={638} height={322} rx={16} fill={color.ink} />
      <text x={611} y={62} fontSize={28} fontWeight={700} textAnchor="middle" fill="#fff">Database</text>
      <Person x={106} y={362} look={5} time={time} mood={0.7} arms="point" />
      <Plate x={118} y={150} size={26} fill="#fffdf6" ink={color.ink} text="?" opacity={ramp(time, at('real') + 0.2)} />
      <Arrow from={[170, 192]} to={[284, 192]} width={9} grow={ask} />
      {/* The small filter. */}
      <rect x={310} y={112} width={228} height={160} rx={12} fill="#fffdf6" />
      <text x={424} y={148} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>Bloom filter</text>
      {Array.from({ length: LAMPS }, (_, i) => <circle key={i} cx={344 + (i % 6) * 32} cy={190 + Math.floor(i / 6) * 40} r={12} fill={ON.has(i + 1) ? '#ffe27a' : '#71808a'} stroke={ON.has(i + 1) ? '#d9930d' : '#46525a'} strokeWidth={3} />)}
      {/* No: straight back. */}
      <path d={`M424 276V318H${424 - no * 226}`} stroke={color.leaf} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={no > 0 ? 1 : 0} />
      {no >= 1 && <path d="M214 304L198 318L214 332" stroke={color.leaf} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
      <Plate x={424} y={300} size={fitSize(w.no, 24, 190)} fill={color.leaf} text={w.no} opacity={no} />
      {/* Maybe: on to the disk. */}
      <Arrow from={[546, 192]} to={[706, 192]} width={9} stroke={color.cheese} grow={second} />
      <Plate x={622} y={150} size={22} fill="#b8720a" text={w.maybe} opacity={second} />
      <path d="M722 140V262Q722 282 812 282T902 262V140Z" fill="#7d908a" />
      <ellipse cx={812} cy={140} rx={90} ry={18} fill="#b9c9c4" />
      <path d="M722 180Q722 200 812 200T902 180M722 220Q722 240 812 240T902 220" stroke="#5d7378" strokeWidth={4} fill="none" />
      <text x={812} y={318} fontSize={fitSize(w.disk, 25, 200)} fontWeight={700} textAnchor="middle" fill="#fff">{w.disk}</text>
    </g>
  )
}

function Skip({ time, w }: Part) {
  const rows = [[w.no, w.skip, '#d5efdf', color.leaf, at('real') + 3], [w.maybe, w.read, '#fff2c4', '#d9930d', at('real') + 4.8]] as const
  return (
    <g>
      {rows.map(([answer, then, tone, stroke, start], i) => {
        const y = 418 + i * 72
        return (
          <g key={answer} opacity={0.4 + ramp(time, start) * 0.6}>
            <Node x={214} y={y} width={320} height={54} size={29} text={answer} fill={tone} stroke={stroke} />
            <Arrow from={[392, y]} to={[476, y]} width={7} />
            <Node x={660} y={y} width={320} height={54} size={29} text={then} fill={i ? '#fbe3df' : '#fff'} stroke={color.ink} />
            {i === 0 && <Mark x={866} y={y} r={20} ok />}
          </g>
        )
      })}
    </g>
  )
}

/** Ada and Mia share lamp 1. */
function Shared({ time, w }: Part) {
  const cross = ramp(time, at('remove') + 0.6, 0.8)
  const shared = ramp(time, at('remove') + 3.4)
  return (
    <g>
      {['Ada', 'Mia'].map((name, r) => {
        const y = 418 + r * 74
        return (
          <g key={name}>
            <text x={86} y={y + 11} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>
            {r === 0 && <path d={`M48 ${y}h${78 * cross}`} stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />}
            {lampsOf(name).map(({ lamp }, i) => <Chip key={i} x={216 + i * 92} y={y} lamp={lamp} />)}
          </g>
        )
      })}
      <rect x={178} y={382} width={76} height={146} rx={22} fill="none" stroke={color.sauce} strokeWidth={6} opacity={shared} />
      <g opacity={shared}>
        <Arrow from={[500, 454]} to={[570, 454]} width={7} />
        <Chip x={630} y={454} lamp={1} />
        <text x={676} y={465} fontSize={fitSize(w.stay, 32, 250)} fontWeight={750} fill={color.ink}>{w.stay}</text>
      </g>
    </g>
  )
}
