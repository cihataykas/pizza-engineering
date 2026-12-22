import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, orderColor } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Paper } from '../../../shop/Props'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { cursorPage, offsetPage } from './pages'
import { script } from './script'

const { at } = script
const words = {
  en: { all: 'All orders,\nplease!', page: 'Page', next: 'Next\npage', again: '97 again?', skip: 'skip', take: 'take', orders: 'orders', offset: 'offset', cursor: 'cursor', million: '1,000,000', jump: 'Page 50?', count: 'counting…', heavy: 'Whoa…' },
  tr: { all: 'Bütün siparişler\nlütfen!', page: 'Sayfa', next: 'Sonraki\nsayfa', again: 'Yine 97 mi?', skip: 'atla', take: 'al', orders: 'sipariş', offset: 'offset', cursor: 'cursor', million: '1.000.000', jump: '50. sayfa?', count: 'sayıyor…', heavy: 'Eyvah…' },
} satisfies Record<Lang, Record<string, string>>

const SIZE = 4
const orders = Array.from({ length: 16 }, (_, i) => 100 - i)
const names = ['Ada', 'Can', 'Efe', 'Ela', 'Mia', 'Leo', 'Ali']
const [OWNER_X, STAND, SHELF] = [118, 356, 760] as const

/** The pages in the order they are carried to the stand. */
interface Load { arrives: number; ids: number[]; page: number }
const loads: Load[] = [
  { arrives: at('page') + 2.2, ids: offsetPage(orders, 0, SIZE), page: 1 },
  { arrives: at('page') + 5.6, ids: offsetPage(orders, SIZE, SIZE), page: 2 },
  { arrives: at('name') + 3, ids: offsetPage(orders, SIZE * 2, SIZE), page: 3 },
  { arrives: at('offset') + 1.2, ids: offsetPage(orders, 0, SIZE), page: 1 },
  { arrives: at('offset') + 5, ids: offsetPage(orders, SIZE, SIZE), page: 2 },
  { arrives: at('new') + 0.2, ids: offsetPage(orders, 0, SIZE), page: 1 },
  { arrives: at('twice') + 2, ids: offsetPage([101, ...orders], SIZE, SIZE), page: 2 },
  { arrives: at('cursor') + 0.1, ids: offsetPage(orders, 0, SIZE), page: 1 },
  { arrives: at('cursor') + 4.6, ids: cursorPage([101, ...orders], 97, SIZE), page: 2 },
]
const arrived = at('new') + 2

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const paged = time >= at('page')
  const load = loads.findLast((l) => l.arrives <= time)
  const coming = loads.find((l) => l.arrives > time)
  // The waiter leaves the shelf shortly before a page arrives, then walks back.
  const near = coming ? clamp(1 - (coming.arrives - time) / 1.3) : 0
  const away = load ? clamp((time - load.arrives) / 1.3) : 1
  const quick = coming && (coming.arrives === loads[5]!.arrives || coming.arrives === loads[7]!.arrives)
  const waiterX = !paged
    ? follow([[at('all') + 0.6, 860], [at('all') + 5.6, 470]], time)
    : near > 0 && !quick ? mix(640, 484, ease(near)) : mix(484, 640, ease(away))
  const moving = !paged ? time > at('all') + 0.6 && time < at('all') + 5.6 : (near > 0 && near < 1 && !quick) || (away > 0 && away < 1)
  const repeated = time >= at('twice') + 2 && time < at('cursor')

  return (
    <>
      <PlainWall tint="#c9a77a" />
      <Shelves />
      <Stand />
      {paged && load && <Page load={load} title={w.page} bad={repeated ? 97 : undefined} drop={ramp(time, load.arrives, 0.35)} />}
      <Person x={OWNER_X} y={364} look={OWNER} time={time} mood={repeated ? -0.7 : !paged && time > at('all') + 3 ? -0.6 : 0.8} arms={!paged && time < at('all') ? 'wave' : paged && near > 0 ? 'point' : 'down'} />
      <Person x={waiterX} y={364} look={WAITER} time={time} facing={!paged || near > 0 ? -1 : away < 1 ? 1 : -1} walking={moving} mood={paged ? 0.7 : -0.6} arms="hold" />
      {!paged && time > at('all') + 0.6 && <Tower x={waiterX} time={time} />}
      {paged && near > 0 && !quick && <Paper x={waiterX - 26} y={262} width={52} height={62}><path d="M9 14H43M9 27H43M9 40H43M9 53H32" stroke={color.inkSoft} strokeWidth={4} /></Paper>}

      <Bubble x={OWNER_X} y={146} shift={26} text={w.all} opacity={show('open', 'all')} />
      <Bubble x={OWNER_X} y={146} shift={-4} text={w.next} opacity={paged && time < at('deep') && near > 0 && !quick && coming!.page > 1 ? ramp(near, 0, 0.3) : 0} />
      <Bubble x={OWNER_X} y={146} shift={0} text={w.again} opacity={ramp(time, at('twice') + 3) * show('twice', 'cursor')} />
      <Bubble x={OWNER_X} y={146} shift={0} text={w.jump} opacity={show('limits', 'recap')} />
      <Plate x={610} y={40} size={34} text={time >= at('offset') && time < at('new') ? 'Offset' : time >= at('cursor') && time < at('deep') ? 'Cursor' : 'Pagination'}
        opacity={show('name', 'offset') + show('offset', 'new') + show('cursor', 'deep') + show('recap')} />

      <Board>
        {!paged ? <Loading time={time} w={w} />
          : time >= at('deep') && time < at('limits') ? <Deep time={time} w={w} />
          : time >= at('limits') && time < at('recap') ? <NoJump time={time} w={w} />
          : <Strip time={time} w={w} load={load} repeated={repeated} />}
      </Board>
      <Cut time={time} at={[at('page'), at('new'), at('cursor')]} />
    </>
  )
}

function Shelves() {
  const tones = ['#8a5aa8', color.sauce, color.leaf, '#d9930d', '#4b6cb0', '#2f8f94']
  return (
    <g>
      <rect x={SHELF - 66} y={66} width={260} height={286} rx={4} fill={color.woodDark} />
      <rect x={SHELF - 56} y={76} width={240} height={268} fill="#4d2f18" />
      {[0, 1, 2].map((row) => (
        <g key={row}>
          {Array.from({ length: 12 }, (_, i) => {
            const height = 58 + ((i * 7 + row * 5) % 4) * 5
            return <rect key={i} x={SHELF - 52 + i * 19.5} y={156 + row * 89 - height} width={17} height={height} rx={2} fill={tones[(i * 5 + row * 2) % 6]} />
          })}
          <g fill="#fff4dc" opacity={0.85}>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={SHELF - 48 + i * 19.5} y={126 + row * 89} width={9} height={14} rx={1} />)}</g>
          <rect x={SHELF - 58} y={156 + row * 89} width={244} height={9} fill={color.wood} />
        </g>
      ))}
    </g>
  )
}

function Stand() {
  return (
    <g>
      <path d={`M${STAND} 300L${STAND - 44} 362M${STAND} 300L${STAND + 44} 362`} stroke={color.woodDark} strokeWidth={9} strokeLinecap="round" />
      <rect x={STAND - 98} y={64} width={196} height={246} rx={6} fill={color.wood} />
      <rect x={STAND - 90} y={72} width={180} height={230} rx={4} fill="#8c5a30" />
      <rect x={STAND - 104} y={300} width={208} height={12} rx={4} fill={color.woodDark} />
    </g>
  )
}

function Page({ load, title, bad, drop }: { load: Load; title: string; bad?: number; drop: number }) {
  return (
    <Paper x={STAND - 84} y={76 - (1 - drop) * 14} width={168} height={222} opacity={drop}>
      <text x={84} y={32} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.sauce}>{title} {load.page}</text>
      {load.ids.map((id, i) => (
        <g key={id} transform={`translate(0 ${44 + i * 43})`}>
          {id === bad && <rect x={6} y={2} width={156} height={38} rx={5} fill="#ffd9cf" stroke={color.sauce} strokeWidth={3} />}
          <circle cx={26} cy={21} r={9} fill={orderColor[id % 3]} />
          <text x={44} y={29} fontSize={23} fontWeight={700} fill={color.ink}>{id}</text>
          <text x={98} y={29} fontSize={21} fill={color.inkSoft}>{names[id % names.length]}</text>
        </g>
      ))}
    </Paper>
  )
}

/** Far too much paper for one person. */
function Tower({ x, time }: { x: number; time: number }) {
  const sheets = 34
  return (
    <g>
      {Array.from({ length: sheets }, (_, i) => (
        <rect key={i} x={x - 34 + Math.sin(time * 3 + i * 0.12) * i * 0.7} y={300 - i * 7.6} width={68} height={6.6} rx={1.5} fill={i % 5 ? '#fffdf6' : '#f1dfb4'} stroke="#cdbf98" strokeWidth={0.8} />
      ))}
    </g>
  )
}

function Loading({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const part = clamp((time - at('all')) / 7) * 0.06
  return (
    <g>
      <text x={40} y={424} fontSize={30} fontWeight={700} fill={color.ink}>{w.million} {w.orders}</text>
      <rect x={40} y={448} width={880} height={44} rx={8} fill={color.track} />
      <rect x={40} y={448} width={880 * part} height={44} rx={8} fill={color.sauce} />
      <text x={920} y={424} fontSize={30} fontWeight={700} textAnchor="end" fill={color.sauce} opacity={ramp(time, at('all'))}>{lang(w, Math.round(part * 100))}</text>
    </g>
  )
}
const lang = (w: (typeof words)[Lang], percent: number) => (w === words.tr ? `%${percent}` : `${percent}%`)

const cardX = (place: number) => 58 + place * 65

/** The table as the database sees it, newest first. A frame shows the page. */
function Strip({ time, w, load, repeated }: { time: number; w: (typeof words)[Lang]; load?: Load; repeated: boolean }) {
  const shift = time >= at('new') ? ramp(time, arrived, 0.8) : 0
  const place = (id: number) => 100 - id + shift
  const counting = (time >= at('offset') + 2 && time < at('new')) || (time >= at('twice') + 0.5 && time < at('cursor'))
  const byCursor = time >= at('cursor') + 2 && time < at('deep')
  const first = load ? place(load.ids[0]!) : 0
  const seen = time >= at('new') ? [100, 99, 98, 97] : []
  return (
    <g>
      {[...(shift > 0 ? [101] : []), ...orders].map((id) => {
        const p = place(id)
        if (p > 13.4) return null
        const inPage = load?.ids.includes(id)
        return (
          <g key={id} transform={`translate(${cardX(p)} ${id === 101 ? mix(396, 452, shift) : 452})`} opacity={id === 101 ? shift : 1}>
            <rect x={-28} y={-27} width={56} height={54} rx={6} fill={id === 101 ? color.cheese : inPage ? color.counter : color.track} />
            <text y={9} fontSize={25} fontWeight={700} textAnchor="middle" fill={inPage && id !== 101 ? '#fff' : color.ink}>{id}</text>
            {seen.includes(id) && !inPage && <path d="M-9 36L-3 42L9 30" stroke={color.leaf} strokeWidth={4} fill="none" strokeLinecap="round" />}
          </g>
        )
      })}
      {load && <rect x={cardX(first) - 34} y={418} width={65 * SIZE + 3} height={68} rx={9} fill="none" stroke={repeated ? color.sauce : color.ink} strokeWidth={4} />}
      {repeated && <Mark x={cardX(first)} y={402} ok={false} r={15} opacity={ramp(time, at('twice') + 3)} />}
      {counting && (
        <g>
          <path d={`M${cardX(0) - 26} 504H${cardX(3) + 26}`} stroke={color.muted} strokeWidth={5} strokeLinecap="round" />
          <text x={cardX(1.5)} y={530} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.skip} 4</text>
          <path d={`M${cardX(4) - 26} 504H${cardX(7) + 26}`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
          <text x={cardX(5.5)} y={530} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.take} 4</text>
        </g>
      )}
      {byCursor && (
        <g opacity={ramp(time, at('cursor') + 2)}>
          <path d={`M${cardX(4.5) - 9} 392H${cardX(4.5) + 9}V432L${cardX(4.5)} 424L${cardX(4.5) - 9} 432Z`} fill={color.sauce} />
          <path d={`M${cardX(4.5)} 426V490`} stroke={color.sauce} strokeWidth={4} />
          <text x={cardX(4.5)} y={518} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w === words.tr ? '97’den sonra' : 'after 97'}</text>
        </g>
      )}
    </g>
  )
}

/** Offset has to walk past every row. The cursor finds its place through the index. */
function Deep({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const walk = clamp((time - at('deep') - 1) / 6.5) * 0.8
  const jump = ease(clamp((time - at('deep') - 3.4) / 0.5))
  return (
    <g>
      {[0, 1].map((i) => {
        const y = 418 + i * 68
        const p = i ? jump : walk
        const x = 170 + p * 660
        return (
          <g key={i}>
            <text x={28} y={y + 9} fontSize={26} fontWeight={650} fill={color.ink}>{i ? w.cursor : w.offset}</text>
            <rect x={170} y={y - 20} width={660} height={40} rx={7} fill={color.track} />
            {i === 0 && <rect x={170} y={y - 20} width={p * 660} height={40} rx={7} fill={color.sauce} opacity={0.8} />}
            {i === 1 && jump > 0 && <path d={`M170 ${y - 18}Q${(170 + x) / 2} ${y - 52} ${x} ${y - 18}`} stroke={color.leaf} strokeWidth={4} fill="none" strokeDasharray="9 7" />}
            <rect x={830} y={y - 22} width={52} height={44} rx={6} fill={color.counter} />
            <text x={856} y={y + 9} fontSize={26} fontWeight={700} textAnchor="middle" fill="#fff">4</text>
            <Mark x={918} y={y} ok={i === 1} r={16} opacity={i ? jump : ramp(time, at('deep') + 5.5)} />
          </g>
        )
      })}
    </g>
  )
}

function NoJump({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const pages = [1, 2, 3]
  return (
    <g>
      {pages.map((page, i) => (
        <g key={page}>
          <Node x={96 + i * 170} y={440} width={110} height={60} size={27} text={`${w.page} ${page}`.replace(/^(\S+) (\d)$/, w === words.tr ? '$2. s.' : 'p. $2')} fill={color.counter} ink="#fff" opacity={ramp(time, at('limits') + 0.4 + i * 0.8)} />
          <Arrow from={[158 + i * 170, 440]} to={[204 + i * 170, 440]} stroke={color.leaf} opacity={ramp(time, at('limits') + 0.9 + i * 0.8)} />
        </g>
      ))}
      <text x={600} y={450} fontSize={34} fontWeight={700} fill={color.muted}>…</text>
      <Node x={806} y={440} width={150} height={60} size={27} text={w === words.tr ? '50. s.' : 'p. 50'} dashed stroke={color.muted} fill="#fff" />
      <path d={`M96 474Q440 548 ${mix(96, 800, ramp(time, at('limits') + 3.2, 1))} 476`} stroke={color.sauce} strokeWidth={4} strokeDasharray="10 8" fill="none" opacity={ramp(time, at('limits') + 3.2)} />
      <Mark x={440} y={510} ok={false} r={19} opacity={ramp(time, at('limits') + 4.4)} />
    </g>
  )
}
