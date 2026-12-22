import { clamp, during, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { GLASS, MenuCard, PAVEMENT, Storefront } from '../../../shop/Storefront'
import { BehindGlass, pizzaAt } from '../../../shop/Window'
import type { SceneProps } from '../../types'
import { isLoading, loadedRows, MARGIN, pages, PER_ROW, ROW, scrollAt, VIEW } from './reading'
import { PAGE, script, TOTAL } from './script'

const { at } = script
const words = {
  en: { long: 'What do\nyou have?', wait: 'Still\nwaiting…', next: 'Next', cards: 'Cards', read: 'Read', asked: 'Asked', times: '×', coming: 'on the way', quiet: 'waiting', street: 'Pizza Street 5', all: 'That was all 60', window: 'window' },
  tr: { long: 'Neler\nvar?', wait: 'Hâlâ\nbekliyorum…', next: 'Sonraki', cards: 'Kart', read: 'Okunan', asked: 'İstek', times: '×', coming: 'yolda', quiet: 'bekliyor', street: 'Pizza Sokağı 5', all: 'Hepsi bu, 60 pizza', window: 'vitrin' },
} satisfies Record<Lang, Record<string, string>>

const cardX = (i: number) => 354 + i * 112
const ALL_ARRIVE = at('all') + 4.6
const NEXT = [at('pages') + 1.6, at('pages') + 3.2, at('pages') + 4.8]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const flowing = time >= at('near')
  const scroll = flowing ? scrollAt(time) : 0
  const rows = loadedRows(time)
  const loading = flowing && isLoading(time)
  const paging = time >= at('pages') && !flowing
  const page = paging ? NEXT.filter((t) => time > t).length : 0
  const waiting = time >= at('all') && time < ALL_ARRIVE
  const empty = time < ALL_ARRIVE
  // The address stands under the last card, and moves down when new cards arrive.
  const running = time >= at('footer')
  const latest = pages.findLast((p) => p.arrives <= time)!
  const bottom = mix(rows - PAGE / PER_ROW, rows, ramp(time, latest.arrives, 0.6))
  const turning = paging ? Math.max(...NEXT.map((t) => ramp(time, t, 0.15) * (1 - ramp(time, t + 0.55, 0.3)))) : 0
  const moving = flowing && Math.abs(scrollAt(time + 0.05) - scroll) > 0.004
  const shownRows = flowing ? Array.from({ length: 3 }, (_, i) => Math.floor(scroll) + i) : [0, 1]

  return (
    <>
      <Storefront>
        <BehindGlass>
          <g transform={`translate(0 ${GLASS.y + 10 - scroll * ROW})`}>
            {shownRows.map((row) => Array.from({ length: PER_ROW }, (_, i) => {
              const known = flowing ? row < rows : !empty && turning < 0.5
              if (known) return <MenuCard key={`${row}-${i}`} x={cardX(i)} y={row * ROW} item={pizzaAt(page * PAGE + row * PER_ROW + i)} />
              const coming = flowing ? loading && !running && row < rows + 2 : true
              return coming && <Blank key={`${row}-${i}`} x={cardX(i)} y={row * ROW} time={time - i * 0.15} />
            }))}
            {running && <Footer y={bottom * ROW} w={w} done={rows * PER_ROW === TOTAL} />}
          </g>
        </BehindGlass>
        {paging && <Plate x={630} y={280} size={25} text={`${w.next} ›`} fill={turning > 0.2 ? color.ink : color.counter} />}
        {flowing && (
          <g>
            <rect x={GLASS.x + GLASS.width - 13} y={GLASS.y + 6} width={7} height={GLASS.height - 12} rx={3.5} fill="#0d231e" opacity={0.15} />
            <rect x={GLASS.x + GLASS.width - 13} y={GLASS.y + 6 + (scroll / rows) * (GLASS.height - 12)} width={7} height={(VIEW / rows) * (GLASS.height - 12)} rx={3.5} fill={color.ink} />
          </g>
        )}
      </Storefront>
      <Person x={92} y={PAVEMENT} look={4} time={time} mood={flowing ? (time > at('footer') + 3 && time < at('end') + 2 ? -0.5 : 1) : waiting || paging ? -0.6 : 0.4} arms={moving || turning > 0 ? 'point' : 'down'} />
      <Person x={250} y={PAVEMENT} look={OWNER} time={time} mood={0.6} walking={loading} arms={loading ? 'hold' : 'down'} />
      {loading && Array.from({ length: 3 }, (_, i) => <rect key={i} x={226 + i * 3} y={276 - i * 4} width={44} height={56} rx={4} fill="#fffdf6" stroke={color.counter} strokeWidth={2.5} />)}
      <Bubble x={92} y={180} shift={4} text={w.long} opacity={ramp(time, at('open') + 2) * show('open', 'all')} />
      <Bubble x={92} y={180} shift={4} text={w.wait} opacity={waiting ? ramp(time, at('all') + 1.6) : 0} />
      <Plate x={630} y={56} size={34} text="Infinite loading" opacity={show('name', 'once') + show('recap')} />

      <Board>
        {flowing ? <Strip time={time} w={w} scroll={scroll} rows={rows} loading={loading} />
          : <Count w={w} brought={empty ? 0 : paging ? (page + (turning > 0.5 ? 0 : 1)) * PAGE : TOTAL} read={time < ALL_ARRIVE ? 0 : paging ? (page + (turning > 0.5 ? 0 : 1)) * PAGE : clamp((time - ALL_ARRIVE) / 1.6) * PAGE} />}
      </Board>
      <Cut time={time} at={[at('near')]} />
    </>
  )
}

function Blank({ x, y, time }: { x: number; y: number; time: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={104} height={150} rx={8} fill="#fffdf6" stroke="#e6d9bb" strokeWidth={2} />
      <g fill="#cbd9d4" opacity={0.55 + Math.sin(time * 4) * 0.25}>
        <ellipse cx={52} cy={42} rx={36} ry={16} />
        <rect x={16} y={78} width={72} height={16} rx={8} />
        <rect x={28} y={108} width={48} height={28} rx={6} />
      </g>
    </g>
  )
}

/** The bottom of the page. Every new row pushes it further down. */
function Footer({ y, w, done }: { y: number; w: (typeof words)[Lang]; done: boolean }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x={GLASS.x} width={GLASS.width} height={120} fill={color.ink} />
      {done && <text x={630} y={36} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.cheese}>{w.all}</text>}
      <text x={630} y={done ? 72 : 42} fontSize={26} fontWeight={650} textAnchor="middle" fill="#fff">{w.street}</text>
    </g>
  )
}

/** All cards as small squares: how many were brought, and how many were read. */
function Count({ w, brought, read }: { w: (typeof words)[Lang]; brought: number; read: number }) {
  const lane = (y: number, label: string, amount: number, fill: string) => (
    <g>
      <RowLabel y={y + 29}>{label}</RowLabel>
      {Array.from({ length: TOTAL }, (_, i) => (
        <rect key={i} x={150 + (i % 30) * 22.5} y={y + Math.floor(i / 30) * 24} width={18} height={19} rx={3} fill={i < amount ? fill : color.track} />
      ))}
      <text x={932} y={y + 32} fontSize={30} fontWeight={750} textAnchor="end" fill={color.ink}>{Math.round(amount)}</text>
    </g>
  )
  return (
    <g>
      {lane(390, w.cards, brought, color.counter)}
      {lane(464, w.read, read, '#d9930d')}
    </g>
  )
}

const COLUMN = 50
const left = 176
/** The list from above: each column is one row of cards, the frame is the window. */
function Strip({ time, w, scroll, rows, loading }: { time: number; w: (typeof words)[Lang]; scroll: number; rows: number; loading: boolean }) {
  const asked = pages.filter((page) => page.asked <= time).length
  const again = time > at('once') + 4.6 && time < at('late')
  const near = scroll + VIEW > rows - MARGIN
  const done = rows * PER_ROW === TOTAL
  return (
    <g>
      <RowLabel y={432}>{w.cards}</RowLabel>
      {Array.from({ length: TOTAL / PER_ROW }, (_, column) => Array.from({ length: PER_ROW }, (_, i) => {
        const here = column < rows
        const coming = loading && !here && column < rows + 2
        return (
          <rect key={`${column}-${i}`} x={left + column * COLUMN + 4} y={386 + i * 16} width={COLUMN - 8} height={13} rx={3}
            fill={here ? color.counter : coming ? '#e9b949' : color.track} opacity={coming ? 0.6 + Math.sin(time * 6) * 0.3 : 1} />
        )
      }))}
      <rect x={left + scroll * COLUMN} y={378} width={VIEW * COLUMN} height={94} rx={8} fill="none" stroke={color.ink} strokeWidth={5} />
      {!done && <path d={`M${left + (rows - MARGIN) * COLUMN} 376V476`} stroke={color.sauce} strokeWidth={5} strokeDasharray="7 5" opacity={near ? 1 : 0.6} />}
      <text x={932} y={434} fontSize={30} fontWeight={750} textAnchor="end" fill={color.ink}>{rows * PER_ROW}</text>
      <RowLabel y={514}>{w.asked}</RowLabel>
      <Node x={226} y={506} width={92} height={38} size={24} text={`${asked} ${w.times}`} fill={color.track} />
      <Node x={390} y={506} width={184} height={38} size={23} text={loading ? w.coming : done ? w.all.split(',')[0]! : w.quiet} fill={loading ? '#e9b949' : color.track} opacity={done ? 0 : 1} />
      <Node x={600} y={506} width={92} height={38} size={24} text={`+1 ${w.times}`} fill="#fff" stroke={color.sauce} dashed opacity={again ? ramp(time, at('once') + 4.6, 0.3) : 0} />
      <Mark x={672} y={506} ok={false} opacity={again ? ramp(time, at('once') + 5) : 0} />
    </g>
  )
}
