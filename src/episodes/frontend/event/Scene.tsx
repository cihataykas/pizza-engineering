import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PAVEMENT } from '../../../shop/Storefront'
import { DOOR, Entrance } from '../../../shop/Window'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { hello: 'Hello?', welcome: 'Welcome!', looks: 'Looks', tables: 'Tables', event: 'Event', nobody: 'nobody', opens: 'opens the door', waits: 'waits', works: 'runs', what: 'what', which: 'which', where: 'where', button: 'button', card: 'card', page: 'page', click: 'click', key: 'key press', scroll: 'scroll' },
  tr: { hello: 'Kimse\nyok mu?', welcome: 'Hoş geldin!', looks: 'Bakış', tables: 'Masalar', event: 'Event', nobody: 'kimse yok', opens: 'kapıyı açar', waits: 'bekliyor', works: 'çalışıyor', what: 'ne', which: 'hangisi', where: 'nerede', button: 'düğme', card: 'kart', page: 'sayfa', click: 'tıklama', key: 'tuş', scroll: 'kaydırma' },
} satisfies Record<Lang, Record<string, string>>

const BELL_X = 292
const TABLES = 4
/** The moments the waiter looks outside. */
const LOOKS = [at('open') + 2.6, at('check') + 0.6, at('check') + 4.4]
const RING = at('ring') + 1.8
const LAST_RING = at('bubble') + 1
/** The waiter walks between the door and the tables. */
const path = [
  [0, 620], ...LOOKS.flatMap((t) => [[t - 1.1, 620], [t, DOOR.x], [t + 1.2, DOOR.x], [t + 2.2, 620]] as const),
] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const bell = time >= at('bell')
  const looking = LOOKS.reduce((sum, t) => Math.max(sum, ramp(time, t - 0.2, 0.3) * (1 - ramp(time, t + 1.1, 0.3))), 0)
  const answered = ramp(time, RING + 1.8, 0.4)
  const open = bell ? answered : looking
  const set = bell ? clamp((time - at('bell') - 1) / 7.4) * TABLES : 0
  const waiterX = bell ? (time < RING + 0.4 ? 580 + Math.floor(Math.min(set, 3.9)) * 88 : mix(844, DOOR.x, ease(clamp((time - RING - 0.4) / 1.5)))) : follow(path, time, ease)
  const moving = bell ? time > RING + 0.4 && time < RING + 1.9 : LOOKS.some((t) => (time > t - 1.1 && time < t) || (time > t + 1.2 && time < t + 2.2))
  const guestX = bell ? mix(-50, 222, ease(clamp((time - at('ring') + 0.4) / 1.8))) : mix(-50, 250, ease(clamp((time - at('miss') - 0.2) / 2.6)))
  const pull = Math.max(...[RING, LAST_RING].map((t) => ramp(time, t - 0.2, 0.2) * (1 - ramp(time, t + 0.3, 0.3))))
  const sound = Math.max(...[RING, LAST_RING].map((t) => (time > t && time < t + 2.2 ? 1 - (time - t) / 2.2 : 0)))

  return (
    <>
      <Entrance
        open={open}
        inside={
          <>
            <Person x={waiterX} y={waiterX < 460 ? 352 : 342} look={WAITER} time={time} facing={waiterX < 460 || (moving && bell) ? -1 : 1} walking={moving}
              mood={bell ? 1 : time > at('miss') ? 0 : -0.3} arms={bell && time < RING ? 'point' : 'down'} />
            {Array.from({ length: TABLES }, (_, i) => <Table key={i} x={594 + i * 90} set={clamp((set - i) * 2)} />)}
          </>
        }
      >
        {bell && (
          <g opacity={ramp(time, at('bell') + 0.4)}>
            <path d={`M${BELL_X} 196V${256 + pull * 12}`} stroke={color.woodDark} strokeWidth={4} />
            <circle cx={BELL_X} cy={262 + pull * 12} r={8} fill={color.sauce} />
            <path d={`M${BELL_X - 16} 150H${BELL_X + 16}`} stroke={color.counterDark} strokeWidth={8} strokeLinecap="round" />
            <g transform={`rotate(${Math.sin(time * 26) * 20 * sound} ${BELL_X} 154)`}>
              <circle cx={BELL_X} cy={202} r={7} fill={color.woodDark} />
              <path d={`M${BELL_X} 154q-18 2-18 24q0 12-8 20h52q-8-8-8-20q0-22-18-24Z`} fill="#e9b949" stroke="#8a5a14" strokeWidth={2.5} />
              <path d={`M${BELL_X - 9} 166q-4 10-3 22`} stroke="#fff" strokeWidth={3.5} opacity={0.7} strokeLinecap="round" fill="none" />
            </g>
            {sound > 0 && [0, 1, 2].map((i) => {
              const p = ((1 - sound) * 3 + i / 3) % 1
              return <circle key={i} cx={BELL_X} cy={180} r={30 + p * 70} fill="none" stroke={color.cheese} strokeWidth={5} opacity={(1 - p) * sound} />
            })}
          </g>
        )}
      </Entrance>
      <Person x={guestX} y={PAVEMENT} look={3} time={time} walking={bell ? time > at('ring') - 0.4 && time < at('ring') + 1.4 : time > at('miss') && time < at('miss') + 2.8}
        mood={bell ? (answered > 0.5 ? 1 : 0.3) : time > at('miss') + 3 ? -0.8 : 0} arms={bell && (pull > 0 || (time > RING - 0.3 && time < RING + 0.6)) ? 'point' : 'down'} />
      <Bubble x={250} y={180} shift={-30} text={w.hello} opacity={ramp(time, at('miss') + 3) * show('miss', 'bell')} />
      <Bubble x={DOOR.x + 6} y={168} shift={24} text={w.welcome} opacity={answered * show('ring', 'name')} />
      <Plate x={710} y={62} size={36} text="Event" opacity={show('name', 'listener') + show('recap')} />

      <Board>
        {!bell ? <Checking time={time} w={w} />
          : time >= at('bubble') && time < at('recap') ? <Rising time={time} w={w} />
          : time >= at('info') && time < at('bubble') ? <Details time={time} w={w} />
          : <Listening time={time} w={w} set={set} />}
      </Board>
      <Cut time={time} at={[at('bell')]} />
    </>
  )
}

function Table({ x, set }: { x: number; set: number }) {
  return (
    <g>
      <rect x={x - 4} y={272} width={8} height={40} fill={color.woodDark} />
      <ellipse cx={x} cy={270} rx={38} ry={10} fill={set > 0 ? '#fffdf6' : color.wood} />
      {set > 0 && <path d={`M${x - 38} 270Q${x} ${270 + 24 * set} ${x + 38} 270V${270 + 10 * set}Q${x} ${270 + 32 * set} ${x - 38} ${270 + 10 * set}Z`} fill="#d8412f" opacity={0.85} />}
      {set > 0.5 && <Pizza x={x} y={264} size={20} order={0} baked={1} />}
    </g>
  )
}

/** Each look costs time, and finds nothing. */
function Checking({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  return (
    <g>
      <RowLabel y={432}>{w.looks}</RowLabel>
      {LOOKS.map((t, i) => {
        const p = ramp(time, t, 0.3)
        return (
          <g key={t}>
            <rect x={170 + i * 236} y={400} width={222} height={48} rx={7} fill={color.track} />
            <g opacity={p}>
              <text x={186 + i * 236} y={432} fontSize={24} fontWeight={650} fill={color.ink}>{w.nobody}</text>
              <Mark x={362 + i * 236} y={424} ok={false} opacity={p} />
            </g>
          </g>
        )
      })}
      <RowLabel y={502}>{w.tables}</RowLabel>
      <Tally x={170} y={478} total={TABLES} done={0} size={34} gap={10} />
      <text x={362} y={504} fontSize={26} fontWeight={700} fill={color.ink}>0 / {TABLES}</text>
    </g>
  )
}

/** The event travels to the listener, and only then does the code run. */
function Listening({ time, w, set }: { time: number; w: (typeof words)[Lang]; set: number }) {
  const named = time >= at('name') && time < at('listener')
  const again = time >= at('listener') ? (time - at('listener') - 1.5) / 5 : (time - RING) / 3
  const travel = clamp(again * 2.4)
  const runs = again > 0.42 && again < 1
  const kinds = [w.click, w.key, w.scroll]
  return (
    <g>
      {named ? kinds.map((kind, i) => (
        <Node key={kind} x={122} y={404 + i * 50} width={188} height={42} text={kind} size={24} fill={color.cheese} opacity={ramp(time, at('name') + 1.6 + i * 1.2, 0.4)} />
      )) : <Node x={122} y={432} width={188} height={58} text={w.event} size={27} fill={color.cheese} opacity={again > 0 ? 1 : 0.35} />}
      <Arrow from={[230, named ? 454 : 432]} to={[348, named ? 454 : 432]} stroke={color.muted} />
      {again > 0 && again < 0.42 && <circle cx={mix(232, 340, travel)} cy={432} r={12} fill={color.sauce} />}
      <Node x={476} y={named ? 454 : 432} width={236} height={58} text="listener" mono size={27} fill={runs ? color.leaf : color.ink} ink="#fff" />
      <Arrow from={[604, named ? 454 : 432]} to={[668, named ? 454 : 432]} stroke={runs ? color.leaf : color.muted} />
      <Node x={806} y={named ? 454 : 432} width={246} height={58} text={w.opens} size={25} fill={runs || (again >= 1 && time < at('name')) ? color.leaf : color.track} ink={runs || (again >= 1 && time < at('name')) ? '#fff' : color.inkSoft} />
      {!named && (
        <g>
          <text x={476} y={492} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{runs ? w.works : w.waits}</text>
          <text x={28} y={510} fontSize={23} fontWeight={650} fill={color.ink}>{w.tables}</text>
          <Tally x={140} y={488} total={TABLES} done={set} size={26} />
        </g>
      )}
    </g>
  )
}

/** The note that arrives together with the event. */
function Details({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const rows = [[w.what, 'click'], [w.which, '"Order"'], [w.where, 'x: 412, y: 230']] as const
  return (
    <g>
      <Node x={140} y={454} width={200} height={62} text={w.event} size={28} fill={color.cheese} />
      <Arrow from={[252, 454]} to={[330, 454]} stroke={color.muted} />
      <rect x={350} y={384} width={560} height={144} rx={8} fill={color.track} />
      {rows.map(([label, value], i) => (
        <g key={label} opacity={ramp(time, at('info') + 1.4 + i * 1.5)}>
          <text x={378} y={418 + i * 44} fontSize={24} fontWeight={650} fill={color.inkSoft}>{label}</text>
          <text className="code" x={530} y={418 + i * 44} fontSize={24} fontWeight={650} fill={color.ink}>{value}</text>
        </g>
      ))}
    </g>
  )
}

/** Button inside card inside page: the click passes through all of them. */
function Rising({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const stopped = time >= at('stop')
  const t = stopped ? time - at('stop') - 1.4 : time - at('bubble') - 2
  const heard = (step: number) => ramp(t, step * (stopped ? 1.4 : 1.8), 0.4) * (stopped && step > 0 ? 0 : 1)
  const boxes = [
    { x: 380, y: 437, width: 200, height: 48, text: w.button },
    { x: 280, y: 412, width: 400, height: 88, text: w.card },
    { x: 170, y: 390, width: 620, height: 140, text: w.page },
  ]
  return (
    <g>
      {boxes.toReversed().map((box, i) => {
        const step = 2 - i
        const on = heard(step)
        return (
          <g key={box.text}>
            <rect x={box.x} y={box.y} width={box.width} height={box.height} rx={8} fill={step === 0 ? color.counter : step === 1 ? '#fffdf6' : color.track} stroke={on > 0.5 ? color.leaf : color.muted} strokeWidth={on > 0.5 ? 6 : 2.5} />
            <text x={step === 0 ? 480 : box.x + 16} y={step === 0 ? 469 : box.y + (step === 1 ? 50 : 82)} fontSize={24} fontWeight={650} textAnchor={step === 0 ? 'middle' : 'start'} fill={step === 0 ? '#fff' : color.ink}>{box.text}</text>
            <g opacity={on}>
              <circle cx={box.x + box.width - 6} cy={box.y + 6} r={18} fill={color.leaf} />
              <text x={box.x + box.width - 6} y={box.y + 14} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{step + 1}</text>
            </g>
          </g>
        )
      })}
      {stopped && (
        <g opacity={ramp(time, at('stop') + 0.6)}>
          <path d="M372 427H588" stroke={color.sauce} strokeWidth={8} strokeLinecap="round" />
          <Mark x={480} y={402} ok={false} />
        </g>
      )}
    </g>
  )
}
