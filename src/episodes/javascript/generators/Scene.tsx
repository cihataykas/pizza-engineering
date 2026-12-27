import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Slip } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { StepRow } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Receipts } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { ADA, Cards, Lane, LEO, MIA } from '../../../shop/ScriptParts'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W; lang: Lang }
const { at } = script
const GUESTS = [ADA, LEO, MIA] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      <PlainWall tint={time >= at('name') ? '#b9cdf0' : undefined} />
      {time < at('ask') ? <Pile {...part} />
        : time >= at('use') && time < at('turns') ? <Uses {...part} />
        : time >= at('back') && time < at('recap') ? <Forward {...part} />
        : <OneByOne {...part} />}
      <Plate x={690} y={42} size={33} text="Generator" opacity={show('name', 'use') + show('recap')} />
      <Board>
        {time < at('waste') ? <Numbers {...part} />
          : time < at('ask') ? <Waste {...part} />
          : time < at('name') ? <Given {...part} />
          : time < at('yield') ? (
            <g opacity={ramp(time, at('name') + 2.4)}>
              <text className="code" x={470} y={478} fontSize={72} fontWeight={700} textAnchor="end" fill={color.ink}>function</text>
              <text className="code" x={484} y={490} fontSize={92} fontWeight={800} fill={color.sauce}>*</text>
              <circle cx={512} cy={446} r={mix(60, 40, ramp(time, at('name') + 5.4))} fill="none" stroke={color.cheese} strokeWidth={8} opacity={ramp(time, at('name') + 5.2)} />
              <Arrow from={[690, 446]} to={[572, 446]} stroke={color.sauce} width={7} opacity={ramp(time, at('name') + 5.6)} />
            </g>
          ) : time < at('use') ? <StepRow y={424} steps={['next()', w.write, 'yield', w.stop]} now={((time - at('yield') - 0.4) / 0.95) % 4.4} />
          : time < at('turns') ? <Cards items={[{ title: w.file, body: <Sheets /> }, { title: w.list, body: <Rows /> }, { title: w.endless, body: <Word x={0} y={12} anchor="middle" text="1, 2, 3 … ∞" size={34} room={260} weight={750} /> }]} shown={(i) => ramp(time, at('use') + 1 + i * 2.2)} />
          : time < at('back') ? <Turns {...part} />
          : time < at('recap') ? (
            <g>
              <Node x={260} y={452} width={360} height={80} size={32} text={w.again} fill="#fbe3de" opacity={ramp(time, at('back') + 2.4)} />
              <Arrow from={[456, 452]} to={[540, 452]} opacity={ramp(time, at('back') + 3.6)} />
              <Node x={730} y={452} width={360} height={80} size={32} text={w.fresh} fill="#dcefe4" opacity={ramp(time, at('back') + 3.6)} />
            </g>
          ) : <StepRow y={424} steps={['1', w.stop, '2', w.stop, '3', w.stop]} now={clamp((time - at('recap') - 1) / 0.8, 0, 6)} />}
      </Board>
      <Cut time={time} at={[at('ask'), at('use'), at('turns'), at('back'), at('recap')]} />
    </>
  )
}

/** All numbers at once: the pile grows and grows. */
function Pile({ time, lang }: Part) {
  const waste = time >= at('waste')
  const amount = clamp((time - 1) / 6)
  const count = Math.round(10000 * amount ** 2.4)
  return (
    <g>
      <Cook x={300} time={time} pose="making" mood={waste ? -0.5 : 0.4} />
      <Bench x={60} width={waste ? 560 : 840} />
      {[0, 1, 2, 3].map((i) => <Receipts key={i} x={420 + i * (waste ? 48 : 120)} y={254} count={clamp(amount * 5 - i) * 27} />)}
      {!waste && <Slip x={186} y={196} text={count < 4 ? String(Math.max(1, count)) : formatNumber(count, lang)} width={106} opacity={ramp(time, 0.8)} />}
      {!waste && <Plate x={800} y={64} size={38} text={formatNumber(10000, lang)} opacity={ramp(time, 6)} />}
      {waste && GUESTS.map((look, i) => (
        <g key={look} opacity={ramp(time, at('waste') + 0.4 + i * 0.6)}>
          <Person x={690 + i * 100} y={362} look={look} time={time} scale={0.94} facing={-1} mood={0.8} arms="hold" />
          <Slip x={690 + i * 100} y={262} text={String(i + 1)} />
        </g>
      ))}
    </g>
  )
}

function Numbers({ time, lang }: Part) {
  return (
    <g>
      {['1', '2', '3', '4', '5', '…', formatNumber(10000, lang)].map((text, i) => (
        <Node key={i} x={90 + i * 118 + (i === 6 ? 24 : 0)} y={452} width={i === 6 ? 150 : 98} height={78} size={36} text={text} fill={text === '…' ? 'none' : '#fff3cf'} opacity={ramp(time, 1.4 + i * 0.8)} />
      ))}
    </g>
  )
}

function Waste({ time, w, lang }: Part) {
  const start = at('waste')
  return (
    <g>
      <g opacity={ramp(time, start + 1)}><rect x={40} y={398} width={34} height={54} rx={5} fill={color.leaf} /><Word x={58} y={496} anchor="middle" text="3" size={36} room={60} weight={750} /><Word x={86} y={496} text={w.used} size={26} room={140} /></g>
      <g opacity={ramp(time, start + 3)}><rect x={84} y={398} width={840 * ramp(time, start + 3, 1.4)} height={54} rx={5} fill="#f3b9ae" /><Word x={480} y={496} anchor="middle" text={`${formatNumber(9997, lang)}: ${w.waste}`} size={34} room={560} weight={750} fill={color.sauce} /></g>
    </g>
  )
}

/** The guest asks, the cook writes one number, hands it over and stands still. */
function beat(time: number) {
  if (time < at('pause')) return { n: 1, start: at('ask') + 2.6 }
  if (time < at('more')) return { n: 1, start: at('ask') + 2.6 }
  if (time < at('name')) return time < at('more') + 1.8 ? { n: 2, start: at('more') } : { n: 3, start: at('more') + 1.8 }
  const from = time >= at('recap') ? at('recap') : time >= at('turns') ? at('turns') : at('name')
  const round = Math.floor((time - from) / 4.2)
  return { n: round + 1, start: from + round * 4.2 }
}

function OneByOne({ time, w }: Part) {
  const { n, start } = beat(time)
  const t = time - start
  const writing = t > 0.5 && t < 1.2
  const give = ease(clamp((t - 1.2) / 0.6))
  const still = t >= 1.8 || t < 0.5
  const asks = t > -2 && t < 1.1
  const remembers = (time >= at('pause') + 2.6 && time < at('more')) || (time >= at('name') && t > 2.2)
  const hold = time < at('ask') + 2.6
  return (
    <g>
      <Cook x={300} time={writing ? time : 0} pose={writing ? 'making' : 'holding'} mood={0.7} />
      <Bench x={130} width={400} />
      <g transform={`translate(${324 + (writing ? Math.sin(time * 16) * 7 : 0)} ${226}) rotate(28)`}><path d="M0 0V-46" stroke="#2f5f9e" strokeWidth={10} strokeLinecap="round" /><path d="M-4 0L0 14L4 0Z" fill={color.ink} /></g>
      {GUESTS.slice(0, time < at('more') ? 1 : 3).map((look, i) => {
        const turn = time < at('name') ? i + 1 : ((n - 1) % 3) + 1 + ((i - ((n - 1) % 3) + 3) % 3)
        const here = time < at('name') ? i === n - 1 : i === (n - 1) % 3
        const had = time >= at('more') && time < at('name') && i < n - 1
        return (
          <g key={look}>
            <Person x={640 + i * 110} y={362} look={look} time={time} facing={-1} scale={0.95} mood={0.8} arms={(here && give >= 1) || had ? 'hold' : 'down'} />
            {had && <Slip x={640 + i * 110} y={266} text={String(turn)} />}
            {here && <Bubble x={640 + i * 110} y={164} shift={i === 2 ? -40 : 0} text={w.next} size={26} opacity={hold ? ramp(time, at('ask') + 2) : asks ? ramp(time, start - 0.1, 0.2) : 0} />}
          </g>
        )
      })}
      {t > 0.5 && (() => {
        const goal = 640 + ((n - 1) % 3) * 110
        return <Slip x={mix(250, goal, give)} y={mix(200, 266, give) - Math.sin(give * Math.PI) * 60} text={String(n)} opacity={ramp(t, 0.5, 0.3)} />
      })()}
      <Bubble x={300} y={104} shift={-20} text={fill(w.last, { n: t < 1.2 ? Math.max(1, n - 1) : n })} size={26} opacity={remembers ? 1 : 0} />
      {still && time >= at('pause') && t > 1.8 && <g transform="translate(452 150)" opacity={ramp(t, 1.8, 0.3)}><circle r={30} fill={color.ink} /><path d="M-8-12V12M8-12V12" stroke="#fff" strokeWidth={8} strokeLinecap="round" /></g>}
    </g>
  )
}

function Given({ time, w }: Part) {
  const got = time < at('more') ? 1 : 3
  const start = time < at('more') ? at('ask') + 3.8 : at('more')
  return (
    <g>
      {[1, 2, 3].slice(0, got).map((n, i) => <Node key={n} x={110 + i * 140} y={452} width={110} height={84} size={44} text={String(n)} fill="#fff3cf" opacity={n === 1 && time >= at('more') ? 1 : ramp(time, start + (n - 1) * 1.6)} />)}
      <Word x={got * 140 + 60} y={464} text={w.forever} size={32} room={180} fill={color.inkSoft} opacity={ramp(time, at('more') + 5)} />
      <Node x={804} y={452} width={240} height={80} size={31} text={w.pile} fill="#dcefe4" opacity={ramp(time, at('more') + 6)} />
      <Mark x={922} y={414} ok r={20} opacity={ramp(time, at('more') + 6)} />
      {time >= at('pause') && time < at('more') && <Node x={600} y={452} width={420} height={80} size={34} text={fill(w.last, { n: 1 })} opacity={ramp(time, at('pause') + 3.4)} />}
    </g>
  )
}

const Sheets = () => <g>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-46 + i * 5} y={14 - i * 12} width={82} height={26} rx={3} fill="#fffdf6" stroke={color.muted} strokeWidth={2.5} />)}</g>
const Rows = () => <g>{[0, 1, 2, 3].map((i) => <g key={i} opacity={1 - i * 0.24}><circle cx={-62} cy={-26 + i * 19} r={6} fill={color.counter} /><rect x={-46} y={-31 + i * 19} width={110} height={11} rx={5} fill={color.muted} /></g>)}</g>

/** A huge pile, but only one page of it is in the hand. */
function Uses({ time }: Part) {
  const start = at('use')
  const page = Math.floor(clamp((time - start - 1) / 1.1, 0, 5))
  const go = clamp(((time - start - 1) % 1.1) / 0.6)
  return (
    <g>
      <g transform="translate(180 350)">{Array.from({ length: 22 }, (_, i) => <rect key={i} x={-104 + Math.sin(i * 2) * 5} y={-13 - i * 13} width={208} height={12} rx={2} fill={i % 2 ? '#fffdf6' : '#e9e2cc'} stroke="#cdbf98" strokeWidth={1.4} />)}</g>
      <Arrow from={[310, 168]} to={[430, 168]} width={7} />
      <g transform={`translate(${mix(470, 560, go)} 90)`} opacity={go}><rect x={-60} width={150} height={186} rx={6} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-44} y={52 + i * 24} width={[112, 90, 118, 70, 100][i]} height={10} rx={5} fill={color.muted} />)}<text x={-44} y={36} fontSize={30} fontWeight={750} fill={color.ink}>{page + 1}</text></g>
      <Person x={800} y={362} look={ADA} time={time} facing={-1} mood={0.8} arms="point" />
    </g>
  )
}

function Turns({ time, w }: Part) {
  const now = clamp((time - at('turns') - 0.8) / 7)
  const you = '#d9930d'
  return (
    <g>
      <Lane y={394} height={52} name={w.you} now={now} x={210} width={720} blocks={[{ from: 0, to: 0.25, wait: true, text: w.waits }, { from: 0.25, to: 0.5, text: w.works, tone: you }, { from: 0.5, to: 0.75, wait: true, text: w.waits }, { from: 0.75, to: 1, text: w.works, tone: you }]} />
      <Lane y={462} height={52} name="Generator" now={now} x={210} width={720} blocks={[{ from: 0, to: 0.25, text: w.works }, { from: 0.25, to: 0.5, wait: true, text: w.waits }, { from: 0.5, to: 0.75, text: w.works }, { from: 0.75, to: 1, wait: true, text: w.waits }]} />
    </g>
  )
}

function Forward({ time }: Part) {
  const start = at('back')
  return (
    <g>
      {[1, 2, 3].map((n, i) => (
        <g key={n} opacity={ramp(time, start + 0.2 + i * 0.4)}>
          <Slip x={300 + i * 180} y={140} text={String(n)} width={96} />
          {i < 2 && <Arrow from={[362 + i * 180, 168]} to={[418 + i * 180, 168]} width={7} />}
        </g>
      ))}
      <g opacity={ramp(time, start + 1.8)}>
        <path d="M660 216Q480 330 306 222M308 246L304 220L330 224" stroke={color.sauce} strokeWidth={7} strokeDasharray="14 11" strokeLinecap="round" fill="none" />
        <Mark x={480} y={276} ok={false} r={30} />
      </g>
    </g>
  )
}
