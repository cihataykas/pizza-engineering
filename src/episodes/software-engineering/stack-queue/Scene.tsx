import { clamp, during, ease, follow, mix, ramp, type Keyframe, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Dish, Monitor, Printer } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { orderOut } from './order'
import { script } from './script'

const { at } = script
const words = {
  en: { in: 'In', out: 'Out', first: 'I was\nfirst!', tired: 'I’m\nleaving!', undo: 'Undo', base: 'Add sauce', cheese: 'Add cheese', pine: 'Add pineapple', oops: 'Oops!', back: 'Back button', same: 'works the same way', page: 'Page', top: 'top', newest: 'newest first', oldest: 'oldest first', memory: 'Memory', full: 'FULL', printer: 'Printer', changes: 'Changes', middle: 'not from the middle' },
  tr: { in: 'Giren', out: 'Çıkan', first: 'İlk ben\ngeldim!', tired: 'Ben\ngidiyorum!', undo: 'Geri al', base: 'Sos koy', cheese: 'Peynir koy', pine: 'Ananas koy', oops: 'Olmadı!', back: 'Geri tuşu', same: 'da böyle çalışır', page: 'Sayfa', top: 'üst', newest: 'önce en yeni', oldest: 'önce en eski', memory: 'Bellek', full: 'DOLU', printer: 'Yazıcı', changes: 'Değişiklikler', middle: 'ortadan çıkılmaz' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const ITEMS = [1, 2, 3, 4]
const TONES = ['#d8412f', '#2b8a57', '#c47f06', '#4b6cb0', '#8a5aa8'] as const

/** When plate `n` lands on the pile, and when it is taken away again. */
const landsAt = (n: number) => at('open') + 0.6 + (n - 1) * 1.45
const leavesAt = (n: number) => at('pile') + 1.6 + orderOut(ITEMS, 'stack').indexOf(n) * 1.5
/** When guest `n` is served. */
const servedAt = (n: number) => at('line') + 2.4 + orderOut(ITEMS, 'queue').indexOf(n) * 1.4

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const both = (time >= at('name') && time < at('undo')) || time >= at('recap')
  return (
    <>
      <PlainWall />
      {time < at('line') ? <Pile {...part} />
        : time < at('unfair') ? <Line {...part} />
        : time < at('name') ? <Unfair {...part} />
        : both ? <Both {...part} />
        : time < at('print') ? <Undo {...part} />
        : time < at('leave') ? <Print {...part} />
        : time < at('full') ? <Leave {...part} />
        : <Full {...part} />}
      {both && <Plate x={250} y={40} size={34} text="Stack" opacity={time < at('ends') ? ramp(time, at('name') + 0.4) : show('ends', 'undo') || show('recap')} />}
      {both && <Plate x={720} y={40} size={34} text="Queue" opacity={time < at('ends') ? ramp(time, at('name') + 3) : show('ends', 'undo') || show('recap')} />}

      <Board>
        {time < at('line') ? <Orders {...part} kind="stack" />
          : time < at('unfair') ? <Orders {...part} kind="queue" />
          : time < at('name') ? <Waiting {...part} />
          : both ? <Ends {...part} />
          : time < at('print') ? <Changes {...part} />
          : time < at('leave') ? <Pages {...part} />
          : time < at('full') ? <Locked {...part} />
          : <Bars {...part} />}
      </Board>
      <Cut time={time} at={[at('line'), at('unfair'), at('name'), at('undo'), at('print'), at('leave'), at('full'), at('recap')]} />
    </>
  )
}

const STACK_X = 480
const LAYER = 24

function Pile({ time }: Part) {
  const next = ITEMS.find((n) => landsAt(n) > time)
  const near = next ? clamp(1 - (landsAt(next) - time) / 0.7) : 0
  const last = ITEMS.filter((n) => landsAt(n) <= time).at(-1)
  const away = last ? clamp((time - landsAt(last)) / 0.7) : 1
  const waiterX = next && near > 0 ? mix(210, 350, ease(near)) : next || away < 1 ? mix(350, 210, ease(away)) : 210
  const taking = time >= at('pile')
  return (
    <g>
      <Cook x={806} time={time} pose="standing" look={-0.8} mood={0.9} />
      <Bench x={330} width={590} />
      <Person x={waiterX - 90} y={364} look={WAITER} time={time} mood={0.7} arms={next && near > 0 ? 'hold' : 'down'} walking={(near > 0 && near < 1) || (away > 0 && away < 1)} />
      {ITEMS.map((n) => {
        const lands = landsAt(n)
        const carry = clamp((time - lands + 0.7) / 0.7)
        if (carry <= 0) return null
        const drop = ramp(time, lands - 0.35, 0.35)
        const go = taking ? ramp(time, leavesAt(n), 0.9) : 0
        const spot = 256 - (n - 1) * LAYER
        const out = ITEMS.length - n
        const x = mix(mix(waiterX - 60, STACK_X, drop), 660, go)
        const y = mix(mix(300, spot, drop), 256 - out * LAYER, go) - Math.sin(go * Math.PI) * 70
        return <Dish key={n} x={x} y={y} text={String(n)} width={128} tone={['#fbe3df', '#dff1e7', '#fdeecb', '#dfe8f8'][n - 1]} />
      })}
    </g>
  )
}

const lineX = (place: number) => 560 - place * 128

/** A guest with a big number over the head. */
function Numbered({ x, n, time, mood = 0.6, walking = false, facing = 1, happy = false, opacity = 1 }: {
  x: number; n: number; time: number; mood?: number; walking?: boolean; facing?: number; happy?: boolean; opacity?: number
}) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <Person x={x} y={364} look={n - 1} time={time} mood={mood} walking={walking} facing={facing} arms={happy ? 'hold' : 'down'} scale={0.94} />
      {happy && <Pizza x={x} y={296} size={30} order={n - 1} baked={1} />}
      <circle cx={x} cy={162} r={20} fill={TONES[n - 1]} />
      <text x={x} y={171} fontSize={26} fontWeight={750} textAnchor="middle" fill="#fff">{n}</text>
    </g>
  )
}

function Desk({ time, serving }: { time: number; serving: boolean }) {
  return (
    <g>
      <Cook x={760} time={time} pose={serving ? 'making' : 'standing'} look={-0.7} mood={0.9} />
      <Bench x={672} width={176} />
    </g>
  )
}

function Line({ time }: Part) {
  const start = at('line')
  return (
    <g>
      <Desk time={time} serving={time > start + 1.8} />
      {ITEMS.map((n) => {
        const come = ramp(time, start + 0.1 + (n - 1) * 0.35, 1)
        const place = ITEMS.filter((m) => m < n).reduce((sum, m) => sum - ramp(time, servedAt(m) + 0.7, 0.6), n - 1)
        const gone = clamp((time - servedAt(n) - 0.2) / 1.2)
        const x = gone > 0 ? mix(lineX(0), 636, ease(gone)) : mix(-60 - n * 40, lineX(place), come)
        const moving = (come > 0 && come < 1) || gone > 0 || (place % 1 > 0.02 && place % 1 < 0.98)
        return <Numbered key={n} x={x} n={n} time={time} walking={moving} opacity={1 - ramp(gone, 0.55, 0.45)} happy={time > servedAt(n)} mood={time > servedAt(n) ? 1 : 0.3} />
      })}
    </g>
  )
}

/** The last guest is always served first, and new guests keep coming. */
function Unfair({ time, w }: Part) {
  const start = at('unfair')
  const jump = [0, 1].map((i) => start + 1.6 + i * 2.6)
  return (
    <g>
      <Desk time={time} serving />
      {[1, 2, 3].map((n) => <Numbered key={n} x={lineX(n - 1)} n={n} time={time} mood={-1} />)}
      {[4, 5].map((n, i) => {
        const t = jump[i]!
        const x = follow([[t - 1.4, -60], [t - 0.3, lineX(3)], [t, lineX(3)], [t + 1.1, 640]] satisfies Keyframe[], time)
        return <Numbered key={n} x={x} n={n} time={time} walking={time > t - 1.4 && time < t + 1.1 && !(time > t - 0.3 && time < t)} opacity={1 - ramp(time, t + 1.8, 0.4)} happy={time > t + 1} mood={1} />
      })}
      <Bubble x={lineX(0)} y={136} text={w.first} opacity={Math.min(ramp(time, start + 2.6), during(script, time, 'unfair', 'name'))} />
    </g>
  )
}

function Orders({ time, w, kind }: Part & { kind: 'stack' | 'queue' }) {
  const stack = kind === 'stack'
  const enters = (n: number) => (stack ? landsAt(n) : at('line') + 0.7 + (n - 1) * 0.35)
  const leaves = stack ? leavesAt : servedAt
  return (
    <g>
      {[w.in, w.out].map((name, row) => (
        <g key={name}>
          <RowLabel x={150} y={432 + row * 72}>{name}</RowLabel>
          {(row ? orderOut(ITEMS, kind) : ITEMS).map((n, i) => {
            const shown = ramp(time, row ? leaves(n) + 0.3 : enters(n), 0.4)
            return (
              <g key={n}>
                <Node x={330 + i * 130} y={423 + row * 72} width={96} height={56} text="" />
                <Node x={330 + i * 130} y={423 + row * 72} width={96} height={56} size={34} text={String(n)} fill={TONES[n - 1]} ink="#fff" opacity={shown} />
                {i < 3 && <path d={`M${384 + i * 130} ${423 + row * 72}h18`} stroke={color.muted} strokeWidth={4} strokeLinecap="round" />}
              </g>
            )
          })}
        </g>
      ))}
    </g>
  )
}

/** How long each guest has waited when the last one always goes first. */
function Waiting({ time }: Part) {
  const start = at('unfair')
  return (
    <g>
      {[1, 2, 3, 4, 5].map((n, i) => {
        const end = n < 4 ? Infinity : start + 2.6 + (n - 4) * 2.6
        const from = n < 5 ? start : start + 2.8
        const width = clamp((Math.min(time, end) - from) / 7.5) * 700
        const y = 388 + i * 30
        return (
          <g key={n}>
            <circle cx={66} cy={y + 11} r={14} fill={TONES[n - 1]} />
            <text x={66} y={y + 18} fontSize={20} fontWeight={750} textAnchor="middle" fill="#fff">{n}</text>
            <rect x={100} y={y} width={740} height={22} rx={5} fill={color.track} />
            <rect x={100} y={y} width={width} height={22} rx={5} fill={n < 4 ? color.sauce : color.leaf} />
            {n > 3 && <Mark x={116 + width} y={y + 11} ok r={11} opacity={ramp(time, end)} />}
          </g>
        )
      })}
    </g>
  )
}

/** A pile and a line next to each other. */
function Both({ time }: Part) {
  const beat = time >= at('ends') && time < at('undo') ? ((time - at('ends') - 1) % 3.2) / 3.2 : -1
  const go = beat > 0 ? ramp(beat, 0.05, 0.4) : 0
  const come = beat > 0 ? ramp(beat, 0.5, 0.4) : 1
  const top = beat > 0 ? (beat < 0.5 ? go : 1 - come) : 0
  return (
    <g>
      <rect x={100} y={262} width={300} height={106} fill="url(#front)" />
      <rect x={88} y={254} width={324} height={18} rx={5} fill="url(#marble)" />
      {ITEMS.map((n) => <Dish key={n} x={250} y={256 - (n - 1) * LAYER - (n === 4 ? top * 70 : 0)} text={String(n)} width={140} opacity={n === 4 ? 1 - top : 1} tone={['#fbe3df', '#dff1e7', '#fdeecb', '#dfe8f8'][n - 1]} />)}
      <path d="M480 0V346" stroke="#fff" strokeWidth={5} />
      {ITEMS.map((n) => {
        const base = 880 - (n - 1) * 108
        const x = n === 1 ? base + go * 130 : base
        return <Numbered key={n} x={x} n={n} time={time} opacity={n === 1 ? (beat > 0 ? (beat < 0.5 ? 1 - go : come) : 1) : 1} />
      })}
    </g>
  )
}

/** Where things go in and where they come out. */
function Ends({ time, w }: Part) {
  const recap = time >= at('recap')
  const arrows = recap ? 1 : ramp(time, at('ends') + 1)
  return (
    <g>
      {[0, 1, 2].map((i) => <rect key={i} x={170} y={500 - i * 32} width={150} height={28} rx={5} fill={i === 2 ? color.sauce : '#d5e6df'} />)}
      {arrows > 0 && (
        <g opacity={arrows}>
          <Arrow from={[96, 408]} to={[160, 440]} stroke={color.leaf} width={6} />
          <Arrow from={[330, 440]} to={[394, 408]} stroke={color.sauce} width={6} />
          <text x={86} y={404} fontSize={25} fontWeight={700} textAnchor="end" fill={color.leaf}>{w.in}</text>
          <text x={402} y={404} fontSize={25} fontWeight={700} fill={color.sauce}>{w.out}</text>
        </g>
      )}
      <path d="M480 384V526" stroke={color.track} strokeWidth={4} />
      {[0, 1, 2].map((i) => <rect key={i} x={632 + i * 60} y={430} width={54} height={44} rx={5} fill={i === 2 ? color.sauce : '#d5e6df'} />)}
      {arrows > 0 && (
        <g opacity={arrows}>
          <Arrow from={[570, 452]} to={[622, 452]} stroke={color.leaf} width={6} />
          <Arrow from={[818, 452]} to={[870, 452]} stroke={color.sauce} width={6} />
          <text x={562} y={461} fontSize={25} fontWeight={700} textAnchor="end" fill={color.leaf}>{w.in}</text>
          <text x={878} y={461} fontSize={25} fontWeight={700} fill={color.sauce}>{w.out}</text>
        </g>
      )}
      {recap && (
        <g fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>
          <text x={245} y={414} opacity={ramp(time, at('recap') + 1)}>{w.newest}</text>
          <text x={722} y={414} opacity={ramp(time, at('recap') + 4)}>{w.oldest}</text>
        </g>
      )}
    </g>
  )
}

const CHANGES = ['base', 'cheese', 'pine'] as const
const changeAt = (i: number) => at('undo') + 0.5 + i * 0.9
const undone = at('undo') + 4.4

function Undo({ time, w }: Part) {
  const pine = ramp(time, changeAt(2), 0.4) * (1 - ramp(time, undone, 0.5))
  const press = time > undone - 0.3 && time < undone + 0.3
  const made = time < changeAt(0) ? 0.32 : time < changeAt(1) ? 0.5 : 0.69
  return (
    <g>
      <rect x={236} y={300} width={488} height={68} fill="url(#front)" />
      <rect x={224} y={290} width={512} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={480} y={292} width={420} height={208}>
        <rect width={420} height={42} fill={color.counter} />
        <g transform={`translate(76 21) scale(${press ? 0.92 : 1})`}>
          <rect x={-64} y={-16} width={128} height={32} rx={7} fill={press ? color.cheese : '#fff'} />
          <path d="M-46 0H-26M-46 0L-38-8M-46 0L-38 8" stroke={color.ink} strokeWidth={4} strokeLinecap="round" fill="none" />
          <text x={14} y={7.5} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.undo}</text>
        </g>
        <Pizza x={210} y={126} size={104} order={0} made={made} />
        {pine > 0 && [[-46, -14], [-6, -24], [38, -10], [-22, 8], [22, 14], [2, -6]].map(([dx, dy], i) => (
          <path key={i} transform={`translate(${210 + dx!} ${124 + dy!})`} d="M-13 7L0-9L13 7Q0 12-13 7Z" fill="#f7c935" stroke="#c98a1a" strokeWidth={2.5} opacity={pine} />
        ))}
      </Monitor>
      <Person x={124} y={364} look={3} time={time} facing={1} mood={pine > 0.5 ? -0.6 : 0.9} arms={press ? 'point' : 'down'} />
      <Bubble x={124} y={174} text={w.oops} opacity={ramp(time, changeAt(2) + 0.7) * (1 - ramp(time, undone + 0.5, 0.4))} />
    </g>
  )
}

function Changes({ time, w }: Part) {
  return (
    <g>
      <RowLabel y={456}>{w.changes}</RowLabel>
      {CHANGES.map((key, i) => {
        const come = ramp(time, changeAt(i), 0.4)
        const go = i === 2 ? ramp(time, undone, 0.6) : 0
        return <Node key={key} x={360 + go * 90} y={504 - i * 44 - (1 - come) * 24} width={250} height={39} size={24} text={`${i + 1}  ${w[key]}`} fill={i === 2 ? color.sauce : '#d5e6df'} ink={i === 2 ? '#fff' : color.ink} opacity={come * (1 - go)} />
      })}
      <g opacity={ramp(time, at('undo') + 6)}>
        <rect x={596} y={402} width={336} height={104} rx={10} fill={color.track} />
        <path d="M620 454H652M620 454L634 440M620 454L634 468" stroke={color.sauce} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x={674} y={448} fontSize={27} fontWeight={750} fill={color.ink}>{w.back}</text>
        <text x={674} y={480} fontSize={24} fill={color.inkSoft}>{w.same}</text>
      </g>
    </g>
  )
}

const printAt = (n: number) => at('print') + 2 + (n - 1) * 1.7

function Page({ x, y, n, opacity = 1 }: { x: number; y: number; n: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-36} y={-94} width={72} height={94} rx={4} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} />
      <rect x={-36} y={-94} width={72} height={12} rx={4} fill={TONES[n - 1]} />
      <text y={-36} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
      <path d="M-22-20H22M-22-10H10" stroke={color.muted} strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}

function Print({ time }: Part) {
  const done = [1, 2, 3].filter((n) => time > printAt(n) + 0.9).length
  return (
    <g>
      <Bench x={40} width={880} />
      {[1, 2, 3].map((n) => {
        const place = [1, 2, 3].filter((m) => m < n).reduce((sum, m) => sum - ramp(time, printAt(m) + 0.3, 0.6), n - 1)
        const enter = ramp(time, printAt(n), 0.7)
        const out = ramp(time, printAt(n) + 0.9, 0.8)
        const come = ramp(time, at('print') + 0.1 + (n - 1) * 0.35, 0.5)
        return (
          <g key={n}>
            {enter < 1 && <Page x={mix(330 - Math.max(0, place) * 96, 440, enter)} y={256 - enter * 30} n={n} opacity={come * (1 - ramp(enter, 0.6, 0.4))} />}
            {out > 0 && <Page x={mix(560, 700 + (n - 1) * 84, out)} y={256} n={n} opacity={ramp(out, 0, 0.3)} />}
          </g>
        )
      })}
      <Printer x={500} y={256} time={time} busy={time > printAt(1) && done < 3} />
    </g>
  )
}

function Pages({ time, w }: Part) {
  return (
    <g>
      <rect x={424} y={410} width={152} height={86} rx={10} fill={color.ink} />
      <text x={500} y={462} fontSize={27} fontWeight={750} textAnchor="middle" fill="#fff">{w.printer}</text>
      <Arrow from={[368, 453]} to={[414, 453]} stroke={color.leaf} width={6} />
      <Arrow from={[586, 453]} to={[632, 453]} stroke={color.sauce} width={6} />
      {[1, 2, 3].map((n) => {
        const place = [1, 2, 3].filter((m) => m < n).reduce((sum, m) => sum - ramp(time, printAt(m) + 0.3, 0.6), n - 1)
        const enter = ramp(time, printAt(n), 0.7)
        const out = ramp(time, printAt(n) + 0.9, 0.8)
        return (
          <g key={n}>
            <Node x={316 - Math.max(0, place) * 104} y={453} width={92} height={60} size={24} text={`${w.page[0]}. ${n}`} fill={TONES[n - 1]} ink="#fff" opacity={(1 - ramp(enter, 0, 0.35)) * ramp(time, at('print') + 0.1 + (n - 1) * 0.35, 0.5)} />
            <Node x={690 + (n - 1) * 104} y={453} width={92} height={60} size={24} text={`${w.page[0]}. ${n}`} fill={TONES[n - 1]} ink="#fff" opacity={out} />
          </g>
        )
      })}
    </g>
  )
}

function Leave({ time, w }: Part) {
  const start = at('leave')
  const go = clamp((time - start - 2) / 3)
  const close = ramp(time, start + 3.2, 0.9)
  return (
    <g>
      <Desk time={time} serving />
      {[1, 3, 4].map((n) => <Numbered key={n} x={lineX(n - 1 - (n > 2 ? close : 0))} n={n} time={time} mood={0.2} walking={n > 2 && close > 0 && close < 1} />)}
      <g transform={`translate(0 ${ramp(go, 0, 0.12) * 4})`}><Numbered x={mix(lineX(1), -80, go)} n={2} time={time} mood={-0.9} facing={go > 0 ? -1 : 1} walking={go > 0 && go < 1} /></g>
      <Bubble x={lineX(1)} y={136} text={w.tired} opacity={Math.min(ramp(time, start + 0.5), 1 - ramp(time, start + 2, 0.4))} />
    </g>
  )
}

function Locked({ time, w }: Part) {
  const start = at('leave')
  return (
    <g>
      {[4, 3, 2, 1].map((n, i) => <Node key={n} x={300 + i * 116} y={440} width={104} height={62} size={32} text={String(n)} fill={n === 1 ? color.sauce : '#d5e6df'} ink={n === 1 ? '#fff' : color.ink} />)}
      <Arrow from={[176, 440]} to={[236, 440]} stroke={color.leaf} width={6} />
      <Arrow from={[712, 440]} to={[772, 440]} stroke={color.sauce} width={6} />
      <text x={164} y={449} fontSize={26} fontWeight={700} textAnchor="end" fill={color.leaf}>{w.in}</text>
      <text x={786} y={449} fontSize={26} fontWeight={700} fill={color.sauce}>{w.out}</text>
      <g opacity={ramp(time, start + 5)}>
        <path d="M532 476V500" stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />
        <Mark x={532} y={504} ok={false} r={17} />
        <text x={562} y={513} fontSize={25} fontWeight={700} fill={color.sauce}>{w.middle}</text>
      </g>
    </g>
  )
}

/** More comes in than goes out. */
const fillAt = (time: number) => clamp((time - at('full') - 0.4) / 5.4)

function Full({ time }: Part) {
  const fill = fillAt(time)
  const plates = 3 + Math.floor(fill * 7)
  const guests = 2 + Math.floor(fill * 8)
  return (
    <g>
      <rect x={100} y={300} width={250} height={68} fill="url(#front)" />
      <rect x={88} y={290} width={274} height={18} rx={5} fill="url(#marble)" />
      {Array.from({ length: plates }, (_, i) => (
        <Dish key={i} x={225 + Math.sin(time * 2.4 + i * 0.3) * i * fill * 1.3} y={292 - i * LAYER} width={132} tone={['#fbe3df', '#dff1e7', '#fdeecb', '#dfe8f8'][i % 4]} />
      ))}
      {Array.from({ length: guests }, (_, i) => {
        const g = guests - 1 - i
        return <Person key={g} x={900 - (g % 5) * 104 - (g > 4 ? 52 : 0)} y={g > 4 ? 300 : 364} look={g % 7} time={time} mood={0.4 - fill * 1.3} scale={0.8} />
      })}
    </g>
  )
}

function Bars({ time, w }: Part) {
  const fill = fillAt(time)
  return (
    <g>
      <text x={40} y={424} fontSize={30} fontWeight={700} fill={color.ink}>{w.memory}</text>
      <rect x={40} y={446} width={880} height={52} rx={8} fill={color.track} />
      <rect x={40} y={446} width={880 * mix(0.12, 1, fill)} height={52} rx={8} fill={fill > 0.95 ? color.sauce : '#d9930d'} />
      <text x={920} y={426} fontSize={34} fontWeight={750} textAnchor="end" fill={color.sauce} opacity={ramp(fill, 0.95, 0.05)}>{w.full}!</text>
    </g>
  )
}
