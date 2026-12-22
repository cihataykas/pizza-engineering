import { clamp, during, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, orderColor } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { menu, MenuCard, PAVEMENT, Storefront } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: {
    ask: 'What do\nyou have?', closed: 'Closed?', window: 'Window', nothing: 'nothing', loading: 'loading', ready: 'ready', error: 'error',
    lost: 'The menu got lost', retry: 'Try again', road: 'On its way', q1: 'Question 1', q2: 'Question 2', late: 'old answer',
  },
  tr: {
    ask: 'Neler\nvar?', closed: 'Kapalı mı?', window: 'Vitrin', nothing: 'boş', loading: 'bekleme', ready: 'hazır', error: 'hata',
    lost: 'Menü yolda kayboldu', retry: 'Yeniden dene', road: 'Yolda', q1: '1. soru', q2: '2. soru', late: 'eski cevap',
  },
} satisfies Record<Lang, Record<string, string>>

type Phase = 'nothing' | 'loading' | 'ready' | 'error'

function phaseAt(time: number): Phase {
  if (time < at('loading')) return 'nothing'
  if (time < at('ready') + 0.8) return 'loading'
  if (time < at('error') + 2) return 'ready'
  if (time < at('name') - 0.2) return 'error'
  return 'ready'
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const phase = phaseAt(time)
  const leaving = clamp((time - at('leaves') - 1) / 4.5)
  const back = time >= at('loading')
  const racing = time >= at('order') && time < at('recap')

  return (
    <>
      <Storefront>
        {phase === 'ready' && menu.map((item, i) => <MenuCard key={i} x={354 + i * 112} y={122} item={item} opacity={time < at('error') ? ramp(time, at('ready') + 0.8 + i * 0.15, 0.4) : 1} />)}
        {phase === 'loading' && menu.map((_, i) => <Skeleton key={i} x={354 + i * 112} time={time - i * 0.15} />)}
        {phase === 'error' && (
          <g>
            <Mark x={630} y={148} ok={false} r={26} />
            <text x={630} y={214} fontSize={29} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.lost}</text>
            <Plate x={630} y={260} text={w.retry} fill={color.counter} />
          </g>
        )}
      </Storefront>
      <Person x={back ? 210 : mix(210, -60, leaving)} y={PAVEMENT} look={2} time={time}
        facing={!back && leaving > 0 ? -1 : 1} walking={!back && leaving > 0 && leaving < 1}
        mood={phase === 'ready' ? 1 : phase === 'error' ? -0.4 : back ? 0.2 : time > at('leaves') ? -1 : 0} />
      <Bubble x={206} y={180} shift={-30} text={w.ask} opacity={show('open', 'empty') + show('loading', 'ready')} />
      <Bubble x={206} y={180} shift={-20} text={w.closed} opacity={ramp(time, at('empty') + 2.5) * show('empty', 'leaves')} />
      <Plate x={630} y={56} size={36} text="Async data" opacity={show('name', 'states') + show('recap')} />

      <Board>
        {racing ? <Race time={time} w={w} /> : <States time={time} w={w} phase={phase} all={show('states', 'code')} />}
      </Board>
      <CodeCard source={code} title="React" opacity={show('code', 'order')} />
      <Cut time={time} at={[at('loading'), at('name')]} />
    </>
  )
}

function Skeleton({ x, time }: { x: number; time: number }) {
  const pulse = 0.55 + Math.sin(time * 4) * 0.25
  return (
    <g transform={`translate(${x} 122)`}>
      <rect width={104} height={150} rx={8} fill="#fffdf6" stroke="#e6d9bb" strokeWidth={2} />
      <g fill="#cbd9d4" opacity={pulse}>
        <ellipse cx={52} cy={42} rx={36} ry={16} />
        <rect x={16} y={78} width={72} height={16} rx={8} />
        <rect x={28} y={108} width={48} height={28} rx={6} />
      </g>
    </g>
  )
}

/** Where the list is right now, and what the window shows meanwhile. */
function States({ time, w, phase, all }: { time: number; w: (typeof words)[Lang]; phase: Phase; all: number }) {
  const first = time < at('loading')
  const trip = first ? clamp((time - at('open') - 2) / 17) * 0.8
    : time < at('error') ? clamp((time - at('loading')) / 7.8)
    : time < at('name') ? clamp((time - at('error')) / 2) * 0.55 : 1
  const lost = phase === 'error'
  const boxes: Phase[] = first ? ['nothing'] : ['loading', 'ready', 'error']
  const tint: Record<Phase, string> = { nothing: color.inkSoft, loading: '#d9930d', ready: color.leaf, error: color.sauce }
  return (
    <g>
      <RowLabel y={418}>{w.road}</RowLabel>
      <path d="M190 410H920" stroke={color.track} strokeWidth={14} strokeLinecap="round" />
      <path d={`M190 410H${190 + trip * 730}`} stroke={lost ? color.sauce : color.counter} strokeWidth={14} strokeLinecap="round" />
      <g transform={`translate(${190 + trip * 730} 410) rotate(${lost ? 24 : 0})`}>
        <rect x={-20} y={-26} width={40} height={50} rx={4} fill="#fffdf6" stroke={color.ink} strokeWidth={3} />
        <path d="M-11-13H11M-11-2H11M-11 9H4" stroke={color.inkSoft} strokeWidth={3} />
      </g>
      <RowLabel y={493}>{w.window}</RowLabel>
      {boxes.map((box, i) => {
        const on = Math.max(box === phase ? 1 : 0, all)
        return (
          <Node key={box} x={270 + i * 200} y={485} width={172} height={50} size={25} text={w[box]}
            fill={on > 0.5 ? tint[box] : color.track} ink={on > 0.5 ? '#fff' : color.inkSoft} />
        )
      })}
    </g>
  )
}

/** Question 1 is asked first, but its answer comes back last. */
function Race({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const now = clamp((time - at('order') - 0.5) / 6)
  const x = (v: number) => 190 + v * 600
  const row = (y: number, label: string, from: number, to: number, order: 0 | 1) => (
    <g>
      <RowLabel y={y + 24}>{label}</RowLabel>
      <rect x={190} y={y} width={600} height={34} rx={6} fill={color.track} />
      {now > from && <rect x={x(from)} y={y} width={(Math.min(now, to) - from) * 600} height={34} rx={6} fill={orderColor[order]} />}
      <Mark x={830} y={y + 17} ok={order === 1} opacity={order === 1 ? ramp(now, to, 0.05) : ramp(time, at('ignore') + 1)} />
      {order === 0 && (
        <text x={x(1) - 12} y={y + 24} fontSize={21} fontWeight={650} textAnchor="end" fill="#fff" opacity={ramp(now, 0.97, 0.03)}>
          {w.late}
        </text>
      )}
    </g>
  )
  return (
    <g>
      {row(402, w.q1, 0, 1, 0)}
      {row(462, w.q2, 0.2, 0.55, 1)}
    </g>
  )
}
