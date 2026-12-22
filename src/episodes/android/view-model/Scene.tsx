import { clamp, during, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { Lamp, STAGE } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { StockBox, Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const DOOR = 376
const TINTS = ['#ffd9a8', '#bfe0cf', '#cfd4f2']
/** The moments at which the room is taken away and a new one comes. */
const REBUILDS = [at('gone') + 0.8, at('again') + 1.4, at('rebuild') + 0.8, at('outlive') + 1, at('outlive') + 3.4, at('work') + 2, at('recap') + 0.8]
const SWAP = 1.8

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const kept = time >= at('waiter')
  const past = REBUILDS.filter((start) => time >= start)
  const number = past.length
  // The board counts from 1 again in the third chapter, and so does the sign.
  const offset = time >= at('recap') ? 6 : time >= at('name') ? 3 : 0
  const moving = number ? clamp((time - past.at(-1)!) / SWAP) : 1
  // The old room goes up first, then the new one comes down.
  const old = moving < 1 ? ramp(moving, 0, 0.45) : 1
  const fresh = moving < 1 ? ramp(moving, 0.5, 0.5) : 1
  const ended = time >= at('process') && time < at('recap')
  const dark = ended ? ramp(time, at('process') + 0.8, 0.8) : 0

  // When does the note lie on the table?
  const told = time < at('gone') ? 1
    : time < at('again') ? 0
      : time < at('waiter') ? (time < at('again') + 1.4 ? ramp(time, at('again') + 0.5) : ramp(time, at('again') + 3.6))
        : time < at('rebuild') ? ramp(time, at('waiter'))
          : time < at('ask') ? 0 : ramp(time, at('ask') + 2.6)
  const hold = kept ? ramp(time, at('waiter') + 1.2) * (1 - dark) : 0
  const asking = show('ask', 'name')
  const sent = time >= at('ask') ? ramp(time, at('ask') + 1.4, 1.2) : 1

  return (
    <>
      <PlainWall width={DOOR} />
      <Lamp x={196} y={46} />
      <ellipse cx={196} cy={130} rx={170} ry={150} fill="url(#lamp)" />
      {/* The bare wall behind the scenery. */}
      <rect x={DOOR} width={STAGE.width - DOOR} height={STAGE.shop} fill="url(#brick)" />
      <rect x={DOOR} width={STAGE.width - DOOR} height={STAGE.shop} fill="url(#bricks)" />
      <rect x={DOOR} y={346} width={STAGE.width - DOOR} height={22} fill={color.wood} />
      <rect x={DOOR} y={346} width={STAGE.width - DOOR} height={22} fill="url(#planks)" />
      {moving < 1 && old < 1 && <Scenery shift={-old * 370} tint={TINTS[(number - 1) % 3]!} n={number - offset} time={time} note={time < at('waiter') || time > at('ask') ? 1 : 0} w={w} />}
      {(moving >= 1 || fresh > 0) && <Scenery shift={-(1 - fresh) * 370} tint={TINTS[number % 3]!} n={number + 1 - offset} time={time} note={moving < 1 ? 0 : number > 3 ? ramp(time, past.at(-1)! + SWAP + 0.2, 0.4) * (1 - dark) : told} w={w} />}
      <rect x={DOOR - 9} width={18} height={346} fill={color.woodDark} />
      <Person x={900} y={360} look={3} time={time} mood={number > 0 && !kept ? -0.8 : 0.7} facing={-1} opacity={1 - dark} />

      <Person x={110} y={360} look={WAITER} time={time} mood={kept ? 0.9 : number > 0 ? -0.5 : 0.4} arms={hold > 0.5 ? 'point' : 'down'} opacity={1 - dark} />
      {hold > 0 && <Slip x={246} y={204} w={w} opacity={hold} menu={time >= at('work') && time < at('process')} time={time} />}
      {asking > 0 && sent > 0 && sent < 1 && <Slip x={246 + sent * 400} y={204 - Math.sin(sent * Math.PI) * 60 - sent * 58} w={w} opacity={0.9} time={time} />}
      <Bubble x={112} y={176} shift={20} text={w.what} opacity={kept ? 0 : show('gone', 'again') * ramp(time, at('gone') + 2.8)} />
      <Bubble x={896} y={178} shift={-24} text={w.again} opacity={kept ? 0 : show('again', 'waiter')} />
      <rect width={STAGE.width} height={STAGE.shop} fill="#0d1a2b" opacity={dark * 0.7} />
      {ended && (
        <g opacity={ramp(time, at('process') + 2.6)}>
          <circle cx={230} cy={210} r={110} fill="url(#lamp)" />
          <rect x={168} y={252} width={124} height={12} rx={4} fill={color.wood} />
          <path d="M184 264V282M276 264V282" stroke={color.woodDark} strokeWidth={8} />
          <StockBox x={230} y={252} size={1.6}><path d="M-16-26H16M-16-18H16M-16-10H6" stroke={color.woodDark} strokeWidth={4} strokeLinecap="round" /></StockBox>
          <Plate x={230} y={146} size={26} text="Saved state" />
        </g>
      )}
      <Plate x={128} y={50} size={32} text="ViewModel" opacity={show('name', 'process') + show('recap')} />

      <Board>
        <g opacity={time < at('name') ? 1 : 0}>
          <RowLabel y={466}>{kept ? w.once : w.told}</RowLabel>
          {kept
            ? <><Tally x={300} y={424} total={3} done={1} size={62} gap={18} fill={color.leaf} /><Mark x={575} y={455} r={22} ok opacity={ramp(time, at('ask') + 3)} /></>
            : (
              <>
                <Tally x={200} y={424} total={3} done={time < at('again') ? 1 : 1 + ramp(time, at('again') + 0.4, 0.4) + ramp(time, at('again') + 3.3, 0.4)} size={62} gap={18} fill={color.sauce} />
                <text x={470} y={468} fontSize={34} fontWeight={750} fill={color.ink}>× {time < at('again') + 0.6 ? 1 : time < at('again') + 3.5 ? 2 : 3}</text>
              </>
            )}
          {kept && w.note.map((line, i) => <Node key={i} x={775} y={404 + i * 50} width={300} height={42} size={24} text={line} fill="#fff6d6" stroke="#d9930d" opacity={ramp(time, at('waiter') + 1.4 + i * 0.4)} />)}
        </g>
        <Lives time={time} w={w} opacity={show('name', 'work') + show('recap')} />
        <Loading time={time} w={w} opacity={show('work', 'process')} />
        <g opacity={show('process', 'recap')}>
          {[w.turned, w.ended].map((text, i) => <text key={i} x={500 + i * 280} y={406} fontSize={fitSize(text, 25, 260)} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('process') + 0.4 + i * 1.2)}>{text}</text>)}
          {['ViewModel', 'Saved state'].map((text, row) => (
            <g key={row}>
              <Node x={190} y={444 + row * 58} width={270} height={48} size={27} text={text} fill={row ? '#e9c48d' : color.counter} ink={row ? color.ink : '#fff'} />
              {[0, 1].map((column) => <Mark key={column} x={500 + column * 280} y={444 + row * 58} r={22} ok={row === 1 || column === 0} opacity={ramp(time, at('process') + 0.8 + column * 1.6 + row * 0.6)} />)}
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('waiter'), at('name'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** Wallpaper, sign and table hang together, like scenery in a theater. */
function Scenery({ shift, tint, n, time, note, w }: { shift: number; tint: string; n: number; time: number; note: number; w: Words }) {
  const x = DOOR + 9
  const width = STAGE.width - x
  return (
    <g transform={`translate(0 ${shift})`}>
      <rect x={x} width={width} height={346} fill={tint} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={x + 14 + i * 48} width={17} height={346} fill="#fff" opacity={0.35} />)}
      <rect x={x} y={334} width={width} height={12} fill="#fffaf0" />
      <rect x={x} width={width} height={10} fill={color.woodDark} />
      <circle cx={x + 48} cy={52} r={27} fill={color.ink} />
      <text x={x + 48} y={62} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.cheese}>{n}</text>
      <Table x={540} width={250} />
      <Slip x={665} y={146} w={w} opacity={note} time={time} />
    </g>
  )
}

/** The order on a card. `x` is its middle, `y` its top. */
function Slip({ x, y, w, opacity, menu = false, time }: { x: number; y: number; w: Words; opacity: number; menu?: boolean; time: number }) {
  if (opacity <= 0) return null
  if (menu) {
    const loaded = loading(time)
    return (
      <Note x={x} y={y} width={150} height={108} tone={color.leaf} opacity={opacity}>
        <text y={46} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.menu}</text>
        <rect x={-58} y={62} width={116} height={24} rx={7} fill={color.track} />
        <rect x={-58} y={62} width={116 * loaded} height={24} rx={7} fill={color.leaf} />
      </Note>
    )
  }
  return <Note x={x} y={y} width={150} height={108} tone="#4b6cb0" size={23} lines={w.note} opacity={opacity} />
}

const loading = (time: number) => clamp((time - at('work') - 0.6) / 4.2)

/** The activity is made three times. The ViewModel stays. */
function Lives({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const recap = time >= at('recap')
  const turns = [0.34, 0.62]
  const grown = recap ? 1 : time < at('outlive') ? clamp((time - at('name') - 1) / 4) * 0.2 : 0.2 + clamp((time - at('outlive') - 0.4) / 5) * 0.8
  const x = (part: number) => 200 + part * 700
  const pieces = [[0, turns[0]!], [turns[0]! + 0.03, turns[1]!], [turns[1]! + 0.03, 0.94]]
  return (
    <g opacity={opacity}>
      <RowLabel y={432}>Activity</RowLabel>
      <RowLabel y={492}>ViewModel</RowLabel>
      <Track x={200} y={402} width={720} height={44} />
      <Track x={200} y={462} width={720} height={44} />
      {pieces.map(([from, to], i) => grown > from! && (
        <g key={i}>
          <rect x={x(from!)} y={402} width={x(Math.min(grown, to!)) - x(from!)} height={44} rx={7} fill={TINTS[i]} stroke={color.ink} strokeWidth={2} />
          {Math.min(grown, to!) - from! > 0.08 && <text x={x(from!) + 18} y={433} fontSize={26} fontWeight={750} fill={color.ink}>{i + 1}</text>}
        </g>
      ))}
      <rect x={200} y={462} width={x(Math.min(grown, 0.94)) - 200} height={44} rx={7} fill={color.counter} />
      {turns.map((turn, i) => grown > turn && <text key={i} x={x(turn + 0.015)} y={392} fontSize={21} textAnchor="middle" fill={color.inkSoft}>↻ {w.turns}</text>)}
      {grown > 0.95 && <g><path d={`M${x(0.955)} 392V512`} stroke={color.sauce} strokeWidth={4} strokeDasharray="8 6" /><text x={x(0.955)} y={534} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.leave}</text></g>}
    </g>
  )
}

/** The menu loads on while the phone is turned. */
function Loading({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const loaded = loading(time)
  const turn = (at('work') + 2 - at('work') - 0.6) / 4.2
  return (
    <g opacity={opacity}>
      <RowLabel y={466}>{w.menu}</RowLabel>
      <Track x={150} y={424} width={700} height={64} />
      <rect x={150} y={424} width={700 * loaded} height={64} rx={7} fill={color.leaf} />
      <text x={174} y={466} fontSize={29} fontWeight={750} fill="#fff" opacity={ramp(loaded, 0.12, 0.05)}>{Math.round(loaded * 100)}%</text>
      {loaded > turn && (
        <g>
          <path d={`M${150 + 700 * turn} 412V500`} stroke={color.ink} strokeWidth={5} strokeDasharray="8 6" />
          <text x={150 + 700 * turn} y={404} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>↻ {w.turns}</text>
        </g>
      )}
      <Mark x={894} y={456} r={26} ok opacity={ramp(loaded, 0.96, 0.04)} />
    </g>
  )
}
