import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { BrowserWindow, OpenLock } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Gadget } from '../../../shop/Library'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { ADA, Cards, Leads, MIA, MiniOven, STRANGER } from '../../../shop/ScriptParts'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { Door } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('stranger') ? <Helpers {...part} />
        : time < at('list') ? <Kitchen {...part} />
        : time < at('name') || time >= at('recap') ? <Entrance {...part} />
        : time < at('nonce') ? <Sent {...part} />
        : time < at('second') ? <Badges {...part} />
        : time < at('habits') ? <Locks {...part} />
        : time < at('browser') ? <Habits time={time} />
        : <Edited {...part} />}
      <Plate x={480} y={34} size={29} text="CSP: Content Security Policy" opacity={show('name', 'nonce')} />
      <Plate x={540} y={40} size={31} text="nonce" opacity={show('nonce', 'second')} />
      <Board>
        {time < at('stranger') ? (
          <g>{[w.pictures, w.music, w.count].map((text, i) => <Node key={i} x={170 + i * 310} y={452} width={270} height={80} size={33} text={text} fill={['#dfe9fb', '#fff3cf', '#dcefe4'][i]} opacity={ramp(time, 2.6 + i * 1.4)} />)}</g>
        ) : time < at('list') ? <Leads y={452} from={w.who} to={w.you} x={[230, 680]} width={[300, 460]} height={82} size={34} opacity={ramp(time, at('stranger') + 3)} />
          : time < at('stop') ? <Cards items={rules(w).map(({ name, place, tone }) => ({ title: name, fill: tone, body: <Word x={0} y={20} anchor="middle" text={place} size={30} room={270} weight={700} /> }))} shown={(i) => ramp(time, at('list') + 2.2 + i * 1.8)} />
          : time < at('name') ? (
            <g>
              <Leads y={418} from={w.stranger} to={w.notListed} x={[270, 690]} ok={false} opacity={ramp(time, at('stop') + 1.4)} size={31} />
              <Leads y={488} from={w.stranger} to={w.note} x={[270, 690]} opacity={ramp(time, at('stop') + 5)} size={31} />
            </g>
          ) : time < at('nonce') ? <Cards items={rules(w).map(({ name, place, tone, code }) => ({ title: code, text: place, fill: tone, body: <Word x={0} y={8} anchor="middle" text={name} size={28} room={270} weight={650} /> }))} shown={(i) => ramp(time, at('name') + 3 + i)} />
          : time < at('second') ? <Node x={480} y={452} width={520} height={82} size={35} text={w.every} fill="#fff3cf" opacity={ramp(time, at('nonce') + 3)} />
          : time < at('habits') ? (
            <g>
              <Leads y={418} from={w.first} to={w.glass} x={[270, 690]} ok opacity={ramp(time, at('second') + 1.4)} size={31} />
              <Leads y={488} from={w.second} to="CSP" x={[270, 690]} ok opacity={ramp(time, at('second') + 0.4)} size={31} />
            </g>
          ) : time < at('browser') ? <Cards items={[w.update, w.key, w.check].map((title) => ({ title, body: <Mark x={0} y={4} ok r={27} /> }))} shown={(i) => ramp(time, at('habits') + 1.6 + i * 2.2)} />
          : time < at('recap') ? <Leads y={452} from={w.edited} to={w.trust} x={[250, 700]} width={[360, 380]} height={82} size={32} opacity={ramp(time, at('browser') + 3.4)} />
          : <Leads y={452} from="CSP" to={w.only} x={[210, 670]} width={[260, 480]} height={82} size={35} ok opacity={ramp(time, at('recap') + 1.6)} />}
      </Board>
      <Cut time={time} at={[at('stranger'), at('list'), at('name'), at('nonce'), at('second'), at('habits'), at('browser'), at('recap')]} />
    </>
  )
}

const rules = (w: W) => [
  { name: w.cook, place: w.kitchen, tone: '#dfe9fb', code: 'script-src' },
  { name: w.pictures, place: w.studio, tone: '#fff0bd', code: 'img-src' },
  { name: w.letters, place: w.post, tone: '#dcefe4', code: 'connect-src' },
]

/** A person in a white apron. */
function Aproned({ x, y = 362, look, time, mood = 0.5, facing = 1, walking = false, arms = 'down', scale = 1 }: { x: number; y?: number; look: number; time: number; mood?: number; facing?: 1 | -1; walking?: boolean; arms?: 'down' | 'hold' | 'point' | 'wave'; scale?: number }) {
  return (
    <g>
      <Person x={x} y={y} look={look} time={time} mood={mood} facing={facing} walking={walking} arms={arms} scale={scale} />
      <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-11-98H11L13-80H21V-36Q0-29-21-36V-80H-13Z" fill="#fffdf6" stroke="#d9c9a2" strokeWidth={2} /><path d="M-11-60H11V-48Q0-43-11-48Z" fill="none" stroke="#d9c9a2" strokeWidth={2.5} /></g>
    </g>
  )
}

const Painting = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => <g transform={`translate(${x} ${y}) scale(${size})`}><rect x={-46} y={-36} width={92} height={72} rx={5} fill={color.woodDark} /><rect x={-38} y={-28} width={76} height={56} fill="#9fd0e4" /><path d="M-38 28L-12-8L8 14L20 2L38 28Z" fill={color.leaf} /><circle cx={20} cy={-12} r={8} fill={color.cheese} /></g>

function Helpers({ time }: Part) {
  const n = Math.floor(clamp((time - 5.4) * 2, 0, 8))
  const come = (i: number) => ease(clamp((time - 0.6 - i * 1.6) / 1.2))
  return (
    <g>
      <PlainWall />
      {[0, 1, 2].map((i) => {
        const x = mix(1050, 230 + i * 250, come(i))
        return (
          <g key={i}>
            <Person x={x} y={362} look={[4, 6, 3][i]!} time={time} walking={come(i) > 0 && come(i) < 1} facing={come(i) < 1 ? -1 : 1} mood={0.9} arms="hold" />
            {i === 0 && <Painting x={x} y={284} size={0.95} />}
            {i === 1 && <g><Gadget kind="radio" x={x} y={318} time={time} size={0.92} /><text x={x + 50} y={226 + Math.sin(time * 4) * 6} fontSize={44} fontWeight={800} fill={color.ink} opacity={come(1)}>♪</text></g>}
            {i === 2 && <g><rect x={x - 42} y={262} width={84} height={56} rx={7} fill={color.ink} /><text x={x} y={302} fontSize={36} fontWeight={800} textAnchor="middle" fill={color.cheese}>{n}</text></g>}
          </g>
        )
      })}
    </g>
  )
}

function Kitchen({ time, w }: Part) {
  const start = at('stranger')
  const x = mix(1010, 620, ease(clamp((time - start - 0.6) / 2.2)))
  return (
    <g>
      <PlainWall />
      <Cook x={160} time={time} pose="making" mood={0.4} />
      <Bench x={40} width={400} /><MiniOven x={340} time={time} size={1.15} /><Pizza x={160} y={246} size={36} order={0} baked={0.1} />
      <Aproned x={x} look={STRANGER} time={time} facing={-1} walking={x > 621 && x < 1009} mood={0.7} />
      <Person x={500} y={362} look={WAITER} time={time} mood={-0.1} facing={1} />
      <Person x={850} y={362} look={OWNER} time={time} mood={-0.1} facing={-1} />
      <Bubble x={500} y={162} shift={-30} text={w.who} size={26} opacity={ramp(time, start + 3.2)} />
      <Bubble x={850} y={146} shift={-70} text={w.you} size={26} opacity={ramp(time, start + 5)} />
    </g>
  )
}

/** The door with the list, and somebody who reads it. */
function Entrance({ time, w }: Part) {
  const recap = time >= at('recap')
  const stop = time >= at('stop')
  const start = recap ? at('recap') : at('stop')
  const come = stop ? ease(clamp((time - start - 0.4) / 1.2)) : 0
  const enter = recap ? ease(clamp((time - start - 0.8) / 1.8)) : 0
  const writes = stop && !recap && time > start + 4.6
  return (
    <g>
      <PlainWall tint={recap ? '#b9cdf0' : undefined} />
      <Door x={780} open={enter > 0 && enter < 0.98 ? 1 : 0} />
      <g opacity={stop ? 1 : ramp(time, at('list') + 0.8)}>
        <rect x={74} y={36} width={330} height={222} rx={8} fill="#0d231e" opacity={0.2} /><rect x={68} y={30} width={330} height={222} rx={8} fill="#fffdf6" /><rect x={68} y={30} width={330} height={46} rx={8} fill={color.counter} />
        <Word x={233} y={63} anchor="middle" text={w.list} size={29} room={300} weight={750} fill="#fff" />
        {rules(w).map(({ name, place }, i) => <g key={i} opacity={stop ? 1 : ramp(time, at('list') + 2.2 + i * 1.8)}><path d={`M88 ${103 + i * 52}L96 ${111 + i * 52}L111 ${92 + i * 52}`} stroke={color.leaf} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" /><Word x={124} y={101 + i * 52} text={name} size={24} room={260} weight={750} /><Word x={124} y={125 + i * 52} text={place} size={21} room={260} fill={color.inkSoft} /></g>)}
      </g>
      <Person x={680} y={362} look={OWNER} time={time} facing={-1} mood={stop && !recap ? 0 : 0.7} arms={writes ? 'hold' : 'point'} />
      {writes && <g transform="translate(680 268)"><rect x={-34} y={0} width={68} height={52} rx={5} fill="#fffdf6" stroke="#d9c9a2" strokeWidth={2} />{[0, 1, 2].map((i) => <rect key={i} x={-25} y={11 + i * 13} width={[50, 38, 46][i]! * ramp(time, start + 4.8 + i * 0.4)} height={6} rx={3} fill={color.sauce} />)}</g>}
      {stop && <g><Aproned x={recap ? 470 : mix(330, 540, come)} look={STRANGER} time={time} walking={come > 0 && come < 1 && !recap} mood={come >= 1 ? -0.5 : 0.6} /><Mark x={recap ? 470 : 540} y={160} ok={false} r={26} opacity={recap ? ramp(time, start + 2.6) : come >= 1 ? 1 : 0} /></g>}
      {recap && enter < 1 && <g opacity={1 - ramp(enter, 0.86, 0.14)}><Person x={mix(580, 780, enter)} y={362} look={4} time={time} walking={enter > 0} mood={0.9} arms="hold" /><Painting x={mix(580, 780, enter)} y={288} size={0.85} /></g>}
      {recap && <Mark x={860} y={110} ok r={28} opacity={ramp(time, start + 2.6)} />}
    </g>
  )
}

/** The server sends the page, and the list with it. */
function Sent({ time, w }: Part) {
  const start = at('name')
  const go = ease(clamp((time - start - 2.8) / 1.8))
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <g transform="translate(130 96)"><rect x={-74} width={148} height={208} rx={12} fill="#33474b" />{[0, 1, 2].map((i) => <g key={i}><rect x={-58} y={16 + i * 62} width={116} height={48} rx={6} fill="#4d666b" /><circle cx={-38} cy={40 + i * 62} r={7} fill="#7be0a0" /><rect x={-18} y={34 + i * 62} width={62} height={11} rx={5} fill="#7f959b" /></g>)}</g>
      <Plate x={130} y={334} size={25} text="Server" />
      <BrowserWindow x={560} y={76} width={360} height={236} url="pizza.shop" lock><g opacity={ramp(go, 0.8, 0.2)}><Pizza x={64} y={52} size={38} order={0} baked={0.9} />{[0, 1, 2].map((i) => <rect key={i} x={124} y={28 + i * 30} width={[190, 140, 170][i]} height={14} rx={7} fill="#c9d7d2" />)}</g><g opacity={ramp(time, start + 5.4)}><rect x={24} y={122} width={300} height={48} rx={9} fill="#dcefe4" /><Word x={174} y={154} anchor="middle" text={w.keeper} size={25} room={284} weight={700} /></g></BrowserWindow>
      <Arrow from={[222, 200]} to={[538, 200]} width={7} opacity={0.35} />
      <g transform={`translate(${mix(280, 480, go)} 0)`} opacity={ramp(time, start + 2.2)}>
        <Node x={0} y={160} width={140} height={50} size={27} text={w.page} fill="#fffdf6" /><g><rect x={-54} y={210} width={108} height={84} rx={7} fill="#fffdf6" stroke={color.counter} strokeWidth={4} /><rect x={-54} y={210} width={108} height={30} rx={6} fill={color.counter} /><text y={233} fontSize={23} fontWeight={800} textAnchor="middle" fill="#fff">CSP</text>{[0, 1, 2].map((i) => <rect key={i} x={-40} y={248 + i * 14} width={[78, 60, 70][i]} height={7} rx={3} fill="#b5c4c0" />)}</g>
      </g>
    </g>
  )
}

/** Numbers on aprons. The number changes with every visit. */
function Badges({ time }: Part) {
  const start = at('nonce')
  const visit = Math.floor(clamp((time - start - 2.4) / 2, 0, 2))
  const number = ['r4X9', 'k7Qe', 'z2Lm'][visit]!
  const right = time > start + 1
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      <g transform="translate(540 84)"><rect x={-92} width={184} height={74} rx={10} fill={color.ink} /><text className="code" y={50} fontSize={42} fontWeight={800} textAnchor="middle" fill={color.cheese}>{number}</text></g>
      {[[170, ADA], [330, 4]].map(([x, look]) => <g key={x}><Aproned x={x!} look={look!} time={time} mood={0.9} />{right && <g transform={`translate(${x} 176)`}><rect x={-52} y={-32} width={104} height={46} rx={8} fill={color.cheese} /><text className="code" y={1} fontSize={29} fontWeight={800} textAnchor="middle" fill={color.ink}>{number}</text><Mark x={52} y={-32} ok r={15} /></g>}</g>)}
      <Aproned x={790} look={STRANGER} time={time} mood={-0.4} facing={-1} />
      <g transform="translate(790 176)" opacity={ramp(time, start + 5)}><rect x={-52} y={-32} width={104} height={46} rx={8} fill="#fffdf6" stroke={color.sauce} strokeWidth={4} strokeDasharray="9 7" /><text y={3} fontSize={32} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text><Mark x={52} y={-32} ok={false} r={15} /></g>
    </g>
  )
}

function Locks({ time, w }: Part) {
  const start = at('second')
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      <rect x={350} y={40} width={260} height={322} rx={6} fill={color.woodDark} /><rect x={366} y={56} width={228} height={306} fill={color.wood} /><rect x={366} y={56} width={228} height={306} fill="url(#planks)" />
      <OpenLock x={480} y={156} size={1.9} open={1 - ramp(time, start + 2.4)} tone="#8fc7dc" /><OpenLock x={480} y={296} size={1.9} open={1 - ramp(time, start + 1)} />
      <g opacity={ramp(time, start + 2)}><Node x={190} y={146} width={230} height={56} size={27} text={w.glass} fill="#d5ecf4" /><Arrow from={[312, 146]} to={[424, 146]} width={6} /></g>
      <g opacity={ramp(time, start + 0.8)}><Node x={770} y={286} width={150} height={56} size={30} text="CSP" fill={color.cheese} /><Arrow from={[688, 286]} to={[540, 286]} width={6} /></g>
    </g>
  )
}

function Habits({ time }: { time: number }) {
  const start = at('habits')
  const turn = ease(ramp(time, start + 2, 1.4)) * 360
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      <g opacity={ramp(time, start + 1.4)} transform="translate(178 214)"><rect x={-74} y={-62} width={148} height={124} rx={10} fill="#d6a566" /><rect x={-14} y={-62} width={28} height={124} fill="#c08d4c" /><g transform={`rotate(${turn})`}><circle r={40} fill="#fffdf6" /><path d="M-22 6A23 23 0 1 1 2 23M-34-4L-22 8L-9-3" stroke={color.leaf} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g></g>
      <g opacity={ramp(time, start + 3.6)} transform="translate(480 214)"><rect x={-104} y={-84} width={208} height={168} rx={10} fill={color.ink} /><rect x={-94} y={-52} width={188} height={126} rx={5} fill="#fbfdfc" /><g transform="translate(-8 12)"><circle cx={-34} r={24} fill="none" stroke="#d9930d" strokeWidth={11} /><path d="M-10 0H54M34 0V20M52 0V16" stroke="#d9930d" strokeWidth={11} strokeLinecap="round" /></g><path d="M-70 60L70-40" stroke={color.sauce} strokeWidth={11} strokeLinecap="round" /></g>
      <g opacity={ramp(time, start + 5.8)} transform="translate(782 214)"><rect x={-70} y={-96} width={140} height={192} rx={12} fill="#33474b" />{[0, 1, 2].map((i) => <g key={i}><rect x={-54} y={-80 + i * 58} width={108} height={44} rx={6} fill="#4d666b" /><path d={`M-14 ${-58 + i * 58}L-3 ${-47 + i * 58}L18 ${-70 + i * 58}`} stroke="#7be0a0" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={ramp(time, start + 6.4 + i * 0.4)} /></g>)}</g>
    </g>
  )
}

/** The page is in the hands of the guest: 100 becomes 1. */
function Edited({ time, w }: Part) {
  const start = at('browser')
  const go = ramp(time, start + 3)
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      <rect x={250} y={322} width={440} height={14} rx={4} fill={color.wood} /><path d="M282 336V366M658 336V366" stroke={color.woodDark} strokeWidth={12} />
      <Monitor x={470} y={322} width={380} height={220}>
        <rect width={380} height={40} fill={color.counter} /><text x={18} y={29} fontSize={25} fontWeight={750} fill="#fff">pizza.shop</text>
        <Pizza x={86} y={132} size={58} order={0} baked={0.9} />
        <Word x={176} y={92} text={w.price} size={29} room={180} fill={color.inkSoft} />
        <g opacity={1 - go}><text x={176} y={164} fontSize={64} fontWeight={800} fill={color.ink}>100</text></g><g opacity={go}><text x={176} y={164} fontSize={64} fontWeight={800} fill={color.sauce}>1</text><rect x={168} y={108} width={62} height={70} rx={8} fill="none" stroke={color.sauce} strokeWidth={4} strokeDasharray="10 8" /></g>
      </Monitor>
      <Person x={800} y={362} look={MIA} time={time} facing={-1} mood={0.7} arms="point" />
    </g>
  )
}
