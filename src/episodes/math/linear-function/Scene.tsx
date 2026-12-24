import { fill, formatNumber, lower, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Scooter } from '../../../shop/AlgorithmParts'
import { Coin, Telephone } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { type ChartArea, ChartAxes, ChartDot, ChartLine, chartX, chartY, Easel } from '../../../shop/Charts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { Chip, ComboPizza, Curve, decimalText, DESK_Y, Formula, Workroom } from '../../../shop/NumberParts'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const linear = (a: number, b: number) => (x: number) => a * x + b
const [STEP, START] = [10, 5]
const price = linear(STEP, START)
const ASKED = 7
/** From the sixth pizza on, each costs only 6. */
const FULL = 5
const CHEAP = 6
const newPrice = (n: number) => (n <= FULL ? price(n) : price(FULL) + CHEAP * (n - FULL))
const bill = linear(1 / 100, 20)
const USERS = 3000
const fahrenheit = linear(1.8, 32)
const DONE = 30
const ALL = 120

const A = '#c8371f'
const B = '#3f66ad'

export function Scene({ time, lang }: SceneProps) {
  const part = { time, lang, w: words[lang] }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('start') ? <Call {...part} />
        : time < at('use1') || time >= at('bend') ? <Chart {...part} />
        : time < at('use2') ? <Bill {...part} />
        : time < at('use3') ? <Upload {...part} />
        : <Weather time={time} />}
      <Plate x={130} y={42} size={25} text="Linear function" opacity={show('name', 'use1') + show('recap')} />
      <Board>
        {time < at('list') ? <Questions time={time} />
          : time < at('start') ? <Endless time={time} />
          : time < at('step') ? <TwoNumbers {...part} />
          : time < at('line') ? <Blocks time={time} />
          : time < at('name') ? <Seven {...part} />
          : time < at('write') ? <SameStep time={time} />
          : time < at('use1') ? <Written {...part} />
          : time < at('use2') ? <BillSum {...part} />
          : time < at('use3') ? <TimeLeft {...part} />
          : time < at('bend') ? <Degrees time={time} lang={lang} />
          : time < at('recap') ? <TooHigh {...part} />
          : <Blocks time={time} />}
      </Board>
      <Cut time={time} at={[at('start'), at('use1'), at('use2'), at('use3'), at('bend')]} />
    </>
  )
}

/** The waiter on the phone, and the list on the wall that ends at 4. */
function Call({ time, w }: Part) {
  const list = time >= at('list')
  return (
    <g>
      <PlainWall tint="#f2d8a8" />
      <rect x={560} y={18} width={250} height={226} rx={10} fill={color.woodDark} />
      <rect x={569} y={27} width={232} height={208} rx={6} fill="#24433b" />
      <text x={685} y={57} fontSize={fitSize(w.prices, 26, 210)} fontWeight={700} textAnchor="middle" fill={color.cheese}>{w.prices}</text>
      {[1, 2, 3, 4].map((n, i) => (
        <g key={n}>
          <ComboPizza x={606} y={86 + i * 34} r={14} cheese mushroom={false} olive />
          <text x={632} y={95 + i * 34} fontSize={26} fontWeight={650} fill="#fff">× {n}</text>
          <text x={782} y={95 + i * 34} fontSize={27} fontWeight={750} textAnchor="end" fill="#fff">{price(n)}</text>
        </g>
      ))}
      <text x={685} y={228} fontSize={28} fontWeight={750} textAnchor="middle" fill="#ff9a8a" opacity={list ? ramp(time, at('list') + 1.4) : 0}>7 ?</text>
      <Bench x={400} width={536} />
      <Telephone x={464} y={COUNTER_Y - 7} time={time} ring={time < 1 ? 1 : 0} lifted={time >= 1.2} />
      <Person x={330} y={362} look={WAITER} time={time} arms={list ? 'point' : 'down'} mood={list ? -0.5 : 0.6} />
      <g opacity={ramp(time, 1)}>
        <circle cx={112} cy={232} r={66} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
        <GuestHead x={112} y={234} look={1} r={46} />
        <path d="M180 214Q232 170 262 208" stroke={color.ink} strokeWidth={4} strokeDasharray="8 8" fill="none" />
        <Bubble x={116} y={158} shift={24} size={27} text={w.ask} opacity={ramp(time, at('open') + 3.8)} />
      </g>
    </g>
  )
}

function Questions({ time }: { time: number }) {
  return (
    <g>
      {[2, 3, ASKED].map((n, i) => {
        const x = 170 + i * 310
        const seen = ramp(time, i ? at('open') + 2.6 + i * 1 : 0.2)
        return (
          <g key={n} opacity={seen}>
            <rect x={x - 140} y={392} width={280} height={116} rx={14} fill={color.track} />
            <ComboPizza x={x - 88} y={450} r={36} cheese mushroom={false} olive />
            <text x={x} y={465} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>× {n}</text>
            <text x={x + 90} y={468} fontSize={52} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text>
          </g>
        )
      })}
    </g>
  )
}

function Endless({ time }: { time: number }) {
  return (
    <g>
      {Array.from({ length: 24 }, (_, i) => {
        const n = i + 1
        const [x, y] = [58 + (i % 12) * 77, 418 + Math.floor(i / 12) * 72]
        const known = n <= 4
        return (
          <g key={n} opacity={ramp(time, at('list') + (known ? 0.2 : 1 + i * 0.13), 0.25)}>
            <rect x={x - 34} y={y - 31} width={68} height={62} rx={8} fill={n === ASKED ? '#fbe3df' : known ? '#d5efdf' : color.track} stroke={n === ASKED ? color.sauce : 'none'} strokeWidth={4} />
            <text x={x} y={y - 8} fontSize={21} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{n}</text>
            <text x={x} y={y + 21} fontSize={26} fontWeight={750} textAnchor="middle" fill={known ? color.ink : color.sauce}>{known ? price(n) : '?'}</text>
          </g>
        )
      })}
    </g>
  )
}

const AREA: ChartArea = { x: 66, y: 40, width: 500, height: 218, maxX: 8, maxY: 85 }
/** The big chart on the easel. Everything in it comes from the price itself. */
function Chart({ time, w }: Part) {
  const bend = time >= at('bend') && time < at('recap')
  const recap = time >= at('recap')
  const since = (id: string, wait = 0) => (time >= at(id) ? ramp(time, at(id) + wait) : 0)
  const line = recap ? clamp((time - at('recap') - 1) / 3) * 8 : bend ? 8 : since('line', 0.4) && clamp((time - at('line') - 0.4) / 2.4) * 8
  const stairs = (time >= at('step') && time < at('line')) || (time >= at('name') && time < at('use1')) || recap
  const dots = Array.from({ length: 8 }, (_, n) => (n === 0 ? (time >= at('start') ? ramp(time, at('start') + 4) : 0) : n <= 3 ? (time >= at('step') ? ramp(time, at('step') + 0.6 + n * 1.1) : 0) : time >= at('line') ? ramp(time, at('line') + 0.7 + n * 0.3) : 0))
  const [seven, sevenY] = [chartX(AREA, ASKED), chartY(AREA, price(ASKED))]
  const read = time >= at('line') && time < at('name') ? ramp(time, at('line') + 3.4) : 0
  return (
    <g>
      <PlainWall tint="#cfe0d2" />
      <Easel x={322} width={610}>
        <ChartAxes area={AREA} xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} yTicks={[0, 20, 40, 60, 80]} xLabel={w.pizzas} yLabel={w.price} />
        {read > 0 && <path d={`M${seven} ${chartY(AREA, 0)}V${mix(chartY(AREA, 0), sevenY, clamp(read * 2))}H${mix(seven, AREA.x, clamp(read * 2 - 1))}`} stroke={color.leaf} strokeWidth={5} strokeDasharray="10 8" fill="none" />}
        <ChartLine area={AREA} start={START} slope={STEP} from={0} to={8} grow={line / 8} stroke={bend ? color.muted : color.counter} dashed={bend} />
        {bend && <Curve area={AREA} f={newPrice} to={mix(0, 8, clamp((time - at('bend') - 0.8) / 2.6))} step={1} stroke={color.counter} />}
        {stairs && Array.from({ length: time < at('line') ? 3 : 7 }, (_, n) => {
          const t = time < at('line') ? ramp(time, at('step') + 1.3 + n * 1.1) : recap ? ramp(time, at('recap') + 1.2 + n * 0.4) : ramp(time, at('name') + 1 + n * 0.3)
          return <path key={n} d={`M${chartX(AREA, n)} ${chartY(AREA, price(n))}H${chartX(AREA, n + 1)}V${mix(chartY(AREA, price(n)), chartY(AREA, price(n + 1)), t)}`} stroke={A} strokeWidth={4.5} strokeLinejoin="round" fill="none" opacity={t} />
        })}
        {dots.map((seen, n) => <ChartDot key={n} area={AREA} at={[n, bend ? newPrice(n) : price(n)]} r={n === ASKED && (read > 0 || bend) ? 13 : 9} fill={n === 0 ? B : color.sauce} opacity={seen} />)}
        {bend && (
          <g opacity={ramp(time, at('bend') + 3.8)}>
            <path d={`M${seven} ${sevenY + 6}V${chartY(AREA, newPrice(ASKED)) - 14}`} stroke={color.sauce} strokeWidth={5} />
            <circle cx={seven} cy={sevenY} r={9} fill="#fffdf6" stroke={color.inkSoft} strokeWidth={4} />
            <Chip x={seven - 62} y={sevenY - 8} size={24} text={`${price(ASKED)}`} fill="#eef3f1" />
            <Chip x={seven - 12} y={chartY(AREA, newPrice(ASKED)) + 38} size={24} text={`${newPrice(ASKED)}`} fill="#d5efdf" />
          </g>
        )}
        {time < at('name') && <Chip x={AREA.x + 44} y={chartY(AREA, START) - 28} size={23} text={`${START}`} fill="#dbe5f7" opacity={time >= at('start') ? ramp(time, at('start') + 4.4) * (time >= at('step') ? 0 : 1) : 0} />}
        {read > 0 && <Chip x={AREA.x + 44} y={sevenY} size={26} text={`${price(ASKED)}`} fill="#d5efdf" opacity={clamp(read * 2 - 1)} />}
        {time >= at('write') && time < at('use1') && (
          <g>
            <Chip x={AREA.x + 40} y={chartY(AREA, START) - 34} size={28} text="b" fill="#dbe5f7" stroke={B} opacity={ramp(time, at('write') + 2.8)} />
            <Chip x={chartX(AREA, 5) + 24} y={(chartY(AREA, price(4)) + chartY(AREA, price(5))) / 2 + 8} size={28} text="a" fill="#fbe3df" stroke={A} opacity={ramp(time, at('write') + 4)} />
            <Chip x={chartX(AREA, 6.6)} y={chartY(AREA, 14)} size={28} text="x" fill="#fff2c4" stroke="#d9930d" opacity={ramp(time, at('write') + 5.2)} />
          </g>
        )}
      </Easel>
      {time < at('step')
        ? (
          <g>
            <Scooter x={mix(-70, 178, clamp((time - at('start') - 1) / 2))} y={356} time={time} size={1.35} moving={time < at('start') + 3} />
            <Coin x={178} y={196} r={34} text={`${START}`} opacity={ramp(time, at('start') + 3)} />
          </g>
        )
        : <Person x={178} y={362} look={OWNER} time={time} arms="point" mood={bend ? 0.2 : 0.8} />}
      {bend && <Chip x={150} y={92} size={27} text={w.each} fill={color.cheese} width={210} opacity={ramp(time, at('bend') + 0.6)} />}
    </g>
  )
}

function TwoNumbers({ time, w }: Part) {
  const start = at('start')
  return (
    <g>
      {[[w.start, START, B, 260, 3], [w.step, '?', A, 700, 0.8]].map(([name, value, tone, x, from]) => (
        <g key={x} opacity={x === 260 ? ramp(time, start + 0.4) : ramp(time, start + 0.8)}>
          <rect x={Number(x) - 190} y={388} width={380} height={124} rx={16} fill={x === 260 ? '#dbe5f7' : '#fbe3df'} stroke={`${tone}`} strokeWidth={4} />
          <text x={Number(x) - 164} y={461} fontSize={fitSize(`${name}`, 36, 200)} fontWeight={700} fill={`${tone}`}>{name}</text>
          <text x={Number(x) + 116} y={472} fontSize={64} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={x === 260 ? ramp(time, start + Number(from)) : 0.4}>{value}</text>
        </g>
      ))}
    </g>
  )
}

/** The price as a pile of money: 5 at the bottom, then 10 for every pizza. */
function Blocks({ time }: { time: number }) {
  const recap = time >= at('recap')
  const count = recap ? 6 : 4
  const unit = 9.2
  return (
    <g>
      {Array.from({ length: count }, (_, n) => {
        const start = recap ? at('recap') + 0.6 + n * 0.6 : n ? at('step') + 0.6 + n * 1.1 : at('step')
        const y = (recap ? 392 : 396) + n * (recap ? 25 : 36)
        const h = recap ? 21 : 30
        const wide = recap ? 11.5 : unit * 1.7
        return (
          <g key={n} opacity={ramp(time, start)}>
            <text x={44} y={y + 9} fontSize={recap ? 24 : 29} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{n}</text>
            <rect x={84} y={y - h / 2} width={START * wide - 3} height={h} rx={5} fill={B} />
            <text x={84 + (START * wide) / 2} y={y + 8} fontSize={recap ? 20 : 24} fontWeight={750} textAnchor="middle" fill="#fff">{START}</text>
            {Array.from({ length: n }, (_, k) => (
              <g key={k}>
                <rect x={84 + (START + k * STEP) * wide} y={y - h / 2} width={STEP * wide - 3} height={h} rx={5} fill={A} />
                <text x={84 + (START + (k + 0.5) * STEP) * wide} y={y + 8} fontSize={recap ? 20 : 24} fontWeight={750} textAnchor="middle" fill="#fff">+{STEP}</text>
              </g>
            ))}
            <text x={900} y={y + 11} fontSize={recap ? 26 : 34} fontWeight={750} textAnchor="end" fill={color.ink}>{price(n)}</text>
          </g>
        )
      })}
    </g>
  )
}

function Seven({ time, w }: Part) {
  const start = at('line')
  return (
    <g>
      <g opacity={ramp(time, start + 0.6)}>
        <Node x={140} y={444} width={130} height={84} size={50} text={`${START}`} fill={B} ink="#fff" />
        <text x={140} y={520} fontSize={fitSize(w.start, 26, 190)} fontWeight={650} textAnchor="middle" fill={B}>{w.start}</text>
      </g>
      <text x={250} y={461} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
      <g opacity={ramp(time, start + 1.8)}>
        <Node x={430} y={444} width={260} height={84} size={50} text={`${ASKED} × ${STEP}`} fill={A} ink="#fff" />
        <text x={430} y={520} fontSize={26} fontWeight={650} textAnchor="middle" fill={A}>{ASKED} × {w.step}</text>
      </g>
      <text x={606} y={461} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 3)}>=</text>
      <Node x={756} y={444} width={210} height={98} size={66} text={`${price(ASKED)}`} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 3.8)} />
      <Mark x={902} y={444} r={24} ok opacity={ramp(time, start + 4.2)} />
    </g>
  )
}

function SameStep({ time }: { time: number }) {
  const x = (n: number) => 70 + n * 117
  return (
    <g>
      {Array.from({ length: 8 }, (_, n) => (
        <g key={n} opacity={ramp(time, at('name') + 0.6 + n * 0.4)}>
          <Node x={x(n)} y={472} width={74} height={58} size={34} text={`${price(n)}`} fill={n ? color.track : B} ink={n ? color.ink : '#fff'} />
          <text x={x(n)} y={526} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{n}</text>
          {n > 0 && (
            <g>
              <path d={`M${x(n - 1) + 8} 436Q${(x(n - 1) + x(n)) / 2} 410 ${x(n) - 8} 434M${x(n) - 22} 430L${x(n) - 8} 435L${x(n) - 13} 420`} stroke={A} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <text x={(x(n - 1) + x(n)) / 2} y={410} fontSize={27} fontWeight={750} textAnchor="middle" fill={A}>+{STEP}</text>
            </g>
          )}
        </g>
      ))}
    </g>
  )
}

function Written({ time, w }: Part) {
  const start = at('write')
  const parts = [[w.start, 'b', START, B, 2.8], [w.step, 'a', STEP, A, 4], [w.pizzas, 'x', ASKED, '#a86c00', 5.2]] as const
  return (
    <g>
      <rect x={28} y={386} width={350} height={132} rx={16} fill={color.ink} />
      <Formula x={203} y={472} size={58} pieces={[{ text: 'y = ', tone: '#fff' }, { text: 'a', tone: '#ff9a8a' }, { text: 'x', tone: '#ffd66b' }, { text: ' + ', tone: '#fff' }, { text: 'b', tone: '#a5c3f5' }]} />
      {parts.map(([name, letter, value, tone, from], i) => (
        <g key={letter} opacity={ramp(time, start + from)}>
          <text x={416} y={412 + i * 48} fontSize={36} fontWeight={750} textAnchor="middle" fill={tone}>{letter}</text>
          <text x={450} y={410 + i * 48} fontSize={fitSize(name, 27, 150)} fontWeight={650} fill={color.ink}>{name}</text>
          <text x={644} y={412 + i * 48} fontSize={34} fontWeight={750} textAnchor="end" fill={tone}>{value}</text>
        </g>
      ))}
      <g opacity={ramp(time, start + 5.8)}>
        <Formula x={808} y={430} size={34} pieces={[{ text: `${STEP}`, tone: A }, { text: ' × ' }, { text: `${ASKED}`, tone: '#a86c00' }, { text: ' + ' }, { text: `${START}`, tone: B }]} />
        <Node x={808} y={484} width={170} height={64} size={44} text={`= ${price(ASKED)}`} fill={color.leaf} ink="#fff" />
      </g>
    </g>
  )
}

const BILL: ChartArea = { x: 58, y: 34, width: 400, height: 140, maxX: 4000, maxY: 65 }
/** The bill of the servers on a screen: 20 at zero users, then up in a straight line. */
function Bill({ time, w, lang }: Part) {
  const start = at('use1')
  const users = clamp((time - start - 1.8) / 3) * USERS
  const f = (n: number) => formatNumber(n, lang)
  return (
    <Workroom time={time} person={110} arms="point" desk={[200, 740]}>
      <Monitor x={572} y={DESK_Y} width={500} height={226}>
        <rect width={500} height={226} fill="#fffdf6" />
        {[20, 40, 60].map((y) => <g key={y}><path d={`M${BILL.x} ${chartY(BILL, y)}H${BILL.x + BILL.width}`} stroke="#e3ebe8" strokeWidth={2} /><text x={BILL.x - 9} y={chartY(BILL, y) + 8} fontSize={21} textAnchor="end" fill={color.inkSoft}>{y}</text></g>)}
        {[1000, 2000, 3000].map((x) => <text key={x} x={chartX(BILL, x)} y={198} fontSize={21} textAnchor="middle" fill={color.inkSoft}>{f(x)}</text>)}
        <text x={BILL.x - 4} y={24} fontSize={22} fontWeight={700} fill={color.ink}>{w.bill}</text>
        <text x={490} y={220} fontSize={fitSize(w.users, 22, 150)} fontWeight={700} textAnchor="end" fill={color.ink}>{w.users}</text>
        <path d={`M${BILL.x} 28V174H${BILL.x + BILL.width + 8}`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <Curve area={BILL} f={bill} to={users} step={100} stroke={A} />
        <ChartDot area={BILL} at={[0, bill(0)]} fill={B} opacity={ramp(time, start + 0.8)} />
        <ChartDot area={BILL} at={[users, bill(users)]} r={12} fill={A} opacity={users > 0 ? 1 : 0} />
        <Chip x={chartX(BILL, users) - 40} y={chartY(BILL, bill(users)) - 26} size={25} text={`${Math.round(bill(users))}`} fill="#fbe3df" opacity={users > 400 ? 1 : 0} />
      </Monitor>
    </Workroom>
  )
}

function BillSum({ time, w, lang }: Part) {
  const start = at('use1')
  return (
    <g>
      <g opacity={ramp(time, start + 0.8)}>
        <Node x={130} y={440} width={140} height={80} size={48} text="20" fill={B} ink="#fff" />
        <text x={130} y={514} fontSize={fitSize(w.start, 25, 190)} fontWeight={650} textAnchor="middle" fill={B}>{w.start}</text>
      </g>
      <text x={238} y={457} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
      <g opacity={ramp(time, start + 2)}>
        <Node x={446} y={440} width={330} height={80} size={44} text={`${formatNumber(USERS, lang)} ÷ 100`} fill={A} ink="#fff" />
        <text x={446} y={514} fontSize={25} fontWeight={650} textAnchor="middle" fill={A}>{formatNumber(USERS, lang)} {lower(w.users, lang)}</text>
      </g>
      <text x={652} y={457} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 5)}>=</text>
      <Node x={790} y={440} width={190} height={92} size={60} text={`${bill(USERS)}`} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 5)} />
    </g>
  )
}

/** 120 photos in a grid. 30 are there after one minute. */
function Upload({ time, w }: Part) {
  const start = at('use2')
  const done = Math.floor(clamp((time - start - 0.4) / 3) * DONE)
  const tones = ['#e8775f', '#f0b429', '#6fb98f', '#7fa6e0', '#c79ad6']
  return (
    <Workroom time={time} person={110} arms="point" desk={[200, 740]}>
      <Monitor x={572} y={DESK_Y} width={540} height={226}>
        <rect width={540} height={226} fill="#fffdf6" />
        {Array.from({ length: ALL }, (_, i) => {
          const [x, y] = [12 + (i % 20) * 26, 10 + Math.floor(i / 20) * 24]
          const on = i < done
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect width={22} height={20} rx={3} fill={on ? tones[(i * 7) % 5] : '#dfe9e6'} />
              {on && <path d="M2 18L9 9L14 14L17 11L21 18Z" fill="#fff" opacity={0.85} />}
            </g>
          )
        })}
        <rect x={12} y={166} width={516} height={22} rx={11} fill="#dfe9e6" />
        <rect x={12} y={166} width={Math.max(22, (516 * done) / ALL)} height={22} rx={11} fill={color.leaf} />
        <text x={14} y={216} fontSize={24} fontWeight={700} fill={color.ink}>{done} / {ALL}</text>
        <text x={526} y={216} fontSize={fitSize(fill(w.left, { n: 3 }), 25, 270)} fontWeight={700} textAnchor="end" fill={color.leaf} opacity={ramp(time, start + 5)}>{fill(w.left, { n: (ALL - DONE) / DONE })}</text>
      </Monitor>
    </Workroom>
  )
}

/** The rest goes as fast as before: three more pieces of the same length. */
function TimeLeft({ time, w }: Part) {
  const start = at('use2')
  return (
    <g>
      <text x={28} y={410} fontSize={fitSize(w.photos, 25, 200)} fontWeight={650} fill={color.inkSoft}>{w.photos}</text>
      {[0, 1, 2, 3].map((i) => {
        const x = 28 + i * 228
        const t = i ? ramp(time, start + 3.4 + i * 0.6) : clamp((time - start - 0.4) / 3)
        return (
          <g key={i}>
            <rect x={x} y={424} width={220} height={54} rx={9} fill={color.track} />
            <rect x={x} y={424} width={220 * t} height={54} rx={9} fill={i ? '#bfe6cc' : color.leaf} />
            <text x={x + 110} y={462} fontSize={32} fontWeight={750} textAnchor="middle" fill={i ? color.ink : '#fff'} opacity={t}>{DONE}</text>
          </g>
        )
      })}
      <text x={138} y={516} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={ramp(time, start + 3.2)}>{fill(w.done, { n: 1 })}</text>
      <g opacity={ramp(time, start + 5.2)}>
        <path d="M258 490V500H938V490" stroke={color.ink} strokeWidth={3} fill="none" />
        <text x={598} y={530} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{fill(w.left, { n: 3 })}</text>
      </g>
    </g>
  )
}

const warm = (time: number) => Math.round(clamp((time - at('use3') - 2.6) / 3.2) * 20)
/** The app on the phone, and a thermometer with both scales. */
function Weather({ time }: { time: number }) {
  const c = warm(time)
  const y = (celsius: number) => 262 - (celsius / 30) * 178
  return (
    <Workroom time={time} person={110} arms="point" desk={[200, 740]}>
      <Phone x={290} y={32} width={176} height={258}>
        <rect width={176} height={258} fill="#9fd3ea" />
        <circle cx={88} cy={66} r={34} fill="#ffc72e" />
        <path d="M66 104Q46 104 50 84Q58 70 74 76Q86 58 104 72Q124 68 124 88Q124 104 108 104Z" fill="#fff" />
        <text x={88} y={164} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>{c} °C</text>
        <path d="M88 176V194M80 187L88 196L96 187" stroke={color.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <text x={88} y={240} fontSize={42} fontWeight={750} textAnchor="middle" fill={A}>{Math.round(fahrenheit(c))} °F</text>
      </Phone>
      <g transform="translate(700 0)">
        <rect x={-168} y={14} width={336} height={292} rx={14} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
        <text x={-92} y={48} fontSize={29} fontWeight={750} textAnchor="middle" fill={B}>°C</text>
        <text x={96} y={48} fontSize={29} fontWeight={750} textAnchor="middle" fill={A}>°F</text>
        <path d="M-14 246V52a14 14 0 0 1 28 0V246a24 24 0 1 1-28 0Z" fill="#eef3f1" stroke={color.ink} strokeWidth={4} />
        <circle cy={266} r={17} fill={color.sauce} />
        <rect x={-7} y={y(c)} width={14} height={266 - y(c)} fill={color.sauce} />
        {[0, 10, 20, 30].map((v) => (
          <g key={v}>
            <path d={`M-40 ${y(v)}H-22M22 ${y(v)}H40`} stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
            <text x={-92} y={y(v) + 10} fontSize={30} fontWeight={700} textAnchor="middle" fill={color.ink}>{v}</text>
            <text x={96} y={y(v) + 10} fontSize={30} fontWeight={700} textAnchor="middle" fill={color.ink}>{Math.round(fahrenheit(v))}</text>
          </g>
        ))}
      </g>
    </Workroom>
  )
}

function Degrees({ time, lang }: { time: number; lang: Lang }) {
  const start = at('use3')
  const c = warm(time)
  return (
    <g>
      <Arrow from={[186, 450]} to={[236, 450]} width={7} />
      <Formula x={262} y={466} size={48} anchor="start" pieces={[{ text: '32', tone: B }]} opacity={0.3 + 0.7 * ramp(time, start + 2.6)} />
      <Formula x={340} y={466} size={48} anchor="start" pieces={[{ text: '+ ' }, { text: decimalText('1.8', lang), tone: A }, { text: ' × ' }, { text: `${c}` }]} opacity={ramp(time, start + 3.4)} />
      <Formula x={626} y={466} size={48} anchor="start" pieces={[{ text: '=' }]} opacity={ramp(time, start + 3.4)} />
      <Node x={800} y={450} width={230} height={98} size={56} text={`${Math.round(fahrenheit(c))} °F`} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 3.4)} />
      <Node x={98} y={450} width={150} height={70} size={38} text={`${c} °C`} fill="#dbe5f7" stroke={B} opacity={ramp(time, start + 0.6)} />
    </g>
  )
}

function TooHigh({ time, w }: Part) {
  const start = at('bend')
  const rows = [[w.guess, price(ASKED), color.muted, 0.6], [w.real, newPrice(ASKED), color.leaf, 3.4]] as const
  return (
    <g>
      {rows.map(([name, value, tone, from], i) => {
        const y = 418 + i * 68
        const t = ramp(time, start + from, 0.8)
        return (
          <g key={name} opacity={clamp(t * 3)}>
            <text x={28} y={y + 10} fontSize={fitSize(name, 27, 190)} fontWeight={650} fill={color.ink}>{name}</text>
            <rect x={232} y={y - 23} width={value * 6.6 * t} height={46} rx={8} fill={tone} />
            <text x={244 + value * 6.6} y={y + 13} fontSize={38} fontWeight={750} fill={color.ink}>{value}</text>
          </g>
        )
      })}
      <g opacity={ramp(time, start + 5)}>
        <rect x={232 + newPrice(ASKED) * 6.6} y={395} width={(price(ASKED) - newPrice(ASKED)) * 6.6} height={46} rx={8} fill="none" stroke={color.sauce} strokeWidth={5} />
        <text x={880} y={432} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.sauce}>+{price(ASKED) - newPrice(ASKED)}</text>
      </g>
    </g>
  )
}
