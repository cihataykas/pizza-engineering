import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { BigTruck, BrowserWindow, Carton, Courier, Home, StepRow } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { ADA, Cards, Compare, Lane, Leads, MIA } from '../../../shop/ScriptParts'
import { Bench, PlainWall } from '../../../shop/Station'
import { Street } from '../../../shop/Street'
import { Door } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const TONES = [color.sauce, '#d9930d', color.leaf, '#4b6cb0', '#8a5aa8', '#2f8f94'] as const
const WEBPACK = '#2f6fb0'
const VITE = '#7a4fd0'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('pack') ? <Trips {...part} />
        : time < at('first') ? <Packing {...part} />
        : time < at('why') || time >= at('recap') ? <Two {...part} />
        : time < at('live') ? <Browsers {...part} />
        : time < at('choose') ? <Live time={time} />
        : time < at('tools') ? <Two {...part} />
        : <Idea {...part} />}
      <Plate x={480} y={42} size={33} text="Bundler" opacity={show('name', 'why')} />
      <Board>
        {time < at('pack') ? (
          <g>
            <Node x={270} y={452} width={380} height={82} size={34} text={w.parts} fill="#fff3cf" opacity={ramp(time, 1.4)} />
            <Arrow from={[474, 452]} to={[548, 452]} opacity={ramp(time, 5)} />
            <Node x={736} y={452} width={350} height={82} size={36} text={fill(w.trips, { n: 300 })} fill="#fbe3de" opacity={ramp(time, 5.2)} />
          </g>
        ) : time < at('first') ? (
          <g>
            <Leads y={418} from="300" to={w.boxes} x={[270, 690]} ok opacity={ramp(time, at('pack') + 2.4)} size={31} icon={<Jar x={0} y={22} tone={TONES[0]} size={0.8} />} />
            <Leads y={488} from="Pesto 2019" to={w.unused} x={[270, 690]} opacity={ramp(time, at('pack') + 5.6)} size={31} icon={<Jar x={0} y={22} tone={color.muted} size={0.8} />} />
          </g>
        ) : time < at('change') ? <Start {...part} />
          : time < at('name') ? (
            <g>
              <Leads y={418} from={w.first} to={w.again} x={[230, 700]} width={[330, 440]} opacity={ramp(time, at('change') + 2.4)} size={29} />
              <Leads y={488} from={w.second} to={w.swap} x={[230, 700]} width={[330, 440]} ok opacity={ramp(time, at('change') + 5)} size={29} />
            </g>
          ) : time < at('why') ? <Start {...part} />
          : time < at('live') ? (
            <g>
              <path d="M60 470H900M884 458L902 470L884 482" stroke={color.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              {[['2012', 'Webpack', WEBPACK, 200, 0.6], [w.today, 'Vite', VITE, 720, 4.6]].map(([year, name, tone, x, start]) => <g key={name} opacity={ramp(time, at('why') + (start as number))}><circle cx={x as number} cy={470} r={13} fill={tone as string} /><Node x={x as number} y={418} width={210} height={56} size={31} text={name as string} fill={tone as string} ink="#fff" /><Word x={x as number} y={522} anchor="middle" text={year as string} size={29} room={220} weight={750} /></g>)}
            </g>
          ) : time < at('choose') ? (
            <Compare head={['Webpack', 'Vite']} tones={['#d5e4f3', '#e4dbf7']} headShown={ramp(time, at('live') + 0.4)} rows={[{ name: w.build, cells: [w.boxes, w.small] }, { name: w.guests, cells: [w.boxes, w.boxes] }]} shown={ramp(time, at('live') + 1) + ramp(time, at('live') + 2.4)} />
          ) : time < at('tools') ? (
            <Cards items={[{ title: w.newer, text: w.little, body: <Name text="Vite" tone={VITE} />, fill: '#e4dbf7' }, { title: w.older, text: w.well, body: <Name text="Webpack" tone={WEBPACK} />, fill: '#d5e4f3' }]} shown={(i) => ramp(time, at('choose') + 1.4 + i * 4)} />
          ) : time < at('recap') ? (
            <g>
              <Leads y={418} from={w.us} to={w.small} x={[270, 690]} ok opacity={ramp(time, at('tools') + 3)} size={31} />
              <Leads y={488} from={w.guests} to={w.boxes} x={[270, 690]} ok opacity={ramp(time, at('tools') + 4.8)} size={31} />
            </g>
          ) : (
            <g>{[['Webpack', WEBPACK, [w.packs, w.opens], 1], ['Vite', VITE, [w.opens, w.asked], 2.8]].map(([name, tone, steps, start], i) => (
              <g key={i} opacity={ramp(time, at('recap') + (start as number))}><Node x={120} y={418 + i * 70} width={180} height={52} size={29} text={name as string} fill={tone as string} ink="#fff" /><g transform={`translate(0 ${392 + i * 70})`}><StepRow y={0} x={236} width={710} steps={steps as string[]} now={0} /></g></g>
            ))}</g>
          )}
      </Board>
      <Cut time={time} at={[at('pack'), at('first'), at('why'), at('live'), at('choose'), at('tools'), at('recap')]} />
    </>
  )
}

const Name = ({ text, tone }: { text: string; tone: string }) => <Node x={0} y={-2} width={210} height={52} size={31} text={text} fill={tone} ink="#fff" />

/** A small jar without a name. `y` is where it stands. */
function Jar({ x, y, tone, size = 1, opacity = 1 }: { x: number; y: number; tone: string; size?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} opacity={opacity}>
      <rect x={-17} y={-42} width={34} height={42} rx={7} fill="#eaf5f1" stroke="#8fb0a7" strokeWidth={2} /><rect x={-13} y={-31} width={26} height={27} rx={4} fill={tone} /><rect x={-14} y={-50} width={28} height={10} rx={3} fill={color.counterDark} />
    </g>
  )
}

function Shelf({ x, y, count, shown = () => 1, width = 46 }: { x: number; y: number; count: number; shown?: (i: number) => number; width?: number }) {
  return <g><rect x={x - 28} y={y} width={count * width + 10} height={10} rx={3} fill={color.wood} />{Array.from({ length: count }, (_, i) => <Jar key={i} x={x + i * width} y={y} tone={TONES[(i * 5 + Math.round(y / 62)) % 6]!} opacity={shown(i)} />)}</g>
}

/** One jar per trip: the messenger drives and drives. */
function Trips({ time, w }: Part) {
  const round = Math.max(0, (time - 3.4) / 1.3)
  const go = round % 1
  const back = go > 0.5
  const x = mix(330, 720, back ? 2 - go * 2 : go * 2)
  return (
    <g>
      <Street />
      <rect x={36} y={62} width={272} height={262} rx={8} fill="#f4e3bd" stroke={color.woodDark} strokeWidth={6} />
      {[126, 188, 250, 312].map((y) => <Shelf key={y} x={72} y={y} count={5} />)}
      <Home x={850} sign="Pizza" tone="#cfe4de" roof={color.counterDark} />
      <Courier x={x} time={time} moving={time > 3.4} flip={back} empty size={0.9} />
      {!back && <Jar x={x - 31} y={332} tone={TONES[Math.floor(round) % 6]!} size={0.9} />}
      <Plate x={560} y={70} size={34} text={fill(w.trips, { n: Math.min(300, Math.floor(round ** 4.2) + (round > 0 ? 1 : 0)) })} opacity={ramp(time, 3.6)} />
    </g>
  )
}

/** Jars fly into three boxes. One grey jar stays on the shelf. */
function Packing({ time }: Part) {
  const start = at('pack')
  return (
    <g>
      <PlainWall />
      <Shelf x={78} y={126} count={6} shown={(i) => 1 - ramp(time, start + 1 + i * 0.24)} /><Shelf x={78} y={196} count={6} shown={(i) => 1 - ramp(time, start + 2.4 + i * 0.24)} />
      <Jar x={332} y={196} tone={color.muted} opacity={ramp(time, start + 0.1)} />
      <circle cx={332} cy={170} r={42} fill="none" stroke={color.sauce} strokeWidth={5} strokeDasharray="10 8" opacity={ramp(time, start + 5.6)} />
      <Person x={440} y={344} look={3} time={time} mood={0.8} arms="point" />
      <Bench x={380} width={520} />
      {[0, 1, 2].map((i) => <Carton key={i} x={570 + i * 124} y={254} size={1.75} n={i + 1} />)}
      {Array.from({ length: 12 }, (_, i) => {
        const go = ease(clamp((time - start - 1 - i * 0.24 - (i > 5 ? 0 : 0)) / 0.8))
        return go > 0 && go < 1 && <Jar key={i} x={mix(78 + (i % 6) * 46, 570 + (i % 3) * 124, go)} y={mix(i > 5 ? 196 : 126, 180, go) - Math.sin(go * Math.PI) * 60} tone={TONES[i % 6]!} />
      })}
    </g>
  )
}

/** Left: everything is packed first. Right: the door is open and single jars come. */
function Two({ time, w }: Part) {
  const story = time < at('name')
  const change = time >= at('change') && story
  const right = time >= at('second') ? 1 : 0.25
  const packed = time < at('second') ? clamp((time - at('first') - 2.4) / 4.4) : 1
  const open = time < at('second') ? ease(clamp((time - at('first') - 7.4) / 0.8)) : 1
  const brought = time < at('second') ? 0 : time < at('change') ? clamp((time - at('second') - 2) / 1.2) * 2 : 2
  const again = change ? clamp((time - at('change') - 2.4) / 2.4) : 1
  const swap = change ? ramp(time, at('change') + 5, 0.7) : 1
  return (
    <g>
      <PlainWall tint={story ? undefined : '#b9cdf0'} />
      <rect x={476} width={8} height={368} fill={color.woodDark} />
      <g>
        <Door x={394} open={open} />
        <Bench x={24} width={290} />
        {[0, 1, 2].map((i) => {
          const part = i === 1 && change ? again : clamp(packed * 3 - i)
          return part > 0 && <g key={i}>{part < 1 && [0, 1].map((k) => <Jar key={k} x={66 + i * 78 + k * 30 - 14} y={mix(180, 232, (part * 3 + k * 0.5) % 1)} tone={TONES[(i * 2 + k + Math.floor(part * 6)) % 6]!} size={0.7} />)}<Carton x={66 + i * 78} y={254} size={1.16} ring={i === 1 && change && again < 1 ? 1 : 0} opacity={0.35 + part * 0.65} /></g>
        })}
        <Person x={292} y={362} look={3} time={time} mood={0.6} arms="point" facing={-1} scale={0.92} />
      </g>
      <g opacity={right}>
        <Door x={566} open={time >= at('second') ? ease(clamp((time - at('second') - 0.4) / 0.6)) : 0} />
        <Shelf x={708} y={116} count={5} /><Shelf x={708} y={186} count={5} />
        <Bench x={760} width={180} />
        {[0, 1].map((i) => <Jar key={i} x={816 + i * 62} y={254} tone={i === 1 && change ? (swap > 0.5 ? color.leaf : color.sauce) : TONES[(i * 2 + 1) % 6]!} size={1.1 + (i === 1 && change ? Math.sin(swap * Math.PI) * 0.3 : 0)} opacity={clamp(brought - i)} />)}
        <Person x={690} y={362} look={4} time={time} mood={0.9} arms={brought > 0 ? 'point' : 'down'} scale={0.92} />
      </g>
      {!story && <g><Plate x={150} y={96} size={31} text="Webpack" fill={WEBPACK} opacity={ramp(time, at('name') + 2.4)} /><Plate x={804} y={36} size={31} text="Vite" fill={VITE} opacity={ramp(time, at('name') + 4)} /></g>}
      {time < at('change') && time >= at('first') && <g><Bubble x={292} y={164} shift={-70} text={w.packs} size={24} opacity={during(script, time, 'first', 'second') * ramp(time, at('first') + 2.6)} /></g>}
      {change && <g><Mark x={144} y={160} ok r={18} opacity={again >= 1 ? 1 : 0} /><Mark x={918} y={222} ok r={16} opacity={swap >= 1 ? 1 : 0} /></g>}
    </g>
  )
}

/** How long it takes until the door opens. */
function Start({ time, w }: Part) {
  const named = time >= at('name')
  const start = named ? at('name') - 20 : at('first')
  const left = clamp((time - start - 2) / 6.4)
  const right = named ? 1 : clamp((time - at('second') - 0.4) / 5.4)
  return (
    <g>
      <Lane y={394} height={50} name={named ? 'Webpack' : w.first} now={left} x={230} width={700} room={190} blocks={[{ from: 0, to: 0.8, text: w.packs, tone: WEBPACK }, { from: 0.8, to: 1, text: w.opens, tone: color.leaf }]} />
      {time >= at('second') && <Lane y={462} height={50} name={named ? 'Vite' : w.second} now={right} x={230} width={700} room={190} blocks={[{ from: 0, to: 0.2, text: w.opens, tone: color.leaf }, { from: 0.2, to: 0.8, text: w.asked, tone: VITE }]} />}
    </g>
  )
}

function Browsers({ time, w }: Part) {
  const start = at('why')
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {[0, 1].map((i) => (
        <g key={i} opacity={ramp(time, start + 0.4 + i * 4.4)}>
          <BrowserWindow x={50 + i * 460} y={44} width={400} height={230} url="pizza.shop">
            {[0, 1, 2, 3, 4].map((k) => <g key={k} opacity={i ? ramp(time, start + 5.4 + k * 0.3) : 0.3}><Jar x={60 + k * 67} y={130} tone={i ? TONES[k]! : color.muted} size={1.2} /></g>)}
          </BrowserWindow>
          <Mark x={436 + i * 460} y={54} ok={i === 1} r={25} />
          <Plate x={250 + i * 460} y={316} size={26} text={i ? w.can : w.could} fill={i ? color.leaf : color.sauce} />
        </g>
      ))}
    </g>
  )
}

/** For real guests, both send a few boxes. */
function Live({ time }: { time: number }) {
  const go = ease(clamp((time - at('live') - 1) / 4))
  const x = mix(180, 640, go)
  const x2 = mix(60, 420, go)
  return (
    <g>
      <Street />
      <Home x={866} sign="Mia" />
      {[[x, 'Vite', VITE], [x2 - 40, 'Webpack', WEBPACK]].map(([tx, name, tone]) => (
        <g key={name}>
          <BigTruck x={tx as number} time={time} moving={go > 0 && go < 1} size={0.82} />
          {[0, 1, 2].map((i) => <Carton key={i} x={(tx as number) - 78 + i * 50} y={320} size={0.78} />)}
          <Plate x={(tx as number) - 26} y={222} size={27} text={name as string} fill={tone as string} />
        </g>
      ))}
      <Person x={770} y={352} look={MIA} time={time} facing={-1} mood={0.9} arms="wave" scale={0.92} opacity={ramp(time, at('live') + 2)} />
    </g>
  )
}

function Idea({ time, w }: Part) {
  const start = at('tools')
  return (
    <g>
      <PlainWall />
      <Shelf x={90} y={150} count={6} /><Shelf x={90} y={220} count={6} />
      <Person x={210} y={362} look={3} time={time} mood={0.8} scale={0.7} />
      <Arrow from={[420, 186]} to={[560, 186]} width={9} opacity={ramp(time, start + 3.6)} />
      <g opacity={ramp(time, start + 4)}><rect x={600} y={258} width={250} height={12} rx={4} fill={color.wood} /><path d="M622 270V362M828 270V362" stroke={color.woodDark} strokeWidth={12} />{[0, 1].map((i) => <Carton key={i} x={670 + i * 110} y={258} size={1.5} />)}</g>
      <Person x={900} y={362} look={ADA} time={time} facing={-1} mood={0.9} arms="wave" opacity={ramp(time, start + 4)} />
      <Plate x={205} y={52} size={27} text={w.us} opacity={ramp(time, start + 3)} /><Plate x={724} y={52} size={27} text={w.guests} opacity={ramp(time, start + 4.6)} />
    </g>
  )
}
