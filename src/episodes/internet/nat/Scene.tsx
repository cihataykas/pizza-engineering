import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { Carton, NET, PaperSlip, RouterBox } from '../../../shop/InternetParts'
import { Arrow, Bubble, Mark, Node, Plate } from '../../../shop/Labels'
import { color, orderColor } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const PEOPLE = ['Ada', 'Leo', 'Mia']
const LOOKS = [0, 2, 1]
const ROOMS = [112, 268, 424]
const PORTS = ['50001', '50002', '50003']
const DOOR = 596
const FLOOR = 338

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const go = (from: string, delay: number, seconds: number) => ease(clamp((time - at(from) - delay) / seconds))
  const net = time >= at('name')
  const six = show('six', 'recap')
  // The box with number 2 comes back and goes to Leo. Later the one for the game goes to Mia.
  const back = go('back', 0.3, 1.8)
  const toLeo = go('back', 3, 1.4)
  const game = go('forward', 2.4, 1.6)
  const toMia = go('forward', 4.4, 1.2)

  return (
    <>
      <House sign={net ? (six > 0.5 ? 'IPv6' : '203.0.113.7') : w.house} net={net} />
      {PEOPLE.map((name, i) => {
        const has = (i === 1 && time >= at('back') && time < at('stranger') && toLeo >= 1) || (i === 2 && time >= at('forward') && time < at('six') && toMia >= 1)
        return (
          <g key={name}>
            <Person x={ROOMS[i]!} y={FLOOR - 2} look={LOOKS[i]!} time={time} scale={0.88} mood={has ? 1 : 0.4} arms={has ? 'hold' : time < at('three') ? 'down' : 'down'} />
            {net
              ? <Node x={ROOMS[i]!} y={150} width={146} height={36} size={22} mono text={six > 0.5 ? `2001:db8::${i + 5}` : `192.168.1.${i + 5}`} fill={six > 0.5 ? color.leaf : '#fffdf6'} ink={six > 0.5 ? '#fff' : color.ink} opacity={time < at('private') ? ramp(time, at('name') + 4) : 1} />
              : <Node x={ROOMS[i]!} y={150} width={92} height={38} size={24} text={name} fill={orderColor[i]!} ink="#fff" />}
            {has && <Carton x={ROOMS[i]!} y={FLOOR - 44} size={0.95} n={i + 1} />}
          </g>
        )
      })}

      {!net && time >= at('write') && <Person x={DOOR} y={356} look={WAITER} time={time} scale={0.95} mood={0.8} arms={show('write', 'back') > 0 ? 'hold' : 'down'} facing={1} />}
      {net && <g><rect x={DOOR - 44} y={300} width={88} height={56} rx={4} fill={color.wood} /><rect x={DOOR - 54} y={292} width={108} height={12} rx={4} fill={color.woodDark} /><RouterBox x={DOOR} y={292} size={1.05} time={time} /></g>}
      {time >= at('write') && time < at('name') && <Notebook x={DOOR + 4} y={282} />}

      {show('three', 'write') > 0 && [0, 1, 2].map((i) => {
        const p = go('three', 1 + i * 0.7, 1.6)
        return <Carton key={i} x={mix(1000, 700 + i * 84, p)} y={356} size={1.25} n="?" opacity={show('three', 'write')} />
      })}
      <Bubble x={784} y={280} text={w.whose} size={26} opacity={ramp(time, at('three') + 4) * show('three', 'write')} />
      {show('write', 'book') > 0 && [0, 1, 2].map((i) => {
        const p = go('write', 0.8 + i * 1.3, 2.4)
        if (p <= 0 || p >= 1) return null
        const out = p > 0.42
        return <PaperSlip key={i} x={mix(ROOMS[i]! + 30, 1010, p)} y={206} width={out ? 176 : 96} head={out ? String(i + 1) : '…'} rows={[out ? w.house : PEOPLE[i]!]} tone={out ? orderColor[i]! : color.muted} size={24} />
      })}
      {show('back', 'name') > 0 && toLeo < 1 && <Carton x={toLeo > 0 ? mix(680, ROOMS[1]!, toLeo) : mix(1000, 700, back)} y={356} n={2} size={1.25} />}
      <Bubble x={DOOR} y={196} shift={70} text={w.leo} size={25} opacity={ramp(time, at('back') + 2.2) * show('back', 'name')} />

      {show('stranger', 'forward') > 0 && <Carton x={go('stranger', 3, 1) > 0 ? mix(690, 1020, go('stranger', 3, 1.4)) : mix(1000, 690, go('stranger', 0.4, 1.6))} y={356} size={1.25} n="?" tone="#c9b9b4" />}
      <Bubble x={DOOR} y={206} shift={90} text={w.unknown} size={25} opacity={ramp(time, at('stranger') + 2.2) * show('stranger', 'forward')} />
      <Mark x={690} y={250} ok={false} r={26} opacity={ramp(time, at('stranger') + 2) * show('stranger', 'forward')} />
      {time >= at('forward') && time < at('six') && game > 0 && toMia < 1 && <Carton x={toMia > 0 ? mix(690, ROOMS[2]!, toMia) : mix(1000, 700, game)} y={356} size={1.25} n="3" />}
      {six > 0 && [0, 1, 2].map((i) => {
        const p = (time * 0.32 + i / 3) % 1
        return <Carton key={i} x={mix(1000, ROOMS[i]!, p)} y={356} n={i + 5} size={1.1} tone="#a9d99f" opacity={six * (1 - ramp(p, 0.88, 0.1))} />
      })}
      <Plate x={800} y={60} size={38} text="NAT" opacity={show('name', 'private') + show('recap')} />

      <Board>
        {time < at('write') ? <Asked {...part} />
          : time < at('book') ? <Rewrite {...part} />
          : time < at('name') ? <Lines time={time} from="book" />
          : time < at('ports') || time >= at('recap') ? <Many {...part} />
          : time < at('six') ? <Lines time={time} from="ports" w={w} />
          : <Own {...part} />}
      </Board>
    </>
  )
}

function House({ sign, net }: { sign: string; net: boolean }) {
  return (
    <g>
      <rect width={960} height={368} fill="url(#day)" />
      <path d="M640 330V214H710V176H776V230H840V190H900V150H960V330Z" fill="#a9ccd3" />
      <rect y={FLOOR} width={960} height={30} fill="#94a5a1" />
      <path d="M4 104L270 12L536 104Z" fill="#7d4e29" />
      <rect x={22} y={100} width={496} height={246} fill="#7d4e29" />
      {ROOMS.map((x, i) => (
        <g key={x}>
          <rect x={x - 74} y={112} width={148} height={226} fill={['#fbe7c4', '#dfe9f5', '#e4efdc'][i]} />
          <rect x={x - 74} y={326} width={148} height={12} fill={color.wood} />
        </g>
      ))}
      <Plate x={270} y={72} size={28} text={sign} fill={net ? NET : color.ink} />
    </g>
  )
}

function Notebook({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-32} y={-24} width={64} height={46} rx={4} fill="#2f5d8a" />
      <path d="M-27-19H-2V17H-27ZM2-19H27V17H2Z" fill="#fffdf6" />
      <path d="M-23-10H-7M-23-1H-7M-23 8H-7M7-10H22M7-1H22M7 8H22" stroke={color.muted} strokeWidth={2.5} />
    </g>
  )
}

function Asked({ time, w }: Part) {
  const boxes = ramp(time, at('three') + 1.6)
  return (
    <g>
      {PEOPLE.map((name, i) => (
        <g key={name}>
          <Node x={150} y={404 + i * 50} width={150} height={40} size={26} text={name} fill={orderColor[i]!} ink="#fff" />
          <Arrow from={[236, 404 + i * 50]} to={[378, 454 + (i - 1) * 14]} stroke={color.muted} grow={ramp(time, 1.6 + i * 0.5)} />
        </g>
      ))}
      <Node x={540} y={454} width={300} height={66} size={30} text={w.house} fill={color.ink} ink="#fff" />
      {[0, 1, 2].map((i) => <Carton key={i} x={760 + i * 74} y={478} n="?" size={1.15} opacity={boxes} />)}
    </g>
  )
}

/** The sender on the slip changes: from a name inside to the house and a number. */
function Rewrite({ time, w }: Part) {
  return (
    <g>
      {PEOPLE.map((name, i) => {
        const y = 402 + i * 52
        const on = ramp(time, at('write') + 1.4 + i * 1.3)
        return (
          <g key={name}>
            <Word x={40} y={y + 9} text={w.from} room={120} fill={color.inkSoft} />
            <Node x={246} y={y} width={150} height={42} size={26} text={name} fill={orderColor[i]!} ink="#fff" />
            <Arrow from={[334, y]} to={[414, y]} grow={on} />
            <Node x={590} y={y} width={300} height={42} size={26} text={w.house} opacity={on} />
            <Node x={792} y={y} width={76} height={42} size={28} text={String(i + 1)} fill={orderColor[i]!} ink="#fff" opacity={on} />
          </g>
        )
      })}
    </g>
  )
}

/** The notebook. First with small numbers and names, then as a router keeps it. */
function Lines({ time, from, w }: { time: number; from: 'book' | 'ports'; w?: W }) {
  const real = from === 'ports'
  const extra = time >= at('forward') && time < at('six') ? ramp(time, at('forward') + 1) : 0
  const step = mix(300, 230, extra)
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const own = i === 3
        const on = own ? extra : real ? 1 : ramp(time, at('book') + 0.8 + i * 0.9)
        if (on <= 0) return null
        const who = own ? 2 : i
        const lit = (time >= at('back') && time < at('name') && i === 1) || (own && time >= at('forward') + 2.4)
        return (
          <g key={i} transform={`translate(${mix(180, 135, extra) + i * step} 0)`} opacity={on}>
            <rect x={-102} y={388} width={204} height={132} rx={10} fill="#fffdf6" stroke={lit ? '#d9930d' : '#c9d7e2'} strokeWidth={lit ? 7 : 3} />
            <text y={442} fontSize={real ? 40 : 46} fontWeight={800} textAnchor="middle" fill={own ? color.leaf : NET}>{real ? (own ? '25565' : PORTS[i]) : i + 1}</text>
            <path d="M-84 458H84" stroke="#c9d7e2" strokeWidth={3} />
            <Word x={0} y={494} anchor="middle" text={real ? `192.168.1.${who + 5}` : PEOPLE[who]!} size={real ? 26 : 32} room={190} weight={700} />
            {own && w && <Plate x={0} y={388} size={20} text={w.hand} fill={color.leaf} />}
          </g>
        )
      })}
    </g>
  )
}

function Many({ time, w }: Part) {
  const on = time >= at('recap') ? 1 : ramp(time, at('private') + 1)
  return (
    <g>
      <Word x={170} y={396} anchor="middle" text={w.inside} size={24} room={260} fill={color.inkSoft} />
      <Word x={760} y={418} anchor="middle" text={w.outside} size={24} room={260} fill={color.inkSoft} opacity={on} />
      {[5, 6, 7].map((n, i) => (
        <g key={n}>
          <Node x={170} y={424 + i * 42} width={230} height={36} size={25} mono text={`192.168.1.${n}`} />
          <Arrow from={[294, 424 + i * 42]} to={[414, 466 + (i - 1) * 10]} stroke={color.muted} />
        </g>
      ))}
      <Node x={484} y={466} width={120} height={64} size={32} text="NAT" fill={color.ink} ink={color.cheese} />
      <Arrow from={[552, 466]} to={[624, 466]} grow={on} />
      <Node x={760} y={466} width={256} height={64} size={34} mono text="203.0.113.7" fill={NET} ink="#fff" opacity={on} />
    </g>
  )
}

function Own({ time, w }: Part) {
  return (
    <g>
      {[5, 6, 7].map((n, i) => <Node key={n} x={175 + i * 305} y={432} width={280} height={62} size={32} mono text={`2001:db8::${n}`} fill={color.leaf} ink="#fff" opacity={ramp(time, at('six') + 0.6 + i * 0.5)} />)}
      <Word x={480} y={508} anchor="middle" text={w.own} size={28} room={860} opacity={ramp(time, at('six') + 2.4)} />
    </g>
  )
}
