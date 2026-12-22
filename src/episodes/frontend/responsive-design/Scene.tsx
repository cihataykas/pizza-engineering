import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { columnsFor, script } from './script'

const { at } = script
const words = {
  en: { width: 'Width', columns: 'Columns', wall: 'Wall', big: 'Big table', small: 'Small table', column: 'column', mouse: 'Mouse', finger: 'Finger', order: 'Order', fits: 'fits', readable: 'readable' },
  tr: { width: 'Genişlik', columns: 'Sütun', wall: 'Duvar', big: 'Büyük masa', small: 'Küçük masa', column: 'sütun', mouse: 'Fare', finger: 'Parmak', order: 'Sipariş', fits: 'sığıyor', readable: 'okunuyor' },
} satisfies Record<Lang, Record<string, string>>

const CARDS = 4
const GAP = 10
/** In one column the cards lie flat, with the picture beside the number. */
const cardSize = (columns: number) => (columns === 1 ? { width: 104, height: 46 } : { width: 82, height: 104 })
const sheetWidth = (columns: number) => columns * (cardSize(columns).width + GAP) + GAP
const sheetHeight = (columns: number) => Math.ceil(CARDS / columns) * (cardSize(columns).height + GAP) + GAP

/** The two tables. The third place is the wall. */
const places = [
  { x: 126, room: 108, columns: 1, table: 118 },
  { x: 368, room: 200, columns: 2, table: 232 },
] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const cut = time >= at('cut')
  const placed = ramp(time, at('hangs') + 0.4, 0.8)
  const moved = ramp(time, at('hangs') + 3, 1)
  const shrink = ramp(time, at('shrink') + 1.2, 1.4)
  const flow = ramp(time, at('cut') + 2.4, 2.4)

  return (
    <>
      <PlainWall />
      <ellipse cx={742} cy={60} rx={300} ry={170} fill="url(#lamp)" opacity={0.6} />
      <g transform="translate(742 64)">
        <path d="M-120-64V0M120-64V0" stroke={color.inkSoft} strokeWidth={3} />
        <Sheet columns={4} cut={cut ? 1 : 0} />
      </g>
      <Person x={886} y={364} scale={0.82} look={OWNER} time={time} mood={cut || time < at('hangs') ? 1 : -0.8} facing={-1} arms={time < at('hangs') || (cut && flow < 1) ? 'point' : 'down'} />
      <Person x={620} y={364} scale={0.96} look={0} time={time} mood={time > at('shrink') + 3 && !cut ? -0.8 : cut ? 0.8 : 0} />

      {places.map((place, i) => {
        const scale = cut ? 1 : mix(1, place.room / sheetWidth(4), shrink)
        const height = cut ? mix(sheetHeight(4), sheetHeight(place.columns), flow) : sheetHeight(4) * scale
        const s = cut ? mix(place.room / sheetWidth(4), 0.92, flow) : scale
        // Before the cut there is only one big sheet: first on the big table, then on the small one.
        const x = cut || i === 1 ? place.x : mix(mix(places[1].x, 196, moved), place.x, shrink)
        return (
          <g key={place.x}>
            <Table x={place.x} width={place.table} />
            <g opacity={cut ? 1 : i === 0 ? placed : shrink} transform={`translate(${x} ${292 - (cut ? sheetHeight(place.columns) * s * flow + sheetHeight(4) * s * (1 - flow) : height)}) scale(${s})`}>
              <Sheet columns={place.columns} cut={cut ? 1 : 0} flow={cut ? flow : 0} />
            </g>
            <Mark x={place.x + (cut || shrink > 0.5 ? place.table / 2 + 18 : 0)} y={cut || shrink > 0.5 ? 262 : 322} ok={cut} opacity={cut ? ramp(time, at('columns') + 1.4 + i * 1.6) : ramp(time, at('hangs') + (i === 0 ? 4 : 1.6))} />
          </g>
        )
      })}
      <Mark x={742 + 182} y={76} ok opacity={cut ? ramp(time, at('columns') + 4.6) : ramp(time, at('open') + 2.4)} />
      <Plate x={236} y={42} size={32} text="Responsive design" opacity={show('name', 'breakpoint') + show('recap')} />

      <Board>
        {!cut ? <Verdict time={time} w={w} shrink={shrink} />
          : time >= at('finger') && time < at('recap') ? <Fingers time={time} w={w} />
          : time >= at('breakpoint') && time < at('finger') ? <Ruler time={time} w={w} />
          : <Three time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('cut')]} />
    </>
  )
}

function Table({ x, width }: { x: number; width: number }) {
  return (
    <g>
      <ellipse cx={x} cy={360} rx={width * 0.36} ry={7} fill="url(#ground)" />
      <rect x={x - 6} y={300} width={12} height={56} fill={color.woodDark} />
      <rect x={x - 30} y={352} width={60} height={8} rx={4} fill={color.woodDark} />
      <rect x={x - width / 2} y={292} width={width} height={14} rx={5} fill="url(#wood)" />
    </g>
  )
}

/** The menu. With `flow` the cards move from one row to the given columns. */
function Sheet({ columns, cut, flow = 1 }: { columns: number; cut: number; flow?: number }) {
  const width = mix(sheetWidth(4), sheetWidth(columns), flow)
  const height = mix(sheetHeight(4), sheetHeight(columns), flow)
  const spot = (i: number, n: number) => ({ x: -sheetWidth(n) / 2 + GAP + (i % n) * (cardSize(n).width + GAP), y: GAP + Math.floor(i / n) * (cardSize(n).height + GAP) })
  const card = { width: mix(cardSize(4).width, cardSize(columns).width, flow), height: mix(cardSize(4).height, cardSize(columns).height, flow) }
  const flat = columns === 1 ? flow : 0
  return (
    <g>
      <rect x={-width / 2 + 4} y={5} width={width} height={height} rx={8} fill="#0d231e" opacity={0.16} />
      <rect x={-width / 2} width={width} height={height} rx={8} fill={cut ? color.counter : '#fffdf6'} />
      {Array.from({ length: CARDS }, (_, i) => {
        const a = spot(i, 4)
        const b = spot(i, columns)
        return (
          <g key={i} transform={`translate(${mix(a.x, b.x, flow)} ${mix(a.y, b.y, flow)})`}>
            <rect width={card.width} height={card.height} rx={6} fill={cut ? '#fffdf6' : '#f7efd9'} />
            <Pizza x={mix(41, 36, flat)} y={mix(34, 22, flat)} size={mix(30, 27, flat)} order={i} baked={0.8} />
            <text x={mix(41, 80, flat)} y={mix(90, 34, flat)} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.ink}>{i + 1}</text>
          </g>
        )
      })}
    </g>
  )
}

const checks = (w: (typeof words)[Lang]) => [w.wall, w.big, w.small]

/** Fits or not, readable or not: the big sheet can never have both. */
function Verdict({ time, w, shrink }: { time: number; w: (typeof words)[Lang]; shrink: number }) {
  const small = shrink > 0.5
  return (
    <g>
      <text x={404} y={402} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.fits}</text>
      <text x={604} y={402} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.readable}</text>
      {checks(w).map((name, i) => {
        const y = 430 + i * 39
        const p = ramp(time, i === 0 ? at('open') + 2.4 : i === 1 ? at('hangs') + 1.6 : at('hangs') + 4)
        return (
          <g key={name}>
            <RowLabel y={y + 9}>{name}</RowLabel>
            <rect x={270} y={y - 17} width={470} height={34} rx={6} fill={color.track} />
            <Mark x={404} y={y} r={15} ok={i === 0 || small} opacity={p} />
            <Mark x={604} y={y} r={15} ok={i === 0 || !small} opacity={p} />
          </g>
        )
      })}
    </g>
  )
}

/** The same four cards in three layouts. */
function Three({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const all = [[w.small, 1, 130], [w.big, 2, 420], [w.wall, 4, 750]] as const
  return (
    <g>
      {all.map(([name, columns, x], i) => {
        const p = ramp(time, at('columns') + 0.8 + i * 1.6)
        return (
          <g key={name} opacity={0.2 + p * 0.8}>
            <text x={x} y={404} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
            {Array.from({ length: CARDS }, (_, n) => {
              const [width, height] = [i === 2 ? 46 : 40, i === 0 ? 20 : 26]
              const cx = x + ((n % columns) - (columns - 1) / 2) * (width + 8)
              const cy = 424 + Math.floor(n / columns) * (height + 5)
              return (
                <g key={n}>
                  <rect x={cx - width / 2} y={cy - 8} width={width} height={height} rx={4} fill={color.counter} />
                  <text x={cx} y={cy - 8 + height / 2 + 7} fontSize={20} fontWeight={700} textAnchor="middle" fill="#fff">{n + 1}</text>
                </g>
              )
            })}
            <Node x={x + (columns === 1 ? 92 : columns === 2 ? 112 : 0)} y={columns === 4 ? 486 : 462} width={columns === 4 ? 160 : 60} height={42} size={24} text={columns === 4 ? `4 ${w.column}${w === words.en ? 's' : ''}` : String(columns)} fill={color.cheese} opacity={p} />
          </g>
        )
      })}
    </g>
  )
}

/** A screen that grows and shrinks, with the two breakpoints marked. */
function Ruler({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const turning = time >= at('turn')
  const p = turning ? 0.5 - Math.cos(clamp((time - at('turn') - 1) / 6) * Math.PI * 4) / 2 : ease(clamp((time - at('breakpoint') - 0.8) / 6.6))
  const width = Math.round((turning ? mix(400, 700, p) : mix(320, 1100, p)) / 10) * 10
  const columns = columnsFor(width)
  const x = (px: number) => 170 + (px / 1200) * 740
  const cell = (x(width) - 170 - 8 - (columns - 1) * 6) / columns
  return (
    <g>
      <RowLabel y={414}>{w.width}</RowLabel>
      <rect x={170} y={388} width={740} height={36} rx={6} fill={color.track} />
      <rect x={170} y={388} width={x(width) - 170} height={36} rx={6} fill={color.counter} />
      <text x={186} y={414} fontSize={23} fontWeight={700} fill="#fff">{width}</text>
      {[600, 900].map((px) => (
        <g key={px}>
          <path d={`M${x(px)} 380V494`} stroke={color.sauce} strokeWidth={4} strokeDasharray="8 6" />
          <text x={x(px)} y={524} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.sauce}>{px}</text>
        </g>
      ))}
      <RowLabel y={470}>{w.columns}</RowLabel>
      {Array.from({ length: columns }, (_, i) => (
        <g key={i}>
          <rect x={174 + i * (cell + 6)} y={440} width={cell} height={46} rx={6} fill={color.cheese} />
          <text x={174 + i * (cell + 6) + cell / 2} y={472} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{i + 1}</text>
        </g>
      ))}
    </g>
  )
}

/** The same button for a thin arrow and a wide fingertip. */
function Fingers({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const grow = ramp(time, at('finger') + 3.4, 1)
  const height = mix(34, 72, grow)
  return (
    <g>
      <text x={240} y={404} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.mouse}</text>
      <Node x={240} y={456} width={150} height={34} text={w.order} size={22} fill={color.counter} ink="#fff" />
      <path d="M286 456V486L293 479L299 492L305 489L299 477H309Z" fill="#fff" stroke={color.ink} strokeWidth={2.5} strokeLinejoin="round" />
      <Mark x={356} y={456} ok />
      <text x={640} y={404} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.finger}</text>
      <Node x={640} y={462} width={mix(150, 210, grow)} height={height} text={w.order} size={mix(22, 28, grow)} fill={color.counter} ink="#fff" />
      <ellipse cx={mix(694, 714, grow)} cy={476} rx={26} ry={31} fill="#c98d64" opacity={0.75} />
      <path d={`M${mix(682, 702, grow)} 458q12-9 24 0v12q-12 7-24 0Z`} fill="#f3d8c3" />
      <Mark x={790} y={462} ok={grow > 0.5} />
    </g>
  )
}
