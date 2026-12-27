import type { ReactNode } from 'react'
import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { PinBoard } from '../../../shop/AndroidParts'
import { Safe } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { BrowserWindow, OpenLock } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { DiningWall } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { ADA, Cards, Leads, LEO, MIA, Sticky, STRANGER } from '../../../shop/ScriptParts'
import { Coat } from '../../../shop/Shelf'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const BAD = '#f3b9ae'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('name') || time >= at('recap') ? <NoteWall {...part} />
        : time < at('escape') ? <Page {...part} />
        : time < at('everywhere') ? <Escaping {...part} />
        : time < at('clean') ? <Outside {...part} />
        : time < at('cookie') ? <Cleaning {...part} />
        : <Locked {...part} />}
      <Plate x={480} y={34} size={30} text="XSS: cross-site scripting" opacity={show('name', 'escape')} />
      <Plate x={480} y={42} size={31} text="Escaping" opacity={show('escape', 'everywhere')} />
      <Plate x={480} y={42} size={31} text="Sanitizer" opacity={show('clean', 'cookie') * ramp(time, at('clean') + 2.6)} />
      <Board>
        {time < at('trick') ? <Node x={480} y={452} width={420} height={84} size={36} text={w.great} fill="#ffe27a" opacity={ramp(time, 1.6)} />
          : time < at('frame') ? (
            <g>
              <Leads y={418} from={w.great} to={w.words} x={[270, 690]} ok opacity={ramp(time, at('trick') + 0.4)} size={30} />
              <Leads y={488} from={w.trick.split('\n')[0]!} to={w.order} x={[270, 690]} ok={false} opacity={ramp(time, at('trick') + 3)} size={30} />
            </g>
          ) : time < at('name') || time >= at('recap') ? (
            <g>
              <Leads y={418} from={w.written} to={w.read} x={[270, 690]} ok opacity={ramp(time, (time >= at('recap') ? at('recap') : at('frame')) + 2)} size={31} />
              <Leads y={488} from={w.written} to={w.doIt} x={[270, 690]} ok={false} opacity={ramp(time, (time >= at('recap') ? at('recap') : at('frame')) + 3.6)} size={31} />
            </g>
          ) : time < at('escape') ? (
            <g>{[w.theirs, w.page, w.guest].map((text, i) => <g key={i} opacity={ramp(time, at('name') + 3 + i * 1.6)}><Node x={160 + i * 320} y={452} width={270} height={84} size={29} text={text} fill={[BAD, '#dfe9fb', '#fff3cf'][i]} />{i < 2 && <Arrow from={[302 + i * 320, 452]} to={[338 + i * 320, 452]} opacity={ramp(time, at('name') + 4.4 + i * 1.6)} />}</g>)}</g>
          ) : time < at('everywhere') ? (
            <g>
              <Leads y={418} from="React" to={w.glass} x={[270, 690]} ok opacity={ramp(time, at('escape') + 5)} size={32} />
              <Leads y={488} from={`React + ${w.raw}`} to="XSS" x={[270, 690]} ok={false} opacity={ramp(time, at('escape') + 7.4)} size={32} />
            </g>
          ) : time < at('clean') ? <Cards items={[{ title: w.name, body: <Word x={0} y={12} anchor="middle" text="Leo <…>" size={32} room={260} weight={700} /> }, { title: w.link, body: <path d="M-10 8L10-12M-18-2L-34 14Q-44 26-32 34T-10 28L4 14M18-6L34-22Q44-34 32-42T10-36L-4-22" transform="translate(0 4) scale(0.8)" stroke={color.ink} strokeWidth={8} strokeLinecap="round" fill="none" /> }, { title: w.address, body: <Word x={0} y={12} anchor="middle" text="?name=<…>" size={30} room={260} weight={700} /> }]} shown={(i) => ramp(time, at('everywhere') + 2 + i * 1.2)} />
          : time < at('cookie') ? (
            <g>{[[w.bold, true], [w.picture, true], [w.script, false]].map(([text, ok], i) => <g key={i} opacity={ramp(time, at('clean') + 4.4 + i * 1.2)}><Node x={170 + i * 310} y={452} width={260} height={80} size={33} text={text as string} fill={ok ? '#dcefe4' : '#fbe3de'} /><Mark x={296 + i * 310} y={414} ok={ok as boolean} r={21} /></g>)}</g>
          ) : <Leads y={452} from="HttpOnly" to={w.notReadable} x={[230, 680]} width={[300, 460]} height={80} size={32} ok opacity={ramp(time, at('cookie') + 3)} />}
      </Board>
      <Cut time={time} at={[at('frame'), at('name'), at('escape'), at('everywhere'), at('clean'), at('cookie'), at('recap')]} />
    </>
  )
}

/** Clear glass over something, with four screws. */
function Glass({ x, y, width, height, opacity = 1, children }: { x: number; y: number; width: number; height: number; opacity?: number; children?: ReactNode }) {
  return (
    <g>
      {children}
      <g opacity={opacity} transform={`translate(${x} ${y})`}>
        <rect width={width} height={height} rx={6} fill="#bfe3f0" fillOpacity={0.2} stroke="#6f9fb2" strokeWidth={6} />
        <path d={`M14 ${height - 20}L${width * 0.42} 14M${width * 0.2} ${height - 16}L${width * 0.62} 14`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.42} />
        {[[10, 10], [width - 10, 10], [10, height - 10], [width - 10, height - 10]].map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={5} fill="#5f7479" />)}
      </g>
    </g>
  )
}

/** The wall with the notes, the coats, and a waiter who does what is written. */
function NoteWall({ time, w }: Part) {
  const recap = time >= at('recap')
  const glass = recap ? 1 : ramp(time, at('frame') + 1, 0.8)
  const start = at('obey')
  // First Leo’s coat goes, then Mia’s.
  const safe = time >= at('frame')
  const steal = time >= start && !safe
  const t = steal ? time - start : 0
  const [leo, mia] = [t > 3.2, t > 5.6]
  const stops = [[2, 840], [3.2, 598], [4.4, 856], [5.6, 704], [6.8, 856]] as const
  const next = stops.findIndex(([when]) => t < when)
  const waiterX = !steal ? 840 : next < 0 ? 856 : next === 0 ? 840 : mix(stops[next - 1]![1], stops[next]![1], ease(clamp((t - stops[next - 1]![0]) / 1.2)))
  const carrying = (t > 3.2 && t < 4.4) || mia
  return (
    <g>
      <DiningWall />
      <PinBoard x={40} y={30} width={430} height={214} />
      <Sticky x={124} y={74} width={150} height={104} size={24} text={w.great} turn={-3} opacity={ramp(time, 1.2)} />
      <Sticky x={338} y={64} width={242} height={132} size={23} text={w.trick} tone={BAD} turn={2} opacity={time < at('trick') ? 0 : ramp(time, at('trick') + 1.6)} />
      {glass > 0 && <g opacity={glass}><Glass x={42} y={54} width={164} height={148} /><Glass x={210} y={46} width={256} height={170} /></g>}
      <rect x={536} y={64} width={230} height={14} rx={5} fill={color.woodDark} />
      <Coat x={598} y={72} tone={color.sauce} text="Leo" opacity={leo ? 0 : 1} /><Coat x={704} y={72} tone={color.leaf} text="Mia" opacity={mia ? 0 : 1} />
      {time < at('trick') && <Person x={210} y={364} look={ADA} time={time} mood={1} arms="point" scale={0.9} />}
      {time >= at('trick') && time < at('obey') && <Person x={400} y={364} look={STRANGER} time={time} mood={0.4} arms="point" facing={-1} scale={0.9} />}
      {time >= at('obey') && <g><Person x={160} y={364} look={LEO} time={time} mood={leo ? -0.8 : 0.6} scale={0.9} />{(t > 4.4 || safe) && <Person x={330} y={364} look={MIA} time={time} mood={mia ? -0.8 : 0.6} scale={0.9} />}</g>}
      <Person x={waiterX} y={364} look={WAITER} time={time} mood={safe ? 0.9 : 0.4} scale={0.94} facing={safe || next === 1 || next === 3 ? -1 : 1} walking={steal && next > 0} arms={carrying ? 'hold' : 'down'} />
      {carrying && <g transform={`translate(${waiterX} 262) scale(0.62)`}><Coat x={0} y={0} tone={mia ? color.leaf : color.sauce} /></g>}
      {steal && <Person x={924} y={364} look={STRANGER} time={time} facing={-1} mood={0.7} scale={0.9} />}
      <Bubble x={840} y={186} shift={0} text={safe ? w.words : w.obeys} size={25} opacity={steal && t < 2.2 ? ramp(t, 0.9) : safe ? ramp(time, (recap ? at('recap') : at('safe')) + 1.6) : 0} />
    </g>
  )
}

/** A page in a browser. In the middle, a red box that is not ours. */
function Page({ time, w }: Part) {
  const start = at('name')
  const run = ramp(time, start + 4.6)
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <BrowserWindow x={120} y={74} width={520} height={280} url="pizza.shop">
        <Pizza x={70} y={52} size={40} order={0} baked={0.9} />{[0, 1].map((i) => <rect key={i} x={136} y={26 + i * 28} width={[300, 220][i]} height={14} rx={7} fill="#c9d7d2" />)}
        <Sticky x={120} y={104} width={180} height={84} size={24} text={w.great} />
        <g><rect x={242} y={104} width={236} height={104} rx={8} fill={BAD} stroke={color.sauce} strokeWidth={5} /><text className="code" x={360} y={170} fontSize={40} fontWeight={800} textAnchor="middle" fill={color.sauce}>&lt;/&gt;</text></g>
      </BrowserWindow>
      <Person x={870} y={362} look={LEO} time={time} facing={-1} mood={run > 0.5 ? -0.8 : 0.4} />
      <g opacity={run}><path d={`M604 234Q700 ${160 + Math.sin(time * 4) * 6} 800 258`} stroke={color.sauce} strokeWidth={7} strokeDasharray="14 11" strokeDashoffset={-time * 60} fill="none" /><path d="M802 236V260L778 256" stroke={color.sauce} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
    </g>
  )
}

/** Signs that look like code turn into plain letters. */
function Escaping({ time }: Part) {
  const start = at('escape')
  const go = ease(clamp((time - start - 1.6) / 1.4))
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {[['<', '&lt;'], ['>', '&gt;'], ['"', '&quot;']].map(([from, to], i) => (
        <g key={from} transform={`translate(0 ${122 + i * 80})`} opacity={ramp(time, start + 0.4 + i * 0.4)}>
          <rect x={150} y={-30} width={150} height={64} rx={10} fill={BAD} /><text className="code" x={225} y={18} fontSize={46} fontWeight={800} textAnchor="middle" fill={color.sauce}>{from}</text>
          <Arrow from={[326, 2]} to={[436, 2]} width={7} grow={clamp(go * 1.6 - i * 0.2)} />
          <g opacity={clamp(go * 2 - 0.6 - i * 0.2)}><Glass x={466} y={-32} width={220} height={68} opacity={0.8}><rect x={466} y={-32} width={220} height={68} rx={8} fill="#fffdf6" /><text className="code" x={576} y={16} fontSize={38} fontWeight={700} textAnchor="middle" fill={color.ink}>{to}</text></Glass></g>
        </g>
      ))}
      <Mark x={800} y={202} ok r={48} opacity={ramp(time, start + 4)} />
    </g>
  )
}

/** Three doors into one page. */
function Outside({ time }: Part) {
  const start = at('everywhere')
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <BrowserWindow x={500} y={60} width={390} height={270} url="pizza.shop/?name=…"><g>{[0, 1, 2].map((i) => <rect key={i} x={30} y={36 + i * 62} width={[290, 230, 310][i]} height={34} rx={8} fill={time > start + 3 + i * 1.2 ? BAD : '#e3e8e6'} />)}</g></BrowserWindow>
      {[0, 1, 2].map((i) => { const go = ease(clamp((time - start - 1.8 - i * 1.2) / 1.2)); return <g key={i} opacity={ramp(time, start + 0.6 + i * 1.2)}><g transform={`translate(${mix(110, 420, go)} ${94 + i * 96})`}><rect x={-56} y={-32} width={112} height={64} rx={9} fill={BAD} stroke={color.sauce} strokeWidth={4} /><text className="code" y={14} fontSize={36} fontWeight={800} textAnchor="middle" fill={color.sauce}>&lt;/&gt;</text></g></g> })}
    </g>
  )
}

/** A note before and after cleaning: the picture and the bold text stay, the script goes. */
function Cleaning({ time, w }: Part) {
  const start = at('clean')
  const go = ramp(time, start + 3.4, 1)
  const sheet = (x: number, title: string, dirty: boolean, opacity: number) => opacity > 0 && (
    <g transform={`translate(${x} 78)`} opacity={opacity}>
      <rect x={-150} width={300} height={262} rx={8} fill="#fffdf6" stroke="#d9c9a2" strokeWidth={2} /><rect x={-150} width={300} height={40} rx={8} fill={dirty ? '#d9930d' : color.leaf} /><Word x={0} y={29} anchor="middle" text={title} size={26} room={280} weight={750} fill="#fff" />
      <Word x={-126} y={82} text={w.great} size={32} room={250} weight={850} />
      <Pizza x={-60} y={138} size={48} order={0} baked={0.9} />
      {dirty ? <g><rect x={-130} y={190} width={260} height={54} rx={8} fill={BAD} stroke={color.sauce} strokeWidth={4} /><text className="code" y={228} fontSize={30} fontWeight={800} textAnchor="middle" fill={color.sauce}>&lt;script&gt;</text></g> : <rect x={-130} y={190} width={260} height={54} rx={8} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="10 8" />}
    </g>
  )
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {sheet(220, w.before, true, ramp(time, start + 0.4))}
      <Arrow from={[396, 210]} to={[560, 210]} width={9} grow={go} />
      {sheet(740, w.after, false, go)}
    </g>
  )
}

function Locked({ time }: Part) {
  const start = at('cookie')
  const reach = Math.sin(clamp((time - start - 3.4) / 1.6) * Math.PI)
  return (
    <g>
      <DiningWall />
      <Safe x={700} y={350} open={1 - ramp(time, start + 1.8, 0.8)}><circle cx={0} cy={0} r={26} fill="#d9a05b" />{[[-9, -8], [8, -4], [-2, 10], [11, 11]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={4.5} fill="#6b3f1d" />)}</Safe>
      <g transform={`translate(${mix(250, 460, reach)} 232)`}><rect x={-102} y={-48} width={204} height={96} rx={12} fill={BAD} stroke={color.sauce} strokeWidth={5} /><text className="code" y={13} fontSize={34} fontWeight={800} textAnchor="middle" fill={color.sauce}>&lt;script&gt;</text></g>
      <Mark x={560} y={150} ok={false} r={30} opacity={ramp(time, start + 4.4)} />
      <Plate x={856} y={288} size={27} text="Cookie" />
      <OpenLock x={700} y={150} size={1.7} open={1 - ramp(time, start + 2.6)} />
    </g>
  )
}
