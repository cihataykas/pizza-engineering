import { fill, type Lang, percent } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { NotePaper, Robot } from '../../../shop/Robot'
import { Bench, PlainWall } from '../../../shop/Station'
import { Die, HalfPizza, TestCard } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { again, better, newRecipe, oldRecipe, range, right, worse } from './score'
import { script } from './script'
import { words } from './words'

const { at } = script
type W = (typeof words)[Lang]
interface Part { time: number; w: W; lang: Lang }
const ORDERS = oldRecipe.length

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const scenes = [
    ['open', Lucky, Tasted], ['same', SameOrders, Meet], ['count', Counting, Bars], ['worse', Changed, Columns], ['name', Wall, Measure], ['graders', Graders, Who],
    ['rate', TenTimes, Rate], ['real', LikeReal, Mixture], ['grow', Growing, List], ['few', ManyMore, Ranges], ['recap', Wall, Measure],
  ] as const
  const [, Shop, Chart] = scenes.findLast(([id]) => time >= at(id)) ?? scenes[0]
  return (
    <>
      <PlainWall tint="#d9d2ea" />
      <Shop {...part} />
      <Plate x={480} y={40} size={33} text="Evals" opacity={show('name', 'graders') + show('recap')} />
      <Board><Chart {...part} /></Board>
      <Cut time={time} at={scenes.slice(1).map(([id]) => at(id))} />
    </>
  )
}

/** A wooden board with the test orders on it. `shown` says how many already have a verdict. */
function Pinboard({ x, y, columns = 5, rows = 4, step, results, shown = 0, count = ORDERS, glow }: {
  x: number; y: number; columns?: number; rows?: number; step: number; results?: boolean[]; shown?: number; count?: number; glow?: number
}) {
  return (
    <g>
      <rect x={x - 12} y={y - 12} width={columns * step + 24} height={rows * step + 24} rx={8} fill={color.woodDark} />
      <rect x={x - 4} y={y - 4} width={columns * step + 8} height={rows * step + 8} rx={4} fill="#c99a63" />
      {Array.from({ length: Math.ceil(count) }, (_, i) => (
        <TestCard key={i} x={x + (i % columns + 0.5) * step} y={y + (Math.floor(i / columns) + 0.5) * step} n={i + 1} order={i % 3} size={step - 7}
          ok={results?.[i]} shown={clamp(shown - i)} glow={glow === i + 1 ? 1 : 0} opacity={clamp(count - i)} />
      ))}
    </g>
  )
}

/** One wonderful pizza, and a doubt. */
function Lucky({ time, w }: Part) {
  const doubt = time >= at('luck')
  const t = time - at('luck')
  const roll = clamp((t - 0.4) / 2.6)
  const value = (roll < 1 ? (Math.floor(roll * 14) % 6) + 1 : 6) as 1 | 2 | 3 | 4 | 5 | 6
  return (
    <g>
      <Bench x={330} width={330} />
      <Robot x={176} y={364} time={time} mood={doubt ? 0.1 : 1} arms={doubt ? 'shrug' : 'wave'} look={0.5} />
      <NotePaper x={66} y={90} text={w.recipe} width={104} height={92} tone={color.leaf} turn={-4} lines={1} />
      <Pizza x={420} y={244} size={62} order={0} baked={1} steam={time} />
      {doubt
        ? <Die x={mix(660, 570, ease(roll))} y={215 - Math.abs(Math.sin(roll * Math.PI * 3)) * (1 - roll) * 110} value={value} turn={(1 - ease(roll)) * 540} />
        : [0, 1, 2, 3, 4].map((i) => {
          const a = i * 1.257 + time * 0.5
          return <path key={i} d="M0-11L3-3L11 0L3 3L0 11L-3 3L-11 0L-3-3Z" fill={color.cheese} stroke="#c98a1a" strokeWidth={1.5} transform={`translate(${420 + Math.cos(a) * 104} ${196 + Math.sin(a) * 56}) scale(${1 + Math.sin(time * 5 + i * 2) * 0.35})`} />
        })}
      {[[722, 1], [812, 2], [902, 4]].map(([x, look], i) => (
        <Person key={x} x={x!} y={364 - (doubt ? 0 : Math.abs(Math.sin(time * 6 + i)) * 12)} look={look!} time={time} facing={-1} mood={doubt ? -0.1 : 1} arms={doubt ? 'down' : i === 1 ? 'hold' : 'wave'} />
      ))}
      <Bubble x={812} y={168} text={w.wow} opacity={ramp(time, at('open') + 2.6) * during(script, time, 'open', 'luck')} />
      <Bubble x={722} y={176} shift={20} text={w.sure} opacity={ramp(time, at('luck') + 2.6) * during(script, time, 'luck', 'same')} />
    </g>
  )
}

function Tasted({ time, w }: Part) {
  const doubt = ramp(time, at('luck') + 0.6)
  const seen = ramp(time, at('open') + 3)
  return (
    <g>
      <text x={40} y={420} fontSize={30} fontWeight={700} fill={color.ink}>{w.tasted}: {seen > 0.5 ? 1 : 0}</text>
      {Array.from({ length: ORDERS }, (_, i) => {
        const x = 62 + i * 44
        if (i === 0) return <g key={i}><rect x={x - 19} y={446} width={38} height={50} rx={6} fill="#dff1e7" /><Mark x={x} y={471} ok r={15} opacity={seen} /></g>
        return (
          <g key={i} opacity={ramp(doubt, i / 40, 0.5)}>
            <rect x={x - 19} y={446} width={38} height={50} rx={6} fill="#fff" stroke={color.muted} strokeWidth={2.5} strokeDasharray="6 5" />
            <text x={x} y={481} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>?</text>
          </g>
        )
      })}
    </g>
  )
}

function SameOrders({ time, w }: Part) {
  const start = at('same')
  const count = clamp((time - start - 0.4) / 2.6) * ORDERS
  return (
    <g>
      <Pinboard x={556} y={34} step={70} count={count} />
      <Robot x={116} y={364} time={time} look={0.8} arms="point" mood={0.8} />
      {[w.old, w.fresh].map((text, i) => {
        const y = 62 + i * 134
        return (
          <g key={i} opacity={ramp(time, start + 3 + i * 0.9)}>
            <NotePaper x={320} y={y} text={text} width={118} height={92} size={26} tone={i ? color.leaf : color.muted} lines={2} turn={Math.sin(time * 2 + i * 2) * 2} />
            <Arrow from={[396, y + 46]} to={[526, i ? 210 : 140]} grow={ramp(time, start + 3.5 + i * 0.9)} width={7} stroke={i ? color.leaf : color.inkSoft} />
          </g>
        )
      })}
    </g>
  )
}

function Meet({ time, w }: Part) {
  const start = at('same')
  return (
    <g>
      {[w.old, w.fresh].map((text, i) => (
        <g key={i} opacity={ramp(time, start + 3 + i * 0.9)}>
          <Node x={140} y={418 + i * 70} width={190} height={54} size={27} text={text} fill={i ? '#dff1e7' : color.track} />
          <Arrow from={[244, 418 + i * 70]} to={[356, 440 + i * 26]} width={6} />
        </g>
      ))}
      <Node x={500} y={453} width={264} height={96} size={31} text={w.same} fill={color.cheese} />
      {[0, 1].map((i) => (
        <g key={i} opacity={ramp(time, start + 4.6 + i * 0.6)}>
          <Arrow from={[642, 440 + i * 26]} to={[742, 418 + i * 70]} width={6} />
          <Node x={840} y={418 + i * 70} width={180} height={54} size={29} text={`? / ${ORDERS}`} dashed stroke={color.muted} fill="#fff" />
        </g>
      ))}
    </g>
  )
}

/** How many orders of each recipe have been tasted at this moment. */
const progress = (time: number) => [0.6, 3.6].map((from) => clamp((time - at('count') - from) / 2.8) * ORDERS) as [number, number]
const results = [oldRecipe, newRecipe] as const

function Counting({ time, w }: Part) {
  const shown = progress(time)
  return (
    <g>
      {[0, 1].map((i) => (
        <g key={i}>
          <Pinboard x={i ? 622 : 38} y={62} step={60} results={results[i]} shown={shown[i]} />
          <Plate x={i ? 772 : 188} y={28} size={24} text={i ? w.fresh : w.old} fill={i ? color.leaf : color.inkSoft} />
        </g>
      ))}
      <Robot x={480} y={364} time={time} look={shown[1] > 0 ? 0.9 : -0.9} arms="point" mood={0.6} />
    </g>
  )
}

function Bars({ time, w }: Part) {
  const shown = progress(time)
  return (
    <g>
      {[0, 1].map((i) => {
        const tasted = Math.floor(shown[i]!)
        const hits = right(results[i]!.slice(0, tasted))
        const y = 392 + i * 68
        return (
          <g key={i}>
            <RowLabel y={y + 35}>{i ? w.fresh : w.old}</RowLabel>
            {Array.from({ length: ORDERS }, (_, n) => (
              <rect key={n} x={130 + n * 31} y={y} width={27} height={50} rx={4} fill={n < hits ? (i ? color.leaf : color.inkSoft) : color.track} />
            ))}
            <text x={772} y={y + 38} fontSize={36} fontWeight={750} fill={color.ink}>{hits} / {ORDERS}</text>
          </g>
        )
      })}
    </g>
  )
}

const UP = better(oldRecipe, newRecipe)
const DOWN = worse(oldRecipe, newRecipe)

function Changed({ time, w }: Part) {
  const start = at('worse')
  const glass = ramp(time, start + 4.6, 0.8)
  const bx = 700 + Math.sin((time - start) * 1.5) * 68
  return (
    <g>
      <rect x={24} y={76} width={366} height={250} rx={10} fill="#dff1e7" />
      <rect x={590} y={76} width={346} height={250} rx={10} fill="#ffe3da" />
      <Plate x={207} y={58} size={26} text={`${UP.length} ${w.better}`} fill={color.leaf} opacity={ramp(time, start + 0.6)} />
      <Plate x={763} y={58} size={26} text={`${DOWN.length} ${w.worse}`} fill={color.sauce} opacity={ramp(time, start + 3)} />
      {UP.map((n, i) => <TestCard key={n} x={i < 3 ? 92 + i * 115 : 150 + (i - 3) * 115} y={i < 3 ? 145 : 256} n={n} order={(n - 1) % 3} size={98} ok shown={ramp(time, start + 1 + i * 0.3)} opacity={ramp(time, start + 0.7 + i * 0.3)} />)}
      {DOWN.map((n, i) => <TestCard key={n} x={680 + i * 166} y={202} n={n} order={(n - 1) % 3} size={144} ok={false} shown={ramp(time, start + 3.4 + i * 0.4)} opacity={ramp(time, start + 3.1 + i * 0.4)} />)}
      <Robot x={490} y={364} time={time} look={time > start + 3 ? 0.9 : -0.9} arms={time > start + 3 ? 'shrug' : 'point'} mood={time > start + 3 ? -0.6 : 0.8} />
      {glass > 0 && (
        <g transform={`translate(${bx + 60} ${228})`} opacity={glass}>
          <path d="M34 34L70 72" stroke={color.woodDark} strokeWidth={15} strokeLinecap="round" />
          <circle r={48} fill="#fff" opacity={0.25} />
          <circle r={48} fill="none" stroke={color.ink} strokeWidth={8} />
        </g>
      )}
    </g>
  )
}

/** Old and new under each other, order by order. */
function Columns({ time, w }: Part) {
  const start = at('worse')
  return (
    <g>
      <RowLabel y={436}>{w.old}</RowLabel>
      <RowLabel y={478}>{w.fresh}</RowLabel>
      {oldRecipe.map((before, i) => {
        const n = i + 1
        const after = newRecipe[i]!
        const x = 134 + i * 41
        const up = !before && after
        const down = before && !after
        const mark = up ? ramp(time, start + 1) : down ? ramp(time, start + 3.2) : 0
        const cell = (y: number, ok: boolean) => (
          <g>
            <rect x={x - 17} y={y} width={34} height={35} rx={5} fill={ok ? '#dff1e7' : '#ffd9cf'} />
            <path d={ok ? `M${x - 7} ${y + 18}l5 6l10-12` : `M${x - 6} ${y + 11}l12 12m0-12l-12 12`} stroke={ok ? color.leaf : color.sauce} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        )
        return (
          <g key={n}>
            {mark > 0 && <rect x={x - 20} y={380} width={40} height={148} rx={7} fill={up ? '#bfe4cf' : '#ffc2b3'} opacity={mark} />}
            <text x={x} y={401} fontSize={20} fontWeight={700} textAnchor="middle" fill={color.ink}>{n}</text>
            {cell(410, before)}
            {cell(451, after)}
            {mark > 0 && <path d={up ? `M${x} 520V498M${x - 9} 506L${x} 496L${x + 9} 506` : `M${x} 496V518M${x - 9} 510L${x} 520L${x + 9} 510`} stroke={up ? color.leaf : color.sauce} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={mark} />}
          </g>
        )
      })}
    </g>
  )
}

/** The robot in front of its test orders. Used for the name and for the last line. */
function Wall({ time }: Part) {
  const last = time >= at('recap')
  const start = last ? at('recap') : at('name')
  return (
    <g>
      <Pinboard x={330} y={84} step={60} results={newRecipe} shown={clamp((time - start - 0.8) / 3.6) * ORDERS} />
      <Robot x={170} y={364} time={time} look={0.8} arms={last ? 'wave' : 'point'} mood={0.9} />
      <Person x={758} y={364} look={last ? 1 : WAITER} time={time} facing={-1} mood={last ? 1 : 0.8} arms={last ? 'hold' : 'down'} />
      {last && <Pizza x={758} y={302} size={31} order={1} baked={1} steam={time} />}
      <Person x={866} y={364} look={last ? 2 : OWNER} time={time} facing={-1} mood={0.9} arms={last && time > start + 3 ? 'wave' : 'down'} />
    </g>
  )
}

function Measure({ time, w }: Part) {
  const start = time >= at('recap') ? at('recap') : at('name')
  const done = Math.floor(clamp((time - start - 0.8) / 3.6) * ORDERS)
  return (
    <g>
      <Node x={150} y={452} width={226} height={76} size={28} text={w.version} fill="#dff1e7" />
      <Arrow from={[272, 452]} to={[352, 452]} grow={ramp(time, start + 0.4)} width={6} />
      <Node x={480} y={452} width={236} height={76} size={28} text={w.questions} fill={color.cheese} />
      <Arrow from={[606, 452]} to={[686, 452]} grow={ramp(time, start + 0.9)} width={6} />
      <Node x={810} y={452} width={226} height={76} size={32} text={fill(w.of, { n: right(newRecipe.slice(0, done)), all: ORDERS })} fill={color.leaf} ink="#fff" />
    </g>
  )
}

const JUDGES = [176, 470, 746] as const
const judgeAt = (i: number) => at('graders') + 1.6 + i * 1.3

/** A ruler, a person and another robot taste the same pizza. */
function Graders({ time, w }: Part) {
  const check = ramp(time, at('graders') + 5.2, 0.7)
  return (
    <g>
      <g opacity={ramp(time, judgeAt(0))}>
        <Bench x={60} width={232} />
        <Pizza x={JUDGES[0]} y={228} size={74} order={0} baked={1} />
        <g transform={`translate(${JUDGES[0] - 78} 150)`}>
          <rect width={156} height={36} rx={4} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${12 + i * 12} 0V${i % 3 ? 7 : 11}`} stroke={color.ink} strokeWidth={2.5} />)}
          <text x={78} y={31} fontSize={20} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.size}</text>
        </g>
        <path d={`M${JUDGES[0] - 74} 190V214M${JUDGES[0] + 74} 190V214`} stroke={color.ink} strokeWidth={3} strokeDasharray="5 5" />
        <Mark x={JUDGES[0]} y={116} ok r={20} opacity={ramp(time, judgeAt(0) + 0.5)} />
      </g>
      <Person x={JUDGES[1]} y={364} look={3} time={time} mood={0.9} arms="hold" opacity={ramp(time, judgeAt(1))} />
      <g opacity={ramp(time, judgeAt(1))}><Pizza x={JUDGES[1]} y={300} size={30} order={0} baked={1} steam={time} /></g>
      <Mark x={JUDGES[1]} y={160} ok r={20} opacity={ramp(time, judgeAt(1) + 0.5)} />
      <Robot x={JUDGES[2]} y={364} time={time} scarf="#4b6cb0" mood={0.7} look={0.2} arms="hold" opacity={ramp(time, judgeAt(2))} holding={<g transform="translate(0 4)"><Pizza x={0} y={0} size={30} order={0} baked={1} /></g>} />
      <Mark x={JUDGES[2]} y={112} ok r={20} opacity={ramp(time, judgeAt(2) + 0.5)} />
      <Person x={mix(1020, 882, check)} y={364} look={OWNER} time={time} facing={-1} arms="point" walking={check > 0 && check < 1} mood={0.3} />
    </g>
  )
}

function Who({ time, w }: Part) {
  const check = ramp(time, at('graders') + 5.5)
  return (
    <g>
      {[w.rule, w.person, w.model].map((text, i) => (
        <Node key={i} x={[150, 440, 780][i]!} y={430} width={i === 2 ? 258 : 226} height={66} size={28} text={text} fill={[color.track, '#dff1e7', color.cheese][i]} opacity={ramp(time, judgeAt(i))} />
      ))}
      {check > 0 && (
        <g>
          <path d="M440 466V484Q440 502 458 502H762Q780 502 780 484V474" stroke={color.leaf} strokeWidth={6} strokeLinecap="round" fill="none" opacity={check} />
          <path d="M768 482L780 468L792 482" stroke={color.leaf} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={check} />
          <Node x={610} y={502} width={176} height={42} size={25} text={w.checks} fill={color.leaf} ink="#fff" opacity={check} />
        </g>
      )}
    </g>
  )
}

const asked = (time: number) => clamp((time - at('rate') - 1.2) / 5) * again.length

/** The same order ten times. Not every pizza is the same. */
function TenTimes({ time }: Part) {
  const n = asked(time)
  return (
    <g>
      <Bench x={330} width={600} />
      <TestCard x={262} y={94} n={7} order={0} size={104} glow={0.6 + Math.sin(time * 5) * 0.3} />
      <Robot x={130} y={364} time={time} look={0.8} arms={n > 0 && n < 10 ? 'work' : 'point'} mood={again[Math.floor(n)] === false ? -0.5 : 0.8} />
      {again.map((ok, i) => {
        const land = clamp(n - i, 0, 1)
        if (land <= 0) return null
        const x = 384 + (i % 5) * 122
        const y = i < 5 ? 150 : 242
        return (
          <g key={i}>
            {i < 5 && <rect x={x - 54} y={164} width={108} height={7} rx={3} fill={color.wood} />}
            <Pizza x={mix(230, x, ease(land))} y={mix(240, y, ease(land)) - Math.sin(land * Math.PI) * 40} size={40} order={0} baked={ok ? 1 : 1.9} />
            <Mark x={x + 34} y={y - 30} ok={ok} r={15} opacity={clamp((land - 0.8) * 5)} />
          </g>
        )
      })}
    </g>
  )
}

function Rate({ time, w, lang }: Part) {
  const n = Math.floor(asked(time) + 1e-6)
  const hits = right(again.slice(0, n))
  return (
    <g>
      <RowLabel y={424}>{w.normal}</RowLabel>
      <Mark x={244} y={415} ok r={17} />
      <text x={280} y={424} fontSize={25} fontWeight={650} fill={color.inkSoft}>{w.once}</text>
      <path d="M28 450H932" stroke={color.track} strokeWidth={4} />
      <RowLabel y={500}>{w.evals}</RowLabel>
      {again.map((ok, i) => (
        <g key={i}>
          <circle cx={244 + i * 42} cy={491} r={17} fill={color.track} />
          <Mark x={244 + i * 42} y={491} ok={ok} r={17} opacity={i < n ? 1 : 0} />
        </g>
      ))}
      <text x={666} y={502} fontSize={31} fontWeight={750} fill={color.ink} opacity={n > 0 ? 1 : 0}>{fill(w.of, { n: hits, all: n })}</text>
      <Node x={878} y={491} width={106} height={52} size={30} text={percent((hits / again.length) * 100, lang)} fill={color.leaf} ink="#fff" opacity={n === again.length ? 1 : 0} />
    </g>
  )
}

function LikeReal({ time, w }: Part) {
  const start = at('real')
  const card = (x: number, i: number) => ramp(time, start + 1 + i * 1.3, 0.5) * (x ? 1 : 0)
  return (
    <g>
      <Person x={104} y={364} look={5} time={time} mood={0.8} arms="wave" />
      <Robot x={286} y={364} time={time} look={-0.7} arms={time > start + 4 ? 'shrug' : 'down'} mood={time > start + 4 ? -0.1 : 0.7} />
      <Bubble x={104} y={176} shift={28} text={w.half} size={21} opacity={ramp(time, start + 3, 0.4) * during(script, time, 'real', 'grow')} />
      <rect x={396} y={44} width={536} height={282} rx={8} fill={color.woodDark} />
      <rect x={404} y={52} width={520} height={266} rx={4} fill="#c99a63" />
      {[0, 1, 2].map((i) => {
        const x = 494 + i * 170
        const p = card(x, i)
        const hard = i > 0
        return p > 0 && (
          <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * -30})`}>
            <rect x={x - 73} y={76} width={150} height={222} rx={6} fill="#0d231e" opacity={0.18} />
            <rect x={x - 76} y={72} width={152} height={222} rx={6} fill="#fffdf6" />
            {i === 0 && <Pizza x={x} y={162} size={56} order={0} baked={1} />}
            {i === 1 && <HalfPizza x={x} y={162} size={56} left={0} right={1} />}
            {i === 2 && [0, 1, 2, 3, 4].map((n) => <Pizza key={n} x={x + [0, -32, 34, -20, 24][n]!} y={[112, 140, 146, 182, 194][n]!} size={32} order={n % 3} baked={1} />)}
            <Node x={x} y={258} width={128} height={42} size={25} text={hard ? w.hard : w.easy} fill={hard ? color.sauce : color.leaf} ink="#fff" />
          </g>
        )
      })}
    </g>
  )
}

/** Both lists have the same mixture of easy and hard orders. */
function Mixture({ time, w }: Part) {
  const start = at('real')
  return (
    <g>
      {[w.real, w.tests].map((text, i) => {
        const y = 392 + i * 68
        const grow = ramp(time, start + 0.8 + i * 1.8, 1.4)
        const width = 660 * grow
        return (
          <g key={i}>
            <RowLabel y={y + 34}>{text}</RowLabel>
            <rect x={256} y={y} width={660} height={50} rx={7} fill={color.track} />
            <rect x={256} y={y} width={width * 0.68} height={50} rx={7} fill={color.leaf} />
            {width > 0 && <rect x={256 + width * 0.68 + 4} y={y} width={Math.max(0, width * 0.32 - 4)} height={50} rx={7} fill={color.sauce} />}
            <g fontSize={26} fontWeight={700} textAnchor="middle" fill="#fff" opacity={ramp(grow, 0.8, 0.2)}>
              <text x={480} y={y + 34}>{w.easy}</text>
              <text x={812} y={y + 34}>{w.hard}</text>
            </g>
          </g>
        )
      })}
    </g>
  )
}

function Growing({ time, w }: Part) {
  const start = at('grow')
  const fly = ease(clamp((time - start - 2.4) / 1.4))
  const step = 62
  const [bx, by] = [560, 44]
  const target = [bx + 0.5 * step, by + 3.5 * step + 0] as const
  const spot = [target[0] + 2 * step, target[1]] as const
  return (
    <g>
      <Pinboard x={bx} y={by} step={step} columns={6} rows={4} count={ORDERS} />
      <Person x={130} y={364} look={6} time={time} mood={-0.8} arms="hold" />
      <Pizza x={130} y={302} size={32} order={2} baked={2} />
      <Bubble x={130} y={176} shift={10} text={w.burnt} opacity={ramp(time, start + 0.5, 0.4) * during(script, time, 'grow', 'few')} />
      <Robot x={330} y={364} time={time} look={fly > 0.4 ? 0.8 : -0.8} arms={fly > 0 ? 'point' : 'down'} mood={fly >= 1 ? 0.8 : -0.4} />
      <TestCard x={mix(236, spot[0], fly)} y={mix(236, spot[1], fly) - Math.sin(fly * Math.PI) * 120} n={ORDERS + 1} order={2} size={mix(74, step - 7, fly)} glow={1} opacity={ramp(time, start + 1.6, 0.4)} />
    </g>
  )
}

function List({ time, w }: Part) {
  const start = at('grow')
  const more = ramp(time, start + 3.6)
  return (
    <g>
      <text x={40} y={420} fontSize={29} fontWeight={700} fill={color.ink}>{w.list}</text>
      <text x={920} y={422} fontSize={34} fontWeight={750} textAnchor="end" fill={color.ink}>{more > 0.5 ? ORDERS + 1 : ORDERS}</text>
      {Array.from({ length: ORDERS + 1 }, (_, i) => {
        const fresh = i === ORDERS
        return (
          <g key={i} opacity={fresh ? more : 1} transform={`translate(${60 + i * 42} ${472 - (fresh ? (1 - more) * 30 : 0)})`}>
            <rect x={-18} y={-25} width={37} height={50} rx={6} fill={fresh ? color.cheese : color.track} stroke={fresh ? color.ink : 'none'} strokeWidth={3} />
            <text y={8} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink}>{i + 1}</text>
          </g>
        )
      })}
    </g>
  )
}

const MANY = 200
/** From twenty to two hundred orders. */
const crowd = (time: number) => Math.round(mix(ORDERS, MANY, clamp((time - at('few') - 3.6) / 2)))

function ManyMore({ time, w }: Part) {
  const count = crowd(time)
  const cards = (from: number, to: number, fillColor: string) => (
    <path d={Array.from({ length: Math.max(0, to - from) }, (_, i) => `M${354 + ((from + i) % 25) * 23} ${66 + Math.floor((from + i) / 25) * 29}h17v22h-17Z`).join('')} fill={fillColor} />
  )
  return (
    <g>
      <rect x={334} y={46} width={608} height={262} rx={8} fill={color.woodDark} />
      <rect x={342} y={54} width={592} height={246} rx={4} fill="#c99a63" />
      {cards(0, ORDERS, color.cheese)}
      {cards(ORDERS, count, '#fffdf6')}
      <Robot x={150} y={364} time={time} look={0.8} mood={count === MANY ? 0.9 : 0} arms={count > ORDERS && count < MANY ? 'work' : count === MANY ? 'wave' : 'shrug'} />
      <Plate x={638} y={336} size={25} text={fill(w.count, { n: count })} />
    </g>
  )
}

/** The bar shows where the true rate may be. With more orders it gets shorter. */
function Ranges({ time, w, lang }: Part) {
  const start = at('few')
  const count = crowd(time)
  const X = (p: number) => 130 + p * 590
  const shown = ramp(time, start + 0.8, 0.8)
  return (
    <g>
      {results.map((result, i) => {
        const share = right(result) / ORDERS
        const [low, high] = range(share * count, count)
        const y = 412 + i * 48
        return (
          <g key={i}>
            <RowLabel y={y + 9}>{i ? w.fresh : w.old}</RowLabel>
            <rect x={X(0)} y={y - 17} width={590} height={34} rx={6} fill={color.track} />
            <rect x={mix(X(share), X(low), shown)} y={y - 15} width={(X(high) - X(low)) * shown} height={30} rx={6} fill={i ? color.leaf : color.inkSoft} opacity={0.55} />
            <circle cx={X(share)} cy={y} r={10} fill={i ? color.leaf : color.ink} stroke="#fff" strokeWidth={3} />
          </g>
        )
      })}
      <g fontSize={21} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>
        {[0, 50, 100].map((p) => <text key={p} x={X(p / 100)} y={510}>{percent(p, lang)}</text>)}
      </g>
      <Node x={842} y={436} width={190} height={62} size={26} text={count === MANY ? w.clear : w.maybe} fill={count === MANY ? color.leaf : color.cheese} ink={count === MANY ? '#fff' : color.ink} opacity={shown} />
    </g>
  )
}
