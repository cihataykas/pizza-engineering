import type { ReactNode } from 'react'
import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { type ChartArea, chartX, chartY, Easel } from '../../../shop/Charts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Paper } from '../../../shop/Props'
import { Crowd } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { A, B, bigA, bigB, buyers, gapOverTime, luck, tinyTries } from './test-math'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const TONE = { A: '#3f6fa8', B: color.sauce } as const
type Name = keyof typeof TONE
const NAMES = ['A', 'B'] as const

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('weeks') ? <TwoMenus {...part} />
        : time < at('coin') ? <Weeks {...part} />
        : time < at('computer') || time >= at('recap') ? <CoinFlip {...part} />
        : time < at('small') ? <Phones {...part} />
        : time < at('sure') ? <Tiny {...part} />
        : time < at('plan') ? <Columns {...part} />
        : time < at('fair') ? <Plan {...part} />
        : <Fair {...part} />}
      <Plate x={480} y={40} size={34} text="A/B testing" opacity={show('name', 'computer') + show('recap')} />
      <Board>
        {time < at('weeks') ? <Question {...part} />
          : time < at('coin') ? <Blame {...part} />
          : time < at('result') ? <Groups {...part} />
          : time < at('name') ? <Hundreds {...part} />
          : time < at('computer') || time >= at('recap') ? <Rules {...part} />
          : time < at('small') ? <Taps {...part} />
          : time < at('sure') ? <Tries {...part} />
          : time < at('more') ? <Luck {...part} />
          : time < at('plan') ? <Thousands {...part} />
          : time < at('fair') ? <Race {...part} />
          : <Harm {...part} />}
      </Board>
      <Cut time={time} at={[at('weeks'), at('coin'), at('computer'), at('small'), at('sure'), at('plan'), at('fair'), at('recap')]} />
    </>
  )
}

/** Ice cream in a glass. `y` is the surface it stands on. */
function Dessert({ x, y, scale = 1, opacity = 1 }: { x: number; y: number; scale?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <path d="M-11 0H11L4-5V-14H-4V-5Z" fill="#a9c4bc" />
      <circle cx={-9} cy={-36} r={10} fill="#f7b8c9" />
      <circle cx={9} cy={-36} r={10} fill="#fff4dc" stroke="#e6d3a8" />
      <circle cy={-45} r={10} fill="#8a5a3c" />
      <circle cy={-56} r={4.5} fill={color.sauce} />
      <path d="M-19-34H19Q17-13 4-12H-4Q-17-13-19-34Z" fill="#dff0f2" stroke="#8fb3b0" strokeWidth={2} opacity={0.92} />
      <path d="M-12-29Q-11-20-6-17" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** A menu with a big letter. Menu B has a photo of the dessert. */
function MenuSheet({ x, y, name, scale = 1, turn = 0 }: { x: number; y: number; name: Name; scale?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <rect x={-57} y={-76} width={120} height={160} rx={6} fill="#0d231e" opacity={0.2} />
      <rect x={-60} y={-80} width={120} height={160} rx={6} fill="#fffdf6" stroke={TONE[name]} strokeWidth={5} />
      <path d="M-60-74a6 6 0 0 1 6-6H54a6 6 0 0 1 6 6V-40H-60Z" fill={TONE[name]} />
      <text y={-49} fontSize={34} fontWeight={750} textAnchor="middle" fill="#fff">{name}</text>
      {name === 'A'
        ? <path d="M-42-18H8M26-18H42M-42 2H-4M26 2H42M-42 22H14M26 22H42M-42 42H2M26 42H42M-42 62H8M26 62H42" stroke={color.inkSoft} strokeWidth={6} strokeLinecap="round" />
        : (
          <>
            <path d="M-42-20H8M26-20H42M-42-2H-4M26-2H42" stroke={color.inkSoft} strokeWidth={6} strokeLinecap="round" />
            <rect x={-46} y={12} width={92} height={60} rx={5} fill={color.cheese} />
            <Dessert x={0} y={70} scale={0.9} />
          </>
        )}
    </g>
  )
}

function TwoMenus({ time, w }: Part) {
  const start = at('open')
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <Bench x={310} width={570} />
      {NAMES.map((name, i) => {
        const drop = ramp(time, start + 0.3 + i * 0.9, 0.7)
        return (
          <g key={name} opacity={drop}>
            <MenuSheet x={450 + i * 280} y={mix(60, 162, drop)} name={name} scale={1.12} turn={Math.sin(time * 2 + i * 2) * 1.6} />
            <Node x={450 + i * 280} y={36} width={104} height={40} size={25} text={i ? w.fresh : w.old} fill="#fff" />
          </g>
        )
      })}
      <Person x={150} y={364} look={OWNER} time={time} mood={0.5} arms="point" />
      <Bubble x={150} y={146} text={w.which} opacity={ramp(time, start + 2.4)} />
    </g>
  )
}

function Question({ time, w }: Part) {
  const start = at('open')
  return (
    <g>
      {NAMES.map((name, i) => (
        <g key={name}>
          <Node x={150} y={418 + i * 70} width={220} height={54} size={29} text={fill(w.menu, { x: name })} fill={TONE[name]} ink="#fff" opacity={ramp(time, start + 0.6 + i * 0.9)} />
          <Arrow from={[272, 418 + i * 70]} to={[392, 418 + i * 70]} grow={ramp(time, start + 2.4 + i * 0.4)} width={6} />
          <Dessert x={452} y={444 + i * 70} opacity={ramp(time, start + 3 + i * 0.4)} />
          <Node x={600} y={418 + i * 70} width={160} height={54} size={34} text="?" dashed stroke={color.muted} fill="#fff" opacity={ramp(time, start + 3.2 + i * 0.4)} />
        </g>
      ))}
    </g>
  )
}

/** The old menu in a quiet week, the new one in a holiday week. */
function Weeks({ time, w }: Part) {
  const start = at('weeks')
  const tones = [color.sauce, color.cheese, color.leaf, '#4b6cb0', '#cf5f8a']
  const party = ramp(time, start + 4.4)
  return (
    <g>
      <PlainWall width={478} tint="#c9d6e2" />
      <PlainWall x={482} width={478} tint="#f0c9a0" />
      {[0, 1].map((i) => <Node key={i} x={150 + i * 482} y={40} width={210} height={46} size={27} text={i ? w.now : w.last} fill="#fff" />)}
      <MenuSheet x={86} y={222} name="A" turn={Math.sin(time * 2) * 1.5} />
      <MenuSheet x={568} y={222} name="B" turn={Math.sin(time * 2 + 1) * 1.5} />
      {[0, 1].map((i) => <Person key={i} x={240 + i * 120} y={364} look={[1, 5][i]!} time={time} mood={0.6} />)}
      <Dessert x={360} y={310} scale={0.9} />
      {[0, 1, 2, 3, 4].map((i) => {
        const enter = ramp(time, start + 2 + i * 0.3, 1)
        const x = 672 + i * 62
        return enter > 0 && (
          <g key={i}>
            <Person x={mix(1030, x, enter)} y={i % 2 ? 352 : 364} look={[0, 2, 3, 4, 6][i]!} time={time} facing={-1} walking={enter < 1} mood={1} arms="hold" scale={0.95} />
            {enter === 1 && i !== 1 && <Dessert x={x} y={i % 2 ? 300 : 312} scale={0.85} />}
          </g>
        )
      })}
      {party > 0 && (
        <g opacity={party}>
          <path d="M484 74Q722 128 958 74" stroke={color.woodDark} strokeWidth={3} fill="none" />
          {Array.from({ length: 9 }, (_, i) => {
            const x = 512 + i * 52
            const y = 76 + Math.sin(((x - 484) / 474) * Math.PI) * 27
            return <path key={i} d={`M${x - 14} ${y}h28l-14 28Z`} fill={tones[i % 5]} transform={`rotate(${Math.sin(time * 4 + i) * 8} ${x} ${y})`} />
          })}
          <Plate x={852} y={40} size={27} text={w.holiday} fill={color.sauce} />
        </g>
      )}
      <rect x={477} width={6} height={368} fill="#fff" />
    </g>
  )
}

function Blame({ time, w }: Part) {
  const start = at('weeks')
  return (
    <g>
      {[4, 9].map((count, i) => {
        const y = 418 + i * 70
        return (
          <g key={i}>
            <RowLabel y={y + 9}>{i ? w.now : w.last}</RowLabel>
            {Array.from({ length: count }, (_, k) => <Dessert key={k} x={214 + k * 40} y={y + 26} scale={0.86} opacity={clamp((time - start - 0.6 - i * 1.6 - k * 0.16) * 4)} />)}
          </g>
        )
      })}
      <Node x={776} y={418} width={260} height={52} size={27} text={w.theMenu} fill={TONE.B} ink="#fff" opacity={ramp(time, start + 3.6)} />
      <Node x={776} y={488} width={260} height={52} size={27} text={w.theHoliday} fill={color.cheese} opacity={ramp(time, start + 5)} />
      <path d="M592 488Q622 488 622 453T640 418M622 453T640 488" stroke={color.ink} strokeWidth={5} fill="none" strokeLinecap="round" opacity={ramp(time, start + 3.6)} />
    </g>
  )
}

/** What the coin said for each guest that comes in. */
const TOSSES: Name[] = ['B', 'A', 'A', 'B', 'A', 'B', 'B', 'A', 'B', 'A', 'A', 'B', 'A', 'B', 'B', 'A', 'A', 'B', 'A', 'B', 'B', 'A', 'B', 'A']
const PER_GUEST = 1.3
const tossStart = (time: number) => (time >= at('recap') ? at('recap') : at('coin')) + 0.2

/** Guests come through the door. A coin sends them to menu A or menu B. */
function CoinFlip({ time }: Part) {
  const clock = time - tossStart(time)
  const n = Math.max(0, Math.floor(clock / PER_GUEST))
  const phase = clamp((clock - n * PER_GUEST) / PER_GUEST)
  const toss = TOSSES[n % TOSSES.length]!
  const spin = phase < 0.62
  const flip = spin ? Math.cos(phase * 26) : 1
  const face = spin ? (flip > 0 ? 'A' : 'B') : toss
  const height = Math.sin(clamp(phase / 0.62) * Math.PI) * 44
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <path d="M410 350V180Q410 118 480 118T550 180V350Z" fill={color.woodDark} />
      <path d="M422 350V182Q422 130 480 130T538 182V350Z" fill="#26343a" />
      <path d="M422 350V182Q422 130 480 130T538 182V350Z" fill="url(#night)" opacity={0.8} />
      {NAMES.map((name, side) => {
        const x = side ? 834 : 126
        return (
          <g key={name}>
            <MenuSheet x={x} y={128} name={name} scale={1.1} turn={toss === name && !spin ? Math.sin(time * 14) * 2 : 0} />
            {[0, 1, 2].map((i) => {
              const gx = side ? 746 + i * 88 : 214 - i * 88
              const eats = side ? i !== 1 : i === 1
              return (
                <g key={i}>
                  <Person x={gx} y={364} look={[[1, 5, 3], [2, 6, 0]][side]![i]!} time={time} scale={0.8} facing={side ? -1 : 1} mood={eats ? 1 : 0.4} arms={eats ? 'hold' : 'down'} />
                  {eats && <Dessert x={gx} y={322} scale={0.75} />}
                </g>
              )
            })}
          </g>
        )
      })}
      {[n - 1, n].filter((i) => i >= 0).map((i) => {
        const goes = TOSSES[i % TOSSES.length] === 'B' ? 1 : -1
        const walk = i === n ? clamp((phase - 0.68) / 0.32) * 0.35 : 0.35 + phase * 0.65
        const appear = i === n ? clamp(phase * 6) : 1 - clamp((phase - 0.7) / 0.3)
        return <Person key={i} x={480 + goes * walk * 190} y={362} look={(i * 3 + 1) % 7} time={time} scale={0.88} facing={walk > 0 ? goes : 1} walking={walk > 0} mood={0.6} opacity={appear} />
      })}
      <g transform={`translate(480 ${168 - height})`}>
        <g transform={`scale(1 ${Math.max(0.12, Math.abs(flip))})`}>
          <circle cy={3} r={32} fill="#a8741a" />
          <circle r={32} fill={face === 'A' ? '#dfe8ee' : '#f2b632'} />
          <circle r={25} fill="none" stroke={face === 'A' ? TONE.A : TONE.B} strokeWidth={3.5} />
          <text y={12} fontSize={34} fontWeight={750} textAnchor="middle" fill={face === 'A' ? TONE.A : TONE.B}>{face}</text>
        </g>
      </g>
      {!spin && <Arrow from={[480 + (toss === 'B' ? 46 : -46), 168]} to={[480 + (toss === 'B' ? 150 : -150), 168]} grow={clamp((phase - 0.62) * 6)} stroke={TONE[toss]} width={8} />}
    </g>
  )
}

function Guest({ x, y, tone, scale = 1, opacity = 1 }: { x: number; y: number; tone: string; scale?: number; opacity?: number }) {
  return opacity > 0 && <path transform={`translate(${x} ${y}) scale(${scale})`} d="M-11 20V4Q-11-8 0-8T11 4V20ZM0-26a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z" fill={tone} opacity={opacity} />
}

/** Every guest lands in one of the two groups. */
function Groups({ time, w }: Part) {
  const clock = time - at('coin') - 0.2
  const done = TOSSES.filter((_, i) => clock > (i + 0.8) * PER_GUEST * 0.5)
  return (
    <g>
      {NAMES.map((name, row) => {
        const y = 418 + row * 70
        const count = done.filter((toss) => toss === name).length
        return (
          <g key={name}>
            <Node x={132} y={y} width={208} height={54} size={27} text={fill(w.menu, { x: name })} fill={TONE[name]} ink="#fff" />
            <rect x={256} y={y - 27} width={676} height={54} rx={8} fill={color.track} />
            {Array.from({ length: count }, (_, i) => <Guest key={i} x={290 + i * 44} y={y + 3} tone={TONE[name]} />)}
          </g>
        )
      })}
    </g>
  )
}

const buyersOf = { A: buyers(A), B: buyers(B) }
/** A hundred guests per menu. Full squares with a tick bought dessert. */
function Hundreds({ time, w }: Part) {
  const start = at('result')
  return (
    <g>
      {NAMES.map((name, side) => {
        const group = side ? B : A
        const grown = clamp((time - start - 1.6 - side * 2.6) / 2) * group.guests
        const counted = buyersOf[name].filter((buys, i) => buys && i < grown).length
        const left = 34 + side * 470
        return (
          <g key={name}>
            {buyersOf[name].map((buys, i) => {
              const [x, y] = [left + (i % 20) * 21, 384 + Math.floor(i / 20) * 19]
              const on = buys && i < grown
              return (
                <g key={i}>
                  <rect x={x} y={y} width={18} height={16} rx={3} fill={on ? TONE[name] : '#dde7e4'} />
                  {on && <path d={`M${x + 4} ${y + 8}l4 4l7-8`} stroke="#fff" strokeWidth={2.4} fill="none" />}
                </g>
              )
            })}
            <Node x={left + 90} y={508} width={180} height={42} size={25} text={fill(w.menu, { x: name })} fill={TONE[name]} ink="#fff" />
            <Dessert x={left + 214} y={530} scale={0.66} />
            <text x={left + 240} y={519} fontSize={29} fontWeight={750} fill={color.ink}>{fill(w.of, { n: counted, all: group.guests })}</text>
          </g>
        )
      })}
      <path d="M480 384V526" stroke={color.track} strokeWidth={4} />
    </g>
  )
}

/** The rules of a fair test. */
function Rules({ time, w }: Part) {
  const recap = time >= at('recap')
  const start = at(recap ? 'recap' : 'name')
  const items: [text: string, picture: ReactNode][] = [
    [w.versions, <g key="v">{NAMES.map((name, i) => <g key={name}><rect x={-38 + i * 42} y={-24} width={34} height={46} rx={4} fill={TONE[name]} /><text x={-21 + i * 42} y={8} fontSize={25} fontWeight={750} textAnchor="middle" fill="#fff">{name}</text></g>)}</g>],
    [w.time, <g key="t"><circle r={25} fill="#fff" stroke={color.ink} strokeWidth={5} /><path d="M0-15V0" stroke={color.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${time * 90})`} /><path d="M0 0V-10" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" transform={`rotate(${time * 12 + 60})`} /></g>],
    [w.chance, <g key="c" transform={`scale(${Math.max(0.15, Math.abs(Math.cos(time * 3)))} 1)`}><circle r={25} fill="#f2b632" /><circle r={18} fill="none" stroke="#fff0c0" strokeWidth={3} /></g>],
    [w.enough, <g key="e">{[-34, -11, 12, 35].map((x, i) => <Guest key={x} x={x} y={2} tone={TONE[NAMES[i % 2]!]} />)}</g>],
  ]
  const shown = recap ? items : items.slice(0, 3)
  const step = 900 / shown.length
  return (
    <g>
      {shown.map(([text, picture], i) => (
        <g key={i} opacity={ramp(time, start + (recap ? 1.2 : 1.4) + i * (recap ? 1 : 1.2))}>
          <rect x={30 + i * step + 6} y={388} width={step - 12} height={132} rx={10} fill={color.track} />
          <g transform={`translate(${30 + (i + 0.5) * step} 428)`}>{picture}</g>
          <text x={30 + (i + 0.5) * step} y={500} fontSize={recap ? 25 : 29} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
        </g>
      ))}
    </g>
  )
}

const tapsAt = (time: number, name: Name) => Math.floor(clamp((time - at('computer') - 1.6) / 5) * (name === 'A' ? 31 : 44))

/** Two phones with the same app and a different button. */
function Phones({ time, w }: Part) {
  return (
    <g>
      <PlainWall tint="#c9d6e2" />
      {NAMES.map((name, side) => {
        const x = 236 + side * 330
        const tap = (time * (side ? 1.5 : 1.05)) % 1
        const on = time > at('computer') + 1.6
        return (
          <g key={name}>
            <Phone x={x} y={34} width={168} height={296}>
              <rect width={168} height={46} fill={TONE[name]} />
              <text x={84} y={34} fontSize={30} fontWeight={750} textAnchor="middle" fill="#fff">{name}</text>
              <rect x={14} y={60} width={140} height={104} rx={9} fill={color.cheese} />
              <Dessert x={84} y={158} scale={1.45} />
              <path d="M18 184H132M18 202H98" stroke={color.muted} strokeWidth={7} strokeLinecap="round" />
              {side
                ? <><rect x={10} y={224} width={148} height={54} rx={27} fill={color.leaf} /><text x={84} y={259} fontSize={fitSize(w.orderNow, 23, 126)} fontWeight={750} textAnchor="middle" fill="#fff">{w.orderNow}</text></>
                : <><rect x={26} y={230} width={116} height={42} rx={5} fill={color.inkSoft} /><text x={84} y={258} fontSize={fitSize(w.order, 21, 98)} fontWeight={700} textAnchor="middle" fill="#fff">{w.order}</text></>}
              {on && <circle cx={132} cy={272} r={8 + tap * 28} fill="none" stroke={color.ink} strokeWidth={5} opacity={1 - tap} />}
            </Phone>
            <Person x={side ? 836 : 110} y={364} look={side ? 6 : 5} time={time} facing={side ? -1 : 1} mood={0.8} arms="point" />
          </g>
        )
      })}
    </g>
  )
}

function Taps({ time, w }: Part) {
  return (
    <g>
      {NAMES.map((name, i) => {
        const y = 418 + i * 70
        const value = tapsAt(time, name)
        return (
          <g key={name}>
            <Node x={132} y={y} width={208} height={54} size={26} text={fill(w.version, { x: name })} fill={TONE[name]} ink="#fff" />
            <rect x={256} y={y - 25} width={500} height={50} rx={8} fill={color.track} />
            <rect x={256} y={y - 25} width={value * 10} height={50} rx={8} fill={TONE[name]} />
            <text x={782} y={y + 11} fontSize={32} fontWeight={750} fill={color.ink}>{value}</text>
            <text x={838} y={y + 9} fontSize={24} fontWeight={600} fill={color.inkSoft}>{w.taps}</text>
          </g>
        )
      })}
    </g>
  )
}

const TRY = 1.7
const tryAt = (time: number) => Math.min(2, Math.max(0, Math.floor((time - at('small') - 0.8) / TRY)))

/** Ten guests, one menu for all. Still one group wins every time. */
function Tiny({ time, w }: Part) {
  const now = tryAt(time)
  const since = time - at('small') - 0.8 - now * TRY
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <Plate x={480} y={38} size={26} text={w.sameMenu} />
      {[0, 1].map((side) => (
        <g key={side}>
          <rect x={26 + side * 462} y={86} width={446} height={272} rx={12} fill="#fffdf6" opacity={0.55} />
          <Node x={249 + side * 462} y={116} width={150} height={42} size={26} text={fill(w.group, { n: side + 1 })} fill="#fff" />
          {Array.from({ length: 5 }, (_, i) => {
            const x = 74 + side * 462 + i * 87
            const eats = (i * 2 + now) % 5 < tinyTries[now]![side]!
            const got = eats ? ramp(since, 0.1 + i * 0.05, 0.3) : 0
            return (
              <g key={i}>
                <Person x={x} y={356} look={(i + side * 3 + 1) % 7} time={time} scale={0.88} mood={got > 0.5 ? 1 : 0.1} arms={got > 0.5 ? 'hold' : 'down'} />
                <Dessert x={x} y={311 - (1 - got) * 20} scale={0.85} opacity={got} />
              </g>
            )
          })}
        </g>
      ))}
    </g>
  )
}

function Tries({ time, w }: Part) {
  const now = tryAt(time)
  return (
    <g>
      {tinyTries.map((counts, i) => {
        const y = 408 + i * 48
        const shown = i <= now ? ramp(time, at('small') + 1 + i * TRY, 0.4) : 0
        return (
          <g key={i} opacity={shown}>
            <RowLabel y={y + 9}>{fill(w.try, { n: i + 1 })}</RowLabel>
            {counts.map((count, side) => {
              const wins = count > counts[1 - side]!
              const left = 216 + side * 372
              return (
                <g key={side}>
                  <rect x={left} y={y - 21} width={344} height={42} rx={7} fill={wins ? color.cheese : color.track} />
                  <text x={left + 14} y={y + 9} fontSize={24} fontWeight={650} fill={color.ink}>{fill(w.of, { n: count, all: 5 })}</text>
                  {Array.from({ length: count }, (_, k) => <Dessert key={k} x={left + 186 + k * 32} y={y + 19} scale={0.6} />)}
                  {wins && <Mark x={left + 326} y={y} ok r={14} />}
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

const columns: ChartArea = { x: 74, y: 40, width: 300, height: 224, maxX: 2, maxY: 60 }
/** Two columns with the results, first for 100 and then for 1,000 guests each. */
function Columns({ time, w, lang }: Part) {
  const many = time >= at('more')
  const start = at(many ? 'more' : 'sure')
  const [a, b] = many ? [bigA, bigB] : [A, B]
  const turn = ramp(time, start + 0.4, 1.2)
  const shake = many ? 0 : Math.sin(time * 9) * 13
  return (
    <g>
      <PlainWall tint={many ? '#dfe3b8' : '#e2c99c'} />
      <Easel x={276} width={410}>
        <path d={`M${columns.x - 14} ${columns.y + columns.height}h${columns.width + 28}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
        {[a, b].map((group, i) => {
          const name = NAMES[i]!
          const share = (group.bought / group.guests) * 100
          const y = mix(columns.y + columns.height, chartY(columns, share), many ? 1 : turn)
          const x = chartX(columns, i) + 28
          return (
            <g key={name}>
              <rect x={x} y={y} width={94} height={columns.y + columns.height - y} rx={5} fill={TONE[name]} />
              <text x={x + 47} y={y - 12} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{group.bought}</text>
              <text x={x + 47} y={columns.y + columns.height - 14} fontSize={34} fontWeight={750} textAnchor="middle" fill="#fff">{name}</text>
            </g>
          )
        })}
        <text x={columns.x + columns.width / 2} y={298} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{fill(w.guests, { n: formatNumber(a.guests, lang) })}</text>
      </Easel>
      <Person x={134} y={364} look={OWNER} time={time} mood={many ? 0.9 : 0} arms={many ? 'wave' : 'down'} />
      <Bubble x={134} y={146} text={w.sure} opacity={!many ? ramp(time, start + 1) : 0} />
      <g transform={`translate(818 ${mix(250, 262, many ? turn : 0)}) rotate(${shake}) scale(${many ? mix(1.6, 1.2, turn) : 1.6})`}>
        <rect x={-38} y={-38} width={76} height={76} rx={14} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
        {[[-18, -18], [18, -18], [0, 0], [-18, 18], [18, 18]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={7} fill={color.ink} />)}
      </g>
      <Mark x={862} y={216} ok={false} r={28} opacity={many ? ramp(time, start + 4) : 0} />
    </g>
  )
}

/** A hundred tests of two equal menus. In some of them luck makes a gap this big. */
function Luck({ time, w }: Part) {
  const start = at('sure')
  const times = Math.round(luck(A, B) * 100)
  const odd = new Set(Array.from({ length: times }, (_, i) => (i * 11 + 6) % 100))
  const shown = clamp((time - start - 3.4) / 3.6) * 100
  return (
    <g>
      {Array.from({ length: 100 }, (_, i) => {
        const [x, y] = [34 + (i % 20) * 27, 388 + Math.floor(i / 20) * 28]
        const hit = odd.has(i) && i < shown
        return (
          <g key={i} opacity={i < shown ? 1 : 0.35}>
            <rect x={x} y={y} width={23} height={23} rx={4} fill={hit ? color.sauce : '#d3e0dc'} />
            {hit && <path d={`M${x + 11.5} ${y + 5}V${y + 13}M${x + 11.5} ${y + 17.5}v0.5`} stroke="#fff" strokeWidth={3.6} strokeLinecap="round" />}
          </g>
        )
      })}
      <text x={612} y={434} fontSize={28} fontWeight={650} fill={color.ink} opacity={ramp(time, start + 3.4)}>{w.luck}</text>
      <text x={612} y={482} fontSize={34} fontWeight={750} fill={color.sauce} opacity={ramp(time, start + 6.4)}>{fill(w.chanceOf, { n: times })}</text>
    </g>
  )
}

function Thousands({ time, w, lang }: Part) {
  const start = at('more')
  return (
    <g>
      {NAMES.map((name, side) => {
        const group = side ? bigB : bigA
        const left = 34 + side * 326
        const grown = clamp((time - start - 0.8 - side * 0.6) / 2.4) * group.bought
        return (
          <g key={name}>
            <Crowd x={left} y={388} count={group.guests} columns={50} step={6} tone="#cfdcd8" />
            <Crowd x={left} y={388} count={Math.round(grown)} columns={50} step={6} tone={TONE[name]} />
            <text x={left + 148} y={532} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}: {fill(w.of, { n: Math.round(grown), all: formatNumber(group.guests, lang) })}</text>
          </g>
        )
      })}
      <text x={808} y={434} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 3.6)}>{w.luck}</text>
      <Node x={808} y={482} width={236} height={54} size={27} text={w.almostNever} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 4.4)} />
    </g>
  )
}

function Plan({ time, w, lang }: Part) {
  const start = at('plan')
  const lines = [w.what, fill(w.guests, { n: formatNumber(bigA.guests, lang) }), w.start]
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      <Bench x={560} width={340} />
      {NAMES.map((name, i) => <MenuSheet key={name} x={654 + i * 152} y={164} name={name} turn={Math.sin(time * 2 + i) * 1.6} />)}
      <Paper x={236} y={24} width={300} height={304}>
        <rect x={104} y={-12} width={92} height={28} rx={7} fill={color.inkSoft} />
        {lines.map((line, i) => {
          const ticked = ramp(time, start + 1 + i * 1.2 + (i === 2 ? 0.4 : 0))
          return (
            <g key={i} transform={`translate(0 ${74 + i * 84})`}>
              <rect x={20} y={-18} width={36} height={36} rx={6} fill="#fff" stroke={color.ink} strokeWidth={3.5} />
              {ticked > 0 && <path d="M27 0L36 10L56-18" stroke={color.leaf} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" pathLength={1} strokeDasharray={`${ticked} 2`} />}
              <text x={72} y={9} fontSize={fitSize(line, 25, 214)} fontWeight={700} fill={color.ink}>{line}</text>
            </g>
          )
        })}
      </Paper>
      <Person x={122} y={364} look={OWNER} time={time} mood={0.8} arms="point" />
      <Bubble x={122} y={146} shift={-4} text={w.steady} opacity={ramp(time, start + 5)} />
    </g>
  )
}

/** The lead of menu B jumps around at first and settles later. */
function Race({ time, w }: Part) {
  const start = at('plan')
  const area: ChartArea = { x: 190, y: 408, width: 590, height: 112, minX: 0, maxX: gapOverTime.length, minY: -14, maxY: 26 }
  const along = clamp((time - start - 1.4) / 5) * gapOverTime.length
  const values = [0, ...gapOverTime]
  const whole = Math.floor(along)
  const tip = along < gapOverTime.length ? mix(values[whole]!, values[whole + 1]!, along - whole) : values.at(-1)!
  const points = [...values.slice(0, whole + 1).map((value, i) => [i, value] as const), [along, tip] as const]
  return (
    <g>
      <text x={28} y={chartY(area, 14)} fontSize={24} fontWeight={650} fill={TONE.B}>{w.gap}</text>
      <text x={28} y={chartY(area, -11)} fontSize={24} fontWeight={650} fill={TONE.A}>{w.behind}</text>
      <path d={`M${area.x} ${chartY(area, 0)}H${area.x + area.width}`} stroke={color.ink} strokeWidth={3} />
      <path d={`M${points.map(([x, y]) => `${chartX(area, x).toFixed(1)} ${chartY(area, y).toFixed(1)}`).join('L')}`} stroke={color.leaf} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" fill="none" />
      <circle cx={chartX(area, along)} cy={chartY(area, tip)} r={9} fill={color.leaf} stroke="#fff" strokeWidth={3} />
      <g opacity={ramp(time, start + 2.4)}>
        <Node x={chartX(area, 1) + 18} y={394} width={104} height={34} size={23} text={w.stop} fill="#fff" stroke={color.sauce} />
        <Mark x={chartX(area, 1) + 88} y={394} ok={false} r={15} />
      </g>
      <g opacity={ramp(time, start + 1)}>
        <path d={`M${chartX(area, 10)} 384V518`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
        <Node x={chartX(area, 10) + 74} y={402} width={142} height={42} size={25} text={w.finish} fill={color.ink} ink="#fff" />
        <Mark x={chartX(area, 10) + 74} y={458} ok r={21} opacity={ramp(time, start + 6.4)} />
      </g>
    </g>
  )
}

/** Two ideas on the wall. One of them must never be tested. */
function Fair({ time, w }: Part) {
  const start = at('fair')
  return (
    <g>
      <PlainWall tint="#e2c99c" />
      {[0, 1].map((i) => {
        const shown = ramp(time, start + 0.3 + i * 1.4)
        const x = 350 + i * 236
        const lines = (i ? w.nuts : w.photo).split('\n')
        return (
          <g key={i} opacity={shown} transform={`translate(${x} ${(1 - shown) * -16})`}>
            <Paper x={-104} y={40} width={208} height={266}>
              <path d="M0 4Q0 0 4 0H204Q208 0 208 4V14H0Z" fill={i ? color.sauce : color.leaf} />
              {i
                ? (
                  <g transform="translate(104 104)">
                    <path d="M0-56L62 46H-62Z" fill={color.cheese} stroke={color.ink} strokeWidth={6} strokeLinejoin="round" />
                    <path d="M-20 22Q-24-8 0-12Q24-8 20 22Q12 36 0 36T-20 22Z" fill="#a8703f" />
                    <path d="M-23 2Q-20-18 0-20T23 2Q0-8-23 2Z" fill="#7d4e29" />
                    <path d={`M-78-68H78V${mix(-66, 22, ramp(time, start + 2.4))}H-78Z`} fill="#5d7378" />
                    <path d={`M-60 ${mix(-66, 12, ramp(time, start + 2.4))}H60`} stroke="#fff" strokeWidth={4} strokeDasharray="10 8" opacity={0.6} />
                  </g>
                )
                : <g><rect x={30} y={36} width={148} height={124} rx={8} fill={color.cheese} /><Dessert x={104} y={152} scale={1.8} /></g>}
              {lines.map((line, k) => <text key={k} x={104} y={(lines.length > 1 ? 196 : 210) + k * 28} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{line}</text>)}
            </Paper>
            <Mark x={92} y={54} ok={i === 0} r={27} opacity={ramp(time, start + 1 + i * 2)} />
          </g>
        )
      })}
      <Person x={122} y={364} look={OWNER} time={time} mood={0.6} arms="point" />
      <Person x={826} y={364} look={4} time={time} facing={-1} mood={mix(0.4, -0.7, ramp(time, start + 2.4)) + ramp(time, start + 4.4) * 1.3} />
      <Bubble x={826} y={180} shift={18} text={w.nutsBubble} opacity={ramp(time, start + 2.4)} />
    </g>
  )
}

function Harm({ time, w }: Part) {
  const start = at('fair')
  return (
    <g>
      <Node x={100} y={452} width={140} height={70} size={29} text={w.idea} fill={color.cheese} />
      <Arrow from={[178, 452]} to={[232, 452]} grow={ramp(time, start + 0.6)} width={6} />
      <Node x={410} y={452} width={336} height={76} size={26} text={w.harm} opacity={ramp(time, start + 1)} />
      {[w.no, w.yes].map((answer, i) => {
        const y = 416 + i * 74
        const shown = ramp(time, start + 2 + i * 1)
        return (
          <g key={i} opacity={shown}>
            <Arrow from={[586, 452 + (i ? 12 : -12)]} to={[640, y]} width={5} />
            <text x={654} y={y + 9} fontSize={26} fontWeight={650} fill={color.ink}>{answer}</text>
            <Node x={822} y={y} width={164} height={52} size={27} text={i ? w.never : w.test} fill={i ? color.sauce : color.leaf} ink="#fff" />
            <Mark x={926} y={y} ok={i === 0} r={17} />
          </g>
        )
      })}
    </g>
  )
}
