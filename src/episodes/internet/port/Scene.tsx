import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { Carton, Courier, NET } from '../../../shop/InternetParts'
import { Arrow, Bubble, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const DOORS = [342, 508, 674, 840]
const FLOOR = 330

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const go = (from: string, delay: number, seconds: number) => ease(clamp((time - at(from) - delay) / seconds))
  const net = time >= at('name')
  // The box goes to door 1, then to door 3, and in the next line another one to the empty door 4.
  const listen = time >= at('listen') && !net
  const boxX = listen
    ? mix(mix(110, DOORS[3]! - 6, go('listen', 1, 1.6)), 110, go('listen', 4.6, 1.4))
    : time < at('wrong') ? 110 : time < at('number') ? mix(110, DOORS[0]!, go('wrong', 0.6, 1.2)) : mix(DOORS[0]!, DOORS[2]!, go('number', 3, 1.4))
  const given = time >= at('number') && !listen && go('number', 3, 1.4) >= 1
  const opened = [
    time >= at('wrong') && time < at('number') ? go('wrong', 1.6, 0.4) : 0, 0,
    time >= at('number') && time < at('listen') ? go('number', 4.2, 0.4) : 0, 0,
  ]
  const numbers = net ? ['25', '3000', '443', '5432'] : ['1', '2', '3', '4']
  const names = net ? [w.mail, w.game, w.web, w.data] : [w.hair, w.flowers, w.office, w.empty]
  const lit = [
    time >= at('known') && time < at('reply') ? ramp(time, at('known') + 4.4) : 0,
    show('taken', 'closed'),
    (time >= at('known') && time < at('reply') ? ramp(time, at('known') + 2) : 0) + show('reply', 'taken'), 0,
  ]
  const shut = time >= at('closed') ? [0, 1, 0, 1].map((s, i) => s * ramp(time, at('closed') + 2 + i * 0.4)) : [0, 0, 0, 0]

  return (
    <>
      <Building sign={net ? '203.0.113.7' : w.house} net={net} />
      {DOORS.map((x, i) => (
        <EntranceDoor key={x} x={x} name={names[i]!} number={numbers[i]!} plate={time >= at('number') ? ramp(time, at('number') + 0.6 + i * 0.3, 0.4) : 0}
          tone={['#8a5aa8', '#cf5f8a', color.counter, '#7f8f8b'][i]!} open={opened[i]!} glow={lit[i]!} shut={shut[i]!} dark={i === 3 && !net}>
          {i === 0 && <Person x={0} y={6} look={4} time={time} scale={0.82} mood={-0.8} />}
          {i === 2 && <Person x={0} y={6} look={1} time={time} scale={0.82} mood={1} arms={given ? 'hold' : 'down'} />}
        </EntranceDoor>
      ))}
      {!net && <Courier x={92} y={358} time={time} size={1.1} empty />}
      {!net && !(given && time > at('number') + 5) && (
        <Carton x={boxX} y={time < at('wrong') ? 320 : 356} size={1.15} n={listen ? 4 : time >= at('number') + 1.6 ? 3 : undefined} />
      )}
      <Bubble x={DOORS[0]!} y={192} shift={30} text={w.no} opacity={ramp(time, at('wrong') + 2.4) * show('wrong', 'number')} />
      <Bubble x={DOORS[2]!} y={192} shift={0} text={w.thanks} opacity={ramp(time, at('number') + 5) * show('number', 'listen')} />
      <Bubble x={DOORS[3]!} y={200} shift={-30} text={w.nobody} opacity={ramp(time, at('listen') + 3) * show('listen', 'name')} />
      <Plate x={110} y={52} size={34} text="Port" opacity={show('name', 'known') + show('recap')} />

      <Board>
        {time < at('name') ? <Target {...part} />
          : time < at('known') || time >= at('recap') ? <Pair {...part} />
          : time < at('reply') ? <Known {...part} />
          : time < at('taken') ? <Reply {...part} />
          : time < at('closed') ? <Taken {...part} />
          : <Closed {...part} />}
      </Board>
    </>
  )
}

function Building({ sign, net }: { sign: string; net: boolean }) {
  return (
    <g>
      <rect width={960} height={368} fill="url(#day)" />
      <path d="M0 330V200H70V170H140V216H220V330Z" fill="#a9ccd3" />
      <rect x={236} y={16} width={712} height={314} fill={net ? '#33474b' : '#e7c9a0'} />
      <rect x={228} y={8} width={728} height={16} rx={4} fill={net ? color.ink : '#7d4e29'} />
      {[0, 1, 2, 3].map((i) => net
        ? <g key={i}><path d={`M${292 + i * 166} 100H${392 + i * 166}`} stroke="#55696d" strokeWidth={6} strokeLinecap="round" /></g>
        : <rect key={i} x={308 + i * 166} y={36} width={68} height={46} rx={3} fill="#d8edf0" stroke="#7d4e29" strokeWidth={4} opacity={i === 1 || i === 2 ? 0 : 1} />)}
      <Plate x={592} y={56} size={30} text={sign} fill={net ? NET : color.ink} />
      <rect y={FLOOR} width={960} height={38} fill="#b9c5c2" />
      <path d={`M0 ${FLOOR}H960`} stroke="#94a5a1" strokeWidth={3} />
    </g>
  )
}

function EntranceDoor({ x, name, number, plate, tone, open, glow, shut, dark, children }: {
  x: number; name: string; number: string; plate: number; tone: string; open: number; glow: number; shut: number; dark: boolean; children?: React.ReactNode
}) {
  return (
    <g transform={`translate(${x} ${FLOOR})`}>
      {glow > 0 && <rect x={-72} y={-224} width={144} height={228} rx={10} fill={color.cheese} opacity={glow} />}
      <rect x={-68} y={-216} width={136} height={36} rx={6} fill={tone} />
      <text y={-190} fontSize={fitSize(name, 23, 126)} fontWeight={700} textAnchor="middle" fill="#fff">{name}</text>
      <rect x={-52} y={-170} width={104} height={170} fill={color.woodDark} />
      <rect x={-44} y={-162} width={88} height={162} fill={dark ? '#3c4a48' : '#ffe9b0'} />
      <svg x={-44} y={-162} width={88} height={162} viewBox="-44 -162 88 162">{open > 0 && children}</svg>
      <g transform={`translate(-44 0) scale(${1 - open * 0.84} 1)`}>
        <rect y={-162} width={88} height={162} fill={tone} />
        <rect x={12} y={-150} width={64} height={60} rx={3} fill="#fff" opacity={0.18} />
        <circle cx={76} cy={-70} r={5} fill={color.cheese} />
      </g>
      {plate > 0 && open < 0.5 && <Node x={0} y={-118} width={Math.max(58, number.length * 19 + 18)} height={44} size={30} text={number} fill="#fffdf6" opacity={plate} />}
      {shut > 0 && <g opacity={shut}><path d="M-52-60H52M-52-24H52" stroke={color.ink} strokeWidth={11} strokeLinecap="round" /><Mark x={0} y={-42} ok={false} r={21} /></g>}
    </g>
  )
}

/** What is written on the box. */
function Target({ time, w }: Part) {
  const listen = time >= at('listen')
  const known = ramp(time, at('number') + 1.6)
  return (
    <g>
      <Word x={250} y={414} anchor="middle" text={w.address} room={300} fill={color.inkSoft} />
      <Node x={250} y={462} width={330} height={64} size={30} text={w.house} fill={NET} ink="#fff" />
      <Word x={640} y={414} anchor="middle" text={w.door} room={260} fill={color.inkSoft} />
      <Node x={640} y={462} width={170} height={64} size={36} text={listen ? '4' : known > 0.5 ? '3' : '?'} fill={known > 0.5 ? color.sauce : color.track} ink={known > 0.5 ? '#fff' : color.ink} />
      <Mark x={800} y={462} ok={!listen && known > 0.5} r={24} opacity={listen ? ramp(time, at('listen') + 3) : time >= at('number') ? ramp(time, at('number') + 4.8) : ramp(time, at('wrong') + 2.4)} />
    </g>
  )
}

function Pair({ time, w }: Part) {
  const on = time >= at('recap') ? 1 : ramp(time, at('name') + 2)
  return (
    <g>
      <Node x={330} y={428} width={390} height={74} size={46} mono text="203.0.113.7" fill={NET} ink="#fff" />
      <text className="code" x={546} y={444} fontSize={48} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={on}>:</text>
      <Node x={650} y={428} width={150} height={74} size={46} mono text="443" fill={color.sauce} ink="#fff" opacity={on} />
      <Word x={330} y={506} anchor="middle" text={w.computer} size={27} room={390} />
      <Word x={650} y={506} anchor="middle" text={w.program} size={27} room={260} opacity={on} />
    </g>
  )
}

function Known({ time, w }: Part) {
  return (
    <g>
      {[['443', w.web], ['25', w.mail]].map(([n, text], i) => {
        const y = 420 + i * 72
        return (
          <g key={n} opacity={ramp(time, at('known') + 2 + i * 2.4)}>
            <Node x={270} y={y} width={150} height={56} size={34} mono text={n!} fill={color.sauce} ink="#fff" />
            <Arrow from={[364, y]} to={[446, y]} stroke={color.muted} />
            <Word x={472} y={y + 10} text={text!} size={30} room={440} />
          </g>
        )
      })}
    </g>
  )
}

function Reply({ time, w }: Part) {
  const out = ease(clamp((time - at('reply') - 0.6) / 1.6))
  const back = ease(clamp((time - at('reply') - 3.4) / 1.6))
  const side = (x: number, text: string, n: string, tone: string) => (
    <g>
      <Word x={x} y={410} anchor="middle" text={text} size={27} room={260} />
      <Node x={x} y={462} width={200} height={72} size={40} mono text={n} fill={tone} ink="#fff" />
    </g>
  )
  return (
    <g>
      {side(150, w.browser, '51734', NET)}
      {side(810, w.server, '443', color.sauce)}
      <Arrow from={[268, 440]} to={[694, 440]} grow={out} />
      <Arrow from={[694, 488]} to={[268, 488]} grow={back} stroke={color.leaf} />
      {back > 0 && <Carton x={mix(680, 290, back)} y={510} size={0.95} />}
    </g>
  )
}

function Taken({ time, w }: Part) {
  const second = ease(clamp((time - at('taken') - 2.4) / 1))
  const bad = ramp(time, at('taken') + 3.8)
  return (
    <g>
      <Node x={480} y={456} width={170} height={84} size={44} mono text="3000" fill={color.sauce} ink="#fff" />
      <Node x={170} y={456} width={210} height={60} size={27} text={w.first} fill={color.leaf} ink="#fff" />
      <Arrow from={[286, 456]} to={[380, 456]} grow={ramp(time, at('taken') + 0.6)} />
      <Node x={790} y={456} width={210} height={60} size={27} text={w.second} fill={bad > 0.5 ? '#fbe3de' : color.track} stroke={bad > 0.5 ? color.sauce : 'none'} />
      <Arrow from={[674, 456]} to={[582, 456]} grow={second} stroke={bad > 0.5 ? color.sauce : color.ink} />
      <Mark x={628} y={456} ok={false} opacity={bad} />
      <Word x={790} y={516} anchor="middle" text={w.error} size={25} room={280} fill={color.sauce} opacity={bad} />
      <Mark x={333} y={420} ok opacity={ramp(time, at('taken') + 1.2)} />
    </g>
  )
}

function Closed({ time, w }: Part) {
  return (
    <g>
      {['25', '3000', '443', '5432'].map((n, i) => {
        const shut = i % 2 ? ramp(time, at('closed') + 2 + i * 0.4) > 0.5 : false
        const x = 135 + i * 230
        return (
          <g key={n}>
            <Node x={x} y={430} width={180} height={66} size={38} mono text={n} fill={shut ? color.track : color.sauce} ink={shut ? color.inkSoft : '#fff'} />
            <Word x={x} y={500} anchor="middle" text={shut ? w.shut : w.open} size={26} room={200} fill={shut ? color.leaf : color.ink} />
          </g>
        )
      })}
    </g>
  )
}
