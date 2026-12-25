import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { Carton, Home, NET, PaperSlip, StepRow } from '../../../shop/InternetParts'
import { Arrow, Bubble, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { SmallShop, Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const US = 246
const MIA = 716
/** When each box leaves us and when Mia has it. Box 3 only makes it the second time. */
const TRIPS = [
  { n: 1, start: at('send') + 0.6, end: at('send') + 2.2 },
  { n: 2, start: at('send') + 2.4, end: at('send') + 4 },
  { n: 3, start: at('again') + 0.8, end: at('again') + 2.8 },
  { n: 4, start: at('lost') + 1.4, end: at('lost') + 3.2 },
  { n: 5, start: at('lost') + 2.4, end: at('lost') + 4.2 },
]
const WINDOW = [1, 2, 4, 8, 4, 5, 6, 7]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const dead = time >= at('give') && time < at('recap')
  const talk = time < at('send')
  return (
    <>
      <Street />
      <SmallShop x={104} name="Pizza" />
      <Home x={866} sign="Mia" />
      {dead && <Gap />}
      <Person x={US} y={360} look={OWNER} time={time} scale={0.92} mood={dead ? -0.5 : 0.8} arms={talk && time >= at('hello') ? 'wave' : 'down'} />
      <Person x={MIA} y={360} look={1} time={time} scale={0.92} facing={-1} mood={time >= at('again') && !dead ? 1 : 0.4} arms={time >= at('yes') && talk ? 'wave' : 'down'} />

      <Bubble x={US} y={176} shift={70} text={w.hear} opacity={ramp(time, at('hello') + 1) * show('hello', 'yes')} />
      <Bubble x={MIA} y={176} shift={-60} text={w.yesHear} opacity={ramp(time, at('yes') + 0.2) * show('yes', 'send')} />
      <Bubble x={US} y={176} shift={40} text={w.yes} opacity={ramp(time, at('yes') + 2.6) * show('yes', 'send')} />
      {time >= at('send') && time < at('name') && <Boxes {...part} />}
      {time >= at('name') && !dead && <Flow time={time} />}
      {dead && <Tries time={time} />}
      <Plate x={480} y={46} size={38} text="TCP" opacity={show('name', 'where') + show('recap')} />

      <Board>
        {time < at('hello') ? <Got time={time} />
          : time < at('send') ? <Hello {...part} />
          : time < at('name') ? <Got time={time} />
          : time < at('where') ? <Hello {...part} />
          : time < at('speed') ? <Exact {...part} />
          : time < at('wait') ? <Speed {...part} />
          : time < at('give') ? <Held {...part} />
          : dead ? <GiveUp {...part} />
          : <StepRow y={420} steps={[w.hello, w.count, w.resend]} now={clamp((time - at('recap') - 1) / 3.6) * 3} />}
      </Board>
    </>
  )
}

/** The boxes on the road, and Mia's answers on the way back. */
function Boxes({ time, w }: Part) {
  const fall = time < at('again') ? clamp((time - at('lost') - 0.3) / 1.1) : 0
  const gone = ramp(time, at('lost') + 1.4, 0.4)
  return (
    <g>
      {TRIPS.map(({ n, start, end }) => {
        const p = clamp((time - start) / (end - start))
        return p > 0 && p < 1 ? <g key={n}><Carton x={mix(US + 60, MIA - 56, p)} y={358} n={n} size={1.1} />{n === 3 && <Plate x={mix(US + 60, MIA - 56, p)} y={286} size={21} text={w.again} fill={color.leaf} />}</g> : null
      })}
      {fall > 0 && <g transform={`rotate(${gone * 28} 470 350)`}><Carton x={mix(US + 60, 470, fall)} y={358 + gone * 4} n={3} size={1.1} opacity={1 - gone * 0.5} /></g>}
      {time < at('again') && <Plate x={470} y={278} size={22} text={w.lost} fill={color.sauce} opacity={gone} />}
      {TRIPS.slice(0, 2).map(({ n, end }) => {
        const p = clamp((time - end - 0.1) / 1.3)
        return p > 0 && p < 1 ? <Node key={n} x={mix(MIA - 70, US + 90, p)} y={232} height={42} size={24} text={`${w.got} ${n}`} fill={color.leaf} ink="#fff" /> : null
      })}
      <Bubble x={MIA} y={176} shift={-100} text={w.waiting} opacity={ramp(time, at('lost') + 3.2) * during(script, time, 'lost', 'again')} />
      <Bubble x={MIA} y={176} shift={-50} text={w.all} opacity={ramp(time, at('again') + 3) * during(script, time, 'again', 'name')} />
    </g>
  )
}

function Flow({ time }: { time: number }) {
  return (
    <g>
      {[0, 1, 2, 3].map((i) => { const p = (time * 0.26 + i / 4) % 1; return <Carton key={i} x={mix(US + 56, MIA - 56, p)} y={358} size={0.95} opacity={Math.min(1, p * 12, (1 - p) * 12)} /> })}
      {[0, 1, 2, 3].map((i) => { const p = (time * 0.4 + i / 4) % 1; return <circle key={i} cx={mix(MIA - 56, US + 56, p)} cy={238} r={9} fill={color.leaf} opacity={Math.min(1, p * 12, (1 - p) * 12)} /> })}
    </g>
  )
}

function Gap() {
  return <g><path d="M440 318L462 336L446 352L470 370H560L540 350L556 334L534 318Z" fill="#1d3b4a" /><path d="M462 366Q482 356 502 366T542 366" stroke="#6fb2cf" strokeWidth={4} fill="none" /></g>
}

function Tries({ time }: { time: number }) {
  const starts = [0.3, 1.1, 2.3, 4]
  return (
    <g>
      {starts.map((start, i) => {
        const p = clamp((time - at('give') - start) / 0.8)
        return p > 0 && p < 1 ? <Carton key={i} x={mix(US + 60, 480, p)} y={358 + Math.max(0, p - 0.8) * 90} n={1} size={1.05} opacity={1 - Math.max(0, p - 0.8) * 5} /> : null
      })}
      {time > at('give') + 5 && <PaperSlip x={US + 96} y={196} head="TCP" rows={['✕']} width={96} tone={color.sauce} opacity={ramp(time, at('give') + 5)} />}
    </g>
  )
}

/** What has arrived at Mia. */
function Got({ time }: { time: number }) {
  return (
    <g>
      <Word x={34} y={466} text="Mia" size={30} room={120} weight={750} />
      {TRIPS.map(({ n, end }, i) => {
        const x = 210 + i * 130
        const here = ramp(time, end, 0.3)
        const missing = n === 3 && time >= at('lost') + 1.4 && here < 0.5
        return (
          <g key={n}>
            <Carton x={x} y={488} size={1.55} ghost ring={missing ? 0.9 : 0} />
            <Carton x={x} y={488} size={1.55} n={n} opacity={here} />
            {missing && <text x={x} y={468} fontSize={36} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text>}
          </g>
        )
      })}
      <Mark x={892} y={454} ok r={26} opacity={ramp(time, at('again') + 3.2)} />
      {time < at('hello') && <text x={892} y={472} fontSize={54} fontWeight={800} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, 2.6)}>?</text>}
    </g>
  )
}

/** Three steps between two lines. Later they get their real names. */
function Hello({ time, w }: Part) {
  const named = time >= at('name')
  const steps = [
    { text: named ? 'SYN' : w.hear, right: true, start: at('hello') + 0.8 },
    { text: named ? 'SYN-ACK' : w.yesHear, right: false, start: at('yes') + 0.2 },
    { text: named ? 'ACK' : w.yes, right: true, start: at('yes') + 2.6 },
  ]
  return (
    <g>
      {[[130, w.ours], [830, 'Mia']].map(([x, name]) => <Node key={x} x={x as number} y={454} width={130} height={132} size={30} text={name as string} fill={NET} ink="#fff" />)}
      {steps.map(({ text, right, start }, i) => {
        const y = 404 + i * 50
        const p = named ? ramp(time, at('name') + 1.6 + i * 1.1, 0.8) : ramp(time, start, 0.8)
        return (
          <g key={i} opacity={p > 0 ? 1 : 0}>
            <Arrow from={right ? [204, y] : [756, y]} to={right ? [756, y] : [204, y]} grow={p} stroke={right ? color.ink : color.leaf} />
            <Node x={480} y={y} height={38} size={25} mono={named} text={text} fill="#fff" stroke={right ? color.ink : color.leaf} opacity={p} />
          </g>
        )
      })}
    </g>
  )
}

function Exact({ time, w }: Part) {
  return (
    <g>
      {[w.mail, w.file, w.web].map((text, i) => {
        const on = ramp(time, at('where') + 0.4 + i * 0.8)
        return <g key={text} opacity={on}><Node x={180 + i * 300} y={420} width={260} height={56} size={27} text={text} fill={NET} ink="#fff" /><Mark x={300 + i * 300} y={394} ok /></g>
      })}
      <Word x={480} y={500} anchor="middle" text={w.letter} size={29} room={840} opacity={ramp(time, at('where') + 3.8)} />
    </g>
  )
}

/** How many boxes are on the way at the same time. */
function Speed({ time, w }: Part) {
  return (
    <g>
      {WINDOW.map((n, i) => {
        const on = ramp(time, at('speed') + 0.4 + i * 0.6, 0.3)
        const x = 70 + i * 84
        const bad = i === 3
        return (
          <g key={i} opacity={on}>
            {Array.from({ length: n }, (_, k) => <rect key={k} x={x - 28} y={492 - k * 13.4} width={56} height={10.5} rx={2} fill={bad && k > 5 ? color.sauce : '#d6a566'} />)}
            <text x={x} y={530} fontSize={24} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
          </g>
        )
      })}
      <Plate x={410} y={410} size={21} text={w.loss} fill={color.sauce} opacity={ramp(time, at('speed') + 2.6)} />
      <Word x={42} y={406} text={w.road} size={25} room={272} />
    </g>
  )
}

function Held({ time, w }: Part) {
  const on = ramp(time, at('wait') + 2)
  return (
    <g>
      {[1, 2, 3, 4, 5].map((n, i) => (
        <g key={n}>
          <Carton x={200 + i * 140} y={466} size={1.5} n={n} ghost={n === 3} tone={n > 3 && on > 0.5 ? '#c9b9b4' : undefined} />
          {n === 3 && <text x={200 + i * 140} y={446} fontSize={36} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text>}
        </g>
      ))}
      <path d="M160 478V488H382V478" fill="none" stroke={color.leaf} strokeWidth={5} /><Word x={270} y={520} anchor="middle" text={w.here} size={26} room={260} />
      <g opacity={on}><path d="M578 478V488H802V478" fill="none" stroke={color.sauce} strokeWidth={5} /><Word x={690} y={520} anchor="middle" text={w.held} size={26} room={260} /></g>
    </g>
  )
}

function GiveUp({ time, w }: Part) {
  const waits = [1, 2, 4, 8]
  const starts = [0.3, 1.1, 2.3, 4]
  const end = ramp(time, at('give') + 5)
  let x = 40
  return (
    <g>
      {waits.map((wait, i) => {
        const left = x
        const width = 50 + wait * 26
        x += width + 12
        const on = ease(clamp((time - at('give') - starts[i]!) / 0.7))
        return <g key={wait}><rect x={left} y={404} width={width * on} height={50} rx={8} fill={color.muted} opacity={0.6} /><Mark x={left + 24} y={429} ok={false} opacity={on} /></g>
      })}
      <Word x={40} y={504} text={w.dead} size={28} room={420} />
      <Node x={814} y={452} width={246} height={74} size={29} text={w.give} fill={color.sauce} ink="#fff" opacity={end} />
    </g>
  )
}
