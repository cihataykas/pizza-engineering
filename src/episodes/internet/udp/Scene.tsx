import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { Carton, NET } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Slice } from '../../../shop/Pizza'
import { Street, Stripes } from '../../../shop/Street'
import { Garland } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
/** One slice leaves every second and flies this long. */
const FLIGHT = 1.5
/** The slice that falls down. */
const LOST = Math.ceil(at('fall'))

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time >= at('where') && time < at('faster') ? <Call {...part} /> : <Festival time={time} />}
      <Plate x={480} y={276} size={38} text="UDP" opacity={show('name', 'small') + show('recap')} />
      <Board>
        {time < at('stop') ? <Slots {...part} />
          : time < at('name') ? <Two {...part} />
          : time < at('small') || time >= at('recap') ? <OneWay {...part} />
          : time < at('where') ? <Without {...part} />
          : time < at('faster') ? <Uses {...part} />
          : time < at('care') ? <SameRoad {...part} />
          : <Layers {...part} />}
      </Board>
      <Cut time={time} at={[at('where'), at('faster')]} />
    </>
  )
}

function Festival({ time }: { time: number }) {
  const falling = time >= at('fall') && time < at('stop')
  const stopped = time >= at('stop') && time < at('on')
  const floor = clamp((time - LOST - FLIGHT * 0.62) / 0.5)
  const first = Math.max(0, Math.floor(time - FLIGHT))
  return (
    <g>
      <Street />
      <Garland y={16} time={time} />
      <g transform="translate(150 324)">
        <rect x={-104} y={-216} width={10} height={216} fill={color.woodDark} /><rect x={94} y={-216} width={10} height={216} fill={color.woodDark} />
        <Stripes x={-116} y={-228} width={232} count={8} />
      </g>
      <Person x={160} y={340} look={OWNER} time={time} mood={stopped ? -0.4 : 0.9} arms={!stopped && time % 1 < 0.35 ? 'point' : 'hold'} />
      <rect x={52} y={272} width={196} height={60} rx={5} fill={color.wood} /><rect x={44} y={264} width={212} height={14} rx={5} fill={color.woodDark} />
      <Slice x={92} y={250} size={34} /><Slice x={132} y={250} size={34} />
      <Person x={790} y={362} look={2} time={time} facing={-1} mood={stopped ? -0.8 : 0.9} arms={stopped ? 'down' : 'hold'} />
      {stopped
        ? <g>{[0, 1, 2, 3].map((i) => <g key={i} opacity={ramp(time, at('stop') + 0.6 + i * 0.5)}><Slice x={300 + i * 54} y={230} size={38} /></g>)}<Bubble x={790} y={170} shift={-40} text="…?" size={30} opacity={ramp(time, at('stop') + 3)} /></g>
        : Array.from({ length: 4 }, (_, k) => {
          const n = first + k
          const p = (time - n) / FLIGHT
          if (p <= 0 || p >= 1) return null
          if (n === LOST && p > 0.62) return null
          return <g key={n} transform={`translate(${mix(226, 744, p)} ${mix(230, 246, p) - Math.sin(p * Math.PI) * 120}) rotate(${p * 300})`}><Slice x={0} y={0} size={42} /></g>
        })}
      {(falling || time >= at('on')) && time < at('name') && floor > 0 && (
        <g><g transform={`translate(${mix(546, 566, floor)} ${mix(128, 336, ease(floor))}) rotate(${150 + floor * 40})`}><Slice x={0} y={0} size={42} /></g><Mark x={618} y={338} ok={false} opacity={ramp(floor, 0.8, 0.2)} /></g>
      )}
    </g>
  )
}

/** A video call: the picture is old, or it is new and has a small hole. */
function Call({ time, w }: Part) {
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {[0, 1].map((i) => {
        const hole = i === 1 && (time * 1.3) % 3 < 0.35
        return (
          <Phone key={i} x={250 + i * 290} y={24} width={180} height={310}>
            <rect width={180} height={310} fill={i ? '#ffe9b0' : '#cfe6c4'} />
            <Person x={90} y={330} look={i ? 2 : 1} time={time} scale={1.32} mood={0.9} arms={i ? 'wave' : 'down'} />
            {hole && <g fill="#8fa3a8"><rect x={24} y={90} width={62} height={34} /><rect x={86} y={124} width={56} height={30} /></g>}
            <circle cx={90} cy={276} r={20} fill={color.sauce} /><path d="M80 279Q90 270 100 279" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
          </Phone>
        )
      })}
      <Plate x={850} y={184} size={26} text={w.now} fill={color.leaf} />
    </g>
  )
}

function Slot({ x, y, state, n }: { x: number; y: number; state: 'empty' | 'full' | 'lost' | 'late'; n: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-36} y={-27} width={72} height={54} rx={8} fill={state === 'full' ? '#fff3cf' : state === 'late' ? '#fbe3de' : 'none'} stroke={state === 'full' ? '#d9930d' : state === 'late' || state === 'lost' ? color.sauce : color.muted} strokeWidth={3.5} strokeDasharray={state === 'full' || state === 'late' ? undefined : '9 7'} />
      {state === 'lost' ? <Mark x={0} y={0} ok={false} /> : state !== 'empty' && <text y={11} fontSize={31} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>}
    </g>
  )
}

/** Every second has its place. The slice with number 5 is the one that falls. */
function Slots({ time, w }: Part) {
  return (
    <g>
      <Word x={28} y={466} text={w.gets} size={27} room={180} weight={700} />
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => {
        const landed = time >= LOST - 4 + i - 1 + FLIGHT + (n > 4 ? 1 : 0)
        const lost = n === 5 && time >= LOST + FLIGHT
        return <Slot key={n} x={250 + i * 90} y={456} n={n} state={lost ? 'lost' : landed && n !== 5 ? 'full' : 'empty'} />
      })}
    </g>
  )
}

function Two({ time, w }: Part) {
  const go = time >= at('on')
  const shown = go ? 8 : 4 + Math.floor(clamp((time - at('stop') - 1.6) / 3.6) * 4)
  return (
    <g>
      <Word x={28} y={430} text={w.stopped} size={26} room={184} weight={700} />
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => <Slot key={n} x={250 + i * 90} y={420} n={n} state={n <= 4 ? 'full' : n <= shown ? 'late' : 'empty'} />)}
      {go
        ? <g opacity={ramp(time, at('on') + 0.4)}><Word x={28} y={504} text={w.gets} size={26} room={184} weight={700} />{[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => <Slot key={n} x={250 + i * 90} y={494} n={n} state={n === 5 ? 'lost' : n < 5 || time > at('on') + 0.8 + (n - 5) * 0.8 ? 'full' : 'empty'} />)}</g>
        : <g opacity={ramp(time, at('stop') + 2.4)}><path d="M576 458V470H916V458" fill="none" stroke={color.sauce} strokeWidth={5} /><Word x={746} y={508} anchor="middle" text={w.late} size={29} room={320} weight={700} fill={color.sauce} /></g>}
    </g>
  )
}

/** Boxes go out, and nothing comes back. */
function OneWay({ time, w }: Part) {
  return (
    <g>
      <Node x={130} y={452} width={180} height={80} size={30} text={w.send} fill={NET} ink="#fff" />
      <Node x={830} y={452} width={180} height={80} size={30} text="Leo" fill={color.leaf} ink="#fff" />
      <Arrow from={[234, 474]} to={[724, 474]} stroke={color.muted} width={5} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const p = (time * 0.36 + i / 6) % 1; return <Carton key={i} x={mix(250, 710, p)} y={466} size={0.95} opacity={i === 2 && p > 0.55 ? 0 : Math.min(1, p * 14, (1 - p) * 14)} /> })}
      <Word x={480} y={514} anchor="middle" text={w.none} size={26} room={440} fill={color.inkSoft} opacity={time >= at('recap') ? 0 : ramp(time, at('name') + 3.4)} />
    </g>
  )
}

function Without({ time, w }: Part) {
  return (
    <g>
      {[w.hello, w.count, w.again].map((text, i) => {
        const on = ramp(time, at('small') + 0.5 + i * 0.9)
        return <g key={text}><Node x={172 + i * 308} y={426} width={284} height={58} size={27} text={text} fill={on > 0.5 ? '#fbe3de' : color.track} stroke={on > 0.5 ? color.sauce : 'none'} /><Mark x={298 + i * 308} y={398} ok={false} opacity={on} /></g>
      })}
      {[['TCP', 20, color.muted], ['UDP', 8, NET]].map(([name, bytes, tone], i) => (
        <g key={name} opacity={ramp(time, at('small') + 3.6)}>
          <text x={60 + i * 500} y={514} fontSize={27} fontWeight={750} fill={color.ink}>{name}</text>
          <rect x={130 + i * 500} y={490} width={(bytes as number) * 11} height={30} rx={5} fill={tone as string} /><text x={142 + i * 500 + (bytes as number) * 11} y={514} fontSize={26} fill={color.ink}>{bytes} {w.bytes}</text>
        </g>
      ))}
    </g>
  )
}

function Uses({ time, w }: Part) {
  return (
    <g>
      {[[w.video, 'UDP', true], [w.game, 'UDP', true], [w.mail, 'TCP', false]].map(([text, by, ok], i) => (
        <g key={i} opacity={ramp(time, at('where') + 0.4 + i * 1.1)}>
          <Node x={172 + i * 308} y={426} width={284} height={62} size={27} text={text as string} fill={ok ? NET : color.track} ink={ok ? '#fff' : color.ink} />
          <text x={172 + i * 308} y={502} fontSize={32} fontWeight={800} textAnchor="middle" fill={ok ? NET : color.inkSoft}>{by}</text>
        </g>
      ))}
    </g>
  )
}

/** The same road and the same speed. TCP stands still while it waits for a lost box. */
function SameRoad({ time, w }: Part) {
  const t = time - at('faster')
  const held = clamp(t - 2, 0, 2.2)
  return (
    <g>
      {['TCP', 'UDP'].map((name, i) => {
        const y = 420 + i * 72
        const moved = (i ? t : t - held) * 100
        return (
          <g key={name}>
            <text x={32} y={y + 11} fontSize={31} fontWeight={800} fill={color.ink}>{name}</text>
            <rect x={130} y={y - 28} width={640} height={56} rx={8} fill="#6b7a77" /><path d={`M136 ${y}H764`} stroke="#fff" strokeWidth={3} strokeDasharray="18 16" opacity={0.4} />
            {Array.from({ length: 5 }, (_, k) => { const x = 160 + ((moved + k * 116) % 580); return <Carton key={k} x={x} y={y + 21} size={0.95} opacity={Math.min(1, (x - 150) / 20, (742 - x) / 14)} /> })}
            {i === 0 && <Plate x={860} y={y} size={24} text={w.waits} fill={color.sauce} opacity={held > 0 && held < 2.2 ? 1 : 0} />}
          </g>
        )
      })}
    </g>
  )
}

function Layers({ time, w }: Part) {
  return (
    <g>
      {[[w.program, w.task, color.leaf], ['UDP', w.only, NET]].map(([name, text, tone], i) => (
        <g key={i} opacity={i ? 1 : ramp(time, at('care') + 1)}>
          <Node x={250} y={418 + i * 72} width={400} height={60} size={29} text={name!} fill={tone!} ink="#fff" />
          <Word x={480} y={428 + i * 72} text={text!} size={28} room={440} />
        </g>
      ))}
    </g>
  )
}
