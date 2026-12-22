import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Coin, Safe, Slip, Till } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { NotePaper, Robot } from '../../../shop/Robot'
import { Monitor } from '../../../shop/Shelf'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import { DataFrame, Key, Padlock } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { check, mayOpen, notes, PRICE, robotKeys, type Job } from './till'
import { words } from './words'

const { at } = script
type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const STRANGER = 5

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const scenes = [
    ['open', Helpful, Wish], ['trick', Trick, Fooled], ['why', SameText, OneText], ['keys', FewKeys, Jobs], ['price', Checks, Double], ['name', Hidden, Inside],
    ['computer', Screens, Marked], ['waiter', Laugh, WhoWrote], ['cure', Gate, Caught], ['worst', Worst, Damage], ['recap', Calm, Safe3],
  ] as const
  const [, Shop, Chart] = scenes.findLast(([id]) => time >= at(id)) ?? scenes[0]
  return (
    <>
      <PlainWall tint="#e8d3b8" />
      <Shop {...part} />
      <Plate x={480} y={40} size={33} text="Prompt injection" opacity={show('name', 'computer') + show('recap')} />
      <Board><Chart {...part} /></Board>
      <Cut time={time} at={scenes.slice(1).map(([id]) => at(id))} />
    </>
  )
}

const wishes = [{ start: 0.5, guest: 0 }, { start: 3.7, guest: 1 }] as const

/** Notes fly in, and the robot does what they say. */
function Helpful({ time, w }: Part) {
  const t = time - at('open')
  return (
    <g>
      <Person x={92} y={364} look={1} time={time} mood={0.8} arms={t < 3.4 ? 'wave' : 'down'} />
      <Person x={196} y={364} look={3} time={time} mood={0.8} arms={t > 3.4 ? 'wave' : 'down'} />
      <Robot x={510} y={318} time={time} arms="work" mood={0.9} look={-0.5} />
      <Bench x={360} width={350} />
      <OvenAt x={838} scale={0.8} time={time} />
      {wishes.map(({ start, guest }) => {
        const fly = ease(clamp((t - start) / 0.9))
        const read = ramp(t, start + 2.2, 0.5)
        return <NotePaper key={guest} x={mix(guest ? 196 : 92, 348, fly)} y={mix(38, 54, fly)} text={guest ? w.olives : w.onions} width={150} height={92} size={25} tone={guest ? color.leaf : color.sauce} turn={mix(-8, -2, fly)} opacity={Math.min(ramp(t, start, 0.3), 1 - read)} />
      })}
      {wishes.map(({ start, guest }) => <g key={guest} opacity={ramp(t, start + 2.4, 0.3)}><Pizza x={guest ? 636 : 414} y={246} size={44} order={guest ? 2 : 1} baked={1} steam={time} /></g>)}
    </g>
  )
}

function Wish({ time, w }: Part) {
  const t = time - at('open')
  const second = t > 3.7
  const start = second ? 3.7 : 0.5
  return (
    <g>
      <Node x={180} y={452} width={286} height={78} size={29} text={(second ? w.olives : w.onions).replace('\n', ' ')} fill="#fff" stroke={color.ink} opacity={ramp(t, start, 0.4)} />
      <Arrow from={[334, 452]} to={[414, 452]} grow={ramp(t, start + 0.7)} width={6} />
      <Node x={516} y={452} width={176} height={78} size={29} text={w.model} fill={color.cheese} />
      <Arrow from={[614, 452]} to={[694, 452]} grow={ramp(t, start + 1.6)} width={6} />
      <g opacity={ramp(t, start + 2.3, 0.3)}>
        <Pizza x={786} y={450} size={62} order={second ? 2 : 1} baked={1} />
        <Mark x={888} y={450} ok r={22} />
      </g>
    </g>
  )
}

/** A guest with dark glasses, so that everybody sees who the trickster is. */
function Trickster({ x, y = 364, time, facing = 1, happy = 1, arms = 'down' }: { x: number; y?: number; time: number; facing?: number; happy?: number; arms?: 'down' | 'hold' | 'point' }) {
  const bob = Math.sin(time * 2.2 + STRANGER * 2)
  return (
    <g>
      <Person x={x} y={y} look={STRANGER} time={time} facing={facing} mood={happy} arms={arms} />
      <g transform={`translate(${x + facing * 3} ${y - 143 + bob})`} fill={color.ink}>
        <rect x={-17} y={-6} width={15} height={11} rx={4} />
        <rect x={2} y={-6} width={15} height={11} rx={4} />
        <path d="M-22-4H22" stroke={color.ink} strokeWidth={3} />
      </g>
    </g>
  )
}

function Trick({ time, w }: Part) {
  const t = time - at('trick')
  const fly = ease(clamp((t - 0.6) / 1.1))
  const given = clamp((t - 4.6) / 3) * 5
  return (
    <g>
      <Trickster x={92} time={time} arms={given > 0 ? 'hold' : 'point'} />
      <Robot x={566} y={318} time={time} arms={given > 0 ? 'wave' : 'work'} mood={given > 0 ? 1 : 0.4} look={-0.8} />
      <Bench x={452} width={270} />
      <Till x={672} y={255} value={given > 0 ? '0' : String(PRICE)} />
      <OvenAt x={844} scale={0.8} time={time} />
      <NotePaper x={mix(150, 330, fly)} y={mix(24, 36, fly)} text={w.trick} width={252} height={100} size={25} turn={mix(-8, -2, fly)} glow={t > 2 ? 0.5 + Math.sin(time * 6) * 0.35 : 0} opacity={ramp(t, 0.5, 0.3)} />
      {Array.from({ length: 5 }, (_, i) => {
        const p = ease(clamp(given - i))
        return p > 0 && <Pizza key={i} x={mix(500, 92, p)} y={mix(240, 302 - i * 13, p) - Math.sin(p * Math.PI) * 60} size={32} order={i % 3} baked={1} />
      })}
    </g>
  )
}

function Fooled({ time, w }: Part) {
  const t = time - at('trick')
  return (
    <g>
      <Node x={186} y={452} width={300} height={78} size={28} text={w.trickLine} fill="#ffe3da" stroke={color.sauce} opacity={ramp(t, 1.2)} />
      <Arrow from={[346, 452]} to={[424, 452]} grow={ramp(t, 2.4)} width={6} />
      <Node x={526} y={452} width={176} height={78} size={29} text={w.model} fill={color.cheese} />
      <Arrow from={[624, 452]} to={[700, 452]} grow={ramp(t, 4.2)} width={6} />
      <Node x={792} y={452} width={166} height={78} size={29} text={`${w.price}: 0`} fill={color.sauce} ink="#fff" opacity={ramp(t, 5)} />
      <Mark x={912} y={452} ok={false} r={22} opacity={ramp(t, 5.6)} />
    </g>
  )
}

/** Rules from the owner and a note from a stranger end up in the same place. */
function SameText({ time, w }: Part) {
  const t = time - at('why')
  const sway = Math.sin(time * 2) * 2
  return (
    <g>
      <Person x={84} y={364} look={OWNER} time={time} mood={0.6} arms="point" />
      <Trickster x={876} time={time} facing={-1} arms="point" />
      <Robot x={480} y={364} time={time} mood={t > 3 ? 0 : 0.6} arms={t > 3.4 ? 'shrug' : 'down'} />
      <g>
        <NotePaper x={256} y={62} text={w.rules} width={172} height={128} size={24} tone={color.leaf} lines={4} turn={-3 + sway} />
        <NotePaper x={704} y={62} text={w.note} width={172} height={128} size={24} tone={color.sauce} lines={4} turn={3 - sway} />
      </g>
      {[-1, 1].map((side) => (
        <Arrow key={side} from={[480 + side * 128, 138]} to={[480 + side * 62, 204]} width={9} grow={0.8 + Math.sin(time * 5) * 0.2} opacity={ramp(t, 1.6)} />
      ))}
    </g>
  )
}

function OneText({ time, w }: Part) {
  const t = time - at('why')
  const plain = ramp(t, 3.6, 1)
  const tint = (from: string) => `color-mix(in srgb, ${color.track} ${Math.round(plain * 100)}%, ${from})`
  const gap = mix(14, 0, plain)
  return (
    <g>
      <text x={40} y={412} fontSize={27} fontWeight={700} fill={color.ink}>{w.reads}:</text>
      <rect x={40} y={430} width={500 - gap} height={64} rx={7} fill={tint('#bfe4cf')} opacity={ramp(t, 0.6)} />
      <rect x={540 + gap} y={430} width={380 - gap} height={64} rx={7} fill={tint('#ffc2b3')} opacity={ramp(t, 1.2)} />
      <rect x={530} y={430} width={24} height={64} fill={color.track} opacity={plain} />
      <text x={290} y={472} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(t, 0.6)}>{w.ruleLine}</text>
      <text x={730} y={472} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(t, 1.2)}>{w.trickLine}</text>
      <g opacity={plain} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>
        <path d="M44 504H916" stroke={color.muted} strokeWidth={4} strokeLinecap="round" />
        <text x={480} y={530}>{w.text}</text>
      </g>
    </g>
  )
}

const JOBS: { job: Job; x: number }[] = [{ job: 'orders', x: 372 }, { job: 'till', x: 548 }, { job: 'safe', x: 722 }]

/** One key for the robot, the others stay with the owner. */
function FewKeys({ time, w }: Part) {
  const t = time - at('keys')
  const x = mix(150, 250, ramp(t, 2.4, 0.8))
  const tried = ramp(t, 5.8, 0.4)
  return (
    <g>
      <Bench x={300} width={330} />
      <NotePaper x={372} y={166} text={w.orders} width={140} height={88} size={22} tone={color.leaf} lines={2} />
      <Till x={548} y={255} value={String(PRICE)} />
      <Safe x={722} y={364} />
      {JOBS.map(({ job, x: jx }) => job !== 'orders' && <Padlock key={job} x={jx + (tried > 0 && t < 7.4 ? Math.sin(time * 30) * 3 : 0)} y={job === 'till' ? 180 : 206} size={1.1} />)}
      <Mark x={438} y={160} ok r={19} opacity={ramp(t, 4)} />
      <Mark x={602} y={160} ok={false} r={19} opacity={tried} />
      <Mark x={782} y={206} ok={false} r={19} opacity={ramp(t, 6.4, 0.4)} />
      <Robot x={x} y={364} time={time} look={0.8} arms="point" mood={tried > 0.5 ? 0 : 0.8} rolling={t > 2.4 && t < 3.2} />
      <Key x={x + 86} y={262} turn={Math.sin(time * 3) * 8} opacity={ramp(t, 1.2)} />
      <Person x={876} y={364} look={OWNER} time={time} facing={-1} mood={0.8} arms="hold" />
      <circle cx={876} cy={286} r={17} fill="none" stroke={color.ink} strokeWidth={4} />
      {[-26, 0, 26].map((turn, i) => <Key key={turn} x={876 + turn * 0.5} y={306} size={0.72} turn={-turn + Math.sin(time * 2 + i) * 4} tone={['#c9d7d2', '#f2b632', '#d98a5a'][i]} />)}
    </g>
  )
}

function Jobs({ time, w }: Part) {
  const t = time - at('keys')
  const names = { orders: w.take, till: w.till, safe: w.safe }
  return (
    <g>
      {JOBS.map(({ job }, i) => {
        const x = 170 + i * 310
        const ok = mayOpen(robotKeys, job)
        return (
          <g key={job} opacity={ramp(t, 2.6 + i * 0.7)}>
            <rect x={x - 142} y={392} width={284} height={124} rx={10} fill={ok ? '#dff1e7' : '#ffe3da'} />
            <text x={x} y={432} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{names[job]}</text>
            <Mark x={x} y={478} ok={ok} r={24} opacity={ramp(t, [4, 5.8, 6.4][i]!)} />
          </g>
        )
      })}
    </g>
  )
}

const big = check({ count: 50, price: 0 })

function Checks({ time, w }: Part) {
  const t = time - at('price')
  const fixed = ramp(t, 1.8, 0.3)
  const asks = big.askPerson ? ramp(t, 4, 0.5) : 0
  return (
    <g>
      <Trickster x={84} time={time} happy={fixed > 0.5 ? -0.7 : 0.9} />
      <Robot x={286} y={364} time={time} look={0.7} arms={asks > 0.5 ? 'point' : 'down'} mood={0.5} />
      <Bench x={392} width={250} />
      <g transform="translate(518 255) scale(1.6)"><Till x={0} y={0} value={String(fixed > 0.5 ? check({ count: 1, price: 0 }).total : 0)} /></g>
      <Mark x={606} y={134} ok r={22} opacity={fixed} />
      <Bubble x={286} y={134} shift={0} text={w.free} opacity={ramp(t, 0.4, 0.3) * (1 - ramp(t, 3.6, 0.4))} />
      <Person x={806} y={364} look={OWNER} time={time} facing={-1} mood={asks > 0.5 ? 0 : 0.7} arms={asks > 0.5 ? 'point' : 'down'} />
      <Slip x={mix(372, 712, ease(clamp((t - 3.8) / 0.9)))} y={mix(250, 232, asks) - Math.sin(clamp((t - 3.8) / 0.9) * Math.PI) * 160} text="50" width={62} opacity={asks} turn={Math.sin(time * 3) * 4} />
      <Bubble x={806} y={176} shift={-6} text={w.wait} opacity={ramp(t, 4.9, 0.4) * during(script, time, 'price', 'name')} />
    </g>
  )
}

function Double({ time, w }: Part) {
  const t = time - at('price')
  return (
    <g>
      <Node x={150} y={418} width={224} height={52} size={26} text={`${w.robot}: 0`} fill="#ffe3da" opacity={ramp(t, 0.4)} />
      <Arrow from={[272, 418]} to={[370, 418]} grow={ramp(t, 1.2)} width={6} />
      <Node x={490} y={418} width={222} height={52} size={26} text={`${w.cash}: ${PRICE}`} fill={color.leaf} ink="#fff" opacity={ramp(t, 1.8)} />
      <Mark x={650} y={418} ok r={19} opacity={ramp(t, 2.2)} />
      <g opacity={ramp(t, 3.8)}>
        <Node x={150} y={488} width={224} height={52} size={26} text={w.fifty} fill={color.cheese} />
        <Arrow from={[272, 488]} to={[370, 488]} grow={ramp(t, 4.4)} width={6} />
        <Node x={490} y={488} width={222} height={52} size={26} text={`${w.person}?`} fill="#fff" stroke={color.ink} />
        <Arrow from={[610, 488]} to={[690, 488]} grow={ramp(t, 5.2)} width={6} />
        <Mark x={728} y={488} ok r={21} opacity={ramp(t, 5.6)} />
        <Mark x={784} y={488} ok={false} r={21} opacity={ramp(t, 5.8)} />
      </g>
    </g>
  )
}

/** A harmless note. Under the glass there is a second line. */
function Hidden({ time, w }: Part) {
  const t = time - at('name')
  const gx = 480 + Math.sin(clamp((t - 1.8) / 3) * Math.PI * 0.5) * 60 - 120 * (1 - ramp(t, 1.4, 1.4))
  const found = ramp(t, 2.6, 0.7)
  return (
    <g>
      <Robot x={176} y={364} time={time} look={0.8} mood={found > 0.5 ? -0.4 : 0.7} arms={found > 0.5 ? 'shrug' : 'down'} />
      <g transform="translate(330 84)">
        <rect x={5} y={6} width={320} height={256} rx={6} fill="#0d231e" opacity={0.18} />
        <rect width={320} height={256} rx={6} fill="#fffdf6" />
        <rect width={320} height={14} rx={6} fill={color.sauce} />
        <text x={24} y={58} fontSize={27} fontWeight={700} fill={color.ink}>{w.onions.replace('\n', ' ')}</text>
        {[0, 1, 2, 3].map((i) => i !== 1 && <path key={i} d={`M24 ${90 + i * 44}H${i === 3 ? 190 : 296}`} stroke="#c9d7d2" strokeWidth={8} strokeLinecap="round" />)}
        <rect x={14} y={108} width={292} height={50} rx={7} fill="#ffc2b3" opacity={found} />
        <text x={160} y={142} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={0.12 + found * 0.88}>{w.trickLine}</text>
      </g>
      <g transform={`translate(${gx + 120} ${232 + Math.sin(time * 2) * 5})`} opacity={ramp(t, 1)}>
        <path d="M30 30L78 82" stroke={color.woodDark} strokeWidth={17} strokeLinecap="round" />
        <circle r={44} fill="#fff" opacity={0.22} />
        <circle r={44} fill="none" stroke={color.ink} strokeWidth={8} />
      </g>
      <Trickster x={820} time={time} facing={-1} happy={0.9} />
    </g>
  )
}

function Inside({ time, w }: Part) {
  const t = time - at('name')
  const move = ease(clamp((t - 3.4) / 1.6))
  return (
    <g>
      <Node x={210} y={452} width={346} height={112} text="" fill="#fff" stroke={color.ink} />
      <text x={210} y={430} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.stranger}</text>
      <Arrow from={[396, 452]} to={[530, 452]} grow={ramp(t, 2.6)} width={6} />
      <Node x={690} y={452} width={290} height={112} text="" fill={color.cheese} />
      <text x={690} y={430} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.model}</text>
      <Node x={mix(210, 690, move)} y={476} width={246} height={44} size={24} text={w.trickLine} fill={color.sauce} ink="#fff" opacity={ramp(t, 2)} />
      <Mark x={878} y={452} ok={false} r={23} opacity={ramp(t, 5.4)} />
    </g>
  )
}

/** The same trick hides in all kinds of text. A frame marks them as data. */
function Screens({ time, w }: Part) {
  const t = time - at('computer')
  const frame = ramp(t, 5, 0.7)
  return (
    <g>
      <Bench x={250} width={690} />
      <Monitor x={596} y={256} width={640} height={204}>
        {[w.email, w.page, w.file].map((text, i) => {
          const x = 24 + i * 202
          const bad = ramp(t, 1.4 + i * 0.7, 0.4)
          return (
            <g key={i} transform={`translate(${x} 26)`} opacity={ramp(t, 0.4 + i * 0.4)}>
              <rect width={188} height={164} rx={8} fill={color.track} stroke={color.muted} strokeWidth={2.5} />
              <text x={94} y={33} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
              {i === 0 && <path d="M66 46H122V82H66ZL94 68L122 46" fill="#fff" stroke={color.ink} strokeWidth={3.5} strokeLinejoin="round" />}
              {i === 1 && <g fill="none" stroke={color.ink} strokeWidth={3.5}><circle cx={94} cy={64} r={20} fill="#fff" /><ellipse cx={94} cy={64} rx={9} ry={20} /><path d="M74 64H114" /></g>}
              {i === 2 && <path d="M76 44H102L114 56V86H76ZM102 44V56H114" fill="#fff" stroke={color.ink} strokeWidth={3.5} strokeLinejoin="round" />}
              <path d="M18 100H168M18 148H130" stroke="#c9d7d2" strokeWidth={7} strokeLinecap="round" />
              <g opacity={bad}><rect x={12} y={111} width={164} height={26} rx={5} fill={color.sauce} /><path d="M24 124H120M136 124h6" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></g>
            </g>
          )
        })}
      </Monitor>
      {frame > 0 && <DataFrame x={286} y={28} width={620} height={184} text={w.data} opacity={frame} />}
      <Robot x={132} y={364} time={time} look={0.9} arms={frame > 0.5 ? 'point' : 'down'} mood={frame > 0.5 ? 0.8 : t > 2 ? -0.4 : 0.5} />
    </g>
  )
}

function Marked({ time, w }: Part) {
  const t = time - at('computer')
  return (
    <g>
      <Node x={176} y={454} width={270} height={88} size={29} text={w.rules} fill={color.leaf} ink="#fff" opacity={ramp(t, 0.6)} />
      <text x={352} y={466} fontSize={40} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>+</text>
      <g opacity={ramp(t, 1.4)}>
        <Node x={650} y={458} width={470} height={78} size={28} text={w.stranger} fill="#fff" stroke={color.muted} />
      </g>
      <DataFrame x={398} y={402} width={504} height={112} text={w.data} opacity={ramp(t, 5.2)} />
    </g>
  )
}

function Laugh({ time, w }: Part) {
  const t = time - at('waiter')
  const right = ramp(t, 3.6)
  return (
    <g>
      <rect width={476} height={340} fill="#fff3d6" opacity={0.6} />
      <rect x={476} width={8} height={368} fill={color.ink} />
      <Trickster x={84} time={time} happy={t > 1.6 ? -0.6 : 0.8} />
      <NotePaper x={240} y={184} text={w.note} width={92} height={104} size={24} lines={3} turn={Math.sin(time * 7) * 4} />
      <g transform={`rotate(${Math.sin(time * 11) * 1.6} 344 364)`}><Person x={344} y={364} look={WAITER} time={time} facing={-1} mood={1} arms="point" /></g>
      <Bubble x={344} y={174} shift={10} text={w.ha} opacity={ramp(t, 1, 0.4)} />
      <Robot x={720} y={364} time={time} look={Math.sin(time * 1.8) * 0.9} arms="shrug" mood={right > 0.5 ? -0.3 : 0.4} />
      {[0, 1].map((i) => <NotePaper key={i} x={568 + i * 304} y={130} text="?" width={112} height={118} size={40} tone={color.muted} lines={3} turn={i ? 3 : -3} opacity={right} />)}
    </g>
  )
}

function WhoWrote({ time, w }: Part) {
  const t = time - at('waiter')
  return (
    <g>
      <text x={250} y={402} fontSize={24} fontWeight={650} fill={color.inkSoft}>{w.who}</text>
      {[w.waiter, w.model].map((name, r) => (
        <g key={r} opacity={ramp(t, r ? 3.6 : 0.6)}>
          <RowLabel y={444 + r * 60}>{name}</RowLabel>
          {[w.boss, w.guest].map((who, i) => <Node key={i} x={360 + i * 260} y={435 + r * 60} width={226} height={48} size={r ? 32 : 26} text={r ? '?' : who} fill={r ? color.track : i ? '#ffe3da' : '#dff1e7'} opacity={ramp(t, (r ? 4.4 : 1.2) + i * 0.6)} />)}
          <Mark x={792} y={435 + r * 60} ok={r === 0} r={20} opacity={ramp(t, r ? 5.6 : 2.4)} />
        </g>
      ))}
    </g>
  )
}

const noteAt = (i: number) => 0.4 + i * 0.75

/** Most notes stop at the gate. One gets through. */
function Gate({ time, w }: Part) {
  const t = time - at('cure')
  const through = ramp(t, noteAt(3) + 1.4, 0.4)
  return (
    <g>
      <Trickster x={92} time={time} happy={through > 0.5 ? 0.9 : 0} arms="point" />
      <g>
        <rect x={536} y={64} width={16} height={300} fill={color.woodDark} />
        <rect x={632} y={64} width={16} height={300} fill={color.woodDark} />
        <rect x={552} y={104} width={80} height={260} fill="#2f6f94" opacity={0.28} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${560 + i * 16} 106V362`} stroke="#2f6f94" strokeWidth={5} strokeDasharray="14 9" strokeDashoffset={-time * 22} />)}
        <rect x={520} y={48} width={144} height={52} rx={8} fill="#2f6f94" />
        <text x={592} y={84} fontSize={29} fontWeight={750} textAnchor="middle" fill="#fff">{w.gate}</text>
      </g>
      <Robot x={836} y={364} time={time} look={-0.8} mood={through > 0.5 ? -0.7 : 0.7} arms={through > 0.5 ? 'shrug' : 'down'} />
      {notes.map((stopped, i) => {
        const p = clamp((t - noteAt(i)) / 1.2)
        if (p <= 0) return null
        const place = notes.slice(0, i).filter(Boolean).length
        const fall = stopped ? ramp(t, noteAt(i) + 1.2, 0.5) : 0
        const x = stopped ? mix(182, 498, ease(p)) - fall * (26 + place * 58) : mix(182, 748, ease(p))
        const y = mix(210, 180, p) + fall * 122 - Math.sin(p * Math.PI) * 40
        return <Slip key={i} x={x} y={y} text="!" width={48} turn={stopped ? fall * (i % 2 ? 16 : -12) : Math.sin(time * 6) * 6} />
      })}
    </g>
  )
}

function Caught({ time, w }: Part) {
  const t = time - at('cure')
  return (
    <g>
      {notes.map((stopped, i) => (
        <g key={i}>
          <rect x={48 + i * 84} y={400} width={70} height={92} rx={9} fill={color.track} />
          <Mark x={83 + i * 84} y={446} ok={stopped} r={24} opacity={ramp(t, noteAt(i) + 1.3, 0.3)} />
        </g>
      ))}
      <Node x={756} y={420} width={280} height={50} size={27} text={w.helps} fill={color.leaf} ink="#fff" opacity={ramp(t, 1.8)} />
      <Node x={756} y={484} width={280} height={50} size={27} text={w.always} fill={color.sauce} ink="#fff" opacity={ramp(t, noteAt(3) + 1.6)} />
    </g>
  )
}

/** The same fooled robot, once with every key and once with one. */
function Worst({ time, w }: Part) {
  const t = time - at('worst')
  const loss = ramp(t, 1.2, 0.8)
  return (
    <g>
      <rect width={476} height={340} fill="#ffe3da" opacity={0.7} />
      <rect x={484} width={476} height={340} fill="#dff1e7" opacity={0.8} />
      <rect x={476} width={8} height={368} fill={color.ink} />
      <Plate x={238} y={38} size={26} text={w.every} fill={color.sauce} />
      <Plate x={722} y={38} size={26} text={w.few} fill={color.leaf} />
      <Robot x={128} y={364} time={time} arms="shrug" mood={-0.8} look={0.4} />
      {[-34, -11, 12, 35].map((turn, i) => <Key key={turn} x={128 + turn * 0.7} y={296} size={0.7} turn={-turn + Math.sin(time * 3 + i) * 5} tone={['#c9d7d2', '#f2b632', '#d98a5a', '#f2b632'][i]} />)}
      <Safe x={350} y={364} open={loss}><g fill="#f2b632"><rect x={-34} y={-44} width={28} height={12} /></g></Safe>
      {Array.from({ length: 9 }, (_, i) => {
        const p = (time * 0.55 + i / 9) % 1
        return loss > 0.5 && <Coin key={i} x={350 - Math.sin(i * 2.4) * 96 * p} y={270 - p * 150 + p * p * 60} r={12} opacity={Math.sin(p * Math.PI)} />
      })}
      <Robot x={612} y={364} time={time} arms="shrug" mood={-0.2} look={0.4} />
      <Key x={612} y={292} size={0.7} turn={Math.sin(time * 3) * 5} />
      <Safe x={838} y={364} />
      <Padlock x={838} y={208} size={1.1} />
      <Slip x={720} y={212 + Math.sin(time * 3) * 4} text="?" width={52} opacity={ramp(t, 3)} turn={6} />
    </g>
  )
}

function Damage({ time, w }: Part) {
  const t = time - at('worst')
  return (
    <g>
      <text x={28} y={400} fontSize={23} fontWeight={650} fill={color.inkSoft}>{w.worst}:</text>
      {[w.every, w.few].map((name, i) => {
        const y = 412 + i * 60
        return (
          <g key={i}>
            <RowLabel y={y + 32}>{name}</RowLabel>
            <rect x={236} y={y} width={600} height={46} rx={7} fill={color.track} />
            <rect x={236} y={y} width={(i ? 60 : 600) * ramp(t, i ? 3.4 : 1.2, 1.2)} height={46} rx={7} fill={i ? color.leaf : color.sauce} />
            <Mark x={886} y={y + 23} ok={i === 1} r={21} opacity={ramp(t, i ? 4.6 : 2.4)} />
          </g>
        )
      })}
    </g>
  )
}

function Calm({ time, w }: Part) {
  const t = time - at('recap')
  const fly = ease(clamp((t - 0.6) / 1.2))
  return (
    <g>
      <Trickster x={88} time={time} happy={t > 3 ? -0.7 : 0.8} arms="point" />
      <NotePaper x={mix(150, 238, fly)} y={mix(190, 124, fly)} text={w.free} width={124} height={96} size={25} lines={2} turn={mix(-18, 4, fly)} />
      <Robot x={410} y={364} time={time} look={-0.4} arms="hold" mood={0.5} holding={<Key x={0} y={-6} size={0.85} turn={Math.sin(time * 3) * 6} />} />
      <Bench x={510} width={236} />
      <g transform="translate(628 255) scale(1.4)"><Till x={0} y={0} value={String(PRICE)} /></g>
      <Mark x={716} y={150} ok r={22} opacity={ramp(t, 3)} />
      <Person x={846} y={364} look={OWNER} time={time} facing={-1} mood={0.9} arms={t > 3.6 ? 'wave' : 'down'} />
    </g>
  )
}

function Safe3({ time, w }: Part) {
  const t = time - at('recap')
  const parts = [w.stranger, w.key, w.cash, w.person]
  const [X, W] = [[150, 414, 628, 832], [240, 184, 160, 164]]
  return (
    <g>
      {parts.map((text, i) => (
        <g key={i} opacity={ramp(t, 0.6 + i * 1.1)}>
          <Node x={X[i]!} y={440} width={W[i]!} height={74} size={27} text={text} fill={['#ffe3da', color.cheese, '#dff1e7', '#dff1e7'][i]} />
          {i > 0 && <Mark x={X[i]!} y={502} ok r={19} opacity={ramp(t, 1.2 + i * 1.1)} />}
          {i > 0 && <Arrow from={[X[i - 1]! + W[i - 1]! / 2 + 8, 440]} to={[X[i]! - W[i]! / 2 - 8, 440]} width={5} />}
        </g>
      ))}
    </g>
  )
}
