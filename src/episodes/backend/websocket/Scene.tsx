import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Handset } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall, SteelOven } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { q: 'Soup ready?', a: 'Not yet', tell: 'It is\nready…', olives: 'Table 4:\nno olives!', napoli: 'Napoli\nis ready!', table: 'One more\nfor table 2!', oven: 'Oven is\nfree!', waiter: 'Waiter', kitchen: 'Kitchen', off: 'Hello?', page: 'About us', once: 'one request', keep: 'Can we keep this line open?', sure: 'Yes, let us keep it', hungry: 'Pizza tonight?', yes: 'Yes!' },
  tr: { q: 'Çorba hazır mı?', a: 'Daha değil', tell: 'Hazır\nama…', olives: 'Masa 4\nzeytinsiz!', napoli: 'Napoli\nhazır!', table: 'Masa 2’ye\nbir tane daha!', oven: 'Fırın\nboşaldı!', waiter: 'Garson', kitchen: 'Mutfak', off: 'Alo?', page: 'Hakkımızda', once: 'tek istek', keep: 'Bu hattı açık tutalım mı?', sure: 'Olur, açık kalsın', hungry: 'Akşama pizza?', yes: 'Olur!' },
} satisfies Record<Lang, Record<string, string>>

const [W, K] = [256, 566] as const
/** One old call: dial, ask, answer, hang up. */
const CALL = 3
const callsFrom = at('open') + 0.8
const callsUntil = at('late') - 0.2

type Side = 'waiter' | 'kitchen'
/** What is said on the open line, and by whom. */
const talk: { start: number; side: Side; text: 'olives' | 'napoli' | 'table' | 'oven' }[] = [
  { start: at('stay') + 3.4, side: 'waiter', text: 'olives' },
  { start: at('both') + 0.4, side: 'kitchen', text: 'napoli' },
  { start: at('both') + 2.4, side: 'waiter', text: 'table' },
  { start: at('both') + 3.4, side: 'kitchen', text: 'oven' },
  { start: at('name') + 1.2, side: 'waiter', text: 'olives' },
  { start: at('name') + 3.6, side: 'kitchen', text: 'napoli' },
  { start: at('where') + 1, side: 'waiter', text: 'table' },
  { start: at('where') + 3.6, side: 'kitchen', text: 'oven' },
  { start: at('recap') + 0.8, side: 'kitchen', text: 'oven' },
  { start: at('recap') + 2.6, side: 'waiter', text: 'table' },
]
const breaks = at('drop') + 1.4
const mended = at('drop') + 6.4

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const old = time < at('stay')
  const inCalls = time > callsFrom && time < callsUntil
  const t = inCalls ? ((time - callsFrom) % CALL) / CALL : -1
  const broken = time > breaks && time < mended
  const linked = old ? t > 0.2 && t < 0.86 : time > at('stay') + 1.6 && !broken
  const dialing = old ? t >= 0 && t <= 0.2 : time > at('stay') + 0.4 && time <= at('stay') + 1.6
  const said = talk.filter((line) => time >= line.start && time < line.start + 2)
  const waiting = old && time > at('late')
  const holds = old ? inCalls && t < 0.9 : time > at('stay') + 0.4

  return (
    <>
      <PlainWall tint="#c98f6a" width={420} />
      <g><PlainWall x={420} width={540} /></g>
      <Dining time={time} />
      <rect x={408} y={0} width={20} height={368} fill={color.counterDark} />
      <Cook x={K} time={time} pose={inCalls || waiting ? 'standing' : 'making'} look={waiting ? -1 : -0.3} mood={waiting ? -0.6 : 0.8} />
      <Bench x={452} width={262} />
      {!inCalls && !waiting && <Pizza x={K} y={COUNTER_Y - 12} size={36} order={1} made={0.4 + (time * 0.2) % 0.6} />}
      {(waiting || time > at('both')) && <Pizza x={662} y={COUNTER_Y - 12} size={36} order={0} baked={1} steam={time < at('late') + 4.5 || !waiting ? time : undefined} />}
      <SteelOven x={840} time={time} degrees={400}><Pizza x={0} y={2} size={46} order={2} baked={(time * 0.12) % 1} /></SteelOven>
      <Person x={W} y={362} look={WAITER} time={time} mood={broken ? -0.6 : inCalls ? 0 : 0.9} facing={1} />

      <Cable on={linked} dialing={dialing} broken={broken} time={time} />
      {old
        ? <>
            {t > 0.24 && t < 0.52 && <Pulse at={ease((t - 0.24) / 0.28)} side="waiter" />}
            {t > 0.54 && t < 0.82 && <Pulse at={ease((t - 0.54) / 0.28)} side="kitchen" />}
          </>
        : said.map((line) => time < line.start + 1.1 && <Pulse key={line.start} at={ease((time - line.start) / 1.1)} side={line.side} />)}
      {holds && <g transform={`translate(${W + 29} 218) rotate(84)`}><Handset /></g>}
      {(old ? t > 0.2 && t < 0.88 : holds) && <g transform={`translate(${K - 30} 168) rotate(-84)`}><Handset /></g>}

      <Bubble x={W} y={186} shift={-30} text={w.q} opacity={t > 0.22 && t < 0.56 ? 1 : 0} />
      <Bubble x={K} y={94} shift={20} text={w.a} opacity={t > 0.54 && t < 0.88 ? 1 : 0} />
      <Bubble x={K} y={94} shift={10} text={w.tell} opacity={ramp(time, at('late') + 1.6) * show('late', 'stay')} />
      {said.map((line) => (
        <Bubble key={line.start} x={line.side === 'waiter' ? W : K} y={line.side === 'waiter' ? 186 : 94} shift={line.side === 'waiter' ? -30 : 20} text={w[line.text]}
          opacity={ramp(time, line.start, 0.25) * (1 - ramp(time, line.start + 1.7, 0.3))} />
      ))}
      <Bubble x={W} y={186} shift={-20} text={w.off} opacity={broken ? ramp(time, breaks + 0.8, 0.3) : 0} />
      <Plate x={828} y={52} size={34} text="WebSocket" opacity={show('name', 'where') + show('recap')} />

      <Board>
        {time >= at('upgrade') && time < at('where') ? <Upgrade time={time} w={w} />
          : time >= at('where') && time < at('drop') ? <Chat time={time} w={w} />
          : time >= at('drop') && time < at('cost') ? <Ping time={time} w={w} />
          : time >= at('cost') && time < at('recap') ? <Lines time={time} w={w} />
          : <Lanes time={time} w={w} old={old} />}
      </Board>
      <Cut time={time} at={[at('stay')]} />
    </>
  )
}

function Dining({ time }: { time: number }) {
  return (
    <g>
      <g transform="translate(92 0)">
          <ellipse cy={358} rx={66} ry={9} fill="url(#ground)" />
          <path d="M-7 290H7V352H-7Z" fill={color.woodDark} />
          <path d="M-32 354Q0 338 32 354Z" fill={color.woodDark} />
          <path d="M-74 278H74L66 316Q50 306 34 316T0 316T-34 316T-66 316Z" fill="#fff" />
          <path d="M-74 278H74L66 316Q50 306 34 316T0 316T-34 316T-66 316Z" fill={color.sauce} opacity={0.85} />
          <ellipse cy={278} rx={74} ry={12} fill="#e9604b" />
          <rect x={-6} y={246} width={12} height={30} rx={3} fill="#fffaf0" />
          <path d={`M0 ${228 + Math.sin(time * 9)}Q8 240 0 246Q-8 240 0 ${228 + Math.sin(time * 9)}Z`} fill={color.fire} />
          <ellipse cy={236} rx={46} ry={36} fill="url(#lamp)" />
          <rect x={22} y={250} width={34} height={28} rx={3} fill="#fffdf6" />
          <text x={39} y={272} fontSize={22} fontWeight={750} textAnchor="middle" fill={color.ink}>4</text>
      </g>
      <g transform="translate(96 110)">
        <rect x={-62} y={-52} width={124} height={88} rx={4} fill={color.woodDark} />
        <rect x={-54} y={-44} width={108} height={72} fill="#f6d9a2" />
        <path d="M-54 28V6L-20-22L4 2L22-14L54 14V28Z" fill="#6d9a78" />
        <circle cx={34} cy={-28} r={9} fill="#e97a3f" />
      </g>
    </g>
  )
}

const LINE_Y = 26
const spot = (t: number) => ({ x: mix(W + 62, K - 62, t), y: LINE_Y + 10 + Math.sin(t * Math.PI) * 20 })

function Cable({ on, dialing, broken, time }: { on: boolean; dialing: boolean; broken: boolean; time: number }) {
  const stroke = on ? color.leaf : dialing ? '#d9930d' : color.muted
  const [a, b] = [spot(0), spot(1)]
  const loose = Math.sin(time * 3) * 6
  return (
    <g fill="none" stroke={stroke} strokeWidth={on ? 7 : 5} strokeLinecap="round" strokeDasharray={on || broken ? undefined : '4 12'}>
      <path d={`M${W + 36} 232Q${W + 66} 236 ${a.x} 150V${a.y}`} />
      <path d={`M${K - 38} 184Q${K - 66} 190 ${b.x} 130V${b.y}`} />
      {broken ? (
        <g stroke={color.sauce}>
          <path d={`M${a.x} ${a.y}Q${a.x + 60} 62 ${a.x + 74 + loose} 104`} />
          <path d={`M${b.x} ${b.y}Q${b.x - 60} 62 ${b.x - 74 + loose} 108`} />
        </g>
      ) : <path d={`M${a.x} ${a.y}Q${(a.x + b.x) / 2} ${a.y + 40} ${b.x} ${b.y}`} />}
    </g>
  )
}

const tone = { waiter: color.ink, kitchen: color.sauce } as const

function Pulse({ at: t, side }: { at: number; side: Side }) {
  const p = spot(side === 'waiter' ? t : 1 - t)
  return (
    <g transform={`translate(${p.x} ${p.y})`}>
      <circle r={17} fill={tone[side]} stroke="#fff" strokeWidth={3} />
      <path d={side === 'waiter' ? 'M-4-7L5 0L-4 7' : 'M4-7L-5 0L4 7'} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  )
}

/** Time runs to the right. Short blocks are separate calls, one long band is an open line. */
function Lanes({ time, w, old }: { time: number; w: (typeof words)[Lang]; old: boolean }) {
  const [top, bottom] = [404, 504]
  const first = old ? callsFrom : time >= at('recap') ? at('recap') - 1 : at('stay') + 1.6
  const scale = old ? 36 : 38
  const x = (moment: number) => 190 + (moment - first) * scale
  const now = Math.min(x(time), 926)
  const calls = Math.ceil((callsUntil - callsFrom) / CALL)
  return (
    <g>
      <RowLabel y={top + 9}>{w.waiter}</RowLabel>
      <RowLabel y={bottom + 9}>{w.kitchen}</RowLabel>
      {!old && now > 196 && <rect x={190} y={top - 14} width={now - 190} height={bottom - top + 28} rx={10} fill={color.leaf} opacity={0.18} />}
      {!old && now > 196 && <rect x={190} y={top - 14} width={now - 190} height={bottom - top + 28} rx={10} fill="none" stroke={color.leaf} strokeWidth={4} />}
      {old && Array.from({ length: calls }, (_, i) => {
        const start = callsFrom + i * CALL
        if (time < start) return null
        const left = x(start)
        const part = clamp((time - start) / CALL)
        return (
          <g key={i}>
            <rect x={left} y={top - 14} width={part * CALL * scale - 8} height={bottom - top + 28} rx={8} fill="#fff" stroke={part < 0.88 ? '#d9930d' : color.muted} strokeWidth={3} strokeDasharray="7 6" />
            <Arrow from={[left + 34, top]} to={[left + 34, bottom - 6]} stroke={tone.waiter} opacity={part > 0.3 ? 1 : 0} />
            <Arrow from={[left + 66, bottom]} to={[left + 66, top + 6]} stroke={tone.kitchen} opacity={part > 0.62 ? 1 : 0} />
          </g>
        )
      })}
      {!old && talk.filter((line) => line.start >= first && line.start <= time && x(line.start) < 910).map((line) => {
        const lx = x(line.start) + 10
        const down = line.side === 'waiter'
        return <Arrow key={line.start} from={[lx, down ? top : bottom]} to={[lx, down ? bottom - 4 : top + 4]} stroke={tone[line.side]} grow={ramp(time, line.start, 0.8)} width={5} />
      })}
      {old && time > at('late') && <text x={x(callsUntil) + 24} y={462} fontSize={30} fontWeight={700} fill={color.sauce} opacity={ramp(time, at('late') + 1.4)}>…?</text>}
    </g>
  )
}

function Upgrade({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('upgrade')
  return (
    <g>
      <Node x={228} y={414} width={400} height={48} size={24} text={w.keep} fill={color.cheese} opacity={ramp(t, 0.5)} />
      <Arrow from={[440, 414]} to={[520, 414]} opacity={ramp(t, 1)} stroke={color.muted} />
      <Node x={736} y={414} width={400} height={48} size={24} text={w.sure} fill={color.leaf} ink="#fff" opacity={ramp(t, 2.6)} />
      <rect x={28} y={464} width={908 * ramp(t, 4, 2)} height={46} rx={10} fill={color.leaf} opacity={0.25} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const move = (t * 0.25 + i / 6) % 1
        const right = i % 2 === 0
        return <circle key={i} cx={40 + (right ? move : 1 - move) * 884} cy={right ? 478 : 497} r={8} fill={right ? tone.waiter : tone.kitchen} opacity={ramp(t, 6)} />
      })}
    </g>
  )
}

/** Two phones share one open line. New messages simply appear. */
function Chat({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('where')
  const lines = [{ start: 1, right: true, text: w.hungry, y: 402 }, { start: 3.6, right: false, text: w.yes, y: 454 }]
  return (
    <g>
      <path d="M330 452H630" stroke={color.leaf} strokeWidth={8} strokeLinecap="round" />
      {[true, false].map((left) => {
        const x = left ? 40 : 630
        return (
          <g key={String(left)}>
            <rect x={x} y={380} width={290} height={144} rx={16} fill={color.ink} />
            <rect x={x + 9} y={389} width={272} height={126} rx={9} fill="#fff" />
            {lines.map((line) => {
              const own = line.right === left
              const width = line.right ? 200 : 90
              return (
                <Node key={line.text} x={own ? x + 270 - width / 2 : x + 20 + width / 2} y={line.y + 24} width={width} height={42} size={24} text={line.text}
                  fill={own ? color.leaf : color.track} ink={own ? '#fff' : color.ink} opacity={ramp(t, line.start + (own ? 0 : 1.2), 0.3)} />
              )
            })}
          </g>
        )
      })}
      {lines.map((line) => {
        const go = clamp((t - line.start - 0.2) / 1)
        return go > 0 && go < 1 && <circle key={line.text} cx={line.right ? mix(344, 616, go) : mix(616, 344, go)} cy={452} r={14} fill={line.right ? tone.waiter : tone.kitchen} stroke="#fff" strokeWidth={3} />
      })}
    </g>
  )
}

function Ping({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('drop')
  const rounds = [
    { start: 0.2, ok: true }, { start: 2.2, ok: false }, { start: 6.4, ok: true },
  ]
  return (
    <g>
      <RowLabel y={413}>{w.waiter}</RowLabel>
      <RowLabel y={513}>{w.kitchen}</RowLabel>
      <path d="M180 404H930M180 504H930" stroke={color.track} strokeWidth={8} strokeLinecap="round" />
      {rounds.map(({ start, ok }, i) => {
        const x = 220 + i * 270
        return (
          <g key={i}>
            <Arrow from={[x, 404]} to={[x, ok ? 498 : 446]} grow={ramp(t, start, 0.6)} stroke={ok ? color.ink : color.sauce} />
            <text x={x + 14} y={452} fontSize={24} fontWeight={650} fill={color.ink} opacity={ramp(t, start)}>ping</text>
            {ok ? (
              <>
                <Arrow from={[x + 100, 504]} to={[x + 100, 410]} grow={ramp(t, start + 0.7, 0.6)} stroke={color.leaf} />
                <text x={x + 114} y={466} fontSize={24} fontWeight={650} fill={color.leaf} opacity={ramp(t, start + 0.7)}>pong</text>
              </>
            ) : (
              <>
                <Mark x={x} y={470} ok={false} opacity={ramp(t, start + 0.7)} />
                <Node x={x + 132} y={454} width={96} height={42} size={24} text="…" dashed stroke={color.muted} fill="#fff" opacity={ramp(t, start + 1)} />
              </>
            )}
          </g>
        )
      })}
    </g>
  )
}

function Lines({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('cost')
  const count = 24
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const x = 36 + (i % 12) * 34
        const y = i < 12 ? 398 : 506
        const shown = ramp(t, 0.3 + i * 0.12, 0.3)
        return (
          <g key={i} opacity={shown}>
            <path d={`M${x} ${y}Q${x} 452 470 ${446 + (i % 5) * 4}`} stroke={color.leaf} strokeWidth={3} fill="none" opacity={0.7} />
            <circle cx={x} cy={y} r={9} fill={color.ink} />
          </g>
        )
      })}
      <Node x={536} y={452} width={140} height={74} size={25} text="server" fill={color.counter} ink="#fff" />
      <rect x={476} y={500} width={120} height={16} rx={5} fill={color.track} />
      <rect x={476} y={500} width={120 * (0.1 + ramp(t, 0.3, 3) * 0.8)} height={16} rx={5} fill={color.sauce} />
      <path d="M640 384V518" stroke={color.track} strokeWidth={4} />
      <g opacity={ramp(t, 4.4)}>
        <Node x={790} y={424} width={240} height={52} size={26} text={w.page} fill="#fff" stroke={color.ink} />
        <text x={776} y={492} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.once}</text>
        <Mark x={888} y={484} ok opacity={ramp(t, 5)} />
      </g>
    </g>
  )
}
