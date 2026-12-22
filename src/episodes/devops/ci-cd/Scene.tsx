import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { COUNTER_Y, STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { salty: 'Too salty!', good: 'Yum!', check: 'Check', taste: 'Taste', box: 'Box', serve: 'Serve', guests: 'Guests have', odd: 'Did anyone test\nthe crust?' },
  tr: { salty: 'Çok tuzlu!', good: 'Nefis!', check: 'Kontrol', taste: 'Tat', box: 'Kutula', serve: 'Servis', guests: 'Müşteride', odd: 'Hamura bakan\noldu mu?' },
} satisfies Record<Lang, Record<string, string>>

const STOPS = [212, 352, 492, 632] as const
const START = 76
const GUESTS = [752, 832, 912] as const
const steps = ['commit', 'test', 'build', 'deploy'] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const after = (id: string, wait = 0) => time >= at(id) + wait
  const belt = after('belt')

  const failing = follow([[at('fail') + 0.2, START], [at('fail') + 1.4, STOPS[0]], [at('fail') + 2, STOPS[0]], [at('fail') + 3.2, STOPS[1]]], time, ease)
  const passing = follow([
    [at('pass') + 1.2, START], [at('pass') + 2.2, STOPS[0]], [at('pass') + 2.6, STOPS[0]], [at('pass') + 3.6, STOPS[1]],
    [at('pass') + 4.2, STOPS[1]], [at('pass') + 5.2, STOPS[2]], [at('pass') + 5.6, STOPS[2]], [at('pass') + 6.8, STOPS[3]],
  ], time, ease)
  // Afterwards the belt keeps running, one recipe after another.
  const lap = ((time - at('name')) / 8) % 1
  const x = !after('fail') ? START : !after('pass') ? failing : !after('name') ? passing : mix(START, STOPS[3], clamp(lap * 1.15))
  const stopped = after('fail', 3.4) && !after('pass')
  const moving = belt && !stopped && after('fail', 0.2)
  const shown = after('fail', 0.2) && !(after('pass') && !after('pass', 1.2))
  const reached = STOPS.filter((stop) => x >= stop - 2).length
  const served = after('pass', 7)
  const early = clamp((time - at('open') - 1.6) / 2)
  const bad = !belt && after('salty', 0.8)

  return (
    <>
      <PlainWall />
      <ellipse cx={420} cy={90} rx={380} ry={200} fill="url(#lamp)" opacity={0.7} />
      {belt && STOPS.map((stop, i) => i !== 1 && <Gate key={stop} x={stop} kind={i} appear={ramp(time, at('steps') + 0.3 + i * 1.3)} lit={shown && Math.abs(x - stop) < 14} time={time} />)}
      <Cook x={belt ? START : 200} time={time} pose={belt && after('pass') && !after('pass', 1.2) ? 'making' : 'standing'} mood={bad || stopped ? -0.7 : 1} look={bad ? 1 : 0} />
      {belt && (
        <g opacity={ramp(time, at('steps') + 1.6)}>
          <Cook x={STOPS[1]} time={time} seed={2.2} pose="standing" skin="#8a5a3c" scarf="#e0a326" mood={stopped ? -1 : 0.6} look={stopped ? -1 : 0} />
        </g>
      )}
      {belt ? <Belt time={time} moving={moving} stopped={stopped} /> : <Bench x={90} width={420} />}
      {!belt && early <= 0 && <Pizza x={300} y={COUNTER_Y - 12} size={42} order={2} baked={1} steam={time} />}

      {belt && shown && (
        reached >= 3
          ? <PizzaBox x={x} y={COUNTER_Y - 6} />
          : <g><Pizza x={x} y={COUNTER_Y - 13} size={34} order={2} baked={1} />{!after('pass') && <Salt x={x} y={COUNTER_Y - 13} />}</g>
      )}
      {belt && STOPS.map((stop, i) => (
        <Plate key={stop} x={stop} y={46} size={24} text={[w.check, w.taste, w.box, w.serve][i]!} fill={color.counter} opacity={ramp(time, at('steps') + 0.3 + i * 1.3)} />
      ))}

      {GUESTS.map((gx, i) => {
        const got = !belt ? early >= 1 : true
        const order = !belt || served ? 2 : 0
        return (
          <g key={gx}>
            <Person x={gx} y={360 + i * 3} look={i + 3} time={time} facing={-1} arms={got ? 'hold' : 'down'} mood={bad ? -1 : got ? 1 : 0} />
            {got && <Pizza x={gx} y={298 + i * 3} size={29} order={order} baked={1} />}
            {got && !belt && <Salt x={gx} y={298 + i * 3} />}
          </g>
        )
      })}
      {!belt && early > 0 && early < 1 && GUESTS.map((gx, i) => (
        <Pizza key={gx} x={mix(300, gx, ease(early))} y={mix(COUNTER_Y - 12, 298 + i * 3, early) - Math.sin(early * Math.PI) * 80} size={34} order={2} baked={1} />
      ))}
      <Bubble x={840} y={184} text={w.salty} opacity={bad ? show('salty', 'belt') : 0} size={26} />
      <Bubble x={STOPS[1] + 42} y={172} shift={62} text={w.salty} size={26} opacity={stopped ? ramp(time, at('fail') + 3.6) : 0} />
      <Bubble x={840} y={184} text={w.good} size={26} opacity={ramp(time, at('pass') + 7) * show('pass', 'name')} />
      <Bubble x={832} y={184} shift={-10} text={w.odd} opacity={show('blind', 'recap')} />
      <Plate x={826} y={104} size={40} text="CI/CD" opacity={show('name', 'ci') + show('recap')} />

      <Board>
        <Pipeline time={time} w={w} belt={belt} reached={after('name') ? 4 : shown ? reached : 0} stopped={stopped} version={!belt ? (early >= 1 ? 2 : 1) : served ? 3 : 1} />
      </Board>
      <CodeCard source={code} title="GitHub Actions" opacity={show('code', 'blind')} size={22} />
      <Cut time={time} at={[at('belt')]} />
    </>
  )
}

function Belt({ time, moving, stopped }: { time: number; moving: boolean; stopped: boolean }) {
  const shift = moving ? (time * 60) % 28 : 0
  return (
    <g>
      <rect x={24} y={COUNTER_Y + 6} width={660} height={STAGE.shop - COUNTER_Y - 6} fill="url(#front)" />
      <rect x={16} y={COUNTER_Y - 8} width={676} height={30} rx={15} fill={color.ink} />
      <path d={`M${32 + shift} ${COUNTER_Y - 4}H676`} stroke="#54706a" strokeWidth={5} strokeDasharray="14 14" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`translate(${46 + i * 56} ${COUNTER_Y + 9}) rotate(${moving ? time * 200 : 0})`}>
          <circle r={9} fill="#9db2ac" />
          <path d="M-6 0H6" stroke={color.ink} strokeWidth={3} />
        </g>
      ))}
      <circle cx={354} cy={322} r={21} fill={stopped ? color.sauce : color.leaf} stroke={color.counterDark} strokeWidth={6} />
      {stopped && <circle cx={354} cy={322} r={30 + Math.sin(time * 8) * 4} fill="none" stroke={color.sauce} strokeWidth={4} opacity={0.6} />}
    </g>
  )
}

/** An arch over the belt. `kind`: 0 checks, 2 boxes, 3 serves. */
function Gate({ x, kind, appear, lit, time }: { x: number; kind: number; appear: number; lit: boolean; time: number }) {
  if (appear <= 0) return null
  return (
    <g transform={`translate(${x} ${(1 - appear) * -20})`} opacity={appear}>
      <path d="M-46 262V128Q-46 104-22 104H22Q46 104 46 128V262H30V136Q30 122 18 122H-18Q-30 122-30 136V262Z" fill="#a9b8b9" />
      <path d="M-46 262V128Q-46 104-22 104H0V110H-20Q-40 110-40 130V262Z" fill="#dfe8e6" />
      <circle cy={113} r={6} fill={lit ? color.leaf : '#6f8480'} />
      {kind === 0 && (
        <g transform={`translate(0 ${176 + (lit ? Math.sin(time * 10) * 8 : 0)})`}>
          <circle r={18} fill="#eaf7ff" stroke={color.ink} strokeWidth={6} />
          <path d="M13 13L26 27" stroke={color.ink} strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      {kind === 2 && (
        <g transform={`translate(0 ${lit ? 26 : 0})`}>
          <path d="M0 122V160" stroke="#7f9093" strokeWidth={12} />
          <rect x={-27} y={158} width={54} height={18} rx={3} fill={color.wood} />
        </g>
      )}
      {kind === 3 && (
        <g transform={`translate(0 190) rotate(${lit ? Math.sin(time * 20) * 12 : 0} 0 -60)`}>
          <path d="M0-66V-34" stroke="#7f9093" strokeWidth={4} />
          <path d="M-22 0Q-18-34 0-34T22 0Z" fill="#f2b632" />
          <circle cy={4} r={6} fill="#8a5d05" />
        </g>
      )}
    </g>
  )
}

function PizzaBox({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-34} y={-18} width={68} height={16} rx={2} fill="#d9b07a" />
      <path d="M-34-18L-26-30H26L34-18Z" fill="#edca98" />
      <circle cy={-24} r={5} fill={color.sauce} />
    </g>
  )
}

function Salt({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#fff" stroke="#8fa39d" strokeWidth={0.8}>
      {[[-14, -3], [-4, 4], [6, -5], [15, 2], [-9, -8], [2, -1], [11, 6], [-18, 4]].map(([dx, dy]) => (
        <rect key={`${dx}${dy}`} x={x + dx!} y={y + dy!} width={4.4} height={4.4} transform={`rotate(20 ${x + dx!} ${y + dy!})`} />
      ))}
    </g>
  )
}

function Pipeline({ time, w, belt, reached, stopped, version }: {
  time: number; w: (typeof words)[Lang]; belt: boolean; reached: number; stopped: boolean; version: number
}) {
  const ci = during(script, time, 'ci', 'code')
  const cd = during(script, time, 'cd', 'code')
  return (
    <g>
      {belt && steps.map((step, i) => {
        const x = 150 + i * 212
        const bad = stopped && i === 1
        const done = reached > i && !bad
        return (
          <g key={step} opacity={ramp(time, at('steps') + 0.3 + i * 1.3)}>
            {i > 0 && <Arrow from={[x - 128, 418]} to={[x - 86, 418]} stroke={done ? color.leaf : color.muted} />}
            <Node x={x} y={418} width={148} height={50} size={25} text={step} fill={bad ? color.sauce : done ? color.leaf : color.track} ink={bad || done ? '#fff' : color.ink} />
            {bad && <Mark x={x + 72} y={394} ok={false} opacity={1} />}
          </g>
        )
      })}
      <g opacity={ci}>
        <path d="M76 456H436" stroke={color.ink} strokeWidth={4} />
        <Plate x={256} y={484} size={26} text="CI" />
      </g>
      <g opacity={cd}>
        <path d="M500 456H860" stroke={color.ink} strokeWidth={4} />
        <Plate x={680} y={484} size={26} text="CD" />
      </g>
      <g opacity={1 - ci}>
        <RowLabel y={belt ? 505 : 462}>{w.guests}</RowLabel>
        <Node x={270} y={belt ? 496 : 453} width={110} height={46} size={26} text={`v${version}`} fill={!belt && version === 2 ? color.sauce : color.leaf} ink="#fff" />
        <Mark x={352} y={belt ? 496 : 453} ok={belt || version === 1} />
      </g>
    </g>
  )
}
