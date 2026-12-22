import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { Desk, RecipeSheet, TeamCook, type SheetKind } from '../../../shop/DotnetParts'
import { COUNTER_Y, STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Pegs } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const COOK = 684
const PEG = { x: 500, y: 34, step: 94 }
const TRANSLATE = '#d9930d'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const old = time < at('plain')

  // Second part: the page in the plain language comes, is translated, and hangs on the wall.
  const sent = ramp(time, at('plain') + 1, 2)
  const written = clamp((time - at('first') - 0.8) / 2.6)
  const flown = ramp(time, at('first') + 3.6, 1)
  const again = ramp(time, at('tier') + 1.4, 0.5)
  const better = clamp((time - at('tier') - 1.6) / 2)
  const hung = ramp(time, at('tier') + 3.8, 0.9)
  // The program stops, the wall is empty, and the translator begins again.
  const off = at('stop') + 2.5
  const dark = ramp(time, off) * (1 - ramp(time, off + 1.5))
  const gone = 1 - ramp(time, off + 0.4)
  const redo = clamp((time - off - 1.7) / 1.8)
  const back = ramp(time, off + 3.6, 0.7)

  // Pizzas: one after the first page, then one every two seconds.
  const bakeFrom = at('first') + 4.8
  const turn = time < at('next') + 0.6 ? clamp((time - bakeFrom) / 1.4) : ((time - at('next') - 0.6) % 2.2) / 1.6
  const baking = !old && time >= bakeFrom && (time < off || time > at('recap'))
  const translating = (time > at('first') + 0.6 && time < at('first') + 3.6) || (time > at('tier') + 1.4 && time < at('tier') + 3.8) || (redo > 0 && redo < 1)

  return (
    <>
      <PlainWall />
      <OvenAt x={856} scale={0.76} time={time} heat={dark > 0.5 ? 0 : 1}>
        {baking && turn > 0.4 && turn <= 1.2 && <Pizza x={818} y={256} size={44} order={0} baked={clamp((turn - 0.4) * 1.6)} />}
      </OvenAt>
      {!old && <Pegs x={PEG.x} y={PEG.y} count={2} step={PEG.step} />}
      <TeamCook x={COOK} y={312} n={1} time={time} pose={baking && turn < 0.4 ? 'make' : 'down'} facing={old && time < at('all') ? -1 : 1}
        mood={old ? (time > at('open') + 3.6 ? -0.8 : 0.3) : time < at('first') + 4.4 ? 0 : 1} />
      <Bench x={572} width={192} />
      {baking && turn < 0.4 && <Pizza x={COOK} y={COUNTER_Y - 12} size={38} order={0} made={clamp(turn * 2.6)} />}

      {old ? <Before time={time} /> : (
        <g>
          <Person x={62} y={360} look={OWNER} time={time} mood={0.8} arms={sent < 0.4 ? 'hold' : 'down'} opacity={1 - ramp(time, at('dotnet') - 0.4)} />
          <Person x={330} y={318} look={3} time={time} mood={0.8} arms="hold" />
          <Desk x={214} width={232} sign={w.translator} />
          {translating && <path d={`M${344 + Math.sin(time * 14) * 9} ${238 + Math.cos(time * 9) * 5}l15-32`} stroke={color.ink} strokeWidth={6} strokeLinecap="round" />}
          <RecipeSheet x={mix(104, 268, sent)} y={mix(258, 172, sent) - Math.sin(sent * Math.PI) * 60} kind="between" size={0.92} opacity={ramp(time, at('plain') + 0.5)} />
          {written > 0 && <RecipeSheet x={mix(398, PEG.x, flown)} y={mix(172, 54, flown)} kind="local" size={0.92} written={written} opacity={gone} />}
          {better > 0 && <RecipeSheet x={mix(398, PEG.x + PEG.step, hung)} y={mix(172, 54, hung)} kind="local" size={0.92} written={better} star opacity={again * gone} />}
          {redo > 0 && <RecipeSheet x={mix(398, PEG.x, back)} y={mix(172, 54, back)} kind="local" size={0.92} written={redo} />}
        </g>
      )}
      <Bubble x={COOK - 6} y={104} text={w.what} size={30} opacity={show('stuck', 'all')} />
      <rect width={STAGE.width} height={STAGE.shop} fill="#0d1a2b" opacity={dark * 0.62} />
      <g opacity={show('dotnet', 'il')}>
        <Plate x={116} y={44} size={28} text=".NET Core" fill="#6f8580" opacity={ramp(time, at('dotnet') + 2) * (1 - ramp(time, at('dotnet') + 5) * 0.35)} />
        <Arrow from={[212, 44]} to={[256, 44]} opacity={ramp(time, at('dotnet') + 2.4)} />
        <Plate x={326} y={44} size={36} text=".NET" />
      </g>
      <Plate x={120} y={42} size={36} text="CLR" opacity={show('il', 'stop') + show('recap')} />
      <Plate x={330} y={90} size={31} text="JIT" opacity={show('jit', 'stop') + show('recap')} />

      <Board>
        <Kitchens time={time} w={w} opacity={old ? 1 : 0} />
        <Runs time={time} w={w} opacity={show('plain', 'dotnet') + show('tier', 'stop')} />
        <Chain time={time} w={w} opacity={show('dotnet', 'tier') + show('recap')} />
        <Days time={time} w={w} opacity={show('stop', 'recap')} />
      </Board>
      <Cut time={time} at={[at('plain')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** The owner sends the recipe in the handwriting of the shop. Then writes it once more for everyone. */
function Before({ time }: { time: number }) {
  const sent = ramp(time, at('open') + 1.2, 1.8)
  const many = time >= at('all')
  return (
    <g>
      <Person x={82} y={360} look={OWNER} time={time} mood={many ? -0.7 : 0.6} arms="hold" />
      {!many && <RecipeSheet x={mix(82, 588, sent)} y={mix(270, 160, sent) - Math.sin(sent * Math.PI) * 60} kind="plan" />}
      {many && (
        <g>
          <Desk x={160} width={300} />
          {[0, 1, 2].map((i) => {
            const start = at('all') + 0.3 + i * 0.9
            const fix = ramp(time, at('all') + 3.6 + i * 0.7, 0.3)
            return (
              <g key={i} opacity={ramp(time, start, 0.4)}>
                <Page n={i} x={216 + i * 94} y={162} written={clamp((time - start) / 0.9)} />
                {fix > 0 && <path d={`M${190 + i * 94} 228h52M${190 + i * 94} 210h52`} stroke={color.sauce} strokeWidth={6} strokeLinecap="round" opacity={fix} />}
              </g>
            )
          })}
        </g>
      )}
    </g>
  )
}

/** Three languages for three kitchens: strokes, rings and waves. */
function Page({ n, x, y, written = 1, size = 1 }: { n: number; x: number; y: number; written?: number; size?: number }) {
  if (n === 0) return <RecipeSheet x={x} y={y} kind="local" written={written} size={size} />
  const tone = n === 1 ? '#8a5aa8' : '#2f8f94'
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x={-40} width={80} height={90} rx={5} fill="#fffdf6" stroke="#d8cba8" strokeWidth={1.5} />
      <path d="M-40 14V5Q-40 0-35 0H35Q40 0 40 5V14Z" fill={tone} />
      {[32, 52, 72].map((row, r) => written * 3 > r + 0.3 && (n === 1
        ? <g key={row} fill="none" stroke={tone} strokeWidth={3.4}>{[-22, 0, 22].map((cx) => <circle key={cx} cx={cx} cy={row} r={6} />)}</g>
        : <path key={row} d={`M-27 ${row + 5}l9-10l9 10l9-10l9 10l9-10l9 10`} fill="none" stroke={tone} strokeWidth={3.6} strokeLinejoin="round" />))}
    </g>
  )
}

/** One recipe, and three kitchens that read something else. */
function Kitchens({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const many = time >= at('all')
  const changes = many ? [0, 1, 2].filter((i) => time > at('all') + 3.6 + i * 0.7).length : 0
  return (
    <g opacity={opacity}>
      {!many && (
        <g>
          <RecipeSheet x={104} y={412} kind="plan" size={1.1} />
          <text x={104} y={401} fontSize={fitSize(w.recipe, 23, 150)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.recipe}</text>
          <Arrow from={[172, 450]} to={[226, 450]} />
        </g>
      )}
      {[0, 1, 2].map((i) => {
        const x = many ? 60 + i * 236 : 256 + i * 236
        const seen = ramp(time, at('open') + 1.6 + i * 0.7)
        const name = fill(w.kitchen, { n: i + 1 })
        return (
          <g key={i} transform={`translate(${x} 0)`} opacity={seen}>
            <rect y={388} width={216} height={138} rx={10} fill={color.track} />
            <text x={108} y={418} fontSize={fitSize(name, 24, 196)} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
            <Page n={i} x={76} y={430} size={0.96} />
            <Mark x={160} y={474} r={23} ok={false} opacity={many ? 0 : ramp(time, at('open') + 3.6 + i * 0.4)} />
            {many && <Mark x={160} y={474} r={23} ok opacity={ramp(time, at('all') + 1 + i * 0.9) * (changes > i ? 0 : 1)} />}
            {many && changes > i && <g transform="translate(160 474)"><circle r={23} fill={color.cheese} stroke="#d9930d" strokeWidth={3} /><path d="M-8 9L-9 1L6-12L12-6L-2 8Z" fill={color.ink} /></g>}
          </g>
        )
      })}
      {many && (
        <g opacity={ramp(time, at('all') + 3)}>
          <text x={860} y={424} fontSize={fitSize(w.change, 24, 180)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.change}</text>
          <Node x={860} y={478} width={104} height={68} size={42} text={`${changes}×`} fill={color.sauce} ink="#fff" />
        </g>
      )}
    </g>
  )
}

/** How long it takes: the first time, the next time, and with the better version. */
function Runs({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const tier = time >= at('tier')
  const rows = [
    { name: w.first, from: at('first') + 0.8, translate: 250, bake: 210 },
    { name: w.second, from: at('next') + 0.8, translate: 0, bake: 210 },
    { name: w.often, from: at('tier') + 3.8, translate: 0, bake: 110 },
  ].slice(tier ? 0 : 0, tier ? 3 : 2)
  const step = tier ? 48 : 62
  const h = tier ? 38 : 46
  return (
    <g opacity={opacity}>
      {rows.map((row, i) => {
        const y = (tier ? 388 : 398) + i * step
        const grown = clamp((time - row.from) / (row.translate ? 4.4 : 1.6)) * (row.translate + row.bake)
        const bake = Math.max(0, grown - row.translate)
        return (
          <g key={row.name}>
            <text x={28} y={y + h / 2 + 9} fontSize={fitSize(row.name, 25, 140)} fontWeight={650} fill={color.ink}>{row.name}</text>
            <Track x={190} y={y} width={560} height={h} />
            {row.translate > 0 && grown > 0 && <rect x={190} y={y} width={Math.min(grown, row.translate) - 2} height={h} rx={6} fill={TRANSLATE} />}
            {grown > 180 && row.translate > 0 && <text x={315} y={y + h / 2 + 9} fontSize={fitSize(w.translate, 25, 220)} fontWeight={700} textAnchor="middle" fill="#fff">{w.translate}</text>}
            {bake > 0 && <rect x={190 + row.translate} y={y} width={bake} height={h} rx={6} fill={color.leaf} />}
            {bake > row.bake - 4 && <text x={190 + row.translate + row.bake / 2} y={y + h / 2 + 9} fontSize={fitSize(w.bake, 25, row.bake - 16)} fontWeight={700} textAnchor="middle" fill="#fff">{w.bake}</text>}
          </g>
        )
      })}
      <g transform="translate(850 398)">
        <RecipeSheet x={-42} y={0} kind="between" size={0.86} opacity={tier ? 0 : ramp(time, at('plain') + 1.6)} />
        <RecipeSheet x={46} y={0} kind="local" size={0.86} opacity={tier ? 0 : ramp(time, at('first') + 3.4)} />
        {tier && <RecipeSheet x={0} y={6} kind="local" size={1.2} star opacity={ramp(time, at('tier') + 1.6)} />}
      </g>
    </g>
  )
}

/** From C# over IL to machine code. */
function Chain({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const stage = time >= at('jit') ? 3 : time >= at('il') ? 2 : 1
  const stops: [SheetKind, string, number][] = [['plan', 'C#', 60], ['between', 'IL', 350], ['local', w.code, 640]]
  return (
    <g opacity={opacity}>
      {stops.map(([kind, name, x], i) => {
        const seen = stage > i ? (i === stage - 1 ? 0.18 + 0.82 * ramp(time, at(['dotnet', 'il', 'jit'][i]!) + [3.8, 1.2, 2][i]!) : 1) : 0.18
        return (
          <g key={kind} opacity={seen}>
            <RecipeSheet x={x + 46} y={402} kind={kind} size={1.24} />
            <text x={x + 110} y={468} fontSize={fitSize(name, 34, 180)} fontWeight={750} fill={color.ink}>{name}</text>
          </g>
        )
      })}
      <Arrow from={[238, 456]} to={[334, 456]} opacity={stage > 1 ? ramp(time, at('il') + 0.6) : 0.15} />
      <Arrow from={[528, 456]} to={[624, 456]} opacity={stage > 2 ? ramp(time, at('jit') + 1) : 0.15} stroke={TRANSLATE} width={6} />
      <Node x={574} y={420} text="JIT" size={27} width={80} fill={TRANSLATE} ink="#fff" opacity={stage > 2 ? ramp(time, at('jit') + 0.6) : 0} />
    </g>
  )
}

/** Two days: the translation starts again after every stop. */
function Days({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const p = clamp((time - at('stop') - 0.4) / 4.6) * 2
  return (
    <g opacity={opacity}>
      {[w.run1, w.run2].map((day, i) => {
        const y = 396 + i * 66
        const grown = clamp(p - i) * 620
        return (
          <g key={day}>
            <RowLabel y={y + 34}>{day}</RowLabel>
            <Track x={190} y={y} width={740} height={50} />
            {grown > 0 && <rect x={190} y={y} width={Math.min(grown, 200)} height={50} rx={6} fill={TRANSLATE} />}
            {grown > 120 && <text x={290} y={y + 34} fontSize={27} fontWeight={750} textAnchor="middle" fill="#fff">JIT</text>}
            {grown > 200 && <rect x={392} y={y} width={grown - 202} height={50} rx={6} fill={color.leaf} />}
            {grown > 420 && <text x={600} y={y + 34} fontSize={fitSize(w.code, 26, 300)} fontWeight={700} textAnchor="middle" fill="#fff">{w.code}</text>}
            <Node x={868} y={y + 25} text={w.stopped} size={25} width={96} height={42} fill={color.sauce} ink="#fff" opacity={i === 0 ? ramp(p, 0.96, 0.1) : 0} />
          </g>
        )
      })}
    </g>
  )
}
