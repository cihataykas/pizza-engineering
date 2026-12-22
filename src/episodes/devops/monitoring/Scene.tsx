import { clamp, during, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { COUNTER_Y, SPOT } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { unknown: 'How hot? Nobody knows.', limit: 'limit', oven: 'Oven', fix: 'I’m on it!', again: 'Again?', lines: ['18:02  door opened', '18:04  wood added', '18:05  wood added', '18:06  wood added'], wood: 'too much wood' },
  tr: { unknown: 'Kaç derece? Bilen yok.', limit: 'sınır', oven: 'Fırın', fix: 'Hemen bakıyorum!', again: 'Yine mi?', lines: ['18:02  kapak açıldı', '18:04  odun atıldı', '18:05  odun atıldı', '18:06  odun atıldı'], wood: 'fazla odun' },
} satisfies Record<Lang, Record<string, string | string[]>>

const LIMIT = 450
const drawFrom = at('graph') + 0.6
const drawTo = at('name') - 0.4
const crosses = at('alarm') + 3.4

/** The oven at any moment of the measured evening. */
export const measured = (time: number) =>
  follow([
    [drawFrom, 392], [at('graph') + 3, 402], [at('alarm') + 0.5, 432], [crosses, LIMIT], [crosses + 1.2, 468], [crosses + 2.4, 440], [drawTo, 400],
  ], time) + Math.sin(time * 5.1) * 3

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const blind = time < at('gauge')
  const trouble = clamp((time - at('hotter')) / (at('burnt') - at('hotter')))
  const degrees = blind ? mix(400, 560, trouble) : time < drawFrom ? 392 : time < drawTo ? measured(time) : 400 + Math.sin(time * 1.3) * 4
  const burnt = blind && time >= at('burnt') + 0.6
  const noisy = show('noise', 'recap')
  const ringing = !blind && ((time > crosses && time < crosses + 2.2) || (noisy > 0.5 && Math.sin(time * 2.4) > -0.2))
  const reacting = time > crosses + 0.8 && time < at('name')
  const pizza = blind ? clamp((time - at('open')) / 9) + trouble : 0.9

  return (
    <>
      <Room
        time={time}
        heat={mix(0.85, 1.7, clamp((degrees - 390) / 170))}
        smoke={burnt ? ramp(time, at('burnt') + 0.4) : 0}
        back={
          <>
            {!blind && <Bell time={time} ringing={ringing} opacity={ramp(time, at('alarm') + 1)} />}
            <Cook x={reacting ? mix(SPOT.counter, SPOT.oven - 20, ramp(time, crosses + 0.8, 0.8)) : SPOT.counter} time={time} pose="standing"
              look={burnt || ringing ? 1 : -0.4} mood={burnt ? -1 : noisy > 0.5 ? -0.8 : 1} />
          </>
        }
        baking={<Pizza x={818} y={252} size={29} order={0} baked={burnt ? 2 : Math.min(2, pizza)} />}
        front={
          <>
            {[0, 1].map((i) => <Person key={i} x={CUSTOMERS[i]!} y={362 + i * 2} look={i} time={time} mood={burnt ? -1 : 0.5} />)}
            {!blind && <Thermometer degrees={degrees} opacity={ramp(time, at('gauge') + 0.6)} />}
            {!blind && <Pizza x={330} y={COUNTER_Y - 12} size={38} order={1} baked={1} steam={time} />}
          </>
        }
      />
      <Bubble x={SPOT.oven - 24} y={90} shift={-90} text={w.fix} opacity={reacting ? ramp(time, crosses + 1.2) : 0} />
      <Bubble x={SPOT.counter} y={90} text={w.again} opacity={noisy} />
      <Mark x={906} y={120} ok={false} r={24} opacity={burnt ? ramp(time, at('burnt') + 1.4) : 0} />
      <Plate x={400} y={48} size={36} text="Monitoring" opacity={show('name', 'words') + show('recap')} />
      <Plate x={902} y={186} size={22} text="metric" fill={color.cheese} ink={color.ink} opacity={show('words', 'code')} />
      <Plate x={654} y={136} size={22} text="alert" fill={color.cheese} ink={color.ink} opacity={show('words', 'code')} />

      <Board>
        {blind ? (
          <g>
            <RowLabel y={462}>{w.oven}</RowLabel>
            <rect x={170} y={394} width={744} height={120} rx={8} fill={color.track} />
            <text x={542} y={463} fontSize={28} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.unknown}</text>
          </g>
        ) : time >= at('why') && time < at('noise') ? (
          <Logs time={time} w={w} />
        ) : (
          <Graph time={time} w={w} noisy={noisy > 0.5} />
        )}
      </Board>
      <CodeCard source={code} title="Prometheus" opacity={show('code', 'why')} />
      <Cut time={time} at={[at('gauge')]} />
    </>
  )
}

const CUSTOMERS = [70, 170] as const

function Thermometer({ degrees, opacity }: { degrees: number; opacity: number }) {
  const hot = degrees > LIMIT
  const level = clamp((degrees - 300) / 220)
  return (
    <g transform="translate(902 30)" opacity={opacity}>
      <rect x={-46} y={-16} width={92} height={146} rx={10} fill="#0d231e" opacity={0.15} />
      <rect x={-48} y={-20} width={96} height={146} rx={10} fill="#fffdf6" />
      <rect x={-9} y={-8} width={18} height={82} rx={9} fill={color.track} />
      <rect x={-5} y={-4 + (1 - level) * 70} width={10} height={6 + level * 70} rx={5} fill={hot ? color.sauce : '#d9930d'} />
      <circle cy={74} r={14} fill={hot ? color.sauce : '#d9930d'} />
      <path d="M14 4H24M14 20H20M14 36H24M14 52H20" stroke={color.muted} strokeWidth={3} />
      <text y={116} fontSize={26} fontWeight={750} textAnchor="middle" fill={hot ? color.sauce : color.ink}>{Math.round(degrees)}°</text>
    </g>
  )
}

function Bell({ time, ringing, opacity }: { time: number; ringing: boolean; opacity: number }) {
  return (
    <g transform="translate(654 46)" opacity={opacity}>
      <rect x={-6} y={-30} width={12} height={16} rx={2} fill={color.ink} />
      <g transform={`rotate(${ringing ? Math.sin(time * 34) * 18 : 0} 0 -20)`}>
        <path d="M-28 28Q-24-18 0-18T28 28Z" fill="#f2b632" />
        <path d="M-20 22Q-17-10-4-13" stroke="#fff" strokeOpacity={0.6} strokeWidth={4} fill="none" strokeLinecap="round" />
        <rect x={-33} y={25} width={66} height={8} rx={4} fill="#c78a10" />
        <circle cy={38} r={7} fill="#8a5d05" />
      </g>
      {ringing && <path d="M-44-8Q-52 8-44 24M44-8Q52 8 44 24M-56-16Q-68 8-56 32M56-16Q68 8 56 32" stroke={color.sauce} strokeWidth={4} fill="none" strokeLinecap="round" />}
    </g>
  )
}

const px = (time: number) => 170 + ((time - drawFrom) / (drawTo - drawFrom)) * 744
const py = (degrees: number) => 516 - ((degrees - 370) / 120) * 132

function Graph({ time, w, noisy }: { time: number; w: (typeof words)[Lang]; noisy: boolean }) {
  const now = clamp(time, drawFrom, drawTo)
  const steps = Math.floor((now - drawFrom) / 0.12)
  // A nervous line that keeps touching a limit set too low.
  const jitter = (t: number) => 408 + Math.sin(t * 7) * 9 + Math.sin(t * 3.1) * 8
  const points = Array.from({ length: steps + 1 }, (_, i) => drawFrom + i * 0.12)
  const line = [...points, now].map((t) => `${px(t).toFixed(1)} ${py(noisy ? jitter(t) : measured(t)).toFixed(1)}`).join('L')
  const limit = noisy ? 412 : LIMIT
  const limitShown = ramp(time, at('alarm') + 0.6)
  const head = noisy ? jitter(now) : measured(now)
  return (
    <g>
      <RowLabel y={462}>{w.oven}</RowLabel>
      <rect x={170} y={384} width={744} height={134} rx={8} fill={color.track} />
      {[0, 1, 2, 3, 4].map((i) => (
        <text key={i} x={258 + i * 142} y={461} fontSize={30} fontWeight={700} textAnchor="middle" fill={color.ink}
          opacity={ramp(time, at('gauge') + 1.2 + i * 0.8) * (1 - ramp(time, at('graph'), 0.5))}>
          {[391, 392, 390, 393, 392][i]}°
        </text>
      ))}
      {limitShown > 0 && (
        <g opacity={limitShown}>
          <rect x={170} y={384} width={744} height={py(limit) - 384} rx={8} fill={color.sauce} opacity={0.13} />
          <path d={`M170 ${py(limit)}H914`} stroke={color.sauce} strokeWidth={3} strokeDasharray="10 8" />
          <text x={184} y={py(limit) - 9} fontSize={22} fontWeight={650} fill={color.sauce}>{w.limit}: {limit}°</text>
        </g>
      )}
      {time > drawFrom && (
        <>
          <path d={`M${line}`} stroke={color.counter} strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={px(now)} cy={py(head)} r={9} fill={head > limit ? color.sauce : color.counter} />
        </>
      )}
    </g>
  )
}

function Logs({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const found = ramp(time, at('why') + 5)
  return (
    <g>
      <rect x={28} y={384} width={560} height={140} rx={8} fill={color.ink} />
      {w.lines.map((line, i) => (
        <text key={line} className="code" x={52} y={416 + i * 31} fontSize={22} fill={i > 0 && found > 0.5 ? color.cheese : '#e6efec'} opacity={ramp(time, at('why') + 1.4 + i * 0.7)}>
          {line}
        </text>
      ))}
      <Plate x={768} y={452} size={26} text={w.wood} fill={color.sauce} opacity={found} />
    </g>
  )
}
