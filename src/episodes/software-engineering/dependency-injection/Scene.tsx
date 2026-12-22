import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { CartOven, type OvenKind } from '../../../shop/Drawers'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { built: 'I built it\nmyself!', stuck: 'It is stuck\nto me!', need: 'I need\nan oven.', ding: 'Ding!\nReady!', raw: 'Still\nraw…', yum: 'Now that is\na pizza!', cook: 'cook', brick: 'brick oven', electric: 'electric oven', toy: 'toy oven', fire: 'camp fire', any: 'an oven?', pay: 'payments', bank: 'real bank', fake: 'fake bank', start: 'start', oven: 'oven', bankShort: 'bank', mail: 'mail', news: 'news', practice: 'fast and safe', truth: 'the real taste' },
  tr: { built: 'Kendim\nördüm!', stuck: 'Bu bana\nyapışık!', need: 'Fırın\nlazım.', ding: 'Çın!\nHazır!', raw: 'Hâlâ\nçiğ…', yum: 'İşte pizza\ndediğin bu!', cook: 'aşçı', brick: 'tuğla fırın', electric: 'elektrikli fırın', toy: 'oyuncak fırın', fire: 'kamp ateşi', any: 'fırın?', pay: 'ödeme', bank: 'gerçek banka', fake: 'sahte banka', start: 'başlangıç', oven: 'fırın', bankShort: 'banka', mail: 'posta', news: 'haber', practice: 'hızlı ve güvenli', truth: 'gerçek tat' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const [COOK, SLOT, OUTSIDE, FLOOR] = [190, 500, 1120, 362] as const
const ROLL = 1.4

/** Every oven that gets a turn. `since` is for ovens that are already there after a cut. */
interface Visit { kind: OvenKind; from: number; to: number; stop?: number; since?: number }
const visits: Visit[] = [
  { kind: 'electric', from: at('stuck') + 0.4, to: at('hand'), stop: 742 },
  { kind: 'brick', from: at('hand') + 3, to: at('swap') + 0.3 },
  { kind: 'electric', from: at('swap') + 2, to: at('toy') + 0.2 },
  { kind: 'toy', from: at('toy') + 1.8, to: at('who') },
  { kind: 'electric', from: at('who') - 9, since: at('who'), to: at('shape') },
  { kind: 'fire', from: at('shape') + 0.2, to: at('shape') + 3.6, stop: 560 },
  { kind: 'electric', from: at('shape') + 5.2, to: at('real') },
  { kind: 'toy', from: at('real') - 9, since: at('real'), to: at('real') + 2.8 },
  { kind: 'electric', from: at('real') + 4.4, to: script.duration + 9 },
]
/** Scenes that start fresh hide everything that began before them. */
const cuts = [at('hand'), at('who'), at('shape'), at('real')]

function visitAt(time: number) {
  const visit = visits.findLast((v) => time >= (v.since ?? v.from) && time < v.to + ROLL)
  if (!visit) return undefined
  const jumped = cuts.includes(visit.to) && time >= visit.to
  if (jumped) return undefined
  const come = ramp(time, visit.from, ROLL)
  const leave = cuts.includes(visit.to) ? 0 : ramp(time, visit.to, ROLL)
  const stop = visit.stop ?? SLOT
  return { ...visit, x: mix(OUTSIDE, stop, come) + (OUTSIDE - stop) * leave, home: come >= 1 && leave <= 0, moving: come < 1 || leave > 0, leaving: leave > 0 }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const visit = visitAt(time)
  const builtIn = time < at('hand')
  const fits = visit?.home && visit.stop === undefined
  const wrong = visit?.kind === 'fire' && visit.home ? ramp(time, visit.from + ROLL + 0.4) : 0
  const sinceHome = visit ? time - visit.from - ROLL : 0
  const toyTest = visit?.kind === 'toy' && time < at('who')
  const baked = visit?.kind === 'toy' ? 0.05 : clamp((sinceHome - 0.4) / 2.4)
  const built = clamp((time - 0.8) / 4.6)
  const mood = builtIn ? (time > at('stuck') + 2.4 ? -0.8 : 0.9) : wrong > 0 ? -0.8 : fits ? (visit.kind === 'toy' && time >= at('real') ? -0.4 : 1) : 0.2

  return (
    <>
      <PlainWall tint="#e6cf9a" />
      <Cook x={COOK} time={time} pose={builtIn && built < 1 ? 'making' : fits ? 'making' : 'standing'} mood={mood} look={1} />
      <Bench x={60} width={builtIn ? 330 : 290} />
      {!fits && !(builtIn && built < 1) && <Pizza x={COOK} y={250} order={0} size={40} made={1} />}
      {builtIn ? <BuiltIn time={time} built={built} /> : (
        <rect x={SLOT - 118} y={138} width={236} height={222} rx={12} fill="#fff" fillOpacity={0.25} stroke={color.ink} strokeOpacity={visit?.home ? 0.15 : 0.6} strokeWidth={4} strokeDasharray="12 9" />
      )}
      {visit && (
        <>
          <CartOven kind={visit.kind} x={visit.x} y={FLOOR} time={time}>
            {fits && sinceHome > 0.3 && <Pizza x={0} y={0} order={0} size={38} baked={baked} />}
          </CartOven>
          <Person x={visit.x + 154} y={364} look={OWNER} time={time} facing={visit.leaving ? 1 : -1} walking={visit.moving} mood={wrong > 0 || (builtIn && time > at('stuck') + 3) ? -0.5 : 0.8} arms={visit.leaving ? 'down' : 'point'} />
        </>
      )}
      <Mark x={visit?.kind === 'fire' ? visit.x : 632} y={visit?.kind === 'fire' ? 158 : 96} ok={false} r={28} opacity={builtIn ? ramp(time, at('stuck') + 3) * show('stuck', 'hand') : wrong} />
      <Mark x={SLOT + 92} y={132} ok r={22} opacity={fits && !(visit.kind === 'toy' && time >= at('real')) ? ramp(sinceHome, 0.5, 0.4) : 0} />

      <Bubble x={COOK} y={96} shift={-46} size={22} text={w.built} opacity={ramp(time, at('open') + 5) * show('open', 'stuck')} />
      <Bubble x={COOK} y={96} shift={-46} size={22} text={w.stuck} opacity={ramp(time, at('stuck') + 2.6) * show('stuck', 'hand')} />
      <Bubble x={COOK} y={96} shift={-46} size={22} text={w.need} opacity={ramp(time, at('hand') + 0.6) * (1 - ramp(time, at('hand') + 5, 0.4)) * (time >= at('hand') ? 1 : 0)} />
      <Bubble x={COOK} y={96} shift={-46} size={22} text={w.ding} opacity={toyTest ? ramp(sinceHome, 0.6, 0.3) * show('toy', 'name') : 0} />
      <Bubble x={COOK} y={96} shift={-46} size={22} text={w.raw} opacity={ramp(time, at('real') + 0.7) * (1 - ramp(time, at('real') + 2.8, 0.4)) * (time >= at('real') ? 1 : 0)} />
      <Bubble x={COOK} y={96} shift={-46} size={22} text={w.yum} opacity={ramp(time, at('real') + 6.9, 0.4) * show('real', 'recap')} />
      <Plate x={620} y={40} size={34} text="Dependency injection" opacity={show('name', 'test') + show('recap')} />
      <Plate x={620} y={40} size={34} text="Interface" fill={color.leaf} opacity={ramp(time, at('shape') + 4) * show('shape', 'real')} />

      <Board>
        {time >= at('test') && time < at('who') ? <FakeBank time={time} w={w} />
          : time >= at('who') && time < at('shape') ? <HandOut time={time} w={w} />
          : time >= at('real') && time < at('recap') ? <TwoChecks time={time} w={w} />
          : builtIn ? <Fused time={time} w={w} built={built} electric={visit ? visit.x : OUTSIDE} />
          : <Plug time={time} w={w} visit={visit} />}
      </Board>
      <Cut time={time} at={[at('hand'), at('test'), at('who'), at('shape'), at('real'), at('recap')]} />
    </>
  )
}

/** The oven grows out of the counter, brick by brick. */
function BuiltIn({ time, built }: { time: number; built: number }) {
  const rows = 7
  const laid = built * rows * 5
  if (built >= 1) {
    return (
      <g>
        <path d="M372 262H420V362H372Z" fill="url(#brick)" />
        <path d="M372 262H420V362H372Z" fill="url(#bricks)" />
        <CartOven kind="brick" x={SLOT} y={FLOOR} time={time} cart={false} />
      </g>
    )
  }
  return (
    <g>
      {Array.from({ length: Math.ceil(laid) }, (_, i) => {
        const row = Math.floor(i / 5)
        const land = clamp(laid - i)
        return (
          <rect key={i} x={384 + (i % 5) * 43 + (row % 2) * 8} y={FLOOR - 24 - row * 24 - (1 - ease(land)) * 46} width={40} height={21} rx={3}
            fill={i % 3 ? color.brick : '#d2614b'} stroke="#8d3324" strokeWidth={2} opacity={land} />
        )
      })}
    </g>
  )
}

const JOINT = 420
const TOP = 416
const HEIGHT = 80

/** The left piece has a notch, the right piece has a matching tip. */
function Left({ text, fill = color.counter }: { text: string; fill?: string }) {
  return (
    <g>
      <path d={`M150 ${TOP}H${JOINT}V${TOP + 20}L${JOINT - 26} ${TOP + 40}L${JOINT} ${TOP + 60}V${TOP + HEIGHT}H150Z`} fill={fill} stroke={fill} strokeWidth={6} strokeLinejoin="round" />
      <text x={272} y={TOP + 50} fontSize={29} fontWeight={700} textAnchor="middle" fill="#fff">{text}</text>
    </g>
  )
}

function Right({ x, text, fill = color.cheese, ink = color.ink, square = false, dashed = false, opacity = 1 }: { x: number; text: string; fill?: string; ink?: string; square?: boolean; dashed?: boolean; opacity?: number }) {
  const tip = square ? `V${TOP + 62}H-34V${TOP + 18}H0Z` : `V${TOP + 60}L-26 ${TOP + 40}L0 ${TOP + 20}Z`
  return (
    <g transform={`translate(${x} 0)`} opacity={opacity}>
      <path d={`M0 ${TOP}H264V${TOP + HEIGHT}H0${tip}`} fill={fill} stroke={dashed ? color.muted : fill} strokeWidth={dashed ? 4 : 6} strokeDasharray={dashed ? '9 7' : undefined} strokeLinejoin="round" />
      <text x={132} y={TOP + 50} fontSize={29} fontWeight={700} textAnchor="middle" fill={ink}>{text}</text>
    </g>
  )
}

const looks: Record<OvenKind, { fill: string; ink: string }> = {
  brick: { fill: color.brick, ink: '#fff' },
  electric: { fill: '#c3d3d2', ink: color.ink },
  toy: { fill: '#e6c28d', ink: color.ink },
  fire: { fill: color.fire, ink: color.ink },
}

function Fused({ time, w, built, electric }: { time: number; w: Words; built: number; electric: number }) {
  const bump = ramp(time, at('stuck') + 2.6)
  return (
    <g>
      <rect x={80} y={TOP} width={446} height={HEIGHT} rx={5} fill={color.counter} />
      <g opacity={built}>
        <path d={`M290 ${TOP}H521Q526 ${TOP} 526 ${TOP + 5}V${TOP + 75}Q526 ${TOP + HEIGHT} 521 ${TOP + HEIGHT}H290Z`} fill={color.brick} />
        <path d={`M290 ${TOP}V${TOP + HEIGHT}`} stroke="#fff" strokeWidth={4} strokeDasharray="3 9" strokeLinecap="round" />
        <text x={408} y={TOP + 50} fontSize={29} fontWeight={700} textAnchor="middle" fill="#fff">{w.brick}</text>
      </g>
      <text x={186} y={TOP + 50} fontSize={29} fontWeight={700} textAnchor="middle" fill="#fff">{w.cook}</text>
      {time > at('stuck') && <Right x={606 + (electric - 742)} text={w.electric} {...looks.electric} />}
      <Mark x={564} y={TOP + 40} ok={false} r={20} opacity={bump} />
    </g>
  )
}

function Plug({ time, w, visit }: { time: number; w: Words; visit: ReturnType<typeof visitAt> }) {
  const wrong = visit?.kind === 'fire'
  const x = visit ? (wrong ? JOINT + 46 : JOINT) + 6 + (visit.x - (visit.stop ?? SLOT)) * 0.9 : 0
  const naming = time >= at('name') && time < at('test')
  return (
    <g>
      <Left text={w.cook} />
      {!visit?.home && <Right x={JOINT + 6} text={visit && x < JOINT + 290 ? '' : w.any} fill="#fbfdfc" ink={color.inkSoft} dashed />}
      {visit && <Right x={x} text={w[visit.kind]} square={wrong} {...looks[visit.kind]} />}
      {visit && visit.home && <Mark x={wrong ? JOINT + 6 : 726} y={wrong ? TOP - 14 : TOP + 40} ok={!wrong} r={20} opacity={ramp(time, visit.from + ROLL + 0.4)} />}
      {naming && (
        <g>
          <text x={JOINT + 138} y={TOP + 112} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('name') + 2.6)}>dependency</text>
          <g opacity={ramp(time, at('name') + 5.4)}>
            <Arrow from={[912, TOP - 20]} to={[JOINT + 6, TOP - 20]} stroke={color.sauce} grow={ramp(time, at('name') + 5.4, 0.8)} />
            <text x={850} y={TOP + 14} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.sauce}>injection</text>
          </g>
        </g>
      )}
    </g>
  )
}

/** The same trick in a program: the bank is a part you can take out. */
function FakeBank({ time, w }: { time: number; w: Words }) {
  const out = ramp(time, at('test') + 1.6, 1)
  const come = ramp(time, at('test') + 3, 1)
  return (
    <g>
      <Left text={w.pay} fill="#4b6cb0" />
      {out < 1 && <Right x={JOINT + 6 + out * 560} text={w.bank} fill={color.leaf} ink="#fff" />}
      {out > 0.3 && come < 1 && <Right x={JOINT + 6} text="?" fill="none" ink={color.muted} dashed />}
      {come > 0 && <Right x={JOINT + 6 + (1 - come) * 560} text={w.fake} {...looks.toy} />}
      <Mark x={726} y={TOP + 40} ok r={20} opacity={ramp(time, at('test') + 4.6)} />
    </g>
  )
}

function HandOut({ time, w }: { time: number; w: Words }) {
  const parts = [[w.oven, w.cook], [w.bankShort, w.pay], [w.mail, w.news]] as const
  return (
    <g>
      {parts.map(([part, user], i) => {
        const y = 402 + i * 54
        const go = ramp(time, at('who') + 3 + i * 1, 1)
        return (
          <g key={part}>
            <Arrow from={[216, 456]} to={[326, y]} opacity={ramp(time, at('who') + 2.4 + i, 0.4)} />
            <path d={`M340 ${y}H680`} stroke={color.track} strokeWidth={8} strokeLinecap="round" />
            <Node x={mix(410, 640, go)} y={y} width={126} height={42} size={24} text={part} fill={color.cheese} opacity={ramp(time, at('who') + 2.6 + i, 0.4)} />
            <Node x={792} y={y} width={166} height={42} size={24} text={user} fill={color.counter} ink="#fff" />
            <Mark x={906} y={y} ok r={15} opacity={go >= 1 ? 1 : 0} />
          </g>
        )
      })}
      <Node x={122} y={456} width={180} height={64} size={28} text={w.start} fill={color.ink} ink="#fff" />
    </g>
  )
}

function TwoChecks({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {([['toy', w.practice, 0.6], ['electric', w.truth, 6]] as const).map(([kind, text, start], i) => {
        const y = 424 + i * 66
        const on = ramp(time, at('real') + start)
        return (
          <g key={kind}>
            <Node x={160} y={y} width={250} height={50} size={26} text={w[kind]} {...looks[kind]} />
            <Arrow from={[300, y]} to={[372, y]} opacity={on} />
            <text x={396} y={y + 9} fontSize={27} fontWeight={650} fill={color.ink} opacity={on}>{text}</text>
            <Mark x={722} y={y} ok opacity={on} r={19} />
          </g>
        )
      })}
    </g>
  )
}
