import type { ReactNode } from 'react'
import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { FlatEarth, mapPlace, Pin, Word } from '../../../shop/GeometryParts'
import { BigTruck, BrowserWindow, Carton, Courier, NET, type Spot } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const AMBER = '#d9930d'
const [FROM, TO] = [150, 700]
const spot = (p: Spot) => mapPlace(500, 262, 3.1, p)
const FAR = spot([-74, 41])
const HOME = spot([29, 41])
const NEAR = spot([12, 50])

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('use') || time >= at('recap') ? <Race {...part} />
        : time < at('buy') ? <Screens time={time} />
        : time < at('near') ? <Lanes time={time} />
        : <Map {...part} />}
      <Plate x={480} y={34} size={28} text="Latency" fill={NET} opacity={show('name', 'use') + show('recap')} />
      <Plate x={480} y={208} size={26} text="Bandwidth" fill={AMBER} opacity={show('name', 'use') + show('recap')} />
      <Board>
        {time < at('one') ? <Facts {...part} />
          : time < at('many') ? <One {...part} />
          : time < at('name') ? <Many {...part} />
          : time < at('use') || time >= at('recap') ? <Names {...part} />
          : time < at('buy') ? <Uses {...part} />
          : time < at('near') ? <Buy {...part} />
          : time < at('trips') ? <Near {...part} />
          : <Trips {...part} lang={lang} />}
      </Board>
      <Cut time={time} at={[at('use'), at('buy'), at('near'), at('recap')]} />
    </>
  )
}

/** Minutes that have passed in the race for one pizza. */
const minutes = (time: number) => clamp((time - at('one') - 0.6) / 5.2) * 30

/** Two roads: the scooter above, the truck below. */
function Race({ time, w }: Part) {
  const go = (from: string, delay: number, seconds: number) => ease(clamp((time - at(from) - delay) / seconds))
  const m = minutes(time)
  let scooter = 0
  let truck = 0
  let back = false
  if (time >= at('scooter') && time < at('truck')) scooter = go('scooter', 0.5, 2.4)
  else if (time >= at('truck') && time < at('one')) { scooter = 1; truck = go('truck', 0.5, 3.6) }
  else if (time >= at('one') && time < at('many')) { scooter = clamp(m / 10); truck = clamp(m / 30) }
  else if (time >= at('many') && time < at('name')) {
    const swing = ((time - at('many')) * 1.5) % 2
    back = swing > 1
    scooter = back ? 2 - swing : swing
    truck = go('many', 0.5, 2)
  } else if (time >= at('name')) { scooter = (time * 0.45) % 1; truck = (time * 0.15) % 1 }
  const party = time >= at('many') && time < at('name')
  const both = time >= at('one') && time < at('many')
  return (
    <g>
      <Strip y={0} />
      <Strip y={184} />
      <Courier x={mix(FROM, TO, scooter)} y={170} time={time} size={0.98} moving={scooter > 0 && scooter < 1} flip={back} empty={both && scooter >= 1} />
      <BigTruck x={mix(FROM + 14, TO - 50, truck)} y={354} time={time} size={0.86} moving={truck > 0 && truck < 1} text="Pizza" />
      {party ? <Tent x={862} y={166} text={w.festival} /> : <Person x={864} y={166} look={0} time={time} scale={0.84} mood={scooter >= 1 ? 1 : 0.2} arms={both && scooter >= 1 ? 'hold' : 'wave'} />}
      {both ? <Person x={864} y={350} look={0} time={time} scale={0.84} mood={truck >= 1 ? 0.8 : -0.6} arms={truck >= 1 ? 'hold' : 'down'} /> : <Tent x={862} y={350} text={w.festival} />}
      {both && scooter >= 1 && <Carton x={864} y={124} size={0.7} />}
      {both && truck >= 1 && <Carton x={864} y={308} size={0.7} />}
      <Bubble x={820} y={62} shift={-50} text={w.one} opacity={ramp(time, 1) * during(script, time, 'open', 'scooter')} />
      <Bubble x={780} y={250} shift={-60} text={`500 ${w.pizzas}`} opacity={ramp(time, 3) * during(script, time, 'open', 'scooter')} />
      {both && <Plate x={480} y={34} size={32} text={`${Math.round(m)} ${w.min}`} />}
    </g>
  )
}

function Strip({ y }: { y: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect width={960} height={184} fill="url(#day)" /><path d="M0 150V96H60V72H120V104H200V84H280V112H370V90H450V108H560V78H640V104H760V88H960V150Z" fill="#a9ccd3" />
      <rect y={150} width={960} height={34} fill="#5b6a67" /><path d="M0 168H960" stroke="#fff" strokeWidth={4} strokeDasharray="24 20" opacity={0.75} />
      <g transform="translate(44 150)"><rect x={-40} y={-92} width={80} height={92} fill={color.brick} /><rect x={-46} y={-100} width={92} height={12} rx={3} fill={color.counterDark} /><rect x={-30} y={-54} width={30} height={30} fill="#ffe9b0" /><rect x={8} y={-54} width={24} height={54} fill={color.counter} /><text y={-66} fontSize={23} fontWeight={750} textAnchor="middle" fill={color.cheese}>Pizza</text></g>
    </g>
  )
}

function Tent({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-76 0L-64-70H64L76 0Z" fill="#fff3dc" /><path d="M-82-64Q-40-78 0-120Q40-78 82-64Z" fill={color.sauce} />
      <path d="M-28-64Q-12-90 0-120Q12-90 28-64Z" fill="#fff" /><path d="M0-120V-136" stroke={color.ink} strokeWidth={4} /><path d="M0-136L22-129L0-122Z" fill={color.cheese} />
      <path d="M-22 0V-50H22V0Z" fill={color.ink} /><Plate x={0} y={-56} size={21} text={text} />
    </g>
  )
}

function Screens({ time }: { time: number }) {
  const jump = Math.abs(Math.sin(time * 3))
  const load = clamp((time - at('use') - 2.4) / 3)
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <BrowserWindow x={50} y={56} width={410} height={270} url="game.example">
        <rect width={398} height={222} fill="#bfe3f5" /><rect y={176} width={398} height={46} fill="#7cb87f" />
        <rect x={398 - ((time * 150) % 440)} y={146} width={30} height={30} fill={color.sauce} />
        <g transform={`translate(110 ${176 - jump * 66})`}><rect x={-20} y={-40} width={40} height={40} rx={8} fill={NET} /><circle cx={8} cy={-26} r={5} fill="#fff" /></g>
        <Plate x={62} y={26} size={22} text="20 ms" fill={color.leaf} />
      </BrowserWindow>
      <BrowserWindow x={500} y={56} width={410} height={270} url="film.example">
        <rect width={398} height={222} fill="#22332f" /><path d="M170 60L236 98L170 136Z" fill="#fff" />
        <rect x={30} y={168} width={338} height={26} rx={8} fill="#55696d" /><rect x={30} y={168} width={338 * load} height={26} rx={8} fill={color.cheese} />
        <Plate x={330} y={26} size={22} text="1 GB" fill={AMBER} />
      </BrowserWindow>
    </g>
  )
}

/** The road from above. More lanes, but every box drives at the same speed. */
function Lanes({ time }: { time: number }) {
  const count = 1 + Math.floor(clamp((time - at('buy') - 0.8) / 2.4) * 3)
  return (
    <g>
      <rect width={960} height={368} fill="#cfe6c4" />
      {Array.from({ length: count }, (_, lane) => {
        const y = 24 + lane * 82
        return (
          <g key={lane}>
            <rect y={y} width={960} height={74} fill="#6b7a77" /><path d={`M0 ${y + 37}H960`} stroke="#fff" strokeWidth={3} strokeDasharray="20 20" opacity={0.35} />
            {Array.from({ length: 7 }, (_, i) => <Carton key={i} x={((time * 130 + i * 160) % 1120) - 70} y={y + 60} size={1.05} />)}
          </g>
        )
      })}
    </g>
  )
}

function Map({ time, w }: Part) {
  const trips = time >= at('trips')
  const close = trips ? 0 : ramp(time, at('near') + 2.6)
  const from = close > 0.5 ? NEAR : FAR
  const swing = trips ? ((time - at('trips')) * 4) % 2 : (time * (close > 0.5 ? 2.2 : 0.5)) % 2
  const p = swing > 1 ? 2 - swing : swing
  const bend = close > 0.5 ? 20 : 90
  const [x, y] = [mix(from[0], HOME[0], p), mix(from[1], HOME[1], p) - Math.sin(p * Math.PI) * bend]
  return (
    <g>
      <rect width={960} height={368} fill="#bfe0ec" /><FlatEarth x={500} y={262} unit={3.1} />
      <path d={`M${from.join(' ')}Q${(from[0] + HOME[0]) / 2} ${(from[1] + HOME[1]) / 2 - bend * 2} ${HOME.join(' ')}`} stroke={NET} strokeWidth={5} strokeDasharray="13 10" fill="none" />
      <Tower x={FAR[0]} y={FAR[1]} text={w.far} dim={close} />
      {close > 0 && <Tower x={NEAR[0]} y={NEAR[1]} text={w.near} dim={0} opacity={close} />}
      <Pin x={HOME[0]} y={HOME[1]} size={1.1} />
      <Carton x={x} y={y + 14} size={0.7} />
    </g>
  )
}

function Tower({ x, y, text, dim, opacity = 1 }: { x: number; y: number; text: string; dim: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity * (1 - dim * 0.5)}>
      <rect x={-20} y={-52} width={40} height={56} rx={4} fill="#33474b" stroke="#fff" strokeWidth={3} />
      {[0, 1, 2].map((i) => <g key={i}><path d={`M-13 ${-42 + i * 16}H4`} stroke="#8fa3a8" strokeWidth={5} /><circle cx={12} cy={-42 + i * 16} r={3.5} fill="#7be0a0" /></g>)}
      <Plate x={0} y={-76} size={21} text={text} />
    </g>
  )
}

function Row({ y, name, children }: { y: number; name: string; children: ReactNode }) {
  return <g><Word x={32} y={y + 10} text={name} size={28} room={160} weight={700} />{children}</g>
}

function Facts({ time, w }: Part) {
  return (
    <g>
      {[[w.scooter, '10', '5', 'scooter'], [w.truck, '30', '500', 'truck']].map(([name, min, many, cue], i) => {
        const y = 420 + i * 72
        return (
          <Row key={i} y={y} name={name!}>
            {[400, 760].map((x) => <Node key={x} x={x} y={y} width={320} height={52} size={29} text="?" dashed stroke={color.muted} opacity={0.7} />)}
            <Node x={400} y={y} width={320} height={52} size={29} text={`${min} ${w.min}`} fill={NET} ink="#fff" opacity={ramp(time, at(cue!) + 0.8)} />
            <Node x={760} y={y} width={320} height={52} size={29} text={`${many} ${w.pizzas}`} fill={AMBER} ink="#fff" opacity={ramp(time, at(cue!) + 2.6)} />
          </Row>
        )
      })}
    </g>
  )
}

function One({ time, w }: Part) {
  const m = minutes(time)
  return (
    <g>
      {[[w.scooter, 10], [w.truck, 30]].map(([name, need], i) => {
        const y = 420 + i * 72
        const now = Math.min(m, need as number)
        return (
          <Row key={i} y={y} name={name as string}>
            <rect x={210} y={y - 22} width={510} height={44} rx={8} fill={color.track} /><rect x={210} y={y - 22} width={now * 17} height={44} rx={8} fill={i ? AMBER : NET} />
            <Word x={740} y={y + 10} text={`${need} ${w.min}`} size={29} room={130} opacity={m >= (need as number) ? 1 : 0} />
            {i === 0 && <Mark x={900} y={y} ok r={21} opacity={ramp(m, 10, 2)} />}
          </Row>
        )
      })}
    </g>
  )
}

function Many({ time, w }: Part) {
  const p = clamp((time - at('many') - 0.8) / 4.6)
  const hours = p * 33
  return (
    <g>
      {[w.scooter, w.truck].map((name, i) => {
        const y = 420 + i * 72
        return (
          <Row key={name} y={y} name={name}>
            <rect x={210} y={y - 22} width={510} height={44} rx={8} fill={color.track} /><rect x={210} y={y - 22} width={i ? Math.min(8, hours * 15.4) : hours * 15.4} height={44} rx={i ? 2 : 8} fill={i ? AMBER : NET} />
            {i === 0 && <Word x={228} y={y + 10} text={`${Math.max(1, Math.round(p * 100))} ${w.trips}`} size={27} room={220} fill={p > 0.36 ? '#fff' : 'transparent'} weight={750} />}
            <Word x={740} y={y + 10} text={i ? `30 ${w.min}` : `${Math.round(hours)} ${w.hours}`} size={29} room={130} />
            {i === 1 && <Mark x={900} y={y} ok r={21} opacity={ramp(p, 0.95, 0.05)} />}
          </Row>
        )
      })}
    </g>
  )
}

/** Latency is the length of the way in time, bandwidth is how thick the pipe is. */
function Names({ time, w }: Part) {
  const all = time >= at('recap')
  const second = all ? 1 : ramp(time, at('name') + 3.6)
  return (
    <g>
      <Node x={240} y={404} width={330} height={44} size={27} text="Latency" fill={NET} ink="#fff" />
      <path d="M90 440V480M390 440V480" stroke={color.ink} strokeWidth={5} strokeLinecap="round" /><Arrow from={[98, 460]} to={[382, 460]} grow={all ? 1 : ramp(time, at('name') + 1, 1.4)} stroke={NET} width={6} />
      <Word x={240} y={518} anchor="middle" text={w.long} size={26} room={400} />
      <g opacity={second}>
        <Node x={720} y={404} width={330} height={44} size={27} text="Bandwidth" fill={AMBER} ink="#fff" />
        <rect x={560} y={434} width={320} height={56} rx={8} fill="#6b7a77" />
        <clipPath id="pipe"><rect x={560} y={434} width={320} height={56} rx={8} /></clipPath>
        <g clipPath="url(#pipe)">{Array.from({ length: 27 }, (_, i) => <rect key={i} x={540 + ((time * 70 + Math.floor(i / 3) * 40) % 360)} y={439 + (i % 3) * 17} width={26} height={12} rx={2} fill="#e0b06c" />)}</g>
        <Word x={720} y={518} anchor="middle" text={w.much} size={26} room={400} />
      </g>
    </g>
  )
}

function Uses({ time, w }: Part) {
  return (
    <g>
      {[[w.game, w.low, NET, 255], [w.film, w.high, AMBER, 705]].map(([name, need, tone, x], i) => (
        <g key={i} opacity={ramp(time, at('use') + 0.4 + i * 2.4)}>
          <Word x={x as number} y={416} anchor="middle" text={name as string} size={28} room={390} weight={700} />
          <Node x={x as number} y={462} width={390} height={62} size={30} text={need as string} fill={tone as string} ink="#fff" />
        </g>
      ))}
    </g>
  )
}

function Buy({ time, w }: Part) {
  const more = clamp((time - at('buy') - 0.8) / 2.4)
  return (
    <g>
      <Word x={32} y={430} text="Bandwidth" size={27} room={170} weight={700} /><rect x={220} y={398} width={440} height={44} rx={8} fill={color.track} /><rect x={220} y={398} width={110 + 330 * more} height={44} rx={8} fill={AMBER} />
      <Word x={682} y={430} text={w.lanes} size={26} room={210} /><Mark x={920} y={420} ok />
      <Word x={32} y={502} text="Latency" size={27} room={170} weight={700} /><rect x={220} y={470} width={440} height={44} rx={8} fill={color.track} /><rect x={220} y={470} width={330} height={44} rx={8} fill={NET} />
      <Word x={682} y={502} text={w.light} size={26} room={210} opacity={ramp(time, at('buy') + 4)} /><Mark x={920} y={492} ok={false} opacity={ramp(time, at('buy') + 4.4)} />
    </g>
  )
}

function Near({ time, w }: Part) {
  return (
    <g>
      {[[w.far, 200, 0.4], [w.near, 20, 2.8]].map(([name, ms, start], i) => {
        const y = 420 + i * 72
        const grow = ease(clamp((time - at('near') - (start as number)) / 1.2))
        return (
          <g key={i}>
            <Word x={32} y={y + 10} text={name as string} size={28} room={170} weight={700} />
            <rect x={220} y={y - 22} width={520} height={44} rx={8} fill={color.track} /><rect x={220} y={y - 22} width={(ms as number) * 2.6 * grow} height={44} rx={8} fill={i ? color.leaf : NET} />
            <Word x={764} y={y + 10} text={`${ms} ms`} size={30} room={160} opacity={ramp(grow, 0.8, 0.2)} weight={700} />
          </g>
        )
      })}
    </g>
  )
}

function Trips({ time, w, lang }: Part & { lang: Lang }) {
  const done = clamp(Math.floor((time - at('trips') - 0.3) * 3.6), 0, 20)
  return (
    <g>
      {Array.from({ length: 20 }, (_, i) => <rect key={i} x={40 + i * 44} y={394} width={38} height={50} rx={6} fill={i < done ? NET : color.track} />)}
      <Word x={40} y={500} text={`${done} × 200 ms = ${formatNumber(done / 5, lang)} ${w.sec}`} size={36} room={620} weight={750} />
      <Word x={920} y={500} anchor="end" text={`20 × ${w.question}`} size={27} room={260} fill={color.inkSoft} />
    </g>
  )
}
