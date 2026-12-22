import { during, ease, follow, ramp, type Keyframe, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { GLASS, PAVEMENT, Storefront } from '../../../shop/Storefront'
import { BehindGlass, pizzaAt } from '../../../shop/Window'
import type { SceneProps } from '../../types'
import { ROW_HEIGHT, script, TOTAL, visibleRows } from './script'

const { at } = script
const words = {
  en: { heavy: 'So heavy!', hung: 'Drawn', seen: 'Seen', all: 'All cards', above: 'cards above', fetch: 'fetch', draw: 'draw', kitchen: 'Kitchen', list: 'List', screen: 'Screen', search: 'Search', none: 'not found', exists: 'in the list', drawn: 'on the page' },
  tr: { heavy: 'Çok ağır!', hung: 'Çizilen', seen: 'Görünen', all: 'Bütün kartlar', above: 'kart yukarıda kaldı', fetch: 'getir', draw: 'çiz', kitchen: 'Mutfak', list: 'Liste', screen: 'Ekran', search: 'Ara', none: 'bulunamadı', exists: 'listede', drawn: 'sayfada' },
} satisfies Record<Lang, Record<string, string>>

/** Drawn height of one row. Four of them fill the window. */
const ROW = GLASS.height / 4

const scrolling: Keyframe[] = [
  [at('only') + 0.5, 4000], [at('move') + 1, 4000], [at('move') + 7, 4009],
  [at('height') + 2.4, 4009], [at('height') + 5.4, 8200], [at('find'), 8200],
]
/** The number of the first card in the window, with a fraction while it moves. */
function positionAt(time: number) {
  if (time >= at('only')) return follow(scrolling, time, ease)
  // With 10,000 cards the picture only catches up twice a second.
  const slow = Math.floor((time - at('all') - 2) * 2) / 2
  return Math.max(0, Math.min(3, slow * 0.7))
}

const numberText = (value: number, lang: Lang) => value.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const virtual = time >= at('only')
  const position = positionAt(time)
  const hung = virtual ? visibleRows(position * ROW_HEIGHT) : Array.from({ length: 12 }, (_, i) => Math.floor(position) - 3 + i).filter((i) => i >= 0)
  const everywhere = virtual ? 0 : ramp(time, at('all') + 0.6, 1.4)
  const outside = virtual ? ramp(time, at('only') + 2.4, 0.6) * (1 - ramp(time, at('name') - 0.6, 0.6)) : everywhere
  const y = (index: number) => GLASS.y + (index - position) * ROW
  const row = (index: number) => <Row key={index} y={y(index)} index={index} lang={lang} />
  const thumb = position / (TOTAL - 4)
  const moving = virtual && Math.abs(positionAt(time + 0.05) - position) > 0.004

  return (
    <>
      <Storefront>
        <BehindGlass>{hung.map(row)}</BehindGlass>
        <rect x={900} y={GLASS.y + 6} width={14} height={GLASS.height - 12} rx={7} fill="#dbe6e2" />
        <rect x={900} y={GLASS.y + 6 + thumb * (GLASS.height - 40)} width={14} height={28} rx={7} fill={color.ink} />
      </Storefront>
      {outside > 0 && (
        <g opacity={outside * (virtual ? 0.85 : 0.75)}>
          {hung.filter((i) => y(i) < GLASS.y - 2 || y(i) > GLASS.y + GLASS.height - ROW + 2).map((i) => {
            const above = y(i) < GLASS.y
            return (
              <g key={i} clipPath={`url(#${above ? 'above' : 'below'}-glass)`}>
                {row(i)}
                <rect x={350} y={y(i) + 3} width={538} height={ROW - 6} rx={6} fill="none" stroke={color.sauce} strokeWidth={4} strokeDasharray="9 7" />
              </g>
            )
          })}
          <clipPath id="above-glass"><rect width={960} height={GLASS.y} /></clipPath>
          <clipPath id="below-glass"><rect y={GLASS.y + GLASS.height} width={960} height={368 - GLASS.y - GLASS.height} /></clipPath>
        </g>
      )}
      <Person x={92} y={PAVEMENT} look={3} time={time} mood={virtual ? 1 : time > at('all') + 2 ? -0.7 : 0.4} arms={moving || (!virtual && time > at('all') + 2 && time < at('see')) ? 'point' : 'down'} />
      <Person x={250} y={PAVEMENT} look={OWNER} time={time} mood={virtual ? 1 : time > at('all') + 1 ? -0.9 : 0.5} />
      <Bubble x={246} y={142} shift={-52} text={w.heavy} opacity={ramp(time, at('all') + 2.4) * show('all', 'see')} />
      <Plate x={630} y={56} size={34} text="Virtual scrolling" opacity={show('name', 'versus') + show('recap')} />

      <Board>
        {time >= at('versus') && time < at('find') ? <Versus time={time} w={w} />
          : time >= at('find') && time < at('recap') ? <Find time={time} w={w} lang={lang} />
          : time >= at('move') && time < at('height') ? <Sum position={position} hung={hung} w={w} lang={lang} />
          : <Drawn time={time} w={w} lang={lang} virtual={virtual} everywhere={everywhere} position={position} />}
      </Board>
      <Cut time={time} at={[at('only')]} />
    </>
  )
}

function Row({ y, index, lang }: { y: number; index: number; lang: Lang }) {
  const item = pizzaAt(index)
  return (
    <g transform={`translate(350 ${y + 3})`}>
      <rect width={538} height={ROW - 6} rx={6} fill="#fffdf6" stroke="#e6d9bb" strokeWidth={2} />
      <text x={16} y={31} fontSize={23} fontWeight={650} fill={color.inkSoft}>{numberText(index + 1, lang)}</text>
      <Pizza x={148} y={21} size={30} order={item.order} baked={0.8} />
      <text x={200} y={32} fontSize={25} fontWeight={700} fill={color.ink}>{item.name}</text>
      <rect x={452} y={7} width={72} height={32} rx={5} fill={color.counter} />
      <text x={488} y={31} fontSize={22} fontWeight={700} textAnchor="middle" fill="#fff">{item.price}</text>
    </g>
  )
}

/** How many cards are drawn, next to how many are seen, and where we are in the list. */
function Drawn({ time, w, lang, virtual, everywhere, position }: {
  time: number; w: (typeof words)[Lang]; lang: Lang; virtual: boolean; everywhere: number; position: number
}) {
  const drawn = virtual ? 6 : Math.round(4 + everywhere * (TOTAL - 4))
  const showList = virtual && time >= at('height')
  const x = 190 + (position / TOTAL) * 720
  return (
    <g>
      {showList ? (
        <g>
          <RowLabel y={402}>{w.all}: {numberText(TOTAL, lang)}</RowLabel>
          <rect x={190} y={416} width={720} height={38} rx={6} fill="#fff" stroke={color.muted} strokeWidth={3} strokeDasharray="8 6" />
          <rect x={x - 7} y={410} width={14} height={50} rx={4} fill={color.counter} />
          <text x={x} y={400} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{numberText(Math.floor(position) + 1, lang)}</text>
          <RowLabel y={510}>{w.hung}</RowLabel>
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={190 + i * 40} y={486} width={32} height={32} rx={5} fill={color.counter} />)}
          <text x={446} y={512} fontSize={30} fontWeight={750} fill={color.ink}>6</text>
        </g>
      ) : (
        <g>
          <RowLabel y={430}>{w.hung}</RowLabel>
          <rect x={170} y={400} width={600} height={44} rx={7} fill={color.track} />
          {virtual ? Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={174 + i * 44} y={404} width={36} height={36} rx={5} fill={i === 0 || i === 5 ? '#fff' : color.counter} stroke={color.counter} strokeWidth={3} strokeDasharray={i === 0 || i === 5 ? '6 5' : undefined}
              opacity={ramp(time, i === 0 || i === 5 ? at('only') + 3 : at('only') + 0.8)} />
          )) : <rect x={170} y={400} width={24 + everywhere * 576} height={44} rx={7} fill={everywhere > 0.1 ? color.sauce : color.counter} />}
          <text x={796} y={432} fontSize={32} fontWeight={750} fill={color.ink}>{numberText(drawn, lang)}</text>
          <RowLabel y={502}>{w.seen}</RowLabel>
          <rect x={170} y={472} width={600} height={44} rx={7} fill={color.track} />
          {Array.from({ length: 4 }, (_, i) => <rect key={i} x={174 + (i + (virtual ? 1 : 0)) * 44} y={476} width={36} height={36} rx={5} fill={color.leaf} />)}
          <text x={796} y={504} fontSize={32} fontWeight={750} fill={color.ink}>4</text>
        </g>
      )}
    </g>
  )
}

/** The sum behind it: how far, divided by the height of a row. */
function Sum({ position, hung, w, lang }: { position: number; hung: number[]; w: (typeof words)[Lang]; lang: Lang }) {
  const first = Math.floor(position)
  return (
    <g>
      <text className="code" x={28} y={416} fontSize={25} fontWeight={650} fill={color.ink}>
        {numberText(Math.round(position * ROW_HEIGHT), lang)} ÷ {ROW_HEIGHT} →
      </text>
      <Node x={400} y={408} width={128} height={44} text={numberText(first, lang)} size={26} fill={color.cheese} />
      <text x={482} y={416} fontSize={24} fontWeight={650} fill={color.inkSoft}>{w.above}</text>
      {hung.map((index, i) => {
        const spare = index < first || index > first + 3
        return (
          <Node key={index} x={98 + i * 153} y={484} width={138} height={52} text={numberText(index + 1, lang)} size={26}
            fill={spare ? '#fff' : color.counter} ink={spare ? color.ink : '#fff'} stroke={spare ? color.counter : 'none'} dashed={spare} />
        )
      })}
    </g>
  )
}

/** Two different jobs on the same road: from kitchen to list, from list to screen. */
function Versus({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const second = ramp(time, at('versus') + 5.2, 0.6)
  const first = ramp(time, at('versus') + 2, 0.6)
  const dots = (from: number, to: number, on: number) => on > 0 && [0, 1, 2].map((i) => {
    const p = (time * 0.6 + i / 3) % 1
    return <rect key={i} x={from + p * (to - from) - 9} y={426} width={18} height={24} rx={3} fill="#fffdf6" stroke={color.ink} strokeWidth={2.5} opacity={on * Math.sin(p * Math.PI)} />
  })
  return (
    <g>
      <Node x={116} y={438} width={170} height={62} text={w.kitchen} size={26} fill={color.ink} ink="#fff" />
      <Node x={480} y={438} width={150} height={62} text={w.list} size={26} fill={color.counter} ink="#fff" />
      <Node x={844} y={438} width={170} height={62} text={w.screen} size={26} fill={color.ink} ink="#fff" />
      <Arrow from={[214, 438]} to={[394, 438]} stroke={color.muted} />
      <Arrow from={[566, 438]} to={[748, 438]} stroke={color.muted} />
      {dots(220, 384, first)}
      {dots(572, 738, second)}
      <g fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>
        <text x={304} y={408} opacity={first}>{w.fetch}</text>
        <text x={656} y={408} opacity={second}>{w.draw}</text>
      </g>
      <Node x={304} y={504} width={236} height={42} text="infinite loading" size={23} fill={color.cheese} opacity={first} />
      <Node x={656} y={504} width={236} height={42} text="virtual scrolling" size={23} fill={color.cheese} opacity={second} />
    </g>
  )
}

/** The card is in the list, but the page search only looks at what is drawn. */
function Find({ time, w, lang }: { time: number; w: (typeof words)[Lang]; lang: Lang }) {
  const word = numberText(127, lang)
  const typed = ramp(time, at('find') + 2, 0.3)
  const result = ramp(time, at('find') + 3.4)
  return (
    <g>
      <RowLabel y={462}>{w.search}</RowLabel>
      <rect x={120} y={426} width={220} height={56} rx={28} fill="#fff" stroke={color.ink} strokeWidth={4} />
      <text x={148} y={464} fontSize={28} fontWeight={650} fill={color.ink} opacity={typed}>{word}</text>
      <path d="M300 446a10 10 0 1 0 .1 0M307 462l9 9" stroke={color.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Arrow from={[360, 446]} to={[430, 424]} stroke={color.muted} opacity={result} />
      <Arrow from={[360, 462]} to={[430, 486]} stroke={color.muted} opacity={result} />
      <g opacity={result}>
        <Node x={600} y={418} width={310} height={52} text={`${w.exists}: ${word}`} size={25} />
        <Mark x={792} y={418} ok />
        <Node x={600} y={490} width={310} height={52} text={`${w.drawn}: ${w.none}`} size={25} fill="#fff" stroke={color.sauce} dashed />
        <Mark x={792} y={490} ok={false} />
      </g>
    </g>
  )
}
