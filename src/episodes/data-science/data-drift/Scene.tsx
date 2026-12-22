import { fill, type Lang } from '../../../engine/language'
import { clamp, during, ease, follow, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { DoughTub, GuessBox, KitchenScale, Letter, Rain, School, StreetWindow, TShirt } from '../../../shop/Machine'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { NotePaper } from '../../../shop/Robot'
import { Bell, Coat, Monitor } from '../../../shop/Shelf'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { brokenGuess, COLLECT, guessIn, LIMIT, miss, missIn, need, newGuess, oldGuess, RAIN, rings, SCHOOL, TEST, weekOf, weeks } from './weeks'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

const BENCH = { x: 384, width: 552 }
const TOP = COUNTER_Y - 6
const [BOX, COOK, SIDE] = [470, 632, 806] as const
const swapped = at('test') + 6.8
const OLD_TONE = '#4b6cb0'
const NEW_TONE = '#2b8a57'

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      <PlainWall tint="#e8c9a0" />
      {time >= at('real') && time < at('unseen') ? <Others {...part} />
        : time >= at('unseen') && time < at('rain') ? <Unseen {...part} />
        : time >= at('broken') && time < at('recap') ? <Broken {...part} />
        : <Shop {...part} />}
      {time >= at('name') && time < at('real') && <Plate x={650} y={44} size={34} text="Data drift" opacity={show('name', 'real')} />}
      {time >= at('recap') && <Plate x={600} y={40} size={32} text="Data drift" opacity={show('recap')} />}
      <Board>
        {time >= at('watch') && time < at('train') ? <Misses {...part} />
          : time >= at('test') && time < at('name') ? <Test {...part} />
          : time >= at('real') && time < at('unseen') ? <Changed {...part} />
          : time >= at('rain') && time < at('broken') ? <Misses {...part} />
          : time >= at('broken') && time < at('recap') ? <Nonsense {...part} />
          : <Kilos {...part} />}
      </Board>
      <Cut time={time} at={[at('watch'), at('train'), at('test'), at('name'), at('real'), at('unseen'), at('rain'), at('broken'), at('recap')]} />
    </>
  )
}

/** The shop with its window. The school stays once it is there. */
function Shop({ time, w }: Part) {
  const after = time >= at('school')
  const watching = time >= at('watch') && time < at('train')
  const training = time >= at('train') && time < at('test')
  const testing = time >= at('test') && time < at('name')
  const raining = time >= at('rain') && time < at('broken')
  const recap = time >= at('recap')
  const out = time >= at('out') && time < at('train')
  const wet = raining ? 1 - ramp(time, at('rain') + 4.4, 1) : 0
  const swap = ramp(time, swapped, 0.9)
  const drifted = time >= at('name') && time < at('real')
  const isNew = time >= at('real')
  // The dough of one day. It should be just enough.
  const full = time < at('school') ? follow([[at('open') + 1.6, 0.95], [at('open') + 6, 0.08]], time)
    : time < at('out') ? follow([[at('school') + 2.5, 0.95], [at('out'), 0.5]], time)
    : time < at('train') ? follow([[at('out'), 0.5], [at('out') + 1.6, 0]], time)
    : drifted ? follow([[at('name') + 0.4, 0.95], [at('name') + 3.4, 0]], time)
    : raining ? mix(0.55, 0.12, ramp(time, at('rain') + 5, 1.4))
    : 0.6
  const ringAt = at('watch') + 5.8
  const ringing = watching && time > ringAt ? 1 : 0
  const cookMood = (out && time < at('watch')) || (drifted && full < 0.05) ? -0.8 : ringing ? -0.2 : watching ? 0 : wet > 0.5 ? 0.1 : 1
  const kids = after ? [0, 1, 2, 3] : []
  const kidsHappy = !(out && time > at('out') + 1) && !(drifted && full < 0.05)
  return (
    <g>
      <StreetWindow x={34} y={28} width={312} height={186} grey={wet}>
        {after && <g transform="scale(0.74)"><School x={196} y={0} text={w.school} time={time} rise={time < at('out') ? ramp(time, at('school') + 0.4, 1.4) : 1} /></g>}
        <g transform="translate(0 -176)"><Rain time={time} opacity={wet} /></g>
      </StreetWindow>

      {!training && !testing && <Cook x={COOK} time={time} pose={out ? 'standing' : 'making'} look={ringing ? 1 : after && time < at('out') ? -0.9 : 0.4} mood={cookMood} />}
      {(training || testing) && <Cook x={COOK} time={time} pose="standing" look={training ? 0.8 : swap > 0 ? -0.6 : Math.sin(time * 1.6) * 0.8} mood={0.7} />}
      <Bench {...BENCH} />

      <GuessBox x={mix(BOX, 300, testing ? swap : 0)} y={TOP} time={time} text={fill(w.kilos, { n: isNew ? newGuess : oldGuess })} title={testing ? w.old : undefined} tone={isNew ? NEW_TONE : OLD_TONE}
        busy={!out && !testing} opacity={testing ? 1 - swap : 1} />
      {(training || testing) && (
        <GuessBox x={mix(SIDE, BOX, testing ? swap : 0)} y={TOP - (testing ? Math.sin(swap * Math.PI) * 18 : 0)} time={time} tone={NEW_TONE} busy={training}
          text={training && time < at('train') + 5.4 ? '…' : fill(w.kilos, { n: newGuess })} title={testing ? w.fresh : undefined} />
      )}
      {!training && !testing && !recap && <DoughTub x={SIDE + (watching ? -48 : 0)} y={TOP} full={full} time={time} width={watching ? 124 : 150} />}
      {recap && <OvenAt x={836} scale={0.76} time={time}><Pizza x={818} y={252} size={30} order={0} baked={clamp((time - at('recap')) / 5)} /></OvenAt>}
      {recap && <Shine time={time} />}

      {watching && (
        <g>
          {[SCHOOL, SCHOOL + 1, SCHOOL + 2].map((n, i) => (
            <NotePaper key={n} x={712 + i * 98} y={12 - (1 - ramp(time, at('watch') + 1.8 + i * 1.1, 0.4)) * 14} width={92} height={74} size={20} text={`${fill(w.week, { n })}\n${fill(w.kilos, { n: missIn(n) })}`} tone={missIn(n) > LIMIT ? color.sauce : '#d9930d'} opacity={ramp(time, at('watch') + 1.8 + i * 1.1, 0.4)} />
          ))}
          <Bell x={892} y={TOP} time={time} scale={0.82} ring={ringing} />
          <Bubble x={COOK} y={88} shift={-98} text={w.twice} opacity={ramp(time, ringAt + 0.5)} />
        </g>
      )}
      {training && COLLECT.map((n, i) => {
        const go = ramp(time, at('train') + 1.8 + (2 - i), 0.9)
        return <NotePaper key={n} x={mix(500 + i * 116, SIDE, go)} y={mix(12, 112, go * go)} width={104} height={66} size={21} text={`${fill(w.week, { n })}\n${fill(w.kilos, { n: need(weekOf(n)) })}`} tone={NEW_TONE} turn={go * 8} opacity={1 - ramp(go, 0.8, 0.2)} />
      })}
      {testing && (
        <g>
          <NotePaper x={COOK} y={8} width={112} height={74} size={22} text={`${fill(w.week, { n: TEST })}\n${fill(w.kilos, { n: need(weekOf(TEST)) })}`} tone="#d9930d" glow={0.5 + 0.5 * Math.sin(time * 4)} opacity={1 - swap} />
          <Mark x={BOX + 56} y={84} ok={false} r={21} opacity={ramp(time, at('test') + 4) * (1 - swap)} />
          <Mark x={SIDE + 56} y={84} ok r={21} opacity={ramp(time, at('test') + 5.4) * (1 - swap)} />
        </g>
      )}

      {kids.map((i) => {
        const start = time < at('out') ? at('school') + 2.6 + i * 0.6 : -99
        const come = clamp((time - start) / 1.6)
        const x = mix(-60, 330 - i * 78, come)
        const away = wet > 0.5 && i !== 1
        return away ? null : <Person key={i} x={x} y={366} look={[4, 1, 0, 6][i]!} time={time} mood={kidsHappy ? 0.9 : -0.9} walking={come > 0 && come < 1} scale={0.68} arms={come === 1 && kidsHappy && i === 0 ? 'hold' : 'down'} opacity={come > 0 ? 1 : 0} />
      })}
      {kids.length > 0 && kidsHappy && recap && <Pizza x={330} y={322} size={20} order={0} baked={1} />}
      {!after && [0, 1].map((i) => <Person key={i} x={120 + i * 130} y={366} look={i * 3 + 2} time={time} mood={0.9} scale={0.78} arms="hold" />)}
      {!after && [0, 1].map((i) => <Pizza key={i} x={120 + i * 130} y={313} size={27} order={i} baked={1} />)}

      <Bubble x={COOK} y={88} text={w.perfect} opacity={time < at('school') ? ramp(time, at('open') + 5.4) : 0} />
      <Bubble x={COOK} y={88} text={w.gone} opacity={time >= at('out') && time < at('watch') ? ramp(time, at('out') + 1.6) : 0} />
      <Bubble x={174} y={236} shift={-4} text={w.hungry} opacity={time >= at('out') && time < at('watch') ? ramp(time, at('out') + 3) : 0} />
      <Bubble x={COOK} y={88} text={w.rain} opacity={raining ? ramp(time, at('rain') + 3) : 0} />
    </g>
  )
}

/** Small stars around the box, right after somebody took care of it. */
function Shine({ time }: { time: number }) {
  return (
    <g fill={color.cheese}>
      {[[388, 96], [556, 120], [548, 226], [380, 200]].map(([x, y], i) => (
        <path key={i} d="M0-13L4-4L13 0L4 4L0 13L-4 4L-13 0L-4-4Z" transform={`translate(${x} ${y}) scale(${0.5 + 0.6 * Math.abs(Math.sin(time * 2.2 + i * 1.3))})`} stroke={color.ink} strokeWidth={1.5} />
      ))}
    </g>
  )
}

function Others({ time, w }: Part) {
  const start = at('real')
  const trick = ramp(time, start + 2.4, 0.6)
  const fashion = ramp(time, start + 4.4, 0.7)
  const fly = (from: number) => clamp((time - from) / 1.3)
  return (
    <g>
      <Bench x={60} width={360} />
      {/* The loud letter stays inside. The one with the new trick comes out on the other side. */}
      <Letter x={mix(70, 240, fly(start + 0.2))} y={206} junk size={0.9} />
      <Letter x={mix(-60, 372, clamp((time - start - 2.2) / 1.9))} y={206} size={0.95} />
      <GuessBox x={240} y={TOP} time={time} text="spam?" tone={OLD_TONE} busy />
      <Mark x={340} y={120} ok r={20} opacity={ramp(time, start + 1.4) * (1 - trick)} />
      <g opacity={trick}>
        <Mark x={372} y={148} ok={false} r={20} opacity={ramp(time, start + 4.1)} />
      </g>
      <Plate x={240} y={52} size={24} text={trick > 0.5 ? w.trick : w.caught} fill={trick > 0.5 ? color.sauce : color.counter} opacity={Math.abs(trick - 0.5) * 2} />
      <path d="M480 24V336" stroke={color.woodDark} strokeWidth={5} strokeDasharray="4 13" strokeLinecap="round" />
      <path d="M556 92H916" stroke={color.woodDark} strokeWidth={9} strokeLinecap="round" />
      <path d="M572 92V360M900 92V360" stroke={color.woodDark} strokeWidth={9} strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${642 + i * 94} 96) rotate(${Math.sin(time * 1.6 + i) * 2})`}>
          <Coat x={0} y={0} tone={['#5d7378', '#8a5a3c', '#5d7378'][i]!} opacity={1 - fashion} />
          <TShirt x={0} y={-2} tone={['#d8412f', '#2f8f94', '#8a5aa8'][i]!} opacity={fashion} />
        </g>
      ))}
      <Person x={736} y={364} look={4} time={time} mood={fashion > 0.5 ? 1 : 0.2} scale={0.72} />
      <Plate x={736} y={46} size={24} text={fashion > 0.5 ? w.now : w.before} fill={fashion > 0.5 ? color.sauce : color.counter} opacity={Math.abs(fashion - 0.5) * 2} />
    </g>
  )
}

function Unseen({ time, w }: Part) {
  const start = at('unseen')
  const shown = Math.floor(clamp((time - start - 2.6) / 3.6) * 10)
  return (
    <g>
      <StreetWindow x={34} y={28} width={312} height={186}>
        <g transform="scale(0.74)"><School x={196} y={0} text={w.school} time={time} /></g>
      </StreetWindow>
      <Person x={410} y={364} look={7} time={time} mood={0.7} facing={-1} arms="point" />
      <Bubble x={410} y={150} shift={34} text={w.see} opacity={ramp(time, start + 0.8)} />
      <Bench x={520} width={410} />
      <Monitor x={790} y={TOP} width={290} height={170}>
        {weeks.slice(0, 10).map((week, i) => (
          <text key={i} className="code" x={34 + (i % 5) * 52} y={i < 5 ? 66 : 118} fontSize={28} fontWeight={700} fill={color.ink} opacity={i < shown ? 1 : 0.12}>{need(week)}</text>
        ))}
        <text x={145} y={156} fontSize={21} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 3)}>{w.numbers}</text>
      </Monitor>
      <GuessBox x={580} y={TOP} time={time} text="?" tone={OLD_TONE} busy size={0.74} />
    </g>
  )
}

function Broken({ time, w }: Part) {
  const start = at('broken')
  const crack = ramp(time, start + 0.8, 0.4)
  const fed = ramp(time, start + 3, 1)
  return (
    <g>
      <Bench x={120} width={720} />
      <KitchenScale x={250} y={TOP} text={fill(w.kilos, { n: crack > 0.5 ? 0 : need(weekOf(9)) })} broken={crack}>
        <path d="M-50 0Q-56-34-22-42Q6-58 30-38Q56-30 50 0Z" fill={color.dough} stroke="#d9b577" strokeWidth={3} />
      </KitchenScale>
      <GuessBox x={700} y={TOP} time={time} text={time < start + 4.2 ? '…' : fill(w.kilos, { n: brokenGuess })} tone={NEW_TONE} busy={time < start + 4.6} />
      <NotePaper x={mix(410, 700, fed)} y={mix(146, 112, fed) - Math.sin(fed * Math.PI) * 66} width={92} height={62} size={26} text={fill(w.kilos, { n: 0 })} tone={color.sauce} opacity={ramp(time, start + 2.2) * (1 - ramp(fed, 0.85, 0.15))} />
      <Mark x={798} y={150} ok={false} r={26} opacity={ramp(time, start + 5)} />
      <Plate x={250} y={58} size={26} text={w.broken} fill={color.sauce} opacity={crack} />
      <g transform="translate(0 0)">
        <Person x={905} y={364} look={7} time={time} mood={time > start + 4.6 ? -0.9 : 0.1} facing={-1} />
      </g>
    </g>
  )
}

const weekX = (n: number) => 236 + (n - 1) * 47.5
const kiloY = (kilos: number) => 506 - (kilos - 27) * 6.9

/** How many weeks have been drawn, as a number that grows. */
const weeksAt = (time: number) => follow([
  [at('open') + 1.4, 0], [at('open') + 6.6, 5], [at('school') + 4.6, 5], [at('school') + 5.8, 6], [at('out') + 0.8, 6], [at('out') + 3.2, 8],
  [at('train'), 8], [at('train') + 2, 10], [at('name') - 0.01, 10], [at('name'), 5], [at('name') + 3.4, 10],
], time)

/** What was needed (dots) and what the model said (thick lines), week by week. */
function Kilos({ time, w }: Part) {
  const unseen = time >= at('unseen') && time < at('rain')
  const recap = time >= at('recap')
  const count = unseen ? 10 : recap ? mix(5, 15, ramp(time, at('recap') + 0.4, 4)) : weeksAt(time)
  const training = time >= at('train') && time < at('test')
  const line = weeks.slice(0, Math.floor(count)).map((week, i) => `${weekX(i + 1)} ${kiloY(need(week)).toFixed(1)}`)
  return (
    <g>
      <circle cx={38} cy={414} r={9} fill={color.ink} />
      <text x={58} y={422} fontSize={24} fontWeight={650} fill={color.ink}>{w.needed}</text>
      <path d="M26 462H50" stroke={OLD_TONE} strokeWidth={8} strokeLinecap="round" />
      <text x={58} y={470} fontSize={24} fontWeight={650} fill={color.ink}>{w.guess}</text>
      <text x={28} y={531} fontSize={22} fontWeight={650} fill={color.inkSoft}>{w.weeks}</text>
      {training && <rect x={weekX(COLLECT[0]) - 23} y={382} width={47.5 * 3 - 1} height={128} rx={9} fill={NEW_TONE} opacity={0.2 * ramp(time, at('train') + 1.6)} />}
      {weeks.map((week, i) => {
        const n = i + 1
        const shown = clamp(count - i)
        const off = missIn(n)
        return (
          <g key={n}>
            <text x={weekX(n)} y={531} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.inkSoft} opacity={n <= Math.ceil(count) ? 1 : 0.3}>{n}</text>
            {shown > 0 && (
              <g opacity={shown}>
                {off > 1 && <path d={`M${weekX(n)} ${kiloY(need(week))}V${kiloY(guessIn(n))}`} stroke={color.sauce} strokeWidth={8} opacity={0.45} />}
                <path d={`M${weekX(n) - 17} ${kiloY(guessIn(n))}H${weekX(n) + 17}`} stroke={guessIn(n) === newGuess ? NEW_TONE : OLD_TONE} strokeWidth={8} strokeLinecap="round" />
              </g>
            )}
          </g>
        )
      })}
      {line.length > 1 && <path d={`M${line.join('L')}`} stroke={color.ink} strokeWidth={3} fill="none" opacity={0.5} />}
      {weeks.map((week, i) => <circle key={i} cx={weekX(i + 1)} cy={kiloY(need(week))} r={7.5 * clamp(count - i)} fill={color.ink} />)}
      {time >= at('school') && <Node x={weekX(SCHOOL) - 92} y={398} text={w.school} size={21} fill={color.cheese} opacity={during(script, time, 'school', 'out') * ramp(time, at('school') + 4.4)} />}
    </g>
  )
}

/** Only the misses, with the limit for the bell. */
function Misses({ time, w }: Part) {
  const rainy = time >= at('rain')
  const list = rainy ? [12, 13, 14, 15] : [1, 2, 3, 4, 5, 6, 7, 8]
  const pitch = rainy ? 150 : 78
  const Y = (kilos: number) => 504 - kilos * 7.6
  const startOf = (n: number) => (rainy ? at('rain') + 0.2 + (n > 13 ? 1 + (n - 14) * 3 : (n - 12) * 0.3) : n < SCHOOL ? at('watch') + 0.2 : at('watch') + 1.8 + (n - SCHOOL) * 1.1)
  return (
    <g>
      <RowLabel y={412}>{w.miss}</RowLabel>
      <text x={28} y={531} fontSize={22} fontWeight={650} fill={color.inkSoft}>{w.weeks}</text>
      <text x={932} y={Y(LIMIT) - 9} fontSize={22} fontWeight={700} textAnchor="end" fill={color.sauce} stroke="#fbfdfc" strokeWidth={6} paintOrder="stroke">{fill(w.limit, { n: LIMIT })}</text>
      <path d={`M150 ${Y(LIMIT)}H932`} stroke={color.sauce} strokeWidth={4} strokeDasharray="11 8" />
      {list.map((n, i) => {
        const x = 200 + i * pitch
        const value = missIn(n)
        const grow = ramp(time, startOf(n), 0.5)
        const over = value > LIMIT
        return (
          <g key={n}>
            <rect x={x - 26} y={Y(value * grow) - 3} width={52} height={504 - Y(value * grow) + 3} rx={5} fill={over ? color.sauce : '#d9930d'} opacity={grow} />
            <text x={x} y={Y(value) - 11} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink} stroke="#fbfdfc" strokeWidth={6} paintOrder="stroke" opacity={grow}>{value}</text>
            <text x={x} y={531} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{n}</text>
          </g>
        )
      })}
      {!rainy && list.filter(rings).map((n) => <g key={n} opacity={ramp(time, at('watch') + 5.8)}><path d={`M${200 + (n - 2) * pitch - 34} 384H${200 + (n - 1) * pitch + 34}`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" /></g>)}
      {rainy && <Node x={200 + (RAIN - 12) * pitch - 118} y={412} text={w.nothing} size={23} fill={color.cheese} opacity={ramp(time, at('rain') + 5)} />}
    </g>
  )
}

/** Both models guess for the same week, which neither has seen. */
function Test({ time, w }: Part) {
  const truth = need(weekOf(TEST))
  const X = (kilos: number) => 170 + (kilos - 26) * 34
  const rows = [{ name: w.old, guess: oldGuess, tone: OLD_TONE, start: 2.6 }, { name: w.fresh, guess: newGuess, tone: NEW_TONE, start: 4.6 }]
  return (
    <g>
      <path d={`M${X(truth)} 408V520`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      <text x={X(truth)} y={400} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.needed}: {truth}</text>
      {rows.map((row, i) => {
        const y = 440 + i * 56
        const grow = ramp(time, at('test') + row.start, 0.9)
        const off = miss(row.guess, weekOf(TEST))
        return (
          <g key={row.name}>
            <RowLabel y={y + 9}>{row.name}</RowLabel>
            <path d={`M${X(truth)} ${y}H${mix(X(truth), X(row.guess), grow)}`} stroke={color.sauce} strokeWidth={12} opacity={0.5} />
            <g opacity={ramp(grow, 0, 0.3)}>
              <circle cx={X(row.guess)} cy={y} r={23} fill={row.tone} />
              <text x={X(row.guess)} y={y + 8} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{row.guess}</text>
            </g>
            <g opacity={ramp(time, at('test') + row.start + 1)}>
              <text x={882} y={y + 10} fontSize={27} fontWeight={750} textAnchor="end" fill={color.ink}>{w.miss}: {off}</text>
              <Mark x={914} y={y} ok={i === 1} r={16} />
            </g>
          </g>
        )
      })}
    </g>
  )
}

function Changed({ time, w }: Part) {
  const change = ramp(time, at('real') + 2.6)
  return (
    <g>
      <Node x={250} y={452} width={330} height={72} size={30} text={w.same} fill={OLD_TONE} ink="#fff" />
      <Arrow from={[446, 452]} to={[514, 452]} width={6} grow={ease(change)} />
      <Node x={710} y={452} width={330} height={72} size={30} text={w.changed} fill={color.cheese} stroke={color.ink} dashed opacity={change} />
    </g>
  )
}

/** Three weeks, one of them wrong, and what the model makes of it. */
function Nonsense({ time, w }: Part) {
  const start = at('broken')
  const values = [need(weekOf(8)), 0, need(weekOf(10))]
  const shown = ramp(time, start + 4.2)
  return (
    <g>
      {values.map((value, i) => (
        <g key={i} opacity={ramp(time, start + 0.8 + i * 0.7)}>
          <Node x={110 + i * 150} y={446} width={124} height={66} size={29} text={fill(w.kilos, { n: value })} fill={i === 1 ? color.sauce : color.track} ink={i === 1 ? '#fff' : color.ink} />
          <text x={110 + i * 150} y={510} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{fill(w.week, { n: 8 + i })}</text>
        </g>
      ))}
      <Arrow from={[506, 446]} to={[590, 446]} width={6} grow={shown} />
      <text x={744} y={404} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={shown}>{w.learned}</text>
      <Node x={744} y={452} width={210} height={74} size={34} text={fill(w.kilos, { n: brokenGuess })} fill="#ffd9cf" stroke={color.sauce} opacity={shown} />
      <Mark x={896} y={452} ok={false} r={24} opacity={ramp(time, start + 5)} />
    </g>
  )
}
