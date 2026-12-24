import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { type ChartArea, ChartDot, chartX, chartY, Easel } from '../../../shop/Charts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { Chip, ComboPizza, Curve, Formula, ServerBox, Wire, Workroom } from '../../../shop/NumberParts'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Crowd } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import { Storefront } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

/** What really happens, and what the owner thinks. */
const doubled = (day: number) => 2 ** day
const added = (day: number) => 1 + 2 * day
const TOWN = 5000
const inTown = (day: number) => Math.min(TOWN, doubled(day))
const LAST = 10
const WAITS = [1, 2, 4, 8] as const
const GUESS = '#3f66ad'

export function Scene({ time, lang }: SceneProps) {
  const part = { time, lang, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('guess') ? <Opening {...part} />
        : time < at('double') ? <Growth {...part} kind="guess" />
        : time < at('ten') || time >= at('recap') ? <Friends time={time} />
        : time < at('twenty') ? <Crowds {...part} />
        : time < at('name') ? <Growth {...part} kind="twenty" />
        : time < at('write') ? <Growth {...part} kind="both" />
        : time < at('use1') ? <TenTimes {...part} />
        : time < at('use2') ? <Video {...part} />
        : time < at('use3') ? <Patience {...part} />
        : time < at('full') ? <Switches {...part} />
        : <Growth {...part} kind="town" />}
      <Plate x={146} y={42} size={24} text="Exponential growth" opacity={show('name', 'use1') + show('recap')} />
      <Board>
        {time < at('guess') ? <TenDays {...part} />
          : time < at('double') ? <Chain time={time} start={at('guess')} plus lang={lang} />
          : time < at('ten') ? <Chain time={time} start={at('double') + 0.8} pace={1.1} count={6} lang={lang} />
          : time < at('twenty') ? <Compare {...part} />
          : time < at('name') ? <BigSteps {...part} />
          : time < at('write') ? <PlusTimes {...part} />
          : time < at('use1') ? <Power {...part} />
          : time < at('use2') ? <Capacity {...part} />
          : time < at('use3') ? <Waits {...part} />
          : time < at('full') ? <Cases {...part} />
          : time < at('recap') ? <LastDays {...part} />
          : <Chain time={time} start={at('recap')} pace={0.4} lang={lang} />}
      </Board>
      <Cut time={time} at={[at('guess'), at('double'), at('ten'), at('twenty'), at('write'), at('use1'), at('use2'), at('use3'), at('full'), at('recap')]} />
    </>
  )
}

function Opening({ time, w }: Part) {
  return (
    <Storefront>
      <ComboPizza x={476} y={196} r={64} cheese mushroom={false} olive />
      <ComboPizza x={640} y={196} r={64} cheese mushroom olive={false} />
      <Person x={812} y={300} look={OWNER} time={time} mood={0.8} arms="wave" scale={0.86} />
      <Person x={150} y={362} look={2} time={time} mood={1} arms="point" />
      <Bubble x={152} y={184} shift={0} size={26} text={w.knows} opacity={ramp(time, 0.8)} />
    </Storefront>
  )
}

function TenDays({ time, w }: Part) {
  const x = (d: number) => 66 + d * 82
  const now = clamp((time - at('open') - 3.4) / 2.4) * LAST
  return (
    <g>
      <text x={28} y={404} fontSize={fitSize(w.day, 26, 200)} fontWeight={650} fill={color.inkSoft}>{w.day}</text>
      <path d={`M${x(0)} 446H${x(LAST)}`} stroke={color.track} strokeWidth={12} strokeLinecap="round" />
      <path d={`M${x(0)} 446H${x(now)}`} stroke={color.counter} strokeWidth={12} strokeLinecap="round" />
      {Array.from({ length: LAST + 1 }, (_, d) => (
        <g key={d}>
          <circle cx={x(d)} cy={446} r={13} fill={now >= d ? color.counter : '#c9d7d2'} />
          <text x={x(d)} y={492} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{d}</text>
        </g>
      ))}
      <text x={x(0)} y={528} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.leaf}>1</text>
      <text x={x(LAST)} y={426} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('open') + 5)}>?</text>
      <text x={x(LAST)} y={528} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('open') + 5)}>…</text>
    </g>
  )
}

/** A chain of numbers. Every arrow says what happens from day to day. */
function Chain({ time, start, plus = false, pace = 0.4, count = LAST + 1, lang }: { time: number; start: number; plus?: boolean; pace?: number; count?: number; lang: Lang }) {
  const f = plus ? added : doubled
  const step = (count > 8 ? 864 : 810) / (count - 1)
  const x = (d: number) => (960 - step * (count - 1)) / 2 + d * step
  const tone = plus ? GUESS : color.sauce
  const wide = Math.min(110, step - 9)
  return (
    <g>
      {Array.from({ length: count }, (_, d) => {
        const last = d === count - 1
        return (
          <g key={d} opacity={ramp(time, start + d * pace, 0.3)}>
            <rect x={x(d) - wide / 2} y={440} width={wide} height={56} rx={8} fill={last ? tone : color.track} />
            <text x={x(d)} y={479} fontSize={fitSize(formatNumber(f(d), lang), 34, wide - 6)} fontWeight={750} textAnchor="middle" fill={last ? '#fff' : color.ink}>{formatNumber(f(d), lang)}</text>
            <text x={x(d)} y={524} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{d}</text>
            {d > 0 && (
              <g>
                <path d={`M${x(d - 1) + 8} 432Q${x(d - 0.5)} 408 ${x(d) - 6} 430M${x(d) - 19} 425L${x(d) - 6} 431L${x(d) - 10} 417`} stroke={tone} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <text x={x(d - 0.5)} y={405} fontSize={27} fontWeight={750} textAnchor="middle" fill={tone}>{plus ? '+2' : '×2'}</text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The curves on the easel. The numbers of the axes fit what is on them. */
function Growth({ time, w, lang, kind }: Part & { kind: 'guess' | 'twenty' | 'both' | 'town' }) {
  const f = (n: number) => formatNumber(n, lang)
  const maxX = kind === 'twenty' ? 20 : kind === 'town' ? 15 : LAST
  const maxY = kind === 'guess' ? 25 : kind === 'twenty' ? doubled(20) : kind === 'town' ? 6000 : 1100
  const area: ChartArea = { x: 116, y: 40, width: 462, height: 214, maxX, maxY }
  const yTicks = kind === 'guess' ? [10, 20] : kind === 'twenty' ? [250_000, 500_000, 750_000, 1_000_000] : kind === 'town' ? [1000, 3000, 5000] : [250, 500, 750, 1000]
  const start = at(kind === 'guess' ? 'guess' : kind === 'twenty' ? 'twenty' : kind === 'both' ? 'name' : 'full')
  const go = clamp((time - start - 0.8) / (kind === 'guess' ? 3.6 : 4)) * maxX
  const curve = kind === 'town' ? inTown : doubled
  const shown = Math.floor(go + 0.001)
  return (
    <g>
      <PlainWall tint={kind === 'town' ? '#cfe0d2' : '#e6cfe0'} />
      <Easel x={312} width={622}>
        {yTicks.map((tick) => (
          <g key={tick}>
            <path d={`M${area.x} ${chartY(area, tick)}H${area.x + area.width}`} stroke="#e3ebe8" strokeWidth={2} />
            <text x={area.x - 10} y={chartY(area, tick) + 8} fontSize={fitSize(f(tick), 22, 100)} textAnchor="end" fill={color.inkSoft}>{f(tick)}</text>
          </g>
        ))}
        {[0, maxX / 2, maxX].map((tick) => Number.isInteger(tick) && <text key={tick} x={chartX(area, tick)} y={280} fontSize={22} textAnchor="middle" fill={color.inkSoft}>{tick}</text>)}
        {kind === 'town' && <text x={chartX(area, 13)} y={280} fontSize={24} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={go >= 13 ? 1 : 0}>13</text>}
        <text x={area.x - 8} y={24} fontSize={22} fontWeight={700} fill={color.ink}>{w.people}</text>
        <text x={area.x + area.width * 0.25} y={300} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.days}</text>
        <path d={`M${area.x} 34V${area.y + area.height}H${area.x + area.width + 8}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {kind === 'town' && (
          <g>
            <path d={`M${area.x} ${chartY(area, TOWN)}H${area.x + area.width}`} stroke={color.leaf} strokeWidth={5} strokeDasharray="12 9" />
            <Chip x={area.x + 122} y={chartY(area, TOWN) + 32} size={23} text={fill(w.town, { n: f(TOWN) })} fill="#d5efdf" />
          </g>
        )}
        {kind !== 'twenty' && kind !== 'town' && <Curve area={area} f={added} to={go} stroke={GUESS} width={7} />}
        {kind !== 'guess' && <Curve area={area} f={curve} to={go} stroke={color.sauce} width={7} />}
        {kind === 'guess' && Array.from({ length: shown + 1 }, (_, d) => <ChartDot key={d} area={area} at={[d, added(d)]} fill={GUESS} />)}
        {kind === 'guess' && <Chip x={area.x + area.width - 24} y={chartY(area, added(LAST)) - 28} size={27} text={`${added(LAST)}`} fill="#dbe5f7" opacity={ramp(time, start + 4.4)} />}
        {kind !== 'guess' && <ChartDot area={area} at={[go, curve(go)]} r={11} opacity={go > 0 ? 1 : 0} />}
        {kind === 'twenty' && <Chip x={area.x + area.width - 150} y={48} size={25} text={f(doubled(20))} fill="#fbe3df" opacity={ramp(time, start + 5)} />}
        {kind === 'both' && (
          <g opacity={ramp(time, start + 3.6)}>
            <Chip x={area.x + 300} y={90} size={29} text="× 2" fill="#fbe3df" ink={color.sauce} />
            <Chip x={area.x + 210} y={chartY(area, 0) - 34} size={29} text="+ 2" fill="#dbe5f7" ink={GUESS} />
          </g>
        )}
        {kind === 'town' && <Chip x={area.x + area.width - 60} y={chartY(area, TOWN) - 26} size={22} text={w.flat} fill="#fff2c4" opacity={ramp(time, start + 5)} />}
      </Easel>
      <Person x={150} y={362} look={OWNER} time={time} arms="point" mood={kind === 'twenty' ? 1 : 0.7} />
      {kind === 'guess' && <Bubble x={152} y={150} size={25} text={w.plus} opacity={ramp(time, start + 0.4)} />}
    </g>
  )
}

/** Every day in one row. From every head go two lines down: the same guest, and a new friend. */
function Friends({ time }: { time: number }) {
  const recap = time >= at('recap')
  const base = recap ? at('recap') + 0.6 : at('double') + 1.4
  const pace = recap ? 1.1 : 1.3
  const spot = (day: number, i: number) => [186 + ((i + 0.5) / doubled(day)) * 760, 44 + day * 92] as const
  return (
    <g>
      <PlainWall tint="#e6cfe0" />
      {[0, 1, 2, 3].map((day) => {
        const seen = day ? ramp(time, base + (day - 1) * pace) : 1
        return (
          <g key={day} opacity={seen > 0 ? 1 : 0}>
            {day > 0 && Array.from({ length: doubled(day) }, (_, i) => {
              const [from, to] = [spot(day - 1, Math.floor(i / 2)), spot(day, i)]
              return <path key={i} d={`M${from[0]} ${from[1] + 30}L${mix(from[0], to[0], seen)} ${mix(from[1] + 30, to[1] - 30, seen)}`} stroke={i % 2 ? color.sauce : color.counter} strokeWidth={5} strokeLinecap="round" strokeDasharray={i % 2 ? undefined : '3 10'} />
            })}
            {Array.from({ length: doubled(day) }, (_, i) => {
              const [x, y] = spot(day, i)
              return <GuestHead key={i} x={x} y={y} look={origin(day, i)} r={29} opacity={day ? clamp(seen * 2 - 1) : 1} />
            })}
          </g>
        )
      })}
      {[0, 1, 2, 3].map((day) => <Chip key={day} x={76} y={44 + day * 92} size={31} text={`${doubled(day)}`} width={86} fill={color.cheese} opacity={recap && day === 0 ? 0 : day ? ramp(time, base + (day - 1) * pace + 0.4) : 1} />)}
    </g>
  )
}
/** Who stands at place i on a day: the old guest on the left, a new one on the right. */
function origin(day: number, i: number): number {
  if (day === 0) return 2
  if (i % 2 === 0) return origin(day - 1, i / 2)
  return [0, 1, 3, 4, 6][(day * 2 + i) % 5]!
}

/** 21 people and 1,024 people, one dot for each. */
function Crowds({ time, w, lang }: Part) {
  const start = at('ten')
  const day = Math.min(LAST, Math.floor(clamp((time - start - 0.2) / 2.2) * (LAST + 1)))
  return (
    <g>
      <PlainWall tint="#e6cfe0" />
      <Person x={104} y={362} look={OWNER} time={time} mood={1} arms={day >= LAST ? 'wave' : 'down'} />
      <rect x={196} y={40} width={210} height={290} rx={14} fill="#fffdf6" stroke={GUESS} strokeWidth={5} />
      <text x={301} y={76} fontSize={fitSize(w.guess, 27, 180)} fontWeight={700} textAnchor="middle" fill={GUESS}>{w.guess}</text>
      <Crowd x={259} y={162} count={added(LAST)} columns={7} step={14} />
      <text x={301} y={312} fontSize={44} fontWeight={750} textAnchor="middle" fill={GUESS}>{added(LAST)}</text>
      <rect x={430} y={16} width={508} height={314} rx={14} fill="#fffdf6" stroke={color.sauce} strokeWidth={5} />
      <text x={452} y={54} fontSize={fitSize(w.real, 27, 180)} fontWeight={700} fill={color.sauce}>{w.real}</text>
      <text x={916} y={58} fontSize={44} fontWeight={750} textAnchor="end" fill={color.sauce}>{formatNumber(doubled(day), lang)}</text>
      <Crowd x={456} y={84} count={doubled(day)} columns={50} step={9.4} />
    </g>
  )
}

function Compare({ time, w, lang }: Part) {
  const start = at('ten')
  const width = 640
  const real = doubled(LAST)
  return (
    <g>
      {[[w.guess, added(LAST), GUESS, 0.2], [w.real, real, color.sauce, 1.6]].map(([name, value, tone, from], i) => {
        const y = 418 + i * 70
        const t = ramp(time, start + Number(from), 1.4)
        const long = (Number(value) / real) * width
        return (
          <g key={i}>
            <text x={28} y={y + 10} fontSize={fitSize(`${name}`, 28, 130)} fontWeight={650} fill={color.ink}>{name}</text>
            <rect x={172} y={y - 24} width={long * t} height={48} rx={Math.min(8, long / 3)} fill={`${tone}`} />
            <text x={186 + long} y={y + 13} fontSize={38} fontWeight={750} fill={`${tone}`} opacity={t}>{formatNumber(Number(value), lang)}</text>
          </g>
        )
      })}
    </g>
  )
}

function BigSteps({ time, w, lang }: Part) {
  const days = [0, 5, 10, 15, 20]
  return (
    <g>
      {days.map((d, i) => {
        const x = [70, 214, 382, 580, 812][i]!
        const width = [92, 120, 160, 190, 240][i]!
        const last = d === 20
        return (
          <g key={d} opacity={ramp(time, at('twenty') + 0.3 + i * 0.9)}>
            <text x={x} y={408} fontSize={fitSize(`${w.day} ${d}`, 25, width)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.day} {d}</text>
            <Node x={x} y={454} width={width} height={68} size={42} text={formatNumber(doubled(d), lang)} fill={last ? color.sauce : color.track} ink={last ? '#fff' : color.ink} />
          </g>
        )
      })}
      <text x={812} y={522} fontSize={fitSize(w.million, 27, 260)} fontWeight={700} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('twenty') + 4.6)}>{w.million}</text>
    </g>
  )
}

/** Above we add the same, below we multiply by the same. */
function PlusTimes({ time, lang }: Part) {
  const x = (i: number) => 126 + i * 156
  return (
    <g>
      {([['+ 2', added, GUESS, 0.6], ['× 2', doubled, color.sauce, 3]] as const).map(([sign, f, tone, from], row) => {
        const y = 416 + row * 72
        return (
          <g key={sign}>
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i} opacity={ramp(time, at('name') + from + i * 0.4)}>
                <Node x={x(i)} y={y} width={78} height={52} size={34} text={formatNumber(f(i), lang)} fill={i === 5 ? tone : color.track} ink={i === 5 ? '#fff' : color.ink} />
                {i > 0 && <text x={x(i) - 78} y={y + 11} fontSize={29} fontWeight={750} textAnchor="middle" fill={tone}>{sign}</text>}
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

/** Ten cards that say ×2, and the number that grows under them. */
function TenTimes({ time, w, lang }: Part) {
  const start = at('write')
  const now = Math.min(LAST, Math.floor((time - start - 0.4) / 0.38))
  return (
    <g>
      <PlainWall tint="#e6cfe0" />
      <Person x={108} y={362} look={OWNER} time={time} arms="point" mood={0.8} />
      <rect x={214} y={78} width={724} height={250} rx={12} fill={color.woodDark} />
      <rect x={223} y={87} width={706} height={232} rx={7} fill="#24433b" />
      {Array.from({ length: LAST }, (_, i) => {
        const [x, y] = [298 + (i % 5) * 140, 128 + Math.floor(i / 5) * 66]
        const on = i < now
        return (
          <g key={i}>
            <rect x={x - 58} y={y - 27} width={116} height={54} rx={9} fill={on ? '#ffe27a' : '#3b5d54'} stroke={i === now - 1 ? '#fff' : 'none'} strokeWidth={4} />
            <text x={x} y={y + 12} fontSize={34} fontWeight={750} textAnchor="middle" fill={on ? color.ink : '#7fa297'}>× 2</text>
          </g>
        )
      })}
      <text x={580} y={294} fontSize={60} fontWeight={750} textAnchor="middle" fill={color.cheese}>{formatNumber(doubled(Math.max(0, now)), lang)}</text>
      <Chip x={580} y={48} size={27} text={w.count} opacity={ramp(time, start + 4.4)} />
    </g>
  )
}

function Power({ time, w, lang }: Part) {
  const start = at('write')
  return (
    <g>
      <rect x={60} y={386} width={250} height={136} rx={16} fill={color.ink} opacity={ramp(time, start + 2.6)} />
      <Formula x={184} y={486} size={86} pieces={[{ text: '2', tone: '#fff' }, { text: '10', up: true, tone: '#ffd66b' }]} opacity={ramp(time, start + 2.6)} />
      <g opacity={ramp(time, start + 4.4)}>
        <Arrow from={[340, 424]} to={[262, 424]} width={6} stroke="#a86c00" />
        <text x={354} y={434} fontSize={fitSize(`${w.count} × 2`, 29, 180)} fontWeight={700} fill="#8a5a00">{w.count} × 2</text>
      </g>
      <text x={560} y={478} fontSize={52} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 5.2)}>=</text>
      <Node x={750} y={460} width={290} height={104} size={70} text={formatNumber(doubled(LAST), lang)} fill={color.sauce} ink="#fff" opacity={ramp(time, start + 5.2)} />
    </g>
  )
}

const hourAt = (time: number) => clamp((time - at('use1') - 0.5) / 5.6) * 5
/** The film goes round, and the engineer puts up servers one step ahead: 1, 2, 4, 8. */
function Video({ time, w, lang }: Part) {
  const hour = hourAt(time)
  const servers = Math.min(8, doubled(Math.floor(hour * 0.8)))
  const views = Math.round(1000 * doubled(hour))
  return (
    <Workroom time={time} person={110} arms="point" desk={[200, 740]}>
      <Phone x={270} y={34} width={182} height={256}>
        <rect width={182} height={150} fill="#22312d" />
        <ComboPizza x={91} y={75} r={54} cheese mushroom={false} olive />
        <path d="M76 50V100L118 75Z" fill="#fff" stroke={color.ink} strokeWidth={3} strokeLinejoin="round" opacity={0.92} />
        <text x={14} y={184} fontSize={fitSize(w.views, 23, 150)} fontWeight={650} fill={color.inkSoft}>{w.views}</text>
        <text x={14} y={222} fontSize={35} fontWeight={750} fill={color.sauce}>{formatNumber(Math.round(views / 1000) * 1000, lang)}</text>
      </Phone>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const [x, y] = [560 + (i % 2) * 186, 30 + Math.floor(i / 2) * 70]
        return i < servers
          ? <ServerBox key={i} x={x} y={y} width={174} height={58} text={`${i + 1}`} time={time} busy={1} />
          : <rect key={i} x={x} y={y} width={174} height={58} rx={7} fill="none" stroke="#8aa0a4" strokeWidth={3} strokeDasharray="8 8" />
      })}
      <rect x={550} y={300} width={394} height={8} rx={3} fill="#5d7378" />
      <Wire d="M466 162H546" />
    </Workroom>
  )
}

/** The curve of the views, and the stairs of the servers just above it. */
function Capacity({ time, w }: Part) {
  const area: ChartArea = { x: 60, y: 384, width: 640, height: 136, maxX: 5, maxY: 36 }
  const hour = hourAt(time)
  // Each server can carry about 4.3 thousand views.
  const room = (h: number) => Math.min(8, doubled(Math.floor(h * 0.8))) * 4.4
  const stairs = Array.from({ length: 101 }, (_, i) => (i / 100) * hour).map((h) => `${chartX(area, h).toFixed(1)} ${chartY(area, room(h)).toFixed(1)}`).join('L')
  return (
    <g>
      <path d="M60 380V520H708" stroke={color.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${stairs}`} stroke={color.leaf} strokeWidth={7} strokeLinejoin="round" fill="none" />
      <Curve area={area} f={doubled} to={hour} stroke={color.sauce} width={7} />
      <path d="M738 420H782" stroke={color.leaf} strokeWidth={8} strokeLinecap="round" />
      <text x={796} y={429} fontSize={fitSize(w.servers, 26, 150)} fontWeight={700} fill={color.leaf}>{w.servers}</text>
      <path d="M738 478Q764 478 782 460" stroke={color.sauce} strokeWidth={8} strokeLinecap="round" fill="none" />
      <text x={796} y={482} fontSize={fitSize(w.views, 26, 150)} fontWeight={700} fill={color.sauce}>{w.views}</text>
    </g>
  )
}

/** The tries with their waits: 0, 1, 3, 7 and 15 seconds after the first. */
const TRIES = [0, ...WAITS].map((_, i) => WAITS.slice(0, i).reduce<number>((sum, s) => sum + s, 0))
const secondsAt = (time: number) => clamp((time - at('use2') - 0.6) / 5) * 15.6
/** A program asks, hears "busy", and waits longer each time. */
function Patience({ time, w }: Part) {
  const s = secondsAt(time)
  const tries = TRIES.filter((t) => s >= t).length
  const free = tries >= TRIES.length
  const since = s - TRIES[tries - 1]!
  const dot = clamp(since / 0.5)
  const wait = WAITS[Math.min(tries, WAITS.length) - 1]!
  return (
    <Workroom time={time} person={110} arms="down" desk={[200, 740]}>
      <Phone x={280} y={34} width={170} height={256}>
        <rect width={170} height={256} fill="#eef5f2" />
        <ComboPizza x={85} y={62} r={42} cheese mushroom olive />
        <circle cx={85} cy={172} r={48} fill="#fff" stroke={color.track} strokeWidth={9} />
        {!free && <path d={`M85 124A48 48 0 ${since / wait > 0.5 ? 1 : 0} 1 ${85 + Math.sin(Math.min(0.999, since / wait) * Math.PI * 2) * 48} ${172 - Math.cos(Math.min(0.999, since / wait) * Math.PI * 2) * 48}`} stroke={color.sauce} strokeWidth={9} fill="none" strokeLinecap="round" />}
        {free ? <Mark x={85} y={172} r={34} ok /> : <text x={85} y={188} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>{wait}</text>}
        <text x={85} y={246} fontSize={fitSize(free ? w.done : w.wait, 23, 150)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{free ? w.done : w.wait}</text>
      </Phone>
      <Wire d="M466 170H640" tone={free ? color.leaf : '#8aa0a4'} />
      <circle cx={mix(470, 632, dot)} cy={170} r={12} fill={free ? color.leaf : color.sauce} stroke="#fff" strokeWidth={3} />
      <rect x={640} y={84} width={270} height={222} rx={10} fill="#22312d" />
      {[0, 1].map((i) => <ServerBox key={i} x={656} y={100 + i * 72} width={238} height={60} time={time} busy={free ? 0 : 1} tone={free ? '#1d6f4f' : '#7d3a30'} />)}
      <Chip x={775} y={274} size={27} text={free ? w.done : w.busy} fill={free ? '#9fdcb4' : '#ffb9a8'} width={200} />
      <g transform="translate(910 84)"><Mark x={0} y={0} r={22} ok={free} /></g>
    </Workroom>
  )
}

function Waits({ time, w }: Part) {
  const s = secondsAt(time)
  const x = (seconds: number) => 44 + (seconds / 15) * 850
  return (
    <g>
      <path d={`M${x(0)} 462H${x(15)}`} stroke={color.track} strokeWidth={14} strokeLinecap="round" />
      {WAITS.map((wait, i) => {
        const [from, to] = [TRIES[i]!, TRIES[i + 1]!]
        const t = clamp((s - from) / wait)
        return (
          <g key={wait} opacity={s >= from ? 1 : 0}>
            <rect x={x(from)} y={424} width={(x(to) - x(from)) * t} height={76} rx={6} fill={['#fbe3df', '#fff2c4', '#dbe5f7', '#d5efdf'][i]} />
            <text x={(x(from) + x(to)) / 2} y={406} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>{fill(w.seconds, { n: wait })}</text>
          </g>
        )
      })}
      {TRIES.map((from, i) => <Mark key={i} x={x(from)} y={462} r={20} ok={i === TRIES.length - 1} opacity={s >= from ? 1 : 0} />)}
      {TRIES.map((from, i) => <text key={i} x={x(from)} y={526} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={s >= from ? 1 : 0}>{from}</text>)}
    </g>
  )
}

const flips = (time: number) => Math.floor(Math.max(0, time - at('use3')) * 5)
/** Ten switches in an app. Each one can be on or off. */
function Switches({ time, lang }: Part) {
  const n = (flips(time) * 37 + 5) % 1024
  const start = at('use3')
  const many = ramp(time, start + 4.6)
  return (
    <Workroom time={time} person={110} arms="point" mood={many > 0.5 ? -0.5 : 0.6} desk={[200, 740]}>
      <Phone x={280} y={26} width={270} height={264}>
        <rect width={270} height={264} fill="#eef5f2" />
        <rect width={270} height={30} fill={color.counter} />
        {Array.from({ length: 10 }, (_, i) => {
          const on = (n >> i) & 1
          const [x, y] = [26 + (i % 2) * 128, 54 + Math.floor(i / 2) * 43]
          return (
            <g key={i}>
              <text x={x} y={y + 9} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{i + 1}</text>
              <rect x={x + 22} y={y - 14} width={58} height={28} rx={14} fill={on ? color.leaf : '#9db2ac'} />
              <circle cx={x + (on ? 66 : 36)} cy={y} r={11} fill="#fff" />
            </g>
          )
        })}
      </Phone>
      <g transform="translate(760 0)">
        <rect x={-170} y={40} width={340} height={266} rx={14} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
        <Crowd x={-148} y={66} count={Math.round(clamp((time - start - 0.6) / 2.6) * doubled(10))} columns={43} step={7} tone={color.sauce} />
        <text y={284} fontSize={54} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, start + 3)}>{formatNumber(doubled(10), lang)}</text>
      </g>
    </Workroom>
  )
}

function Cases({ time, w, lang }: Part) {
  const start = at('use3')
  const row = (n: number, y: number, from: number) => (
    <g key={n} opacity={ramp(time, start + from)}>
      <Node x={300} y={y} width={110} height={42} size={32} text={`${n}`} fill={color.cheese} stroke="#d9930d" />
      <Arrow from={[372, y]} to={[452, y]} width={6} />
      <text x={924} y={y + 14} fontSize={n === 30 ? 45 : 38} fontWeight={750} textAnchor="end" fill={n === 30 ? color.sauce : color.ink}>{formatNumber(doubled(n), lang)}</text>
    </g>
  )
  return (
    <g>
      <text x={28} y={420} fontSize={fitSize(w.switches, 27, 200)} fontWeight={650} fill={color.inkSoft}>{w.switches}</text>
      <text x={28} y={520} fontSize={fitSize(w.cases, 27, 200)} fontWeight={650} fill={color.sauce}>→ {w.cases}</text>
      {row(10, 410, 0.4)}{row(20, 458, 3.8)}{row(30, 507, 4.6)}
    </g>
  )
}

function LastDays({ time, w, lang }: Part) {
  const start = at('full')
  return (
    <g>
      {[10, 11, 12, 13, 14, 15].map((d, i) => {
        const x = 90 + i * 156
        const flat = inTown(d) === TOWN
        return (
          <g key={d} opacity={ramp(time, start + 1 + i * 0.75)}>
            <text x={x} y={404} fontSize={fitSize(`${w.day} ${d}`, 25, 140)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.day} {d}</text>
            <Node x={x} y={448} width={138} height={62} size={38} text={formatNumber(inTown(d), lang)} fill={flat ? '#d5efdf' : color.track} stroke={flat ? color.leaf : 'none'} />
            {i > 0 && d !== 13 && <text x={x - 78} y={516} fontSize={28} fontWeight={750} textAnchor="middle" fill={d <= 12 ? color.sauce : color.inkSoft}>{d <= 12 ? '× 2' : '+ 0'}</text>}
          </g>
        )
      })}
    </g>
  )
}
