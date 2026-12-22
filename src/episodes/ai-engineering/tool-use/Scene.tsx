import type { ReactNode } from 'react'
import type { Lang } from '../../../engine/language'
import { during, ease, follow, mix, ramp } from '../../../engine/timeline'
import { Safe } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Gadget, Mushroom, StockBox, Storeroom, Table } from '../../../shop/Library'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { NotePaper, Robot } from '../../../shop/Robot'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { handle, storeroom } from './tools'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const MIA = 3
const [MIA_X, ROBOT_X, STORE_X] = [84, 292, 832] as const
const BOXES = storeroom.mushrooms!

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      <PlainWall tint="#bcd7ea" />
      {time < at('list') ? <Blind {...part} />
        : time < at('slip') ? <List {...part} />
        : time < at('loop') ? <Errand {...part} />
        : time < at('decide') ? <Round {...part} />
        : time < at('risky') ? <Refused {...part} />
        : time < at('recap') ? <Ask {...part} />
        : <Errand {...part} />}
      <Plate x={560} y={42} size={34} text="Tool use" opacity={show('name', 'loop') + show('recap')} />
      <Board>
        {time < at('list') ? <Can {...part} />
          : time < at('slip') ? <Tools {...part} />
          : time < at('loop') ? <Relay {...part} />
          : time < at('decide') ? <Loop {...part} />
          : time < at('risky') ? <Gate {...part} />
          : time < at('recap') ? <Risk {...part} />
          : <Relay {...part} />}
      </Board>
      <Cut time={time} at={[at('list'), at('slip'), at('name'), at('loop'), at('decide'), at('risky'), at('recap')]} />
    </>
  )
}

const Stock = () => (
  <g>
    {Array.from({ length: BOXES }, (_, i) => <StockBox key={i} x={-58 + i * 58} y={-96} size={0.86} />)}
    {[-40, 26].map((x) => <StockBox key={x} x={x} y={-2} size={1.05}><circle cx={-8} cy={-16} r={6} fill="#4b5a24" /><circle cx={8} cy={-16} r={6} fill="#4b5a24" /></StockBox>)}
  </g>
)

/** A wall clock that the robot cannot see. */
function WallClock({ x, y, time }: { x: number; y: number; time: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={2} cy={4} r={44} fill="#0d231e" opacity={0.18} />
      <circle r={44} fill={color.ink} />
      <circle r={36} fill="#fffdf6" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0-31V-26" stroke={color.inkSoft} strokeWidth={3} transform={`rotate(${i * 30})`} />)}
      <path d="M0 0V-18" stroke={color.ink} strokeWidth={6} strokeLinecap="round" transform="rotate(225)" />
      <path d="M0 0V-26" stroke={color.ink} strokeWidth={4} strokeLinecap="round" transform="rotate(180)" />
      <path d="M0 6V-28" stroke={color.sauce} strokeWidth={2.5} strokeLinecap="round" transform={`rotate(${Math.floor(time) * 6})`} />
    </g>
  )
}

function Blind({ time, w }: Part) {
  const start = at('blind')
  const blind = ramp(time, start + 0.6)
  const looks = time > start && time < start + 5.2
  return (
    <g>
      <Storeroom x={STORE_X} sign={w.store}><Stock /></Storeroom>
      <WallClock x={590} y={110} time={time} />
      {blind > 0 && (
        <g stroke={color.sauce} strokeWidth={5} strokeDasharray="10 9" fill="none" opacity={blind} strokeLinecap="round">
          <path d={`M350 216L${mix(350, 520, blind)} ${mix(216, 140, blind)}`} />
          <path d={`M356 240L${mix(356, 700, ramp(time, start + 1.2))} 240`} />
        </g>
      )}
      <Mark x={526} y={138} ok={false} r={21} opacity={ramp(time, start + 3.6)} />
      <Mark x={704} y={240} ok={false} r={21} opacity={ramp(time, start + 2)} />
      <Person x={MIA_X} y={364} look={MIA} time={time} mood={time > start + 5.4 ? -0.5 : 0.4} arms={time < 2.4 ? 'wave' : 'down'} />
      <Robot x={ROBOT_X} y={364} time={time} look={looks ? 0.9 : -0.6} mood={blind > 0.5 ? 0 : 1} arms={time > start + 5.2 ? 'shrug' : time > 3.4 && time < start ? 'wave' : 'down'} />
      <Bubble x={MIA_X} y={182} shift={16} text={w.ask} opacity={during(script, time, 'open', 'list')} />
      <Bubble x={ROBOT_X} y={126} shift={16} text={w.hello} opacity={Math.min(ramp(time, 3.2), 1 - ramp(time, start - 0.2, 0.4))} />
      <Bubble x={ROBOT_X} y={126} shift={6} text={w.guess} opacity={ramp(time, start + 5.2)} />
    </g>
  )
}

function ToolIcon({ kind, x, y, time }: { kind: 'stock' | 'clock' | 'courier'; x: number; y: number; time: number }) {
  if (kind === 'stock') return <StockBox x={x} y={y} size={0.95} />
  return <Gadget kind={kind === 'clock' ? 'clock' : 'phone'} x={x} y={y} time={time} size={kind === 'clock' ? 0.58 : 0.72} />
}

function List({ time, w }: Part) {
  const start = at('list')
  const tools = [['stock', w.stock], ['clock', w.clock], ['courier', w.courier]] as const
  return (
    <g>
      <Person x={MIA_X} y={364} look={MIA} time={time} mood={0.3} />
      <Robot x={ROBOT_X} y={364} time={time} look={0.8} mood={0.9} arms={time > start + 4.5 ? 'wave' : 'down'} />
      <g transform={`translate(0 ${(1 - ramp(time, start + 0.3)) * -330})`}>
        <path d="M480 0V24M720 0V24" stroke={color.woodDark} strokeWidth={5} />
        <rect x={424} y={26} width={356} height={296} rx={7} fill="#0d231e" opacity={0.16} />
        <rect x={420} y={20} width={356} height={296} rx={7} fill="#fffdf6" />
        <rect x={420} y={20} width={356} height={46} rx={7} fill={color.counter} />
        <text x={598} y={52} fontSize={26} fontWeight={700} textAnchor="middle" fill="#fff">{w.tools}</text>
        {tools.map(([kind, text], i) => {
          const shown = ramp(time, start + 1.8 + i * 1.5)
          return (
            <g key={kind} opacity={shown} transform={`translate(${(1 - shown) * 20} 0)`}>
              {i > 0 && <path d={`M440 ${72 + i * 82}H756`} stroke="#d5e2de" strokeWidth={3} />}
              <ToolIcon kind={kind} x={474} y={138 + i * 82} time={time} />
              <text x={528} y={124 + i * 82} fontSize={28} fontWeight={700} fill={color.ink}>{text}</text>
            </g>
          )
        })}
      </g>
      <Person x={870} y={364} look={WAITER} time={time} facing={-1} mood={0.8} arms="point" />
    </g>
  )
}

interface Moments { write: number; hand: number; walk: number; open: number; back: number; say: number }
const story: Moments = { write: at('slip') + 0.6, hand: at('run') + 0.2, walk: at('run') + 1.2, open: at('run') + 2.6, back: at('answer') - 0.7, say: at('answer') + 2.6 }
const quick = (start: number): Moments => ({ write: start + 0.3, hand: start + 1.4, walk: start + 2, open: start + 3, back: start + 4.6, say: start + 6.1 })
const momentsAt = (time: number) => (time >= at('recap') ? quick(at('recap') - 0.6) : time >= at('name') ? quick(at('name') + 0.4) : story)

/** The robot writes, the helper goes, the result comes back. */
function Errand({ time, w }: Part) {
  const m = momentsAt(time)
  const x = follow([[m.walk, 470], [m.walk + 1.2, 668], [m.back, 668], [m.back + 1.2, 470]], time, ease)
  const walking = (time > m.walk && time < m.walk + 1.2) || (time > m.back && time < m.back + 1.2)
  const open = ramp(time, m.open, 0.7) * (1 - ramp(time, m.back, 0.6))
  const given = ramp(time, m.hand, 0.7)
  const returned = ramp(time, m.back + 1.3, 0.7)
  const counted = Math.min(BOXES, Math.floor((time - m.open - 0.5) / (m === story ? 0.5 : 0.3)))
  const known = time > Math.min(m.open + 2.2, m.back)
  const said = ramp(time, m.say)
  return (
    <g>
      <Storeroom x={STORE_X} open={open} sign={w.store}><Stock /></Storeroom>
      {open > 0.7 && Array.from({ length: Math.max(0, counted) }, (_, i) => (
        <g key={i} transform={`translate(${STORE_X - 58 + i * 58} ${346 - 156})`}>
          <circle r={16} fill={color.leaf} />
          <text y={8} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
        </g>
      ))}
      <Person x={MIA_X} y={364} look={MIA} time={time} mood={0.2 + said * 0.8} arms={said > 0.8 ? 'wave' : 'down'} />
      <Robot x={ROBOT_X} y={364} time={time} look={said > 0.5 ? -0.7 : 0.7} mood={0.8} arms={time < m.hand && time > m.write ? 'hold' : returned > 0.5 && said < 0.5 ? 'hold' : 'down'} />
      <Person x={x} y={364} look={WAITER} time={time} facing={time > m.back || time < m.walk ? -1 : 1} walking={walking} mood={0.7} arms={given > 0.5 && returned < 0.5 ? 'hold' : 'down'} />
      {time > m.write && (
        <NotePaper
          x={returned > 0 ? mix(x, 336, returned) : mix(336, x, given)} y={266 - Math.sin((returned > 0 ? returned : given) * Math.PI) * 40}
          width={130} height={72} size={21} tone={known ? color.leaf : color.sauce}
          text={known ? `${w.result}:\n${w.boxes}` : `${w.stock}:\n${w.mushrooms}`} opacity={ramp(time, m.write)}
        />
      )}
      <Bubble x={MIA_X} y={182} shift={16} text={w.ask} opacity={1 - ramp(time, m.back + 1)} />
      <Bubble x={ROBOT_X} y={126} shift={0} text={w.yes} opacity={said} />
    </g>
  )
}

/** Two slips after each other: first the stock, then the clock. */
function Round({ time, w }: Part) {
  const start = at('loop')
  const trips = [
    { go: start + 0.6, send: w.stock, result: w.boxes },
    { go: start + 3.6, send: w.clock, result: w.time },
  ]
  const trip = time < trips[1]!.go ? trips[0]! : trips[1]!
  const there = ramp(time, trip.go, 1)
  const back = ramp(time, trip.go + 1.7, 1)
  const done = ramp(time, start + 6.4)
  const angle = back > 0 ? back : there
  return (
    <g>
      <Table x={560} width={340} />
      <StockBox x={640} y={COUNTER_Y - 6} size={1.3} />
      <Gadget kind="clock" x={812} y={COUNTER_Y - 6} time={time} size={0.95} />
      <Robot x={190} y={364} size={1.1} time={time} look={0.7} mood={0.6 + done * 0.4} arms={done > 0.5 ? 'wave' : 'work'} />
      <Person x={480} y={364} look={WAITER} time={time} facing={back > 0 ? -1 : 1} mood={0.7} arms={there === 1 && back === 0 ? 'point' : 'hold'} />
      <path d="M262 150Q340 76 424 150" stroke={color.muted} strokeWidth={4} strokeDasharray="9 8" fill="none" />
      <path d="M424 274Q340 336 262 274" stroke={color.muted} strokeWidth={4} strokeDasharray="9 8" fill="none" />
      {done < 1 && time > trip.go && (
        <NotePaper x={back > 0 ? mix(424, 262, angle) : mix(262, 424, angle)} y={back > 0 ? 216 + Math.sin(angle * Math.PI) * 32 : 130 - Math.sin(angle * Math.PI) * 44}
          width={138} height={54} size={22} tone={back > 0 ? color.leaf : color.sauce} text={back > 0 ? trip.result : trip.send} opacity={1 - ramp(back, 0.9, 0.1)} />
      )}
      <Bubble x={190} y={108} text={`${w.answer}!`} opacity={done} />
    </g>
  )
}

function Refused({ time, w }: Part) {
  const start = at('decide')
  const slip = { tool: 'open safe', input: '' }
  const refused = handle(slip).kind === 'refused' ? ramp(time, start + 5.8) : 0
  const given = ramp(time, start + 3.2, 0.9)
  return (
    <g>
      <Safe x={840} y={346} />
      <Robot x={230} y={364} time={time} look={0.7} mood={refused > 0.5 ? 0 : 0.6} arms={given < 0.5 ? 'hold' : 'down'} />
      <Person x={600} y={364} look={WAITER} time={time} facing={-1} mood={refused > 0.5 ? -0.2 : 0.5} arms={given > 0.5 ? 'hold' : 'down'} />
      <NotePaper x={mix(272, 600, given)} y={264 - Math.sin(given * Math.PI) * 60} width={142} height={66} size={23} text={w.safe} lines={1} opacity={ramp(time, start + 1.2)} />
      <Mark x={672} y={264} ok={false} r={25} opacity={refused} />
      <Bubble x={600} y={182} text={w.no} size={27} opacity={refused} />
    </g>
  )
}

function Ask({ time, w }: Part) {
  const start = at('risky')
  const asked = ramp(time, start + 2.6)
  const yes = ramp(time, start + 5.4)
  const calling = handle({ tool: 'courier', input: 'pizza' }, yes > 0.5).kind === 'result'
  return (
    <g>
      <Table x={620} width={150} />
      <Gadget kind="phone" x={694} y={COUNTER_Y - 6} time={calling ? time : 0} size={1.2} />
      {calling && [0, 1, 2].map((i) => <path key={i} d={`M${752 + i * 16} ${196 - i * 8}Q${766 + i * 16} 216 ${752 + i * 16} ${236 + i * 8}`} stroke={color.leaf} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.4 + 0.6 * Math.max(0, Math.sin(time * 8 - i))} />)}
      <Robot x={140} y={364} time={time} look={0.7} mood={0.6} />
      <Person x={mix(560, 548, asked)} y={364} look={WAITER} time={time} facing={yes > 0.5 ? 1 : -1} mood={0.6} arms={yes > 0.5 ? 'point' : 'hold'} />
      {yes < 0.5 && <NotePaper x={548} y={266} width={132} height={62} size={21} text={w.courier} lines={1} />}
      <Person x={356} y={364} look={OWNER} time={time} facing={1} mood={yes > 0.5 ? 1 : 0.1} arms={yes > 0.5 ? 'wave' : 'down'} />
      <Bubble x={548} y={182} shift={20} text={w.may} opacity={Math.min(asked, 1 - ramp(time, start + 5, 0.3))} />
      <Bubble x={356} y={140} shift={0} text={w.go} opacity={yes} />
    </g>
  )
}

function Can({ time, w }: Part) {
  const blind = at('blind')
  const rows = [
    { text: w.talk, ok: true, when: 3.2 }, { text: w.stock, ok: false, when: blind + 1.6 }, { text: w.clock, ok: false, when: blind + 3.4 },
  ]
  return (
    <g>
      {rows.map((row, i) => (
        <g key={row.text}>
          <Node x={170 + i * 310} y={452} width={256} height={86} size={31} text={row.text} fill={ramp(time, row.when) > 0.5 ? (row.ok ? '#dff1e7' : '#ffd9cf') : color.track} />
          <Mark x={290 + i * 310} y={414} ok={row.ok} r={21} opacity={ramp(time, row.when)} />
        </g>
      ))}
    </g>
  )
}

function Tools({ time, w }: Part) {
  const start = at('list')
  return (
    <g>
      <Node x={130} y={452} width={190} height={84} size={32} text={w.model} fill={color.counter} ink="#fff" />
      <Arrow from={[236, 452]} to={[304, 452]} grow={ramp(time, start + 1)} width={6} />
      <rect x={318} y={390} width={620} height={124} rx={12} fill={color.track} />
      {[w.stock, w.clock, w.courier].map((text, i) => <Node key={text} x={424 + i * 204} y={452} width={190} height={78} size={26} text={text} fill="#fff" stroke={color.ink} opacity={ramp(time, start + 1.8 + i * 1.5)} />)}
    </g>
  )
}

/** Model, program and tool: the slip goes right, the result comes back. */
function Relay({ time, w }: Part) {
  const named = time >= at('name')
  const recap = time >= at('recap')
  const m = momentsAt(time)
  const lit = (from: number, to: number) => time >= from && time < to
  const box = (x: number, text: string, on: boolean, fill: string, under?: ReactNode) => (
    <g>
      {on && <rect x={x - 118} y={403} width={236} height={98} rx={13} fill={color.cheese} />}
      <Node x={x} y={452} width={216} height={78} size={29} text={text} fill={fill} ink="#fff" />
      {under}
    </g>
  )
  const label = (x: number, text: string, when: number) => (
    <text x={x} y={526} fontSize={fitSize(text, 26, 216)} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, when)}>{text}</text>
  )
  return (
    <g>
      {box(140, w.model, lit(m.write, m.hand) || time >= m.back + 1.6, color.counter, named && label(140, w.asks, m.write))}
      {box(480, w.program, lit(m.hand + 0.4, m.open), color.sauce, named && label(480, recap ? w.both : w.does, m.hand + 0.4))}
      {box(820, w.store, lit(m.open, m.back), '#7d4e29')}
      <Arrow from={[258, 432]} to={[360, 432]} grow={ramp(time, m.hand)} width={6} stroke={color.sauce} />
      <Arrow from={[598, 432]} to={[700, 432]} grow={ramp(time, m.walk + 0.4)} width={6} stroke={color.sauce} />
      <Arrow from={[700, 474]} to={[598, 474]} grow={ramp(time, m.back)} width={6} stroke={color.leaf} />
      <Arrow from={[360, 474]} to={[258, 474]} grow={ramp(time, m.back + 1.2)} width={6} stroke={color.leaf} />
      <g opacity={ramp(time, m.hand)}><text x={310} y={413} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.slip}</text></g>
      <g opacity={ramp(time, m.back)}><text x={650} y={510} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.leaf}>{w.result}</text></g>
      <g opacity={ramp(time, m.back)} transform="translate(908 420)"><circle r={22} fill="#fffdf6" stroke={color.ink} strokeWidth={3} /><Mushroom y={13} /></g>
    </g>
  )
}

function Loop({ time, w }: Part) {
  const start = at('loop')
  const steps = [
    { text: w.stock, fill: '#ffd9cf', when: 0.6 }, { text: w.boxes, fill: '#dff1e7', when: 2.4 },
    { text: w.clock, fill: '#ffd9cf', when: 3.6 }, { text: w.time, fill: '#dff1e7', when: 5.4 },
    { text: w.answer, fill: color.cheese, when: 6.4 },
  ]
  return (
    <g>
      {steps.map((step, i) => {
        const x = 104 + i * 188
        return (
          <g key={i} opacity={ramp(time, start + step.when, 0.4)}>
            <Node x={x} y={460} width={150} height={72} size={25} text={step.text} fill={step.fill} />
            {i < 4 && <text x={x} y={412} fontSize={23} fontWeight={700} textAnchor="middle" fill={i % 2 ? color.leaf : color.sauce}>{i % 2 ? w.result : w.slip} {Math.floor(i / 2) + 1}</text>}
            {i > 0 && <Arrow from={[x - 110, 460]} to={[x - 82, 460]} width={5} />}
          </g>
        )
      })}
    </g>
  )
}

function Gate({ time, w }: Part) {
  const start = at('decide')
  return (
    <g>
      <Node x={150} y={452} width={210} height={80} size={28} text={w.safe} fill="#fff" stroke={color.ink} opacity={ramp(time, start + 1.2)} />
      <Arrow from={[268, 452]} to={[366, 452]} grow={ramp(time, start + 3.2)} width={6} stroke={color.sauce} />
      <Node x={490} y={452} width={226} height={92} size={29} text={w.program} fill={color.sauce} ink="#fff" />
      <path d="M612 452H700" stroke={color.muted} strokeWidth={6} strokeDasharray="10 10" strokeLinecap="round" />
      <Mark x={656} y={452} ok={false} r={26} opacity={ramp(time, start + 5.8)} />
      <g opacity={0.5}><Node x={812} y={452} width={210} height={80} size={28} text={w.act} dashed stroke={color.muted} fill="#fff" /></g>
    </g>
  )
}

function Risk({ time, w }: Part) {
  const start = at('risky')
  return (
    <g>
      {[w.stock, w.courier].map((text, i) => {
        const y = 420 + i * 68
        const base = start + (i ? 1.6 : 0.4)
        return (
          <g key={text}>
            <Node x={130} y={y} width={204} height={54} size={26} text={text} fill="#fff" stroke={color.ink} opacity={ramp(time, base)} />
            <text x={252} y={y + 9} fontSize={25} fontWeight={650} fill={i ? color.sauce : color.leaf} opacity={ramp(time, base + 0.4)}>{i ? w.risky : w.free}</text>
            {i === 0
              ? <Arrow from={[476, y]} to={[740, y]} grow={ramp(time, base + 0.8)} width={6} />
              : (
                <g>
                  <Arrow from={[440, y]} to={[484, y]} grow={ramp(time, start + 2.8)} width={6} />
                  <Node x={580} y={y} width={164} height={54} size={27} text={w.person} fill={color.cheese} opacity={ramp(time, start + 3)} />
                  <Arrow from={[672, y]} to={[740, y]} grow={ramp(time, start + 5.6)} width={6} />
                </g>
              )}
            <Node x={816} y={y} width={136} height={54} size={27} text={w.act} fill={color.leaf} ink="#fff" opacity={ramp(time, i ? start + 6 : base + 1.4)} />
          </g>
        )
      })}
    </g>
  )
}
