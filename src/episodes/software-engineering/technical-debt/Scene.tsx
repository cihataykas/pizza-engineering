import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CleanPlate, DirtyPile, Sink } from '../../../shop/Dishes'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, minutes } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { COOKING, extraMinutes, ordersPerHour, pileAfter, RUSH } from './pile'
import { script } from './script'

const { at } = script
const words = {
  en: { days: 'Monday,Tuesday,Wednesday,Thursday', short: 'Mon,Tue,Wed,Thu', rate: 'orders / hour', with: 'We wash up', without: 'We skip it', clean: 'Clean', cook: 'cooking', interest: 'interest', usual: 'usual', tonight: 'Tonight', after: 'The days after', copied: 'Copied code', tests: 'No tests', quick: 'Quick fix', orders: 'orders an hour', sink: 'one sink of dishes', dishes: 'Dishes', speed: 'Orders / hour', list: 'To pay back', one: 'Menu price', two: 'Missing tests', app: 'pizza-app' },
  tr: { days: 'Pazartesi,Salı,Çarşamba,Perşembe', short: 'Pzt,Sal,Çar,Per', rate: 'sipariş / saat', with: 'Yıkarsak', without: 'Ertelersek', clean: 'Temiz', cook: 'pişirme', interest: 'faiz', usual: 'normal', tonight: 'Bu akşam', after: 'Sonraki günler', copied: 'Kopya kod', tests: 'Test yok', quick: 'Geçici çözüm', orders: 'sipariş, her saat', sink: 'bir lavabo bulaşık', dishes: 'Bulaşık', speed: 'Sipariş / saat', list: 'Ödenecekler', one: 'Menü fiyatı', two: 'Eksik testler', app: 'pizza-app' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const TOP = COUNTER_Y - 7
const GUEST = 772
const MAKE = 540
const RED = color.sauce
const BLUE = '#2f6f94'
const USUAL = ordersPerHour(0)

const FULL = pileAfter(3)
const jump = 0.001
/** Plates in the sink. It only jumps where a cut hides it. */
const pileFrames = [
  [0, 2], [at('win') + 6, pileAfter(1)],
  [at('grow') + 0.6, pileAfter(1)], [at('grow') + 3.2, pileAfter(2)], [at('grow') + 4, pileAfter(2)], [at('grow') + 6.6, FULL],
  [at('fair') - jump, FULL], [at('fair'), 2], [at('fair') + 6, pileAfter(1)],
  [at('pay') + 1.6, pileAfter(1)], [at('pay') + 6, 0],
  [at('hidden') - jump, 0], [at('hidden'), FULL], [at('recap') - jump, FULL], [at('recap'), 0],
] as const
const pileAt = (time: number) => follow(pileFrames, time)

const evening = (time: number) => time < at('morning') || (time >= at('fair') && time < at('pay'))
/** Monday is 0. */
const dayAt = (time: number) =>
  evening(time) ? 0 : time < at('grow') + 2 || (time >= at('pay') && time < at('hidden')) || time >= at('recap') ? 1 : time < at('grow') + 5.4 ? 2 : 3
const rateAt = (time: number) => {
  if (evening(time)) return time < at('open') + 3 ? USUAL : RUSH
  if (time >= at('pay') && time < at('hidden')) return ordersPerHour(pileAt(time))
  return time >= at('recap') ? USUAL : ordersPerHour(pileAfter(dayAt(time)))
}

/** Orders finished since the start of the film: the speed, added up. */
const STEP = 0.1
const finished = [0]
for (let i = 1; i * STEP <= script.duration + 1; i++) finished.push(finished[i - 1]! + (rateAt(i * STEP) / USUAL) * 0.42 * STEP)
const finishedAt = (time: number) => {
  const i = clamp(time / STEP, 0, finished.length - 2)
  const low = Math.floor(i)
  return mix(finished[low]!, finished[low + 1]!, i - low)
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const pile = pileAt(time)
  const rate = rateAt(time)
  const night = evening(time)
  const order = finishedAt(time)
  const step = order % 1
  const extra = night || time >= at('recap') ? 0 : extraMinutes(pile)
  const lost = extra / (COOKING + extra)
  const paying = time >= at('pay') && time < at('hidden')
  const cleaning = paying ? ramp(time, at('pay') + 0.8) * (1 - ramp(time, at('pay') + 6.3)) : 0
  const washing = Math.max(cleaning, lost > 0 && !paying ? Math.sin(clamp(step / lost) * Math.PI) ** 0.5 : 0)
  const made = clamp((step - lost) / (0.75 - lost * 0.75))
  const fly = ease(clamp((step - (lost + (1 - lost) * 0.78)) / ((1 - lost) * 0.22)))
  const slow = rate <= 12
  const mood = slow ? -0.8 : rate < USUAL - 2 ? -0.2 : 0.9
  const number = Math.floor(order)

  return (
    <>
      <PlainWall />
      <Outside night={night} />
      <Cook x={mix(440, 350, washing)} time={time} pose={washing > 0.4 || (made > 0 && made < 1) ? 'making' : 'standing'} mood={mood} look={washing > 0.3 ? -0.9 : 0.6} />
      <Cook x={610} time={time} pose={made > 0 && made < 1 ? 'making' : 'standing'} mood={mood} look={washing > 0.3 && !paying ? -0.8 : 0} seed={3} scarf={BLUE} skin="#a8714b" />
      <Bench x={330} width={362} />
      <Sink x={20} width={306} time={time} water={washing}>
        <DirtyPile x={58} y={TOP + 2} count={pile} gap={54} />
      </Sink>
      {(made > 0 || lost === 0) && (
        <g>
          {fly > 0 && <CleanPlate x={mix(MAKE, GUEST, fly)} y={mix(TOP - 5, 306, fly) - Math.sin(fly * Math.PI) * 40} size={42} />}
          <Pizza x={mix(MAKE - 16, GUEST, fly)} y={mix(TOP - 12, 302, fly) - Math.sin(fly * Math.PI) * 40} size={mix(42, 36, fly)} order={number} made={made} baked={fly > 0 ? 1 : clamp(made * 4 - 3.2)} />
        </g>
      )}
      {[2, 1, 0].map((i) => (
        <Person key={i} x={GUEST + i * 66} y={364 - i * 4} look={[4, 5, 6][i]!} time={time} mood={slow ? -0.8 : rate < USUAL - 2 ? 0 : 0.9} arms={i === 0 && fly > 0.6 ? 'hold' : 'down'} facing={-0.8} scale={0.96} />
      ))}
      {fly > 0.6 && <Pizza x={mix(MAKE - 16, GUEST, fly)} y={mix(TOP - 12, 302, fly) - Math.sin(fly * Math.PI) * 40} size={36} order={number} baked={1} />}
      <Score day={w.days.split(',')[dayAt(time)]!} rate={rate} unit={w.rate} />
      <Plate x={500} y={44} size={33} text="Technical debt" opacity={show('name', 'program') + show('recap')} />

      <Board>
        {time < at('morning') ? <Tonight time={time} w={w} />
          : time < at('slow') ? <Minutes time={time} w={w} unit={minutes[lang]} />
          : time < at('name') ? <Days time={time} w={w} />
          : time < at('interest') || time >= at('recap') ? <Deal time={time} w={w} />
          : time < at('program') ? <Minutes time={time} w={w} unit={minutes[lang]} named />
          : time < at('fair') ? <InProgram time={time} w={w} />
          : time < at('pay') ? <Fair time={time} w={w} />
          : time < at('hidden') ? <Meters pile={pile} rate={rate} w={w} />
          : <Hidden time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('morning'), at('fair'), at('pay'), at('hidden'), at('recap')]} />
    </>
  )
}

function Outside({ night }: { night: boolean }) {
  return (
    <g transform="translate(76 16)">
      <rect x={-8} y={-8} width={196} height={124} rx={5} fill={color.wood} />
      <rect width={180} height={108} fill={night ? 'url(#night)' : 'url(#day)'} />
      {night ? <path d="M146 18a16 16 0 1 0 12 24a13 13 0 0 1-12-24Z" fill="#ffeec2" /> : <circle cx={146} cy={30} r={16} fill="#fff3c4" />}
      <path d="M0 108V74H24V58H50V80H78V50H104V72H130V62H156V84H180V108Z" fill={night ? '#1a2740' : '#a9ccd3'} />
      <path d="M90 0V108M0 54H180" stroke={color.wood} strokeWidth={5} />
      <rect x={-14} y={112} width={208} height={9} rx={3} fill={color.woodDark} />
    </g>
  )
}

/** The sign over the guests. */
function Score({ day, rate, unit }: { day: string; rate: number; unit: string }) {
  const tone = rate > USUAL ? '#8fe0a8' : rate >= USUAL ? '#fff' : rate > 12 ? color.cheese : '#ff9d8a'
  return (
    <g transform="translate(846 16)">
      <rect x={-92} y={3} width={190} height={122} rx={9} fill="#0d231e" opacity={0.2} />
      <rect x={-95} width={190} height={122} rx={9} fill={color.ink} />
      <text y={29} fontSize={22} fontWeight={650} textAnchor="middle" fill="#cfe4de">{day}</text>
      <text y={79} fontSize={50} fontWeight={800} textAnchor="middle" fill={tone}>{rate}</text>
      <text y={108} fontSize={21} fontWeight={600} textAnchor="middle" fill="#cfe4de">{unit}</text>
    </g>
  )
}

function Tonight({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {[{ name: w.with, value: USUAL, start: 0.2, tone: color.muted }, { name: w.without, value: RUSH, start: 3, tone: color.leaf }].map(({ name, value, start, tone }, i) => {
        const y = 418 + i * 72
        const grow = ramp(time, start, 1)
        return (
          <g key={name}>
            <RowLabel y={y + 9}>{name}</RowLabel>
            <rect x={200} y={y - 25} width={600} height={50} rx={7} fill={color.track} />
            <rect x={200} y={y - 25} width={value * 25 * grow} height={50} rx={7} fill={tone} />
            <text x={820} y={y + 12} fontSize={34} fontWeight={800} fill={i ? color.leaf : color.ink} opacity={grow}>{value}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Minutes for one order. The red part is only there because of the pile. */
function Minutes({ time, w, unit, named = false }: { time: number; w: Words; unit: string; named?: boolean }) {
  const short = w.short.split(',')
  const starts = [at('morning') - 1, at('morning') + 2.4, at('grow') + 2, at('grow') + 5.4]
  return (
    <g>
      {starts.map((start, day) => {
        const y = 394 + day * 38
        const extra = extraMinutes(pileAfter(day))
        const shown = ramp(time, start)
        return (
          <g key={day}>
            <text x={28} y={y + 8} fontSize={24} fontWeight={650} fill={color.ink}>{day ? short[day] : w.clean}</text>
            <g opacity={shown}>
              <rect x={150} y={y - 15} width={COOKING * 100 - 3} height={30} rx={5} fill={color.leaf} />
              {day === 0 && <text x={300} y={y + 7} fontSize={21} fontWeight={650} textAnchor="middle" fill="#fff">{w.cook}</text>}
              {extra > 0 && <rect x={150 + COOKING * 100} y={y - 15} width={extra * 100 * shown} height={30} rx={5} fill={RED} />}
              {named && extra > 0 && <text x={150 + COOKING * 100 + extra * 50} y={y + 7} fontSize={21} fontWeight={700} textAnchor="middle" fill="#fff" opacity={ramp(time, at('interest') + 0.8 + day * 0.7)}>{w.interest}</text>}
              <text x={168 + (COOKING + extra) * 100} y={y + 9} fontSize={25} fontWeight={750} fill={extra ? RED : color.ink}>{COOKING + extra} {unit}</text>
            </g>
          </g>
        )
      })}
    </g>
  )
}

function Days({ time, w }: { time: number; w: Words }) {
  const line = 506 - USUAL * 4
  return (
    <g>
      {w.short.split(',').map((day, i) => {
        const value = i ? ordersPerHour(pileAfter(i)) : RUSH
        const grow = ramp(time, at('slow') + 0.1 + i * 1.3, 0.7)
        const height = value * 4 * grow
        return (
          <g key={day}>
            <rect x={186 + i * 170} y={506 - height} width={96} height={height} rx={5} fill={i ? RED : color.leaf} />
            <text x={298 + i * 170} y={504} fontSize={33} fontWeight={800} fill={i ? RED : color.leaf} opacity={grow}>{value}</text>
            <text x={234 + i * 170} y={531} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{day}</text>
          </g>
        )
      })}
      <path d={`M160 ${line}H930`} stroke={color.ink} strokeWidth={3} strokeDasharray="9 7" />
      <text x={28} y={line - 4} fontSize={23} fontWeight={650} fill={color.ink}>{w.usual}</text>
      <text x={28} y={line + 26} fontSize={28} fontWeight={800} fill={color.ink}>{USUAL}</text>
    </g>
  )
}

/** What the shortcut gives once, and what it takes every day after. At the end it is paid back on the second day. */
function Deal({ time, w }: { time: number; w: Words }) {
  const repaid = time >= at('recap')
  const start = repaid ? at('recap') : at('name')
  const later = ramp(time, start + 3)
  return (
    <g>
      <text x={150} y={410} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.tonight}</text>
      <Node x={150} y={466} width={150} height={66} size={38} text={`+${RUSH - USUAL}`} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 0.4)} />
      <Arrow from={[266, 466]} to={[350, 466]} grow={later} />
      <text x={610} y={410} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={later}>{w.after}</text>
      {[1, 2, 3].map((day, i) => (
        <Node key={day} x={448 + i * 162} y={466} width={146} height={66} size={38} text={repaid && i ? '✓' : `−${USUAL - ordersPerHour(pileAfter(day))}`} fill={repaid && i ? color.leaf : RED} ink="#fff" opacity={ramp(time, start + 3.4 + i * 0.7)} />
      ))}
    </g>
  )
}

function InProgram({ time, w }: { time: number; w: Words }) {
  const sheet = (x: number, y: number, dashed = false) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width={52} height={66} rx={5} fill="#fff" stroke={dashed ? RED : color.ink} strokeWidth={4} strokeDasharray={dashed ? '7 6' : undefined} />
      {!dashed && <path d="M11 17H40M11 31H34M11 45H38" stroke={color.muted} strokeWidth={5} strokeLinecap="round" />}
    </g>
  )
  return (
    <g>
      {[w.copied, w.tests, w.quick].map((name, i) => (
        <g key={name} transform={`translate(${170 + i * 310} 0)`} opacity={ramp(time, at('program') + 1 + i * 1.7)}>
          {i === 0 && <>{sheet(-58, 392)}{sheet(8, 392)}</>}
          {i === 1 && <>{sheet(-58, 392)}{sheet(8, 392, true)}<text x={34} y={438} fontSize={36} fontWeight={800} textAnchor="middle" fill={RED}>?</text></>}
          {i === 2 && <>{sheet(-26, 392)}<g transform="rotate(-24 0 428)"><rect x={-44} y={416} width={88} height={25} rx={12} fill="#e9b98c" stroke={color.woodDark} strokeWidth={2.5} /><rect x={-13} y={417} width={26} height={23} fill="#f6dfc4" /></g></>}
          <text y={507} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
        </g>
      ))}
    </g>
  )
}

/** The gain and the price of one evening. */
function Fair({ time, w }: { time: number; w: Words }) {
  const start = at('fair')
  return (
    <g>
      <g opacity={ramp(time, start + 0.6)}>
        <text x={150} y={466} fontSize={56} fontWeight={800} textAnchor="middle" fill={color.leaf}>+{RUSH - USUAL}</text>
        <text x={150} y={508} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.orders}</text>
      </g>
      <text x={366} y={466} fontSize={50} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 3)}>&gt;</text>
      <g opacity={ramp(time, start + 2.6)}>
        <DirtyPile x={556} y={472} count={pileAfter(1)} />
        <text x={584} y={510} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.sink}</text>
      </g>
      <Mark x={810} y={456} ok r={32} opacity={ramp(time, start + 4.4)} />
    </g>
  )
}

function Meters({ pile, rate, w }: { pile: number; rate: number; w: Words }) {
  const row = (y: number, name: string, value: number, width: number, tone: string) => (
    <g>
      <RowLabel y={y + 9}>{name}</RowLabel>
      <rect x={230} y={y - 25} width={560} height={50} rx={7} fill={color.track} />
      <rect x={230} y={y - 25} width={width} height={50} rx={7} fill={tone} />
      <text x={812} y={y + 12} fontSize={34} fontWeight={800} fill={tone}>{value}</text>
    </g>
  )
  return <g>{row(418, w.dishes, Math.ceil(pile), pile * 28, RED)}{row(490, w.speed, rate, rate * 28, color.leaf)}</g>
}

/** From outside, a program with debt looks tidy. A list makes the debt visible. */
function Hidden({ time, w }: { time: number; w: Words }) {
  const start = at('hidden')
  const inside = ramp(time, start + 3)
  const list = ramp(time, start + 5)
  return (
    <g>
      <DirtyPile x={106} y={486} count={FULL} gap={54} />
      <rect x={52} y={388} width={270} height={126} rx={9} fill={BLUE} opacity={1 - inside * 0.62} />
      <rect x={52} y={388} width={270} height={126} rx={9} fill="none" stroke={BLUE} strokeWidth={5} strokeDasharray={inside > 0.5 ? '10 8' : undefined} />
      <text x={187} y={462} fontSize={32} fontWeight={800} textAnchor="middle" fill="#fff" opacity={1 - inside}>{w.app}</text>
      <Arrow from={[370, 452]} to={[470, 452]} grow={list} />
      <g opacity={list}>
        <rect x={520} y={384} width={380} height={140} rx={8} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
        <text x={546} y={418} fontSize={26} fontWeight={800} fill={RED}>{w.list}</text>
        {[w.one, w.two].map((item, i) => (
          <g key={item} opacity={ramp(time, start + 5.6 + i * 0.7)}>
            <rect x={548} y={437 + i * 38} width={24} height={24} rx={4} fill="none" stroke={color.ink} strokeWidth={3} />
            <text x={588} y={458 + i * 38} fontSize={26} fontWeight={600} fill={color.ink}>{item}</text>
          </g>
        ))}
      </g>
    </g>
  )
}
