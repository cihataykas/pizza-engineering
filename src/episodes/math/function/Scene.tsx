import type { ReactNode } from 'react'
import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Chip, css, DESK_Y, Dough, Formula, pizzaDot, Pixels, type Rgb, RuleMachine, ValueCard, Workroom } from '../../../shop/NumberParts'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { WallClock } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const EACH = 250
const dough = (pizzas: number) => EACH * pizzas
const ASKED = 4
/** What the cook made, by mood. */
const MADE = [900, 1200] as const
const OTHERS = [2, 3, 6] as const

/** The photo filter: every dot becomes as gray as it is bright. */
const gray = ([r, g, b]: Rgb): Rgb => {
  const light = Math.round(0.3 * r + 0.59 * g + 0.11 * b)
  return [light, light, light]
}
const DOTS = 20
const NAME = 'Ada'
const greeting = (name: string, hour: number, w: Words) => fill(hour < 12 ? w.morning : w.hello, { n: name })

const TWO_TIMES_250 = [{ text: `${EACH} × x` }]

export function Scene({ time, lang }: SceneProps) {
  const part = { time, lang, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('plan') ? <TwoDays {...part} />
        : time < at('machine') ? <Portions {...part} />
        : time < at('name') || time >= at('recap') ? <Kitchen {...part} />
        : time < at('write') ? <Mapping {...part} />
        : time < at('use1') ? <Letters {...part} />
        : time < at('use2') ? <Cache {...part} />
        : time < at('use3') ? <Test {...part} />
        : time < at('clock') ? <Filter {...part} />
        : <Greeting {...part} />}
      <Plate x={104} y={48} size={30} text="Function" opacity={show('name', 'use1') + show('recap')} />
      <Board>
        {time < at('plan') ? <Moods {...part} />
          : time < at('machine') ? <Missing {...part} />
          : time < at('again') ? <FourTimes {...part} />
          : time < at('others') ? <Always {...part} />
          : time < at('name') ? <Table {...part} />
          : time < at('write') ? <InRuleOut {...part} />
          : time < at('use1') ? <Written {...part} />
          : time < at('use2') ? <Saved {...part} />
          : time < at('use3') ? <Expected {...part} />
          : time < at('clock') ? <OneDot time={time} />
          : time < at('recap') ? <Pure {...part} />
          : <Again {...part} />}
      </Board>
      <Cut time={time} at={[at('plan'), at('machine'), at('name'), at('write'), at('use1'), at('use2'), at('use3'), at('clock'), at('recap')]} />
    </>
  )
}

const secondDay = (time: number) => (time >= at('open') + 3.6 ? 1 : 0)
/** A page of the calendar, a cook with moods, and dough on the scale. */
function TwoDays({ time, w, lang }: Part) {
  const day = secondDay(time)
  const from = at('open') + (day ? 4.2 : 1.4)
  const grams = MADE[day]
  return (
    <g>
      <PlainWall tint="#f3cdb8" />
      <rect x={334} y={34} width={190} height={112} rx={9} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
      <path d="M334 72V43Q334 34 343 34H515Q524 34 524 43V72Z" fill={color.sauce} />
      <circle cx={376} cy={34} r={7} fill={color.ink} /><circle cx={482} cy={34} r={7} fill={color.ink} />
      <text x={429} y={120} fontSize={fitSize(day ? w.tuesday : w.monday, 34, 172)} fontWeight={750} textAnchor="middle" fill={color.ink}>{day ? w.tuesday : w.monday}</text>
      <Cook x={820} time={time} pose="standing" look={-1} mood={day ? 1 : -0.7} />
      <Bench x={316} width={620} />
      <Dough x={630} y={COUNTER_Y - 50} grams={grams} size={1.15} opacity={ramp(time, from)} />
      <path d={`M540 ${COUNTER_Y - 50}H720L700 ${COUNTER_Y - 38}H560Z`} fill="#8aa0a4" />
      <rect x={560} y={COUNTER_Y - 38} width={140} height={34} rx={5} fill={color.ink} />
      <text x={630} y={COUNTER_Y - 12} className="code" fontSize={26} fontWeight={700} textAnchor="middle" fill="#a8f0c6">{time >= from + 0.4 ? formatNumber(grams, lang) : 0} g</text>
      <Person x={140} y={362} look={WAITER} time={time} arms="point" mood={0.5} />
      <Bubble x={142} y={180} shift={18} size={25} text={w.ask} />
    </g>
  )
}

function Moods({ time, w, lang }: Part) {
  return (
    <g>
      {[w.monday, w.tuesday].map((name, i) => {
        const start = at('open') + (i ? 3.6 : 0.6)
        const y = 418 + i * 72
        return (
          <g key={name} opacity={ramp(time, start)}>
            <text x={36} y={y + 10} fontSize={fitSize(name, 28, 190)} fontWeight={650} fill={color.ink}>{name}</text>
            <Node x={310} y={y} width={82} height={54} size={36} text={`${ASKED}`} fill={color.cheese} stroke="#d9930d" />
            <Arrow from={[366, y]} to={[448, y]} width={7} />
            <Node x={550} y={y} width={180} height={54} size={36} text={`${formatNumber(MADE[i]!, lang)} g`} fill="#f7ddd5" stroke={color.sauce} opacity={ramp(time, start + 1)} />
          </g>
        )
      })}
      <g opacity={ramp(time, at('open') + 5)}>
        <text x={728} y={470} fontSize={54} fontWeight={750} textAnchor="middle" fill={color.sauce}>≠</text>
        <Mark x={820} y={452} r={30} ok={false} />
      </g>
    </g>
  )
}

/** The dough of both days, cut into portions of 250 g: 3 and a bit, or 4 and too much. */
function Portions({ time, w }: Part) {
  return (
    <g>
      <PlainWall tint="#f3cdb8" />
      <Person x={118} y={362} look={OWNER} time={time} mood={-0.6} arms="point" />
      {MADE.map((grams, i) => {
        const y = 158 + i * 148
        const start = at('plan') + 0.3 + i * 2.4
        return (
          <g key={grams}>
            <rect x={236} y={y} width={700} height={15} rx={5} fill={color.wood} />
            <path d={`M290 ${y + 15}l-14 20M882 ${y + 15}l14 20`} stroke={color.woodDark} strokeWidth={8} />
            <text x={250} y={y - 88} fontSize={fitSize(i ? w.tuesday : w.monday, 27, 200)} fontWeight={700} fill={color.ink}>{i ? w.tuesday : w.monday}</text>
            {[0, 1, 2, 3, 4].map((k) => {
              const here = clamp(grams / EACH - k)
              const x = 312 + k * 126
              const seen = ramp(time, start + k * 0.3, 0.3)
              return (
                <g key={k} opacity={seen}>
                  {k < 4 && <ellipse cx={x} cy={y - 5} rx={56} ry={7} fill="#fff" stroke="#c9d7d2" strokeWidth={2} />}
                  <Dough x={x} y={y - (k < 4 ? 8 : 0)} grams={here * EACH} size={1.45} />
                  {k === 3 && here < 1 && <Mark x={x + 50} y={y - 62} r={18} ok={false} />}
                  {k === 4 && here > 0 && <text x={x + 92} y={y - 26} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.sauce}>+</text>}
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

function Missing({ time, w, lang }: Part) {
  const need = dough(ASKED)
  const x = (grams: number) => 200 + (grams / 1400) * 540
  return (
    <g>
      {MADE.map((grams, i) => {
        const y = 410 + i * 54
        const t = ramp(time, at('plan') + 0.3 + i * 2.4, 0.9)
        return (
          <g key={grams}>
            <text x={28} y={y + 9} fontSize={fitSize(i ? w.tuesday : w.monday, 26, 150)} fontWeight={650} fill={color.ink}>{i ? w.tuesday : w.monday}</text>
            <rect x={200} y={y - 19} width={(x(grams) - 200) * t} height={38} rx={6} fill={i ? '#f0a43a' : '#e8775f'} />
            <text x={786} y={y + 10} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={t}>{grams > need ? '+' : '−'}{formatNumber(Math.abs(grams - need), lang)}</text>
            <text x={836} y={y + 9} fontSize={fitSize(i ? w.much : w.short, 25, 114)} fontWeight={650} fill={color.sauce} opacity={t}>{i ? w.much : w.short}</text>
          </g>
        )
      })}
      <path d={`M${x(need)} 382V494`} stroke={color.leaf} strokeWidth={5} strokeDasharray="9 7" />
      <text x={x(need)} y={520} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.leaf}>{w.need}: {formatNumber(need, lang)} g</text>
    </g>
  )
}

/** One turn of the machine: the card drops in, the gears turn, the dough comes out. */
function Turn({ time, start, input, x = 560, y = COUNTER_Y - 7, lang }: { time: number; start: number; input: number; x?: number; y?: number; lang: Lang }) {
  const drop = ramp(time, start + 0.3, 0.7)
  const out = ramp(time, start + 1.9, 0.7)
  const busy = time > start + 1 && time < start + 2 ? 1 : 0
  return (
    <g>
      {drop < 1 && <ValueCard x={mix(x - 230, x - 78, clamp(drop * 1.6))} y={mix(y - 246, y - 196, clamp(drop * 2.5 - 1.5))} text={`${input}`} />}
      <RuleMachine x={x} y={y} time={time} rule={TWO_TIMES_250} busy={busy} />
      <Dough x={mix(x + 130, x + 252, out)} y={y} grams={dough(input)} size={0.95} opacity={clamp(out * 3)} />
      <Chip x={x + 252} y={y - 110} size={30} text={`${formatNumber(dough(input), lang)} g`} fill="#d5efdf" stroke={color.leaf} opacity={ramp(time, start + 2.4)} />
    </g>
  )
}

const RECAP = [ASKED, ASKED, ASKED] as const
/** The window shows what kind of day it is. The machine does not care. */
function Kitchen({ time, lang }: Part) {
  const recap = time >= at('recap')
  const again = time >= at('again') && time < at('others')
  const others = time >= at('others') && time < at('name')
  const day = again ? Math.min(2, Math.floor((time - at('again')) / 1.9)) : recap ? Math.min(2, Math.floor((time - at('recap')) / 1.5)) : 0
  const other = others ? Math.min(2, Math.floor((time - at('others')) / 2)) : 0
  const start = again ? at('again') + day * 1.9 - 0.4 : recap ? at('recap') + day * 1.5 - 0.6 : others ? at('others') + other * 2 - 0.4 : at('machine') + 2.4
  const input = others ? OTHERS[other]! : recap ? RECAP[day]! : ASKED
  return (
    <g>
      <PlainWall tint={['#f3cdb8', '#8f8bb0', '#b9c8cf'][day]} />
      <g transform="translate(140 112)">
        <rect x={-78} y={-10} width={156} height={136} rx={8} fill="#fff" />
        <rect x={-70} y={-2} width={140} height={120} fill={['#9fd3ea', '#1d2b4f', '#8da0ab'][day]} />
        <Sky kind={day} time={time} y={56} />
        <path d="M0-2V118M-70 58H70" stroke="#fff" strokeWidth={6} />
      </g>
      <Bench x={372} width={564} />
      <Turn time={time} start={start} input={input} x={576} lang={lang} />
      {others ? <Person x={312} y={362} look={OWNER} time={time} mood={0.8} arms="down" /> : <Person x={312} y={362} look={OWNER} time={time} arms="down" mood={day === 2 ? -0.7 : 0.7} />}
    </g>
  )
}

function Sky({ kind, time, x = 0, y = 0, size = 1 }: { kind: number; time: number; x?: number; y?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {kind === 0 && <g><circle r={24} fill="#ffc72e" /><path d={Array.from({ length: 8 }, (_, i) => `M${(Math.cos(i * 0.785) * 31).toFixed(1)} ${(Math.sin(i * 0.785) * 31).toFixed(1)}L${(Math.cos(i * 0.785) * 40).toFixed(1)} ${(Math.sin(i * 0.785) * 40).toFixed(1)}`).join('')} stroke="#ffc72e" strokeWidth={6} strokeLinecap="round" /></g>}
      {kind === 1 && <path d="M8-28A28 28 0 1 0 26 14A24 24 0 0 1 8-28Z" fill="#ffe9a8" stroke="#d9b24a" strokeWidth={2} />}
      {kind === 2 && (
        <g>
          <path d={[-20, 0, 20].map((d, i) => `M${d + 3} ${10 + ((time * 40 + i * 9) % 20)}l-5 12`).join('')} stroke="#3f77b0" strokeWidth={5} strokeLinecap="round" />
          <path d="M-30 8Q-44 8-42-8Q-38-20-24-18Q-16-34 2-30Q18-28 20-14Q38-16 38-2Q38 8 26 8Z" fill="#f4f8f7" stroke="#8aa0a4" strokeWidth={2.5} />
        </g>
      )}
    </g>
  )
}

function FourTimes({ time, lang }: Part) {
  const start = at('machine')
  return (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} opacity={ramp(time, start + 1 + i * 0.5)}>
          <Dough x={96 + i * 138} y={452} grams={EACH} size={1.35} />
          <text x={96 + i * 138} y={500} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink}>{EACH}</text>
          <text x={165 + i * 138} y={496} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.inkSoft}>{i < 3 ? '+' : '='}</text>
        </g>
      ))}
      <Node x={776} y={452} width={270} height={96} size={56} text={`${formatNumber(dough(ASKED), lang)} g`} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 4.6)} />
    </g>
  )
}

function Always({ time, lang }: Part) {
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const start = at('again') + i * 1.9
        const x = 24 + i * 312
        return (
          <g key={i} opacity={ramp(time, start + 0.2)}>
            <rect x={x} y={388} width={290} height={130} rx={14} fill={color.track} />
            <Sky kind={i} time={0} x={x + 50} y={430} size={0.75} />
            <text x={x + 118} y={443} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{ASKED}</text>
            <Arrow from={[x + 142, 430]} to={[x + 178, 430]} width={6} />
            <text x={x + 236} y={442} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={ramp(time, start + 1.1)}>{formatNumber(dough(ASKED), lang)}</text>
            <Mark x={x + 145} y={488} r={18} ok opacity={ramp(time, start + 1.3)} />
          </g>
        )
      })}
    </g>
  )
}

function Table({ time, w, lang }: Part) {
  const start = at('others')
  return (
    <g>
      <text x={28} y={424} fontSize={fitSize(w.pizzas, 26, 120)} fontWeight={650} fill={color.ink}>{w.pizzas}</text>
      <text x={28} y={500} fontSize={fitSize(w.grams, 26, 120)} fontWeight={650} fill={color.ink}>{w.grams}</text>
      {[1, 2, 3, 4, 6, 10].map((n, i) => {
        const x = 216 + i * 132
        const turn = OTHERS.findIndex((o) => o === n)
        const seen = turn >= 0 ? ramp(time, start + 0.4 + turn * 2) : n === 10 ? ramp(time, start + 5.4) : 1
        return (
          <g key={n} opacity={0.12 + seen * 0.88}>
            <rect x={x - 58} y={382} width={116} height={150} rx={12} fill={n === 10 ? '#fff2c4' : turn >= 0 ? '#e2f4e8' : color.track} stroke={n === 10 ? '#d9930d' : 'none'} strokeWidth={4} />
            <text x={x} y={426} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
            <Arrow from={[x, 438]} to={[x, 464]} width={5} />
            <text x={x} y={502} fontSize={33} fontWeight={750} textAnchor="middle" fill={color.leaf}>{formatNumber(dough(n), lang)}</text>
            {n === 10 && <Mark x={x + 50} y={386} r={14} ok />}
          </g>
        )
      })}
    </g>
  )
}

/** What goes in on the left, what comes out on the right. From every dot starts exactly one arrow. */
function Mapping({ time, w, lang }: Part) {
  const inputs = [1, 2, 4, 6]
  return (
    <g>
      <PlainWall tint="#f3cdb8" />
      <Person x={108} y={362} look={OWNER} time={time} arms="point" mood={0.8} />
      <rect x={226} y={16} width={710} height={312} rx={12} fill={color.woodDark} />
      <rect x={235} y={25} width={692} height={294} rx={7} fill="#24433b" />
      {[[372, w.in], [790, w.out]].map(([x, name], i) => (
        <g key={i}>
          <ellipse cx={Number(x)} cy={184} rx={i ? 112 : 88} ry={126} fill="#2f5a4e" stroke="#fff" strokeWidth={4} />
          <Chip x={Number(x)} y={48} size={25} text={`${name}`} />
        </g>
      ))}
      {inputs.map((n, i) => {
        const y = 100 + i * 60
        const t = ramp(time, at('name') + 1.4 + i * 0.7)
        return (
          <g key={n}>
            <text x={372} y={y + 12} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.cheese}>{n}</text>
            <Arrow from={[402, y]} to={[716, y]} width={6} stroke="#fff" grow={t} />
            <text x={790} y={y + 12} fontSize={34} fontWeight={750} textAnchor="middle" fill="#a8f0c6" opacity={t}>{formatNumber(dough(n), lang)}</text>
          </g>
        )
      })}
      <Chip x={566} y={48} size={25} text={`${EACH} × x`} fill={color.cheese} opacity={ramp(time, at('name') + 4)} />
    </g>
  )
}

function InRuleOut({ time, w, lang }: Part) {
  const start = at('name')
  return (
    <g>
      <text x={150} y={408} fontSize={fitSize(w.in, 27, 200)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 1.8)}>{w.in}</text>
      <Node x={150} y={464} width={150} height={84} size={52} text={`${ASKED}`} fill={color.cheese} stroke="#d9930d" opacity={ramp(time, start + 1.8)} />
      <Arrow from={[238, 464]} to={[324, 464]} width={8} grow={ramp(time, start + 2.6)} />
      <text x={470} y={408} fontSize={fitSize(w.rule, 27, 240)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 4.2)}>{w.rule}</text>
      <Node x={470} y={464} width={262} height={84} size={44} text={`${EACH} × x`} fill={color.counter} ink="#fff" opacity={0.2 + 0.8 * ramp(time, start + 4.2)} />
      <Arrow from={[614, 464]} to={[700, 464]} width={8} grow={ramp(time, start + 3)} />
      <text x={810} y={408} fontSize={fitSize(w.out, 27, 200)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 3.2)}>{w.out}</text>
      <Node x={810} y={464} width={180} height={84} size={50} text={formatNumber(dough(ASKED), lang)} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 3.2)} />
    </g>
  )
}

/** The same machine with letters: x goes in, f is the rule, y comes out. */
function Letters({ time }: Part) {
  const start = at('write')
  const y = 326
  return (
    <g>
      <PlainWall tint="#f3cdb8" />
      <rect x={180} y={y} width={720} height={14} rx={5} fill={color.wood} />
      <path d={`M230 ${y + 14}V360M850 ${y + 14}V360`} stroke={color.woodDark} strokeWidth={14} strokeLinecap="round" />
      <g transform={`translate(540 ${y}) scale(1.22)`}>
        <RuleMachine x={0} y={0} time={time} rule={[{ text: 'f' }]} busy={time > start + 2.4 && time < start + 4.6 ? 1 : 0} />
      </g>
      <ValueCard x={284} y={86} text="x" size={54} opacity={ramp(time, start + 1.8)} />
      <Arrow from={[330, 86]} to={[380, 86]} width={8} grow={ramp(time, start + 2.1)} />
      <ValueCard x={816} y={278} text="y" size={54} tone="#9fdcb4" opacity={ramp(time, start + 4.4)} />
      <Person x={104} y={362} look={OWNER} time={time} arms="point" mood={0.8} />
    </g>
  )
}

function Written({ time, lang }: Part) {
  const start = at('write')
  return (
    <g>
      <rect x={40} y={390} width={340} height={124} rx={16} fill={color.ink} />
      <Formula x={210} y={474} size={64} pieces={[{ text: 'y', tone: '#9fdcb4' }, { text: ' = f(', tone: '#fff' }, { text: 'x', tone: '#ffd66b' }, { text: ')', tone: '#fff' }]} />
      <Formula x={440} y={440} size={40} anchor="start" pieces={[{ text: 'f(' }, { text: 'x', tone: '#a86c00' }, { text: `) = ${EACH} × ` }, { text: 'x', tone: '#a86c00' }]} opacity={ramp(time, start + 2.6)} />
      <Formula x={440} y={506} size={40} anchor="start" pieces={[{ text: 'f(' }, { text: `${ASKED}`, tone: '#a86c00' }, { text: ') = ' }, { text: formatNumber(dough(ASKED), lang), tone: color.leaf }]} opacity={ramp(time, start + 4.2)} />
    </g>
  )
}

/** The first time the machine works. The second time the answer is already on the shelf. */
function Cache({ time, lang }: Part) {
  const start = at('use1')
  const x = 420
  const drop = ramp(time, start + 0.3, 0.7)
  const out = ramp(time, start + 2.6, 0.9)
  const busy = time > start + 1 && time < start + 2.7 ? 1 : 0
  const ask = ramp(time, start + 4.4, 0.8)
  const back = ramp(time, start + 5.3, 0.7)
  const answer = formatNumber(dough(ASKED), lang)
  return (
    <Workroom time={time} person={96} arms="point" desk={[180, 764]}>
      {drop < 1 && <ValueCard x={mix(200, x - 78, clamp(drop * 1.6))} y={mix(52, 100, clamp(drop * 2.5 - 1.5))} text={`${ASKED}`} />}
      <RuleMachine x={x} y={DESK_Y} time={time} rule={[{ text: 'f(x)' }]} busy={busy} />
      <rect x={640} y={146} width={280} height={160} rx={9} fill={color.woodDark} />
      <rect x={652} y={158} width={256} height={94} rx={5} fill="#4a2f1a" />
      <text x={780} y={289} fontSize={29} fontWeight={750} textAnchor="middle" fill="#fff">Cache</text>
      <g opacity={ramp(time, start + 3.2)}>
        <ValueCard x={696} y={206} text={`${ASKED}`} size={32} />
        <path d="M730 206H752" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      </g>
      <ValueCard x={mix(560, 824, out)} y={mix(264, 206, out)} text={answer} size={31} tone="#9fdcb4" opacity={clamp(out * 3)} />
      <ValueCard x={mix(620, 696, ask)} y={mix(48, 108, ask)} text={`${ASKED}`} size={32} opacity={clamp(ask * 3)} />
      <ValueCard x={mix(824, 860, back)} y={mix(206, 82, back)} text={answer} size={32} tone="#9fdcb4" opacity={clamp(back * 3)} />
      <Mark x={932} y={50} r={18} ok opacity={ramp(time, start + 6)} />
    </Workroom>
  )
}

/** The way through the machine is long, the way through the cache is short. */
function Saved({ time, w, lang }: Part) {
  const start = at('use1')
  const rows = [{ name: w.first, via: 'f(x)', from: start + 0.4, length: 420, seconds: 2.4 }, { name: w.second, via: 'Cache', from: start + 4.6, length: 110, seconds: 0.6 }]
  return (
    <g>
      {rows.map(({ name, via, from, length, seconds }, i) => {
        const y = 416 + i * 74
        const t = clamp((time - from) / seconds)
        return (
          <g key={name} opacity={0.2 + 0.8 * ramp(time, from)}>
            <text x={28} y={y + 9} fontSize={fitSize(name, 26, 170)} fontWeight={650} fill={color.ink}>{name}</text>
            <Node x={250} y={y} width={66} height={50} size={32} text={`${ASKED}`} fill={color.cheese} stroke="#d9930d" />
            <rect x={300} y={y - 21} width={length * t} height={42} rx={8} fill={i ? color.leaf : '#e8775f'} />
            <text x={312} y={y + 10} fontSize={26} fontWeight={700} fill="#fff" opacity={t > 0.8 ? 1 : 0}>{via}</text>
            <Node x={300 + length + 84} y={y} width={136} height={50} size={32} text={formatNumber(dough(ASKED), lang)} fill="#d5efdf" stroke={color.leaf} opacity={t >= 1 ? 1 : 0} />
          </g>
        )
      })}
    </g>
  )
}

const broken = (time: number) => time >= at('use2') + 4.2
/** A test on the screen. First green, then someone changes the rule. */
function Test({ time, w, lang }: Part) {
  const bad = broken(time)
  const got = bad ? 300 * ASKED : dough(ASKED)
  const start = at('use2')
  const seen = bad ? ramp(time, start + 5) : ramp(time, start + 2.4)
  return (
    <Workroom time={time} person={104} arms="point" mood={bad ? -0.3 : 0.8} desk={[190, 752]}>
      <RuleMachine x={350} y={DESK_Y} time={time} rule={[{ text: bad ? '300' : `${EACH}`, tone: bad ? color.sauce : undefined }, { text: ' × x' }]} busy={(time > start + 1 && time < start + 2.2) || (time > start + 4.2 && time < start + 5) ? 1 : 0} />
      <Monitor x={736} y={DESK_Y} width={374} height={214}>
        <rect width={374} height={46} fill={seen > 0.5 ? (bad ? color.sauce : color.leaf) : '#5d7378'} />
        <text x={18} y={32} fontSize={26} fontWeight={700} fill="#fff">{w.test}</text>
        {[[w.in, `${ASKED}`], [w.want, formatNumber(dough(ASKED), lang)], [w.got, seen > 0.3 ? formatNumber(got, lang) : '…']].map(([name, value], i) => (
          <g key={i}>
            <text x={18} y={90 + i * 48} fontSize={fitSize(`${name}`, 26, 150)} fontWeight={650} fill={color.ink}>{name}</text>
            <text x={286} y={92 + i * 48} fontSize={32} fontWeight={750} textAnchor="end" fill={i === 2 && seen > 0.3 ? (bad ? color.sauce : color.leaf) : color.ink}>{value}</text>
          </g>
        ))}
        <Mark x={332} y={176} r={26} ok={!bad} opacity={seen} />
      </Monitor>
    </Workroom>
  )
}

function Expected({ time, w, lang }: Part) {
  const start = at('use2')
  const rows = [[dough(ASKED), start + 2.4], [300 * ASKED, start + 5]] as const
  return (
    <g>
      <text x={216} y={398} fontSize={fitSize(w.want, 24, 200)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.want}</text>
      <text x={540} y={398} fontSize={fitSize(w.got, 24, 200)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.got}</text>
      {rows.map(([got, from], i) => {
        const y = 434 + i * 64
        const ok = got === dough(ASKED)
        return (
          <g key={i}>
            <Node x={216} y={y} width={180} height={52} size={36} text={formatNumber(dough(ASKED), lang)} fill={color.track} opacity={i ? ramp(time, start + 4.2) : ramp(time, start + 0.6)} />
            <g opacity={ramp(time, from)}>
              <text x={378} y={y + 14} fontSize={40} fontWeight={750} textAnchor="middle" fill={ok ? color.leaf : color.sauce}>{ok ? '=' : '≠'}</text>
              <Node x={540} y={y} width={180} height={52} size={36} text={formatNumber(got, lang)} fill={ok ? '#d5efdf' : '#fbe3df'} stroke={ok ? color.leaf : color.sauce} />
              <Mark x={712} y={y} r={24} ok={ok} />
            </g>
          </g>
        )
      })}
    </g>
  )
}

const dotAt = (time: number) => clamp((time - at('use3') - 1.2) / 4.6) * DOTS * DOTS
/** The photo on the left, the same photo after the filter on the right, dot by dot. */
function Filter({ time, w }: Part) {
  const now = Math.floor(dotAt(time))
  const size = 10
  const [c, r] = [Math.min(now, DOTS * DOTS - 1) % DOTS, Math.floor(Math.min(now, DOTS * DOTS - 1) / DOTS)]
  return (
    <Workroom time={time} person={104} arms="point" desk={[190, 752]}>
      <Monitor x={560} y={DESK_Y} width={640} height={222}>
        <rect width={640} height={222} fill="#33474b" />
        <Pixels x={20} y={11} columns={DOTS} rows={DOTS} size={size} at={(x, y) => css(pizzaDot(x, y, DOTS))} />
        <Pixels x={420} y={11} columns={DOTS} rows={DOTS} size={size} at={(x, y) => (y * DOTS + x < now ? css(gray(pizzaDot(x, y, DOTS))) : '#46525a')} />
        <rect x={20 + c * size - 4} y={11 + r * size - 4} width={size + 8} height={size + 8} fill="none" stroke="#fff" strokeWidth={4} />
        <rect x={420 + c * size - 4} y={11 + r * size - 4} width={size + 8} height={size + 8} fill="none" stroke="#fff" strokeWidth={4} />
        <rect x={262} y={74} width={116} height={74} rx={12} fill={color.cheese} />
        <Formula x={320} y={124} size={40} pieces={[{ text: 'f(x)' }]} />
        <path d="M228 111H252M388 111H412" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        <text x={320} y={44} fontSize={fitSize(`${w.before} → ${w.after}`, 23, 184)} fontWeight={650} textAnchor="middle" fill="#fff">{`\u200e${w.before} \u200e→\u200e ${w.after}`}</text>
      </Monitor>
    </Workroom>
  )
}

function OneDot({ time }: { time: number }) {
  // A dot in every row, so that one can read it: the color changes a few times only.
  const step = Math.min(4, Math.floor(dotAt(time) / 80))
  const tone = pizzaDot([10, 6, 10, 14, 10][step]!, [0, 4, 10, 12, 18][step]!, DOTS)
  const next = gray(tone)
  const card = (x: number, rgb: Rgb): ReactNode => (
    <g>
      <rect x={x} y={392} width={116} height={116} rx={12} fill={css(rgb)} stroke={color.ink} strokeWidth={4} />
      {rgb.map((v, i) => (
        <g key={i}>
          <rect x={x + 134} y={396 + i * 40} width={(v / 255) * 110} height={26} rx={4} fill={[color.sauce, color.leaf, '#3f66ad'][i]} />
          <text x={x + 298} y={418 + i * 40} fontSize={27} fontWeight={750} textAnchor="end" fill={color.ink}>{v}</text>
        </g>
      ))}
    </g>
  )
  return (
    <g>
      {card(40, tone)}
      <Arrow from={[366, 450]} to={[418, 450]} width={7} />
      <Node x={480} y={450} width={106} height={80} size={42} text="f(x)" fill={color.cheese} stroke="#d9930d" />
      <Arrow from={[542, 450]} to={[594, 450]} width={7} />
      {card(616, next)}
    </g>
  )
}

const HOURS = [9, 15] as const
const hourOf = (time: number) => (time < at('clock') + 3 ? 0 : 1)
/** This machine has a clock in it. The same name goes in, but the greeting changes. */
function Greeting({ time, w }: Part) {
  const start = at('clock')
  const turn = hourOf(time)
  const from = start + (turn ? 3 : 0.2)
  const drop = ramp(time, from + 0.2, 0.7)
  const said = ramp(time, from + 1.5)
  return (
    <Workroom time={time} person={104} arms="point" mood={turn ? 0 : 0.7} desk={[190, 752]}>
      {drop < 1 && <ValueCard x={mix(220, 382, clamp(drop * 1.6))} y={mix(48, 100, clamp(drop * 2.5 - 1.5))} text={NAME} size={30} />}
      <RuleMachine x={460} y={DESK_Y} time={time} tone="#8a5aa8" rule={[{ text: 'f(x)' }]} busy={time > from + 0.8 && time < from + 1.5 ? 1 : 0} />
      <circle cx={534} cy={96} r={57} fill="#8a5aa8" />
      <WallClock x={534} y={96} hour={HOURS[turn]} minute={0} r={48} />
      <g opacity={said}>
        <rect x={646} y={132} width={290} height={92} rx={16} fill="#fff" stroke={turn ? '#8a5aa8' : '#d9930d'} strokeWidth={5} />
        <path d="M660 214L622 250L700 222Z" fill="#fff" />
        <text x={791} y={188} fontSize={fitSize(greeting(NAME, HOURS[turn], w), 30, 264)} fontWeight={700} textAnchor="middle" fill={color.ink}>{greeting(NAME, HOURS[turn], w)}</text>
      </g>
    </Workroom>
  )
}

function Pure({ time, w, lang }: Part) {
  const start = at('clock')
  return (
    <g>
      {HOURS.map((hour, i) => {
        const y = 406 + i * 46
        return (
          <g key={hour} opacity={ramp(time, start + (i ? 4.5 : 1.7))}>
            <text x={92} y={y + 10} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{hour}:00</text>
            <Node x={210} y={y} width={92} height={40} size={28} text={NAME} fill={color.cheese} />
            <Arrow from={[268, y]} to={[320, y]} width={5} />
            <Node x={490} y={y} width={310} height={40} size={27} text={greeting(NAME, hour, w)} fill="#ebe0f3" stroke="#8a5aa8" />
          </g>
        )
      })}
      <g opacity={ramp(time, start + 5)}>
        <text x={690} y={440} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.sauce}>≠</text>
        <Mark x={744} y={428} r={20} ok={false} />
      </g>
      <g opacity={ramp(time, start + 6.2)}>
        <rect x={28} y={478} width={904} height={54} rx={12} fill="#e2f4e8" />
        <text x={92} y={516} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.leaf}>pure</text>
        <Node x={210} y={505} width={92} height={40} size={28} text={`${ASKED}`} fill={color.cheese} />
        <Arrow from={[268, 505]} to={[320, 505]} width={5} />
        <Node x={490} y={505} width={310} height={40} size={28} text={formatNumber(dough(ASKED), lang)} fill="#fff" stroke={color.leaf} />
        <Mark x={744} y={505} r={20} ok />
      </g>
    </g>
  )
}

function Again({ time, lang }: Part) {
  return (
    <g>
      {RECAP.map((n, i) => {
        const x = 24 + i * 312
        const start = at('recap') + i * 1.5
        return (
          <g key={i} opacity={ramp(time, start, 0.4)}>
            <rect x={x} y={400} width={290} height={104} rx={14} fill="#e2f4e8" stroke={color.leaf} strokeWidth={4} />
            <text x={x + 52} y={468} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink}>{n}</text>
            <Arrow from={[x + 86, 452]} to={[x + 130, 452]} width={7} />
            <text x={x + 212} y={467} fontSize={43} fontWeight={750} textAnchor="middle" fill={color.leaf}>{formatNumber(dough(n), lang)}</text>
          </g>
        )
      })}
    </g>
  )
}
