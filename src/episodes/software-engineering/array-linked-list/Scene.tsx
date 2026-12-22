import { clamp, during, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { ChainBox, NamedJar, PlaceShelf } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { insert, path, PLACES, reads, ROW, SPOTS } from './jars'
import { script } from './script'

const { at } = script
const words = {
  en: {
    j0: 'Olive', j1: 'Corn', j2: 'Basil', j3: 'Onion', j4: 'Tuna', j5: 'Salt', fresh: 'Chili', where: 'Number 4,\nplease!', how: 'Where do\nthey go?', got: 'Got it!', move: 'Move over!', easy: 'Done!', open: 'opened', steps: '1 step', moved: 'moved',
    find: 'Find by number', add: 'Add in the middle', end: 'end', memory: 'Memory', reads: 'reads', read: 'read', place: 'Place', fast: 'at once', slow: 'step by step', push: 'move the rest', notes: 'two notes', none: '0 moved',
  },
  tr: {
    j0: 'Zeytin', j1: 'Mısır', j2: 'Roka', j3: 'Soğan', j4: 'Ton', j5: 'Tuz', fresh: 'Acı', where: '4 numara\nlütfen!', how: 'Nereye\nkoysak?', got: 'Buldum!', move: 'Kayın biraz!', easy: 'Tamam!', open: 'açıldı', steps: '1 adım', moved: 'kaydı',
    find: 'Numarayla bul', add: 'Ortaya ekle', end: 'son', memory: 'Bellek', reads: 'okuma', read: 'okuma', place: 'Yer', fast: 'hemen', slow: 'adım adım', push: 'gerisi kayar', notes: 'iki not', none: '0 kaydı',
  },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const KEYS = ['j0', 'j1', 'j2', 'j3', 'j4', 'j5'] as const
const TONES = ['#6d7a2e', '#e3b52f', '#2b8a57', '#a5639b', '#d98a6a', '#a9bcc4'] as const
const FRESH = '#d8412f'
const WANTED = 4
const GAP = 2

/** When jar number `i` moves over to make room. The last one has to move first. */
const pushAt = (i: number) => at('push') + 2.6 + (KEYS.length - 1 - i) * 0.75
const pushed = insert([...KEYS] as string[], GAP, 'fresh')

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const chain = (time >= at('chain') && time < at('name')) || (time >= at('pointer') && time < at('limits'))
  const both = (time >= at('name') && time < at('memory')) || time >= at('recap')

  return (
    <>
      <PlainWall tint="#c9a77a" />
      {both ? <Both {...part} /> : chain ? <Chain {...part} /> : <ShelfScene {...part} />}
      <Plate x={500} y={36} size={30} text="Array" opacity={show('memory', 'pointer')} />
      <Plate x={500} y={36} size={30} text="Linked list" opacity={show('pointer', 'limits')} />

      <Board>
        {time < at('chain') ? <Places {...part} />
          : time < at('name') ? <Links {...part} />
          : time < at('memory') ? <Names {...part} />
          : time < at('recap') ? <Memory {...part} />
          : <Table {...part} />}
      </Board>
      <Cut time={time} at={[at('chain'), at('name'), at('memory'), at('pointer'), at('limits'), at('recap')]} />
    </>
  )
}

const SHELF = { x: 306, y: 192, step: 80 }
const SIZE = 0.64
const placeX = (i: number) => SHELF.x + i * SHELF.step

function ShelfScene({ time, w }: Part) {
  const opening = time < at('shelf')
  const asked = time >= at('shelf') && time < at('push')
  const pushing = time >= at('push') && time < at('chain')
  const taken = asked ? ramp(time, at('shelf') + 4.6, 0.7) - ramp(time, at('shelf') + 6.8, 0.7) : 0
  const walk = asked ? ramp(time, at('shelf') + 3.4, 1.1) : pushing ? 0.42 : 0
  const x = mix(116, placeX(WANTED) - 56, walk)
  const fresh = ramp(time, at('push') + 6.3, 0.8)
  return (
    <g>
      <PlaceShelf {...SHELF} places={PLACES} active={asked && time > at('shelf') + 3 ? WANTED : pushing ? GAP : undefined} />
      {KEYS.map((key, i) => {
        const over = pushing && i >= GAP ? ramp(time, pushAt(i), 0.6) : 0
        const drop = opening ? ramp(time, at('open') + 3 + i * 0.35, 0.6) : 1
        const mine = i === WANTED ? taken : 0
        return (
          <g key={key} opacity={mine > 0 ? 0 : 1} transform={`translate(${opening ? mix(330 + i * 90, placeX(i), drop) : placeX(i + over)} ${mix(opening ? 366 : 0, SHELF.y, drop)})`}>
            <NamedJar x={0} y={0} width={68} text={w[key]} tone={TONES[i]!} glow={i === WANTED && asked ? ramp(time, at('shelf') + 3.4) : 0} />
          </g>
        )
      })}
      <Person x={x} y={364} look={OWNER} time={time} mood={pushing && fresh < 1 ? -0.4 : 0.9} walking={walk > 0 && walk < 1 && asked} arms={pushing || taken > 0.3 ? 'point' : 'down'} scale={SIZE} />
      {taken > 0 && <NamedJar x={mix(placeX(WANTED), x + 58, taken)} y={mix(SHELF.y, 354, taken)} width={68} text={w[KEYS[WANTED]!]} tone={TONES[WANTED]!} glow={1} />}
      {pushing && <NamedJar x={mix(x + 58, placeX(GAP), fresh)} y={mix(354, SHELF.y, fresh)} width={68} text={w.fresh} tone={FRESH} />}
      <Bubble x={116} y={222} text={w.how} opacity={during(script, time, 'open', 'shelf')} />
      <Bubble x={116} y={222} text={w.where} opacity={asked ? 1 - ramp(time, at('shelf') + 3.1, 0.4) : 0} />
      {pushing && <Plate x={840} y={44} size={26} fill={color.sauce} text={`${KEYS.filter((_, i) => i >= GAP && time > pushAt(i) + 0.4).length} ${w.moved}`} />}
      {asked && <Plate x={840} y={44} size={26} fill={color.leaf} text={w.steps} opacity={ramp(time, at('shelf') + 4.4)} />}
    </g>
  )
}

/** The shelf the way a computer sees it: a row of numbered places. */
function Places({ time, w }: Part) {
  const pushing = time >= at('push')
  const fresh = ramp(time, at('push') + 6.3, 0.8)
  const X = (i: number) => 178 + i * 102
  return (
    <g opacity={ramp(time, at('open') + 0.6)}>
      <RowLabel y={452}>{w.place}</RowLabel>
      {Array.from({ length: PLACES }, (_, i) => (
        <g key={i}>
          <rect x={X(i) - 46} y={412} width={92} height={62} rx={7} fill={color.track} />
          <text x={X(i)} y={512} fontSize={27} fontWeight={750} textAnchor="middle" fill={(pushing ? i === GAP : i === WANTED && time > at('shelf') + 3) ? color.sauce : color.ink}>{i}</text>
        </g>
      ))}
      {KEYS.map((key, i) => {
        const over = pushing && i >= GAP ? ramp(time, pushAt(i), 0.6) : 0
        const wanted = !pushing && i === WANTED && time > at('shelf') + 3
        const arrives = time < at('shelf') ? ramp(time, at('open') + 3.2 + i * 0.35, 0.4) : 1
        return <Node key={key} opacity={arrives} x={X(i + over)} y={443} width={84} height={52} size={23} text={w[key]} fill={wanted ? color.sauce : over > 0 ? color.cheese : '#d5e6df'} ink={wanted ? '#fff' : color.ink} />
      })}
      {pushing && <Node x={X(GAP)} y={mix(400, 443, fresh)} width={84} height={52} size={23} text={w.fresh} fill={color.sauce} ink="#fff" opacity={fresh} />}
    </g>
  )
}

/** Where the boxes stand in the room. Three on the floor, three on small shelves. */
const BOXES = [[290, 350], [404, 190], [600, 350], [664, 190], [880, 350], [870, 190]] as const
const NEW_BOX = [448, 350] as const

function Chain({ time, w }: Part) {
  const inserting = time >= at('insert') && time < at('walk')
  const walking = time >= at('walk') && time < at('name')
  const pointer = time >= at('pointer')
  const drawn = (i: number) => (time < at('insert') ? ramp(time, at('chain') + 3 + i * 0.7, 0.6) : 1)
  const fresh = inserting ? ramp(time, at('insert') + 0.8, 0.8) : 0
  const first = inserting ? ramp(time, at('insert') + 2.4, 0.5) : 0
  const second = inserting ? ramp(time, at('insert') + 4, 0.5) : 0
  const opened = walking ? path(WANTED).filter((i) => time > at('walk') + 2.2 + i * 0.95).length : 0
  const newSpot = 5
  const link = (from: readonly [number, number], to: readonly [number, number], grow: number, stroke: string) => {
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
    const lean = clamp(dx * 0.2, 0, 34)
    const ends: [[number, number], [number, number]] = dy > 0
      ? [[from[0] + Math.min(56, 14 + dx * 0.3), from[1] + 14], [to[0] - 10, to[1] - 93]]
      : dy < 0 ? [[from[0] + 26 + lean * 0.4, from[1] - 92], [to[0] - lean, to[1] + 18]]
      : [[from[0] + 59, from[1] - 43], [to[0] - 61, to[1] - 43]]
    return <Arrow from={ends[0]} to={ends[1]} grow={grow} stroke={stroke} width={6} />
  }
  return (
    <g>
      {[1, 3, 5].map((i) => (
        <g key={i}>
          <rect x={BOXES[i]![0] - 68} y={190} width={136} height={10} rx={3} fill={color.wood} />
          <path d={`M${BOXES[i]![0] - 46} 200V214M${BOXES[i]![0] + 46} 200V214`} stroke={color.woodDark} strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
      {KEYS.map((key, i) => (
        <ChainBox key={key} x={BOXES[i]![0]} y={BOXES[i]![1]} text={w[key]} tone={TONES[i]!} spot={String(SPOTS[i])}
          next={i === 5 ? w.end : inserting && i === 1 && second > 0.5 ? String(newSpot) : String(SPOTS[i + 1])}
          fresh={i === 1 ? second : 0} glow={walking && opened > i ? 1 : 0} />
      ))}
      {fresh > 0 && <ChainBox x={NEW_BOX[0]} y={mix(320, NEW_BOX[1], fresh)} text={w.fresh} tone={FRESH} spot={String(newSpot)} next={first > 0.5 ? String(SPOTS[2]) : '?'} fresh={first} opacity={fresh} />}
      {KEYS.slice(0, 5).map((key, i) => {
        const cut = i === 1 && second > 0
        return <g key={key} opacity={cut ? 1 - second : 1}>{link(BOXES[i]!, BOXES[i + 1]!, drawn(i), walking && opened > i + 1 ? color.sauce : color.ink)}</g>
      })}
      {first > 0 && link(NEW_BOX, BOXES[2]!, first, color.sauce)}
      {second > 0 && link(BOXES[1]!, NEW_BOX, second, color.sauce)}
      {walking && path(WANTED).map((i) => i < opened && (
        <g key={i} transform={`translate(${BOXES[i]![0] + 50} ${BOXES[i]![1] - 88})`}>
          <circle r={19} fill={color.sauce} />
          <text y={8} fontSize={24} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
        </g>
      ))}
      <Person x={106} y={364} look={OWNER} time={time} mood={inserting || pointer ? 1 : walking ? -0.5 : 0.7} arms={inserting && second < 1 ? 'point' : 'down'} />
      <Bubble x={106} y={146} text={w.easy} opacity={Math.min(ramp(time, at('insert') + 5), during(script, time, 'insert', 'walk'))} />
      <Bubble x={106} y={146} text={w.where} opacity={walking ? 1 - ramp(time, at('walk') + 6.2, 0.4) : 0} />
      <Bubble x={106} y={146} text={w.got} opacity={Math.min(ramp(time, at('walk') + 6.6), during(script, time, 'walk', 'name'))} />
      {inserting && <Plate x={534} y={36} size={26} fill={color.leaf} text={w.none} opacity={ramp(time, at('insert') + 5)} />}
      {walking && <Plate x={534} y={36} size={26} fill={color.sauce} text={`${opened} ${w.open}`} />}
    </g>
  )
}

/** The chain laid out in its real order. */
function Links({ time, w }: Part) {
  const inserting = time >= at('insert') && time < at('walk')
  const opened = time >= at('walk') ? path(WANTED).filter((i) => time > at('walk') + 2.2 + i * 0.95).length : 0
  const room = inserting ? ramp(time, at('insert') + 0.8, 0.8) : 0
  const names = room > 0.5 ? pushed.items : ([...KEYS] as string[])
  const step = room > 0.5 ? 128 : 148
  const first = 960 / 2 - ((names.length - 1) * step) / 2
  return (
    <g>
      {names.map((key, i) => {
        const fresh = key === 'fresh'
        const x = first + i * step
        const grow = time < at('insert') ? ramp(time, at('chain') + 3 + i * 0.7, 0.6) : fresh ? ramp(time, at('insert') + 2.4, 0.5) : inserting && names[i + 1] === 'fresh' ? ramp(time, at('insert') + 4, 0.5) : 1
        return (
          <g key={key}>
            <Node x={x} y={448} width={94} height={58} size={24} text={w[key as keyof Words]} fill={fresh || i < opened ? color.sauce : '#d5e6df'} ink={fresh || i < opened ? '#fff' : color.ink} />
            {i < names.length - 1 && <Arrow from={[x + 52, 448]} to={[x + step - 53, 448]} grow={grow} width={5} stroke={i < opened - 1 ? color.sauce : color.ink} />}
            {time >= at('walk') && <text x={x} y={512} fontSize={26} fontWeight={750} textAnchor="middle" fill={i === WANTED ? color.sauce : color.inkSoft}>{i}</text>}
          </g>
        )
      })}
    </g>
  )
}

const PAIR = [[556, 350], [650, 198], [770, 350], [876, 198]] as const

/** The shelf and the boxes next to each other. */
function Both({ time, w }: Part) {
  const recap = time >= at('recap')
  const start = recap ? at('recap') : at('name')
  const second = recap ? 0.4 : 3.4
  return (
    <g>
      <PlaceShelf x={80} y={252} step={80} places={5} />
      {KEYS.slice(0, 4).map((key, i) => <NamedJar key={key} x={80 + i * 80} y={252} width={68} text={w[key]} tone={TONES[i]!} />)}
      <path d="M480 0V346" stroke="#fff" strokeWidth={5} />
      {PAIR.map(([x, y], i) => (
        <g key={i}>
          {i % 2 === 1 && <rect x={x - 62} y={y} width={124} height={10} rx={3} fill={color.wood} />}
          <ChainBox x={x} y={y} text={w[KEYS[i]!]} tone={TONES[i]!} spot={String(SPOTS[i])} next={i === 3 ? w.end : String(SPOTS[i + 1])} />
        </g>
      ))}
      <Arrow from={[574, 256]} to={[618, 212]} width={6} />
      <Arrow from={[690, 206]} to={[762, 254]} width={6} />
      <Arrow from={[794, 256]} to={[844, 212]} width={6} />
      <Plate x={240} y={44} size={34} text="Array" opacity={ramp(time, start + 0.4)} />
      <Plate x={720} y={40} size={34} text="Linked list" opacity={ramp(time, start + second)} />
    </g>
  )
}

function Names({ time }: Part) {
  return (
    <g>
      {KEYS.slice(0, 4).map((key, i) => (
        <g key={key}>
          <rect x={56 + i * 92} y={420} width={88} height={62} fill={TONES[i]} opacity={0.35 + ramp(time, at('name') + 0.6 + i * 0.2) * 0.3} />
          <text x={100 + i * 92} y={516} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>{i}</text>
          <Node x={576 + i * 110} y={450} width={62} height={54} text="" fill={TONES[i]} />
          {i < 3 && <Arrow from={[612 + i * 110, 450]} to={[648 + i * 110, 450]} grow={ramp(time, at('name') + 3.6 + i * 0.3)} />}
        </g>
      ))}
    </g>
  )
}

const CELL = 36
const cellX = (i: number) => 48 + i * CELL
const BLOCK = 8

/** A strip of memory: 24 cells. The array is one piece, the list is all over it. */
function Memory({ time, w }: Part) {
  const pointer = time >= at('pointer') && time < at('limits')
  const compare = time >= at('limits')
  const rows = compare ? [false, true] : [pointer]
  const array = KEYS.map((_, i) => ROW + 2 + i)
  return (
    <g>
      {!compare && <RowLabel x={48} y={408}>{w.memory}</RowLabel>}
      {rows.map((spread, r) => {
        const y = compare ? 390 + r * 74 : 440
        const tall = compare ? 36 : 42
        const cells = spread ? SPOTS : array
        const total = reads(cells, BLOCK)
        const seen = compare ? clamp((time - at('limits') - 1) / 5) * (spread ? 6 : 1) : 0
        return (
          <g key={r}>
            {Array.from({ length: 24 }, (_, i) => {
              const own = cells.indexOf(i)
              return (
                <g key={i}>
                  <rect x={cellX(i) + 1} y={y} width={CELL - 2} height={tall} rx={4} fill={own >= 0 ? TONES[own] : color.track} />
                  {own >= 0 && <text x={cellX(i) + CELL / 2} y={y + tall / 2 + 8} fontSize={23} fontWeight={750} textAnchor="middle" fill={own === 1 || own === 4 || own === 5 ? color.ink : '#fff'}>{own}</text>}
                  {!compare && i % 2 === (pointer ? i % 2 : 0) && (!pointer || own >= 0) && <text x={cellX(i) + CELL / 2} y={y + 68} fontSize={20} textAnchor="middle" fill={color.inkSoft}>{i}</text>}
                </g>
              )
            })}
            {time >= at('memory') && time < at('pointer') && (() => {
              const jump = ramp(time, at('memory') + 4.4, 0.8)
              const from = cellX(array[0]!) + 18
              const to = cellX(array[WANTED]!) + 18
              return jump > 0 && (
                <g>
                  <path d={`M${from} 434Q${(from + to) / 2} 386 ${to} 430`} pathLength={1} strokeDasharray={`${jump} 1`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" fill="none" />
                  <text x={to + 30} y={418} fontSize={26} fontWeight={750} fill={color.sauce} opacity={jump}>+{WANTED}</text>
                </g>
              )
            })()}
            {pointer && SPOTS.slice(0, 5).map((spot, i) => {
              const grow = ramp(time, at('pointer') + 1.4 + i * 0.8, 0.7)
              const [a, b] = [cellX(spot) + 18, cellX(SPOTS[i + 1]!) + 18]
              return grow > 0 && (
                <g key={spot}>
                  <path d={`M${a} 436Q${(a + b) / 2} ${436 - Math.abs(b - a) * 0.13 - 14} ${b} 434`} pathLength={1} strokeDasharray={`${grow} 1`} stroke={color.sauce} strokeWidth={4} strokeLinecap="round" fill="none" />
                  {grow > 0.95 && <path d={`M${b - 7} 424L${b} 436L${b + 7} 424Z`} fill={color.sauce} />}
                </g>
              )
            })}
            {compare && seen > 0 && (
              <g>
                <rect x={cellX(Math.floor(cells[Math.min(5, Math.floor(seen * (spread ? 1 : 0)))]! / BLOCK) * BLOCK) - 3} y={y - 5} width={BLOCK * CELL + 6} height={46} rx={8} fill="none" stroke={color.ink} strokeWidth={5} />
                <text x={cellX(0)} y={y + 62} fontSize={23} fontWeight={700} fill={color.ink}>{spread ? 'Linked list' : 'Array'}: {spread ? Math.min(total, Math.floor(seen) + 1) : total} {spread ? w.reads : w.read}</text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

function Table({ time, w }: Part) {
  const rows = [
    { name: w.find, array: w.fast, list: w.slow, best: 0 },
    { name: w.add, array: w.push, list: w.notes, best: 1 },
  ]
  return (
    <g>
      {rows.map((row, i) => (
        <g key={i} opacity={ramp(time, at('recap') + 0.6 + i * 2.6)}>
          <RowLabel y={424 + i * 70}>{row.name}</RowLabel>
          {[row.array, row.list].map((text, c) => (
            <g key={c}>
              <Node x={430 + c * 330} y={415 + i * 70} width={236} height={50} size={25} text={text} fill={row.best === c ? '#dff1e7' : color.track} stroke={row.best === c ? color.leaf : 'none'} />
              {row.best === c && <Mark x={566 + c * 330} y={415 + i * 70} ok r={18} />}
            </g>
          ))}
        </g>
      ))}
    </g>
  )
}
