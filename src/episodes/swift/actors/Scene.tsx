import { clamp, during, follow, mix, ramp } from '../../../engine/timeline'
import { Coin, Handset, Telephone, Till } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import { GlassBooth } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const TOP = 256
const BOOTH = 610
const HATCH = 452

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const open = time < at('booth')

  // First part: two waiters, one till.
  const come = ramp(time, at('both') + 0.2, 1.6)
  const wrote = time >= at('lost') + 1
  const paid = ramp(time, at('lost') + 0.2, 0.8)
  const wrong = ramp(time, at('lost') + 2.4, 0.4)

  // At the window, one after the other. Every payment is 20.
  const pays = time < at('name')
    ? [at('turn') + 1.4, at('turn') + 3.4]
    : time < at('check') ? [at('name') + 1.6, at('await') + 3.2]
      : time < at('again') ? [] : time < at('recap') ? [at('again') + 3] : [at('recap') + 1.2, at('recap') + 2.8]
  const base = time < at('name') ? 100 : time < at('check') ? 140 : time < at('recap') ? 180 : 200
  const total = base + pays.filter((pay) => time >= pay + 0.4).length * 20
  const calling = time >= at('again') && time < at('recap')
  const phone = calling ? ramp(time, at('again') + 0.8, 0.4) : 0

  // A line of waiters. Whoever has paid walks away, the next one moves up.
  const line = pays.map((pay, i) => {
    const before = i === 0 ? -99 : pays[i - 1]! + 0.7
    const near = i === 0 ? 1 : ramp(time, before, 0.8)
    const leave = ramp(time, pay + 0.7, 1.1)
    return { x: mix(HATCH - 34 - i * 100 + near * 100 * i, 90 + i * 110, leave), leave, near }
  })

  const reach = time >= at('check') && time < at('again')
  const try1 = reach ? follow([[at('check') + 0.4, 0], [at('check') + 1.6, 1], [at('check') + 2.6, 1], [at('check') + 3.4, 0.2]], time) : 0
  const stop = reach ? ramp(time, at('check') + 1.8, 0.4) : 0

  return (
    <>
      <PlainWall tint={open ? '#ffe3cf' : '#e8e4f6'} />
      {open ? (
        <g>
          <Table x={350} width={260} />
          <g transform={`translate(480 ${TOP}) scale(1.75)`}><Till x={0} y={0} value={wrote ? '120' : '100'} /></g>
          {[0, 1].map((i) => {
            const x = i ? mix(884, 664, come) : mix(76, 296, come)
            return (
              <g key={i}>
                <Person x={x} y={362} look={i ? 3 : WAITER} time={time} facing={i ? -1 : 1} walking={come > 0.02 && come < 0.98} mood={wrong > 0.5 ? -0.8 : 0.7} arms={time >= at('lost') && time < at('lost') + 1.6 ? 'point' : 'hold'} />
                {i === 1 && <Vest x={x} time={time} />}
                {paid < 1 && <Coin x={mix(x + (i ? -24 : 24), 480 + (i ? 26 : -26), paid)} y={mix(290, 234, paid) - Math.sin(paid * Math.PI) * 60} r={19} text="20" />}
              </g>
            )
          })}
          <Bubble x={300} y={172} shift={-20} text={w.read} opacity={show('both', 'lost') * ramp(time, at('both') + 2.2)} />
          <Bubble x={660} y={172} shift={20} text={w.read} opacity={show('both', 'lost') * ramp(time, at('both') + 2.6)} />
          <Mark x={480} y={104} r={26} ok={false} opacity={wrong} />
        </g>
      ) : (
        <g>
          <GlassBooth x={BOOTH} width={270}>
            <g transform="translate(30 0)">
              <Person x={0} y={352} look={5} time={time} mood={0.7} facing={-1} arms={phone > 0.5 ? 'down' : 'hold'} />
              {phone > 0 && <g transform={`translate(32 214) rotate(78)`} opacity={phone}><Handset /></g>}
            </g>
          </GlassBooth>
          <Bench x={BOOTH - 146} width={292} />
          <g transform={`translate(${BOOTH - 62} ${TOP}) scale(1.12)`}><Till x={0} y={0} value={`${total}`} /></g>
          {calling && <Telephone x={BOOTH + 96} y={TOP} time={time} lifted={phone > 0.5} />}

          {pays.map((pay, i) => {
            const p = line[i]!
            const go = clamp((time - pay) / 0.5)
            return (
              <g key={i}>
                <Person x={p.x} y={362} look={i % 2 ? 3 : WAITER} time={time} facing={p.leave > 0 && p.leave < 1 ? -1 : 1} walking={(p.leave > 0 && p.leave < 1) || (i > 0 && p.near > 0.02 && p.near < 0.98)} mood={0.7} arms={p.leave > 0 ? 'down' : 'hold'} />
                {i % 2 === 1 && <Vest x={p.x} time={time} walking={(p.leave > 0 && p.leave < 1) || (p.near > 0.02 && p.near < 0.98)} />}
                {go < 1 && <Coin x={mix(p.x + 24, HATCH + 46, go)} y={mix(292, 240, go)} r={18} text="20" />}
              </g>
            )
          })}
          {reach && (
            <g>
              <Person x={mix(330, 418, try1)} y={362} look={WAITER} time={time} mood={stop > 0.5 ? -0.6 : 0.3} arms="point" />
              <Person x={200} y={362} look={OWNER} time={time} mood={0.2} arms="point" opacity={ramp(time, at('check') + 0.8)} />
              <Mark x={478} y={222} r={25} ok={false} opacity={stop} />
              <Plate x={200} y={112} size={26} text={w.compiler} fill={color.cheese} ink={color.ink} opacity={ramp(time, at('check') + 1.2)} />
            </g>
          )}
          <Bubble x={line[1] ? line[1].x : 0} y={170} shift={-40} text={w.turn} opacity={pays.length > 1 && time < at('check') ? (time < at('name') ? show('turn', 'name') * (1 - ramp(time, at('turn') + 2, 0.3)) : ramp(time, at('await') + 0.6) * (1 - ramp(time, at('await') + 2.8, 0.3))) : 0} />
          <Bubble x={BOOTH + 24} y={166} shift={10} text={w.bank} opacity={calling ? ramp(time, at('again') + 1.2) * show('again', 'recap') : 0} />
          <Plate x={230} y={54} size={36} text="Actor" opacity={show('name', 'await') + show('recap')} />
          <Plate x={230} y={54} size={36} text="await" opacity={show('await', 'check')} />
          <Plate x={230} y={54} size={34} text="Reentrancy" opacity={show('again', 'recap')} />
        </g>
      )}

      <Board>
        <g opacity={open ? 1 : 0}>
          {[[w.says, wrote ? 120 : 100, color.ink], [w.drawer, wrote ? 140 : 100, '#c98a1a']].map(([name, value, fill], i) => (
            <g key={i}>
              <text x={270 + i * 420} y={416} fontSize={fitSize(String(name), 28, 380)} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
              <Node x={270 + i * 420} y={474} width={190} height={76} size={44} text={String(value)} fill={String(fill)} ink="#fff" />
            </g>
          ))}
          <text x={480} y={488} fontSize={46} fontWeight={750} textAnchor="middle" fill={wrote ? color.sauce : color.leaf}>{wrote ? '≠' : '='}</text>
          <Mark x={832} y={474} r={25} ok={false} opacity={wrong} />
        </g>
        <Steps time={time} w={w} opacity={show('booth', 'await') + show('recap')} />
        <g opacity={show('await', 'check')}>
          {[0, 1, 2].map((i) => <circle key={i} cx={130 + i * 74 + ramp(time, at('await') + 3.4, 0.7) * 74} cy={456} r={27} fill={['#8a5aa8', '#4b6cb0', color.ink][i]} opacity={i === 2 ? 1 - ramp(time, at('await') + 3.4, 0.5) : 1} />)}
          <Node x={430} y={456} width={150} height={64} size={30} text="await" fill={color.cheese} />
          <Arrow from={[516, 456]} to={[590, 456]} />
          <rect x={606} y={394} width={310} height={124} rx={12} fill="#f1edfb" stroke={color.ink} strokeWidth={5} />
          <circle cx={672} cy={456} r={27} fill={color.ink} opacity={ramp(time, at('await') + 3.8)} />
          <Node x={810} y={456} width={150} height={72} size={42} text={`${total}`} fill={color.ink} ink="#fff" />
        </g>
        <g opacity={show('check', 'again')}>
          {[[w.outside, true], [w.inside, false]].map(([how, ok], i) => (
            <g key={i} opacity={ramp(time, at('check') + (i ? 0.6 : 3))}>
              <Node x={190} y={418 + i * 74} width={230} height={56} size={28} text={String(how)} fill={i ? '#fbe3df' : color.cheese} ink={i ? color.sauce : color.ink} />
              <Arrow from={[318, 418 + i * 74]} to={[i ? 470 : 588, 418 + i * 74]} stroke={i ? color.sauce : color.ink} />
              <Mark x={i ? 504 : 540} y={418 + i * 74 - (i ? 0 : 0)} r={i ? 24 : 0} ok={Boolean(ok)} />
            </g>
          ))}
          <rect x={606} y={390} width={310} height={136} rx={12} fill="#f1edfb" stroke={color.ink} strokeWidth={5} />
          <Node x={760} y={458} width={170} height={78} size={44} text={`${total}`} fill={color.ink} ink="#fff" />
        </g>
        <g opacity={show('again', 'recap')}>
          <Node x={160} y={436} width={150} height={74} size={42} text="180" fill={color.ink} ink="#fff" />
          <text x={160} y={510} fontSize={fitSize(w.before, 25, 260)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.before}</text>
          <Arrow from={[246, 436]} to={[330, 436]} opacity={ramp(time, at('again') + 1)} />
          <Node x={434} y={436} width={180} height={62} size={29} text="await" fill="#fff" stroke={color.muted} dashed opacity={ramp(time, at('again') + 1)} />
          <g opacity={ramp(time, at('again') + 3.2)}>
            <Coin x={434} y={502} r={21} text="20" />
            <text x={472} y={512} fontSize={27} fontWeight={750} fill={color.leaf}>+20</text>
          </g>
          <Arrow from={[536, 436]} to={[620, 436]} opacity={ramp(time, at('again') + 3.8)} />
          <Node x={708} y={436} width={150} height={74} size={42} text="200" fill={color.sauce} ink="#fff" opacity={ramp(time, at('again') + 3.8)} />
          <text x={708} y={510} fontSize={fitSize(w.after, 25, 260)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('again') + 3.8)}>{w.after}</text>
          <text x={870} y={446} fontSize={fitSize(w.look, 26, 150)} fontWeight={700} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('again') + 4.6)}>{w.look}</text>
        </g>
      </Board>
      <Cut time={time} at={[at('booth'), at('name'), at('check'), at('again'), at('recap')]} />
    </>
  )
}

/** The second waiter has another face, but wears the same vest. */
function Vest({ x, time, walking = false }: { x: number; time: number; walking?: boolean }) {
  const bob = walking ? Math.abs(Math.sin(time * 11 + 3)) * -3 : Math.sin(time * 2.2 + 6)
  return (
    <g transform={`translate(${x} ${362 + bob})`}>
      <path d="M-28-66V-90Q-26-108-14-114L0-86L14-114Q26-108 28-90V-66Q0-60-28-66Z" fill={color.ink} />
      <path d="M-10-112L0-107L10-112V-102L0-107L-10-102Z" fill={color.sauce} />
    </g>
  )
}

/** 100, then 120, then 140. One after the other, so nothing gets lost. */
function Steps({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const last = time >= at('recap')
  const base = last ? 200 : time >= at('name') ? 140 : 100
  const at1 = last ? at('recap') + 1.6 : time >= at('name') ? at('name') + 2 : at('turn') + 1.8
  const at2 = last ? at('recap') + 3.2 : time >= at('name') ? at('check') : at('turn') + 3.8
  return (
    <g opacity={opacity}>
      {[0, 1, 2].map((i) => {
        const go = i === 0 ? 1 : ramp(time, i === 1 ? at1 : at2)
        return (
          <g key={i} opacity={0.18 + go * 0.82}>
            {i > 0 && (
              <g>
                <Arrow from={[80 + i * 290 - 88, 446]} to={[80 + i * 290 - 14, 446]} />
                <text x={80 + i * 290 - 54} y={426} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.leaf}>+20</text>
              </g>
            )}
            <Node x={170 + i * 290 - (i ? 6 : 10)} y={446} width={150} height={78} size={44} text={go > 0.3 ? `${base + i * 20}` : '…'} fill={color.ink} ink="#fff" />
          </g>
        )
      })}
      <text x={454} y={518} fontSize={fitSize(w.one, 27, 500)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.one}</text>
      <Mark x={870} y={446} r={25} ok opacity={ramp(time, at2 + 0.4)} />
    </g>
  )
}
