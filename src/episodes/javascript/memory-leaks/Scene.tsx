import type { ReactNode } from 'react'
import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Drawer } from '../../../shop/Drawers'
import { Word } from '../../../shop/GeometryParts'
import { BrowserWindow, Carton } from '../../../shop/InternetParts'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Cable, Gadget, Scissors } from '../../../shop/Library'
import { DiningWall, Receipts } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { ADA, Cards, Leads, LEO } from '../../../shop/ScriptParts'
import { Bell } from '../../../shop/Shelf'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const STRING = '#c0392b'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('string') ? <Round {...part} />
        : time < at('full') ? <Strings {...part} />
        : time < at('timer') ? <Fuller {...part} />
        : time < at('name') ? <Holders {...part} />
        : time < at('untie') ? <Fuller {...part} />
        : time < at('find') ? <Untie {...part} />
        : time < at('snap') ? <Pages {...part} />
        : time < at('recap') ? <Photos {...part} />
        : <Last {...part} />}
      <Plate x={214} y={42} size={29} text="Garbage collector" opacity={show('name', 'untie')} />
      <Plate x={700} y={42} size={29} text="Memory leak" fill={color.sauce} opacity={ramp(time, at('name') + 3.4) * show('name', 'untie')} />
      <Board>
        {time < at('string') ? (
          <g>{[0, 1, 2].map((i) => { const gone = ramp(time, 1.6 + i * 1.8); return <g key={i}><g opacity={1 - gone * 0.75}><Thing kind={i} x={220 + i * 260} y={500} size={1.05} /></g><Mark x={278 + i * 260} y={420} ok r={19} opacity={gone} /></g> })}</g>
        ) : time < at('full') ? (
          <g>
            <Leads y={418} from={w.string} to={w.stays} x={[270, 690]} opacity={ramp(time, at('string') + 3)} size={31} />
            <Leads y={488} from={w.free} to={w.away} x={[270, 690]} ok opacity={ramp(time, at('string') + 1)} size={31} />
          </g>
        ) : time < at('timer') ? <Days {...part} start={at('full')} />
          : time < at('name') ? (
            <Cards items={[{ title: w.left, body: <Gadget kind="clock" x={0} y={44} time={time} size={0.92} /> }, { title: w.noTable, body: <Bell x={0} y={34} time={time} ring={0} scale={0.95} /> }, { title: w.slips, body: <Receipts x={0} y={38} count={14} /> }]}
              shown={(i) => ramp(time, [at('timer'), at('bell'), at('drawer')][i]! + 2)} />
          ) : time < at('untie') ? (
            <g>
              <Leads y={418} from="Garbage collector" to={w.collects} x={[270, 690]} width={[330, 420]} ok opacity={ramp(time, at('name') + 1.4)} size={29} />
              <Leads y={488} from="Memory leak" to={w.leaks} x={[270, 690]} width={[330, 420]} ok={false} opacity={ramp(time, at('name') + 5)} size={29} />
            </g>
          )
          : time < at('find') ? (
            <Cards items={[{ title: 'timer', text: w.timer, body: <Mark x={0} y={0} ok r={24} /> }, { title: 'event listener', text: w.listener, body: <Mark x={0} y={0} ok r={24} /> }, { title: 'cache', text: w.cache, body: <Mark x={0} y={0} ok r={24} /> }]}
              shown={(i) => ramp(time, at('untie') + 3 + i * 1.8)} />
          ) : time < at('snap') ? <Growing {...part} />
          : time < at('recap') ? (
            <g>
              <Node x={250} y={452} width={360} height={80} size={33} text="Heap snapshot" fill="#dfe9fb" opacity={ramp(time, at('snap') + 5)} />
              <path d="M450 452H498M486 442L498 452L486 462" stroke={color.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={ramp(time, at('snap') + 8)} />
              <Node x={710} y={452} width={390} height={80} size={33} text={w.who} fill="#fff3cf" stroke={STRING} opacity={ramp(time, at('snap') + 8)} />
            </g>
          ) : (
            <g>
              <Leads y={418} from={w.keep} to={w.stays} x={[270, 690]} ok={false} opacity={ramp(time, at('recap') + 0.8)} size={31} />
              <Leads y={488} from={w.let} to={w.cleaned} x={[270, 690]} ok opacity={ramp(time, at('recap') + 2.6)} size={31} />
            </g>
          )}
      </Board>
      <Cut time={time} at={[at('string'), at('full'), at('timer'), at('name'), at('untie'), at('find'), at('snap'), at('recap')]} />
    </>
  )
}

/** Things that lie around: a cup, a carton, a rolled napkin. `y` is where they stand. */
function Thing({ kind, x, y, size = 1, opacity = 1 }: { kind: number; x: number; y: number; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      {kind % 3 === 0 && <g><path d="M-19-54H19L14 0H-14Z" fill={color.sauce} /><path d="M-17-34H17L15-16H-15Z" fill="#fff" /><rect x={-22} y={-60} width={44} height={9} rx={4} fill="#fffdf6" stroke="#d9c9a2" strokeWidth={1.5} /></g>}
      {kind % 3 === 1 && <Carton x={0} y={0} size={0.92} />}
      {kind % 3 === 2 && <g><rect x={-27} y={-48} width={54} height={48} rx={5} fill="#4b6cb0" /><path d="M-27-30H27M-8-48V0" stroke="#fff" strokeOpacity={0.6} strokeWidth={5} /></g>}
    </g>
  )
}

/** The cleaner: a person with a broom. `x`, `y` are the feet. */
function Cleaner({ x, y = 362, time, moving = false, facing = 1, mood = 0.7 }: { x: number; y?: number; time: number; moving?: boolean; facing?: 1 | -1; mood?: number }) {
  const sweep = Math.sin(time * 5) * (moving ? 9 : 2)
  return (
    <g>
      <Person x={x} y={y} look={3} time={time} walking={moving} facing={facing} mood={mood} arms="hold" />
      <g transform={`translate(${x + facing * 34} ${y - 4}) scale(${facing} 1) rotate(${sweep * 0.6})`}>
        <path d="M-26-116L10-22" stroke={color.woodDark} strokeWidth={8} strokeLinecap="round" />
        <path d="M-2-26L20-32L38 2H-4Z" fill="#e0a526" /><path d="M6-22L12 0M14-24L24 0" stroke="#a8740f" strokeWidth={3} />
      </g>
    </g>
  )
}

/** The cleaner walks along and things disappear. */
function Round({ time }: Part) {
  const x = mix(120, 860, clamp((time - 0.6) / 6))
  return (
    <g>
      <DiningWall pictures={[180, 480, 780]} />
      {[270, 430, 590, 750].map((tx, i) => <Thing key={tx} kind={i} x={tx} y={356} opacity={1 - ramp(x, tx - 50, 26)} />)}
      <Cleaner x={x} time={time} moving={x > 121 && x < 859} />
    </g>
  )
}

/** One thing is tied to a hand, the other one is free. */
function Strings({ time }: Part) {
  const go = clamp((time - at('string') - 0.8) / 1.8)
  const second = clamp((time - at('string') - 4) / 1.6)
  const x = mix(120, 360, go) + second * 160
  return (
    <g>
      <DiningWall />
      <Thing kind={0} x={430} y={356} size={1.2} opacity={1 - ramp(time, at('string') + 2.4)} />
      <Thing kind={1} x={660} y={356} size={1.35} />
      <Person x={850} y={362} look={ADA} time={time} facing={-1} mood={0.7} arms="point" />
      <Cable from={[660, 288]} to={[806, 262]} stroke={STRING} width={6} sag={16} /><circle cx={660} cy={290} r={8} fill={STRING} />
      <Cleaner x={x} time={time} moving={(go > 0 && go < 1) || (second > 0 && second < 1)} />
      <Mark x={660} y={224} ok r={24} opacity={ramp(time, at('string') + 6)} />
    </g>
  )
}

/** Day after day, more things hang on strings that nobody holds. */
function Fuller({ time }: Part) {
  const start = time < at('timer') ? at('full') : at('name') - 6
  const day = clamp((time - start - 1) / 1.1, 0, 5)
  const spots = Array.from({ length: 15 }, (_, i) => ({ x: 270 + (i % 5) * 148 + (Math.floor(i / 5) % 2) * 40, y: 356 - Math.floor(i / 5) * 66, kind: (i * 7) % 3 }))
  return (
    <g>
      <DiningWall />
      <rect x={210} y={78} width={730} height={12} rx={4} fill={color.woodDark} />
      {spots.map(({ x, y, kind }, i) => {
        const there = clamp((day - i / 3) * 3)
        return there > 0 && <g key={i} opacity={there}><path d={`M${x} ${y - 54}Q${x + 14} ${(y + 36) / 2} ${x - 8} 90`} stroke={STRING} strokeWidth={3.5} fill="none" /><Thing kind={kind} x={x} y={y} /></g>
      })}
      <Cleaner x={130} time={time} mood={mix(0.6, -0.8, day / 5)} />
    </g>
  )
}

function Days({ time, w, start }: Part & { start: number }) {
  return (
    <g>
      {[1, 2, 3, 4, 5].map((n, i) => {
        const h = (22 + i * 17) * ramp(time, start + 1 + i * 1.1, 0.7)
        return <g key={n}><rect x={56 + i * 118} y={498 - h} width={92} height={h} rx={6} fill={i > 2 ? color.sauce : '#d9930d'} /><Word x={102 + i * 118} y={526} anchor="middle" text={fill(w.day, { n })} size={23} room={112} /></g>
      })}
      <Node x={798} y={446} width={270} height={92} size={28} text={w.slow} fill="#fbe3de" opacity={ramp(time, start + 5.6)} />
    </g>
  )
}

/** Somebody who is not there any more. */
function Ghost({ x, look = LEO, time }: { x: number; look?: number; time: number }) {
  return <g opacity={0.28}><Person x={x} y={362} look={look} time={time * 0} mood={0} /></g>
}

/** The clock for a guest who left, the bell to no table, the drawer without an end. */
function Holders({ time, w }: Part) {
  const now = time < at('bell') ? 0 : time < at('drawer') ? 1 : 2
  const ring = Math.floor(time * 0.8) % 2 === 0
  const count = clamp((time - at('drawer') - 0.4) / 5) * 26
  const spot = (i: number, children: ReactNode) => <g key={i} opacity={i === now ? 1 : i < now ? 0.45 : 0}>{children}</g>
  return (
    <g>
      <DiningWall />
      <rect x={30} y={276} width={900} height={14} rx={4} fill={color.wood} /><path d="M60 290V364M480 290V364M900 290V364" stroke={color.woodDark} strokeWidth={14} />
      {spot(0, <g>
        <g transform={`translate(${ring && now === 0 ? Math.sin(time * 50) * 3 : 0} 0)`}><Gadget kind="clock" x={110} y={276} time={time} size={1.45} /></g>
        <Cable from={[158, 220]} to={[262, 296]} stroke={STRING} width={5} sag={20} />
        <Ghost x={292} time={time} />
        {now === 0 && ring && <path d="M46 180Q32 214 46 246M174 178Q186 196 184 206" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" fill="none" />}
      </g>)}
      {spot(1, <g>
        <Bell x={410} y={270} time={time} ring={now === 1 && ring ? 1 : 0} scale={0.9} />
        <Cable from={[454, 262]} to={[540, 236]} stroke={STRING} width={5} sag={26} />
        <path d="M542 206H640V222H542ZM556 222V272M626 222V272" fill="none" stroke={color.ink} strokeWidth={4} strokeDasharray="10 8" />
        <text x={591} y={184} fontSize={44} fontWeight={800} textAnchor="middle" fill={color.ink}>?</text>
      </g>)}
      {spot(2, <g>
        <Receipts x={798} y={216} count={count} wide={2.4} /><Receipts x={842} y={216} count={count * 0.7} wide={2} /><Receipts x={756} y={216} count={count * 0.6} wide={2} />
        <Drawer x={700} y={206} width={200} height={66} open={0} />
      </g>)}
      <Bubble x={292} y={166} text={w.left} size={24} opacity={now === 0 ? ramp(time, at('timer') + 4.4) : 0} />
    </g>
  )
}

/** Three strings, three cuts. */
function Untie({ time }: Part) {
  const start = at('untie')
  return (
    <g>
      <DiningWall />
      <rect x={30} y={276} width={900} height={14} rx={4} fill={color.wood} /><path d="M60 290V364M480 290V364M900 290V364" stroke={color.woodDark} strokeWidth={14} />
      {[0, 1, 2].map((i) => {
        const cut = ramp(time, start + 3 + i * 1.8, 0.5)
        const x = 90 + i * 310
        return (
          <g key={i}>
            {i === 0 && <Gadget kind="clock" x={x + 20} y={276} time={cut > 0 ? 0 : time} size={1.4} />}
            {i === 1 && <Bell x={x + 20} y={270} time={time} ring={0} scale={1} />}
            {i === 2 && <g><Receipts x={x + 26} y={214} count={mix(30, 7, cut)} wide={2} /><Drawer x={x - 60} y={206} width={172} height={66} open={0} /></g>}
            {i < 2 && <g>
              <Cable from={[x + 66, 226]} to={[x + 118 - cut * 16, 214 + cut * 30]} stroke={STRING} width={6} sag={14} />
              <Cable from={[x + 142 + cut * 12, 212 + cut * 26]} to={[x + 196, 200]} stroke={STRING} width={6} sag={14} />
              {cut < 1 && <path d={`M${x + 118} 214L${x + 142} 212`} stroke={STRING} strokeWidth={6} opacity={1 - cut} />}
              <g opacity={ramp(time, start + 2 + i * 1.8) * (1 - ramp(time, start + 4.4 + i * 1.8))}><Scissors x={x + 130} y={170} time={time} turn={90} /></g>
            </g>}
            {i === 2 && <g opacity={cut}><path d={`M${x - 64} 168H${x + 116}`} stroke={color.sauce} strokeWidth={6} strokeDasharray="12 8" /><Node x={x + 26} y={136} width={96} height={44} size={27} text="max" fill={color.sauce} ink="#fff" /></g>}
          </g>
        )
      })}
    </g>
  )
}

const rounds = (time: number) => clamp((time - at('find') - 1.6) / 0.62, 0, 10)

function Pages({ time, w }: Part) {
  const n = rounds(time)
  const open = n % 1 < 0.55 && n < 10
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <BrowserWindow x={90} y={40} width={470} height={296} url="pizza.shop/orders">
        <g opacity={open ? 1 : 0.12}>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={22} y={20 + i * 54} width={62} height={40} rx={6} fill={[color.sauce, color.leaf, '#d9930d', '#4b6cb0'][i]} /><rect x={102} y={26 + i * 54} width={[280, 220, 300, 240][i]} height={14} rx={7} fill="#c9d7d2" /></g>)}</g>
      </BrowserWindow>
      <Node x={740} y={96} width={220} height={64} size={32} text={w.open} fill={open ? color.leaf : color.track} ink={open ? '#fff' : color.muted} />
      <Node x={740} y={176} width={220} height={64} size={32} text={w.close} fill={open ? color.track : color.ink} ink={open ? color.muted : '#fff'} />
      <text x={740} y={302} fontSize={72} fontWeight={800} textAnchor="middle" fill={color.ink}>{Math.min(10, Math.floor(n) + (n > 0 ? 1 : 0))}×</text>
    </g>
  )
}

function Growing({ time, w }: Part) {
  const n = rounds(time)
  return (
    <g>
      <Word x={28} y={462} text={w.memory} size={28} room={150} weight={700} />
      <path d="M196 384V524H930" stroke={color.ink} strokeWidth={4} fill="none" />
      {Array.from({ length: 10 }, (_, i) => { const h = (30 + i * 10) * clamp(n - i); return <rect key={i} x={214 + i * 71} y={522 - h} width={54} height={h} rx={5} fill={i > 5 ? color.sauce : '#d9930d'} /> })}
      <path d="M224 474L884 380M860 374L886 380L868 400" stroke={color.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={ramp(time, at('find') + 8)} />
    </g>
  )
}

/** Two photos of the memory. In the second one, one thing should not be there. */
function Photos({ time, w }: Part) {
  const start = at('snap')
  const found = ramp(time, start + 7)
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {[w.before, w.after].map((name, p) => (
        <g key={p} transform={`translate(${250 + p * 460} 34) rotate(${p ? 1.5 : -1.5})`} opacity={ramp(time, start + 0.8 + p * 1.4)}>
          <rect x={-186} y={6} width={380} height={304} rx={5} fill="#0d231e" opacity={0.2} /><rect x={-190} width={380} height={304} rx={5} fill="#fffdf6" /><rect x={-172} y={18} width={344} height={226} fill="#cfe4de" />
          <Word x={0} y={284} anchor="middle" text={name} size={31} room={330} weight={750} />
          {[0, 1, 2].map((i) => <Thing key={i} kind={i} x={-116 + i * 78} y={232} />)}
          {p === 1 && <g>
            {[0, 1].map((i) => <Thing key={i} kind={1} x={112} y={232 - i * 58} />)}
            <circle cx={112} cy={184} r={72} fill="none" stroke={color.cheese} strokeWidth={8} opacity={found} />
            <g opacity={ramp(time, start + 8.4)}><path d="M108 120Q60 40-38 88" stroke={STRING} strokeWidth={6} fill="none" /><g transform="translate(-66 140)"><Gadget kind="clock" x={0} y={0} time={0} size={0.9} /></g></g>
          </g>}
        </g>
      ))}
    </g>
  )
}

function Last({ time }: Part) {
  const cut = ramp(time, at('recap') + 2.4, 0.5)
  const go = ease(clamp((time - at('recap') - 3) / 1.6))
  return (
    <g>
      <DiningWall />
      <Thing kind={1} x={560} y={356} size={1.5} opacity={1 - ramp(go, 0.85, 0.15)} />
      <Cable from={[560, 282]} to={[mix(806, 640, cut), mix(262, 340, cut)]} stroke={STRING} width={6} sag={18} opacity={1 - ramp(go, 0.85, 0.15)} />
      <Person x={850} y={362} look={ADA} time={time} facing={-1} mood={0.8} arms={cut > 0 ? 'wave' : 'point'} />
      <Cleaner x={mix(180, 470, go)} time={time} moving={go > 0 && go < 1} />
    </g>
  )
}
