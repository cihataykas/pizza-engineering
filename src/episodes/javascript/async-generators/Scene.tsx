import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { BigTruck, BrowserWindow, Home, StepRow } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Buzzer, SoupPot } from '../../../shop/NodeParts'
import { color, minutes } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { ADA, Lane, Leads } from '../../../shop/ScriptParts'
import { Bench, Crate, PlainWall } from '../../../shop/Station'
import { Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W; lang: Lang }
const { at } = script

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('all') ? <Road {...part} />
        : time >= at('pages') && time < at('slow') ? <Pages {...part} />
        : time >= at('slow') && time < at('family') ? <Fleet {...part} />
        : <Kitchen {...part} />}
      <Plate x={700} y={42} size={31} text="Async generator" opacity={show('name', 'loop') + show('recap')} />
      <Plate x={700} y={42} size={31} text="for await" opacity={show('loop', 'pages')} />
      <Plate x={700} y={42} size={31} text="async / await" opacity={show('family', 'recap')} />
      <Board>
        {time < at('all') ? (
          <g>
            <Node x={480} y={410} width={420} height={58} size={33} text={w.trip} fill="#fff3cf" opacity={ramp(time, 5)} />
            {[1, 2, 3, 4, 5].map((n, i) => <g key={n} opacity={ramp(time, 1 + i * 0.4)}><Tomatoes x={240 + i * 120} y={518} size={0.62} ghost={i > 0} /></g>)}
          </g>
        ) : time < at('ask') ? <Idle {...part} />
          : time < at('name') ? <Turns {...part} />
          : time < at('loop') ? (
            <g>
              <Node x={150} y={452} width={210} height={76} size={34} text="next()" fill="#dfe9fb" opacity={ramp(time, at('name') + 2)} />
              <Arrow from={[266, 452]} to={[348, 452]} opacity={ramp(time, at('name') + 3)} />
              <g opacity={ramp(time, at('name') + 3.2)}><Node x={478} y={452} width={240} height={76} size={34} text="Promise" fill="#fff3cf" /><Buzzer x={600} y={414} state={time > at('name') + 4.8 ? 'fulfilled' : 'pending'} time={time} size={0.6} /></g>
              <Arrow from={[620, 452]} to={[700, 452]} opacity={ramp(time, at('name') + 4.8)} />
              <Node x={820} y={452} width={220} height={76} size={31} text={w.piece} fill="#dcefe4" opacity={ramp(time, at('name') + 5)} />
            </g>
          ) : time < at('pages') ? <StepRow y={424} steps={[w.wait, w.work, w.ask]} now={((time - at('loop') - 1) / 0.9) % 3.4} />
          : time < at('slow') ? (
            <g>{[1, 2, 3, 4].map((n, i) => <Node key={n} x={138 + i * 228} y={438} width={200} height={70} size={30} text={fill(w.page, { n })} fill={i === 0 ? '#dcefe4' : i === 1 ? '#fff3cf' : 'none'} stroke={i > 1 ? color.muted : 'none'} dashed={i > 1} opacity={ramp(time, at('pages') + 1 + i * 0.5)} />)}
              <Word x={708} y={512} anchor="middle" text={w.later} size={28} room={420} weight={650} fill={color.inkSoft} opacity={ramp(time, at('pages') + 4.6)} /></g>
          ) : time < at('family') ? <Compared {...part} />
          : time < at('recap') ? (
            <g>
              <Leads y={418} x={[270, 690]} from="yield" to={w.pause} ok opacity={ramp(time, at('family') + 1.4)} size={32} />
              <Leads y={488} x={[270, 690]} from="await" to={w.pause} ok opacity={ramp(time, at('family') + 3)} size={32} />
            </g>
          ) : <StepRow y={424} steps={[w.take, w.wait, w.use, w.ask]} now={clamp((time - at('recap') - 1) / 1.2, 0, 4)} />}
      </Board>
      <Cut time={time} at={[at('all'), at('ask'), at('name'), at('pages'), at('slow'), at('family')]} />
    </>
  )
}

/** An open crate full of tomatoes. `y` is where it stands. */
function Tomatoes({ x, y, size = 1, ghost = false, opacity = 1 }: { x: number; y: number; size?: number; ghost?: boolean; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      {ghost ? <rect x={-60} y={-64} width={120} height={64} rx={6} fill="none" stroke={color.muted} strokeWidth={5} strokeDasharray="12 9" /> : (
        <g>
          {[-40, -14, 13, 40].map((tx, i) => <g key={tx}><circle cx={tx} cy={-62 - (i % 2) * 7} r={19} fill={i % 2 ? color.sauce : '#e65a45'} /><path d={`M${tx - 7} ${-78 - (i % 2) * 7}L${tx} ${-72 - (i % 2) * 7}L${tx + 7} ${-79 - (i % 2) * 7}`} stroke={color.leaf} strokeWidth={5} fill="none" strokeLinecap="round" /></g>)}
          <Crate x={0} y={0} width={124} height={56} tone="#b98046" />
        </g>
      )}
    </g>
  )
}

function Road({ time, w }: Part) {
  const go = ease(clamp((time - 1.6) / 5))
  const x = mix(300, 660, go)
  const moving = go > 0 && go < 1
  return (
    <g>
      <Street />
      <Home x={110} sign={w.farm} tone="#e7b19f" roof="#8f3b2b" />
      <Home x={860} sign="Pizza" tone="#cfe4de" roof={color.counterDark} />
      <Tomatoes x={218} y={324} size={0.6} /><BigTruck x={x} time={time} moving={moving} size={0.95} />
      <Tomatoes x={x - 30} y={332} size={0.78} />
    </g>
  )
}

/** How many crates have come, and how full the pot is. */
function supply(time: number) {
  if (time < at('ask')) { const n = clamp((time - at('all') - 0.6) / 1.1, 0, 5); return { got: Math.floor(n), pot: 0, waiting: true } }
  if (time < at('use')) return { got: 0, pot: 0, waiting: true }
  if (time < at('enough')) { const t = time - at('use'); return { got: t > 1.4 ? 1 : 0, pot: clamp((t - 3) / 2.4) / 3, waiting: t < 1.4 || t > 7 } }
  if (time < at('name')) { const t = time - at('enough'); return { got: Math.min(3, 1 + Math.floor(clamp(t / 1.1, 0, 2))), pot: (1 + clamp((t - 0.8) / 1.8, 0, 2)) / 3, waiting: false } }
  const t = (time - at('name')) % 5
  return { got: t > 2 ? 1 : 0, pot: 0.33 + clamp((t - 3) / 1.4) * 0.3, waiting: t < 2 }
}

function Kitchen({ time, w }: Part) {
  const { got, pot, waiting } = supply(time)
  const all = time < at('ask')
  const story = time < at('name')
  const asks = (time >= at('ask') + 1 && time < at('ask') + 4.4) || (time >= at('use') + 6.2 && time < at('enough')) || (!story && (time - at('name')) % 5 < 1.2)
  const road = !all && (time < at('use') + 1.4 || (!story && waiting))
  const roadX = time < at('use') ? mix(1080, 830, ease(clamp((time - at('ask') - 5) / 4))) : mix(1080, 830, ease(clamp(((time - at('name')) % 5) / 2)))
  const full = time >= at('enough') + 4 && story
  return (
    <g>
      <PlainWall tint={story ? undefined : '#b9cdf0'} />
      <Cook x={250} time={time} pose={all ? 'waiting' : waiting || full ? 'standing' : 'making'} mood={all ? -0.4 : 0.7} />
      <Bench x={60} width={560} />
      <SoupPot x={450} y={254} width={150} height={118} full={pot} time={time} />
      {!all && <Buzzer x={130} y={196} state={waiting ? 'pending' : 'fulfilled'} time={time} size={1.05} opacity={time < at('ask') + 4.6 ? 0 : 1} />}
      {all && (
        <g>
          {[0, 1, 2, 3, 4].map((i) => <Tomatoes key={i} x={[700, 830, 766, 896, 832][i]!} y={[356, 356, 296, 296, 236][i]!} size={0.92} opacity={i < got ? 1 : 0} />)}
        </g>
      )}
      {!all && [0, 1, 2].slice(0, got).map((i) => <Tomatoes key={i} x={702} y={356 - i * 62} size={0.95} opacity={1} />)}
      {road && <g><BigTruck x={roadX} time={time} moving flip size={0.72} /></g>}
      <Bubble x={250} y={98} shift={60} text={w.next} size={26} opacity={asks ? 1 : 0} />
      {full && <g><Bubble x={450} y={124} text={w.full} size={27} /><BigTruck x={866} time={time} size={0.6} /><Mark x={846} y={250} ok={false} r={26} /></g>}
    </g>
  )
}

function Idle({ time, w, lang }: Part) {
  const now = clamp((time - at('all') - 0.6) / 5.5)
  return (
    <g>
      <Lane y={386} name={w.road} now={now} blocks={[1, 2, 3, 4, 5].map((n) => ({ from: (n - 1) / 5, to: n / 5, text: String(n), tone: '#4b6cb0' }))} />
      <Lane y={442} name={w.kitchen} now={now} blocks={[{ from: 0, to: 1, wait: true, text: w.idle }]} />
      <Word x={930} y={526} anchor="end" text={`50 ${minutes[lang]}`} size={30} room={200} weight={800} opacity={ramp(time, at('all') + 5.4)} />
    </g>
  )
}

/** Road and kitchen take turns. After three crates, nothing more is ordered. */
function Turns({ time, w }: Part) {
  const now = time < at('use') ? clamp((time - at('ask') - 5) / 4) * 0.14 : time < at('enough') ? mix(0.14, 0.2, clamp((time - at('use')) / 1.4)) + clamp((time - at('use') - 1.4) / 6) * 0.08 : mix(0.28, 0.84, clamp((time - at('enough')) / 3.8))
  const one = 0.28
  return (
    <g>
      <Lane y={388} name={w.road} now={now} blocks={[0, 1, 2].map((i) => ({ from: i * one, to: i * one + 0.18, text: String(i + 1), tone: '#4b6cb0' }))} />
      <Lane y={450} name={w.kitchen} now={now} blocks={[0, 1, 2].map((i) => ({ from: i * one + 0.18, to: (i + 1) * one, text: i ? undefined : w.cooks, tone: color.sauce }))} />
      <g opacity={ramp(time, at('enough') + 4.6)}><Node x={872} y={442} width={112} height={106} size={22} text={w.enough} fill="#fff" stroke={color.muted} dashed /></g>
    </g>
  )
}

function Pages({ time, w }: Part) {
  const second = time > at('pages') + 5.2
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <BrowserWindow x={70} y={40} width={430} height={300} url="pizza.shop/menu">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const there = i < 3 ? ramp(time, at('pages') + 1.2 + i * 0.2) : second ? ramp(time, at('pages') + 5.8 + (i - 3) * 0.2) : 0
          return <g key={i} opacity={there}><circle cx={36} cy={26 + i * 39} r={13} fill={i < 3 ? color.leaf : '#d9930d'} /><rect x={64} y={17 + i * 39} width={[250, 190, 280, 220, 260, 180][i]} height={17} rx={8} fill="#c9d7d2" /></g>
        })}
      </BrowserWindow>
      <g transform="translate(760 60)">
        <rect x={-90} width={180} height={262} rx={12} fill="#33474b" />
        {[0, 1, 2, 3].map((i) => <g key={i}><rect x={-74} y={16 + i * 60} width={148} height={48} rx={6} fill="#4d666b" /><circle cx={-54} cy={40 + i * 60} r={7} fill={i === 0 || (i === 1 && second) ? '#7be0a0' : '#8aa0a4'} /><Word x={8} y={49 + i * 60} anchor="middle" text={fill(w.page, { n: i + 1 })} size={23} room={104} fill="#fff" /></g>)}
      </g>
      <Arrow from={[656, 100]} to={[522, 100]} stroke={color.leaf} width={7} grow={ramp(time, at('pages') + 0.6)} />
      <Arrow from={[656, 160]} to={[522, 220]} stroke="#d9930d" width={7} opacity={ramp(time, at('pages') + 5.2)} />
      <Plate x={760} y={344} size={23} text="Server" />
    </g>
  )
}

function Fleet({ time }: Part) {
  const go = ease(clamp((time - at('slow') - 3.6) / 3))
  return (
    <g>
      <Street />
      <Home x={866} sign="Pizza" tone="#cfe4de" roof={color.counterDark} />
      {[0, 1, 2, 3, 4].map((i) => <BigTruck key={i} x={mix(-120, 640 - i * 134, go) + 20} y={348 + (i % 2) * 14} time={time + i} moving={go > 0 && go < 1} size={0.52} />)}
      <Plate x={440} y={60} size={33} text="Promise.all" opacity={ramp(time, at('slow') + 6.2)} />
      <Person x={742} y={362} look={ADA} time={time} mood={0.9} facing={-1} arms="wave" scale={0.9} />
    </g>
  )
}

function Compared({ time, w, lang }: Part) {
  const start = at('slow')
  return (
    <g>
      {[[w.oneByOne, 5, color.sauce], [w.atOnce, 1, color.leaf]].map(([name, trips, tone], i) => {
        const grow = ramp(time, start + 0.8 + i * 4, i ? 0.6 : 2)
        return (
          <g key={i} opacity={ramp(time, start + 0.4 + i * 4)}>
            <Word x={28} y={426 + i * 68} text={name as string} size={27} room={196} weight={700} />
            <rect x={236} y={396 + i * 68} width={116 * (trips as number) * grow} height={46} rx={7} fill={tone as string} />
            <Word x={250 + 116 * (trips as number) * grow} y={429 + i * 68} text={`${(trips as number) * 10} ${minutes[lang]}`} size={29} room={120} weight={800} />
          </g>
        )
      })}
    </g>
  )
}
