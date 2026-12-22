import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Till } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { textWidth } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Slice } from '../../../shop/Pizza'
import { Robot } from '../../../shop/Robot'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { ANSWER, countLetter, MOZZARELLA, numberFor, OTHER_CUT, sameSentence } from './pieces'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const [ADA, ROBOT] = [76, 226] as const
const WOOD = { x: 326, y: 78, width: 612, height: 172 }
const MIDDLE = WOOD.x + WOOD.width / 2
const TONES = ['#4b6cb0', '#c4523f', '#a86a10', '#2b8a57', '#5d7378', '#8a5aa8', '#2f7f86', '#a5486f']

/** Letters are not equally wide. The cuts have to land between the right ones. */
const letterWidth = (letter: string) => (/[ilıjr.,'t]/.test(letter) ? 0.34 : /[mwMW]/.test(letter) ? 0.86 : /[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(letter) ? 0.56 : textWidth(letter, 1))
const wide = (text: string, size: number) => [...text].reduce((sum, letter) => sum + letterWidth(letter), 0) * size

/**
 * The pieces from left to right. Arabic is read from right to left, but a Latin word inside it is not.
 * `gap` tells if there is a space between a piece and the one on its left.
 */
function fromTheLeft(pieces: readonly string[]) {
  const space = (i: number) => pieces[i]?.startsWith(' ') ?? false
  if (!/[\u0600-\u06ff]/.test(pieces.join(''))) return pieces.map((_, i) => ({ i, gap: space(i) }))
  const runs: number[][] = []
  pieces.forEach((piece, i) => {
    const latin = /[a-z]/i.test(piece)
    if (latin && /[a-z]/i.test(pieces[i - 1] ?? '')) runs.at(-1)!.push(i)
    else runs.push([i])
  })
  return runs.reverse().flatMap((run) => run.map((i, k) => ({ i, gap: space(k > 0 ? i : run.at(-1)! + 1) })))
}

/** Where every piece stands. Before the cut they touch, and only the spaces between words are open. */
function layout(pieces: readonly string[], size: number, cut: number) {
  let x = 0
  const placed = pieces.map((piece) => ({ text: piece.trim(), width: Math.max(wide(piece.trim(), size), mix(0, size * 1.05, cut)) + 18 * cut, x: 0 }))
  fromTheLeft(pieces).forEach(({ i, gap }, place) => {
    const piece = placed[i]!
    if (place > 0) x += mix(gap ? size * 0.27 : 0, 10, cut)
    piece.x = x + piece.width / 2
    x += piece.width
  })
  return placed.map((p) => ({ ...p, x: p.x - x / 2 }))
}

interface StripProps {
  x: number; y: number; pieces: readonly string[]; size?: number; cut?: number; height?: number; tones?: readonly string[]
  /** 1 turns the words into their numbers. */
  coded?: number
  opacity?: number
}

/** A line of text on dough. It falls apart into tiles when it is cut. */
function Strip({ x, y, pieces, size = 36, cut = 1, height = 60, coded = 0, tones = TONES, opacity = 1 }: StripProps) {
  if (opacity <= 0) return null
  const placed = layout(pieces, size, Math.max(cut, coded))
  const left = Math.min(...placed.map((p) => p.x - p.width / 2)) - 16
  const right = Math.max(...placed.map((p) => p.x + p.width / 2)) + 16
  const small = Math.max(20, size * 0.62)
  const [letters, codes] = [clamp(1 - coded * 2), clamp(coded * 2 - 1)]
  const loose = clamp(cut * 3)
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {cut < 1 && <rect x={left} y={-height / 2} width={right - left} height={height} rx={10} fill={color.dough} stroke={color.crust} strokeWidth={3} opacity={1 - cut} />}
      {loose < 1 && (
        <text y={size * 0.34} fontSize={size} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={1 - loose} textLength={right - left - 32}>
          {pieces.join('').trim()}
        </text>
      )}
      {placed.map((p, i) => (
        <g key={i} transform={`translate(${p.x} 0)`}>
          {cut > 0 && <rect x={-p.width / 2} y={-height / 2} width={p.width} height={height} rx={8} fill={tones[i % tones.length]} opacity={cut} />}
          <text y={size * 0.34} fontSize={size} fontWeight={700} textAnchor="middle" fill={cut > 0.5 ? '#fff' : color.ink} opacity={Math.min(loose, letters)}>{p.text}</text>
          {codes > 0 && <text y={small * 0.36} fontSize={small} fontWeight={700} textAnchor="middle" fill="#fff" opacity={codes}>{numberFor(p.text)}</text>}
        </g>
      ))}
    </g>
  )
}

/** Tiles with only numbers on them, all the same height, wide enough for the number. */
function Codes({ x, y, pieces, tones = TONES, opacity = 1, step = 92 }: { x: number; y: number; pieces: readonly string[]; tones?: readonly string[]; opacity?: number; step?: number }) {
  return (
    <g opacity={opacity}>
      {pieces.map((piece, i) => <Node key={i} x={x + i * step} y={y} width={step - 10} height={46} size={25} text={String(numberFor(piece))} fill={tones[i % tones.length]} ink="#fff" />)}
    </g>
  )
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const asking = time >= at('letters') && time < at('differ')
  const typing = time < at('open') + 3
  const mood = asking && time > at('letters') + 3 ? -0.5 : 0.8

  return (
    <>
      <PlainWall tint="#e5c98f" />
      <Robot x={ROBOT} y={314} time={time} mood={mood} look={typing || (asking && time < at('letters') + 3) ? -0.7 : 0.8}
        arms={asking && time > at('letters') + 3 ? 'shrug' : time >= at('cut') && time < at('cut') + 5.5 ? 'point' : time >= at('list') && time < at('name') ? 'point' : 'down'} />
      <CuttingBoard />
      <OnTheBoard {...part} />
      <Bench x={150} width={802} />
      <Person x={ADA} y={364} look={1} time={time} mood={0.7} facing={1} arms={asking || typing ? 'point' : 'down'} />
      {time < at('numbers') && <Bubble x={ROBOT} y={90} text="?" size={34} opacity={ramp(time, at('open') + 5) * show('open', 'numbers')} />}
      {asking && <Bubble x={ADA} y={184} shift={2} text={w.many} opacity={ramp(time, at('letters') + 0.4) * (1 - ramp(time, at('letters') + 4, 0.4))} />}
      {asking && <Bubble x={ROBOT} y={90} text={w.hmm} opacity={ramp(time, at('letters') + 4.4) * show('letters', 'differ')} />}
      <Plate x={480} y={42} size={36} text="Token" opacity={show('name', 'pay') + show('recap')} />

      <Board>
        {time < at('numbers') ? <Who {...part} />
          : time < at('cut') ? <ToNumbers {...part} />
          : time < at('rare') ? <Slices {...part} />
          : time < at('list') ? <Rare {...part} />
          : time < at('name') ? <LongList {...part} />
          : time < at('pay') ? <Kinds {...part} />
          : time < at('language') ? <Pay {...part} />
          : time < at('letters') ? <Languages {...part} />
          : time < at('differ') ? <Letters {...part} />
          : time < at('recap') ? <Models {...part} />
          : <Recap {...part} />}
      </Board>
      <Cut time={time} at={[at('cut'), at('pay'), at('language'), at('letters'), at('differ'), at('recap')]} />
    </>
  )
}

/** A big wooden board that stands against the wall. */
function CuttingBoard() {
  return (
    <g>
      <rect x={WOOD.x + 4} y={WOOD.y + 6} width={WOOD.width} height={WOOD.height} rx={16} fill="#0d231e" opacity={0.2} />
      <rect x={WOOD.x} y={WOOD.y} width={WOOD.width} height={WOOD.height} rx={16} fill="#c98f56" />
      <rect x={WOOD.x} y={WOOD.y} width={WOOD.width} height={WOOD.height} rx={16} fill="url(#planks)" />
      <rect x={WOOD.x + 9} y={WOOD.y + 9} width={WOOD.width - 18} height={WOOD.height - 18} rx={10} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={3} />
    </g>
  )
}

/** A pizza wheel. Its blade touches `x`, `y`. */
function Cutter({ x, y, turn, opacity = 1 }: { x: number; y: number; turn: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y - 21})`} opacity={opacity}>
      <path d="M0 0L34-46" stroke={color.sauce} strokeWidth={13} strokeLinecap="round" />
      <path d="M0 0L16-22" stroke="#7f959b" strokeWidth={8} strokeLinecap="round" />
      <circle r={21} fill="#e8f0f1" stroke="#7f959b" strokeWidth={3} />
      <path d="M-11 0H11M0-11V11" stroke="#a9bcc1" strokeWidth={3} transform={`rotate(${turn})`} />
      <circle r={5} fill="#5d7378" />
    </g>
  )
}

function OnTheBoard({ time, w }: Part) {
  const y = WOOD.y + WOOD.height / 2
  if (time < at('cut')) {
    const letters = Math.floor(clamp((time - at('open') - 0.8) / 2.6) * w.pieces.join('').length + 0.01)
    const typed = w.pieces
      .map((piece, i) => piece.slice(0, Math.max(0, letters - w.pieces.slice(0, i).join('').length)))
      .filter((piece) => piece.trim())
    return typed.length > 0 ? <Strip x={MIDDLE} y={y} pieces={typed} cut={0} size={42} height={76} /> : null
  }
  if (time < at('pay')) {
    // The wheel stops at every gap, one after the other, and then the pieces move apart.
    const gaps = w.pieces.length - 1
    const p = clamp((time - at('cut') - 0.8) / 3.8) * gaps
    const cut = ramp(time, at('cut') + 4.7, 0.8)
    const whole = layout(w.pieces, 36, 0).sort((a, b) => a.x - b.x)
    const gap = Math.min(gaps - 1, Math.floor(p))
    const edge = whole[gap]!.x + whole[gap]!.width / 2 + 2
    const roll = clamp((p % 1) * 1.4)
    const coded = ramp(time, at('list') + 3.6, 0.8) * (1 - ramp(time, at('name') - 0.1, 0.5))
    const lit = time >= at('rare') && time < at('list') ? ramp(time, at('rare') + 3) : 0
    const now = layout(w.pieces, 36, 1)
    return (
      <g>
        <Strip x={MIDDLE} y={y} pieces={w.pieces} cut={cut} coded={coded} height={68} />
        {cut === 0 && Array.from({ length: Math.floor(p) }, (_, i) => (
          <path key={i} d={`M${MIDDLE + whole[i]!.x + whole[i]!.width / 2 + 2} ${y - 36}V${y + 36}`} stroke={color.woodDark} strokeWidth={4} strokeDasharray="7 4" />
        ))}
        {p < gaps && time < at('rare') && <Cutter x={MIDDLE + edge} y={mix(y - 34, y + 40, ease(roll))} turn={time * 300} opacity={ramp(time, at('cut') + 0.4, 0.3)} />}
        {lit > 0 && (
          <path d={`M${MIDDLE + now[1]!.x - now[1]!.width / 2} ${y + 48}H${MIDDLE + now[3]!.x + now[3]!.width / 2}`} stroke={color.cheese} strokeWidth={7} strokeLinecap="round" opacity={lit} />
        )}
      </g>
    )
  }
  if (time < at('language')) {
    const total = w.pieces.length + answered(time)
    return (
      <g>
        <Strip x={MIDDLE - 60} y={118} pieces={w.pieces} size={25} height={42} />
        <g transform={`translate(${MIDDLE - 60} 190)`}>
          {Array.from({ length: ANSWER }, (_, i) => {
            const shown = clamp(answered(time, false) - i)
            return shown > 0 && <rect key={i} x={-228 + (i % 7) * 66} y={-32 + Math.floor(i / 7) * 34} width={58} height={26} rx={6} fill={TONES[(i * 3 + 1) % 8]} opacity={shown} />
          })}
        </g>
        <Till x={878} y={COUNTER_Y - 6} value={String(total)} />
      </g>
    )
  }
  if (time < at('letters')) {
    return (
      <g>
        {sameSentence.map(({ language, pieces }, i) => (
          <Strip key={language} x={MIDDLE} y={122 + i * 82} pieces={pieces} size={29} height={56} cut={ramp(time, at('language') + 2 + i * 1.8, 0.7)} />
        ))}
      </g>
    )
  }
  if (time < at('differ')) {
    return <Strip x={MIDDLE} y={y} pieces={MOZZARELLA} tones={TONES.slice(1)} size={54} height={92} cut={ramp(time, at('letters') + 4.4, 0.7)} coded={ramp(time, at('letters') + 5.4, 0.7)} />
  }
  if (time < at('recap')) {
    const apart = ramp(time, at('differ') + 0.4, 0.8)
    const tokens = ramp(time, at('differ') + 2.4, 0.7)
    return (
      <g>
        {[0, 1, 2, 3, 4, 5].map((i) => <Slice key={i} x={MIDDLE + (i - 2.5) * mix(48, 70, apart)} y={126} size={32} />)}
        <Strip x={MIDDLE} y={206} pieces={w.pieces} size={32} height={54} opacity={tokens} />
      </g>
    )
  }
  return <Strip x={MIDDLE} y={y} pieces={w.pieces} cut={1} coded={0.5 - 0.5 * Math.cos(clamp((time - at('recap') - 1) / 5) * Math.PI * 2)} height={68} />
}

const answered = (time: number, whole = true) => {
  const count = clamp((time - at('pay') - 2.2) / 4) * ANSWER
  return whole ? Math.floor(count + 0.01) : count
}

function Who({ time, w }: Part) {
  return (
    <g>
      {[[w.you, w.letters], [w.robot, '?']].map(([who, what], i) => (
        <g key={i} opacity={ramp(time, at('open') + (i ? 1 : 0.5))}>
          <RowLabel x={60} y={429 + i * 66}>{who}</RowLabel>
          <Arrow from={[190, 420 + i * 66]} to={[270, 420 + i * 66]} stroke={color.muted} width={6} />
          <Node x={i ? 360 : 500} y={420 + i * 66} width={i ? 120 : 400} height={54} size={i ? 34 : 27} text={what!} fill={i ? color.cheese : '#dff1e7'} opacity={ramp(time, at('open') + (i ? 5 : 3))} />
        </g>
      ))}
    </g>
  )
}

function ToNumbers({ time, w }: Part) {
  const flow = clamp((time - at('numbers') - 2.6) / 0.8)
  return (
    <g>
      <Node x={160} y={446} width={220} height={78} size={32} text={w.text} fill="#fff" stroke={color.ink} opacity={ramp(time, at('numbers') + 0.4)} />
      <Arrow from={[284, 446]} to={[352, 446]} grow={ramp(time, at('numbers') + 1.4)} width={6} />
      <Node x={420} y={446} width={110} height={78} size={44} text="?" fill={color.cheese} opacity={ramp(time, at('numbers') + 1.6)} />
      <Arrow from={[488, 446]} to={[556, 446]} grow={flow} width={6} />
      <g opacity={flow}>
        <rect x={572} y={404} width={352} height={84} rx={8} fill={color.ink} />
        <g className="code" fontSize={26} fontWeight={650} fill="#8ff0d0" textAnchor="middle">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <text key={i} x={616 + (i % 4) * 88} y={438 + Math.floor(i / 4) * 34}>{100 + ((i * 397 + Math.floor(time * 3 + i * 0.4) * 131) % 900)}</text>)}
        </g>
      </g>
      <text x={748} y={522} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={flow}>{w.numbers}</text>
    </g>
  )
}

/** One slice of pizza for every piece of text. */
function Slices({ time, w }: Part) {
  return (
    <g>
      {w.pieces.map((piece, i) => {
        const shown = ramp(time, at('cut') + 1 + i * 0.72, 0.4)
        return (
          <g key={i} opacity={shown}>
            <g transform={`translate(${105 + i * 150} ${mix(412, 422, shown)})`}><Slice x={0} y={0} size={42} /></g>
            <text x={105 + i * 150} y={506} fontSize={29} fontWeight={700} textAnchor="middle" fill={color.ink}>{piece.trim()}</text>
          </g>
        )
      })}
    </g>
  )
}

function Rare({ time, w }: Part) {
  const rows = [{ label: w.common, word: w.pieces[0]!, pieces: [w.pieces[0]!], tones: TONES }, { label: w.rare, word: 'mozzarella', pieces: MOZZARELLA, tones: TONES.slice(1) }]
  return (
    <g>
      {rows.map(({ label, word, pieces, tones }, i) => {
        const y = 416 + i * 74
        const start = at('rare') + 0.4 + i * 2.6
        return (
          <g key={i} opacity={ramp(time, start)}>
            <RowLabel y={y + 9}>{label}</RowLabel>
            <text x={210} y={y + 10} fontSize={29} fontWeight={650} fill={color.ink}>{word}</text>
            <Arrow from={[396, y]} to={[456, y]} width={5} grow={ramp(time, start + 0.6)} />
            <Strip x={i ? 616 : 540} y={y} pieces={pieces} tones={tones} size={30} height={54} opacity={ramp(time, start + 0.9)} />
            <text x={900} y={y + 14} fontSize={42} fontWeight={750} textAnchor="end" fill={i ? color.sauce : color.leaf} opacity={ramp(time, start + 1.5)}>{pieces.length}</text>
          </g>
        )
      })}
    </g>
  )
}

/** The list rolls by and stops at the pieces of the order. */
function LongList({ time, w }: Part) {
  const roll = 1 - ramp(time, at('list') + 0.2, 2.4)
  return (
    <g>
      <text x={28} y={432} fontSize={24} fontWeight={650} fill={color.inkSoft}>{w.piece}</text>
      <text x={28} y={492} fontSize={24} fontWeight={650} fill={color.inkSoft}>{w.number}</text>
      {w.pieces.map((piece, i) => {
        const x = 200 + i * 132
        return (
          <g key={i}>
            <rect x={x - 60} y={393} width={120} height={126} rx={8} fill={color.track} />
            <text x={x} y={432} fontSize={29} fontWeight={700} textAnchor="middle" fill={color.ink}>{piece.trim()}</text>
            <rect x={x - 52} y={458} width={104} height={50} rx={6} fill={TONES[i]} />
            <text x={x} y={492} fontSize={27} fontWeight={700} textAnchor="middle" fill="#fff">{roll > 0.02 ? 1000 + Math.floor((roll * 9000 + i * 1300) % 8999) : numberFor(piece)}</text>
          </g>
        )
      })}
    </g>
  )
}

function Kinds({ time, w }: Part) {
  const examples = [w.pieces[0]!, w.pieces[3]!, w.pieces[4]!]
  return (
    <g>
      {examples.map((piece, i) => {
        const shown = ramp(time, at('name') + 2.4 + i * 1.5)
        return (
          <g key={i} opacity={ramp(time, at('name') + 0.2 + i * 0.3)}>
            <Node x={170 + i * 310} y={428} width={[180, 180, 90][i]} height={70} size={40} text={piece.trim()} fill={TONES[[0, 3, 4][i]!]} ink="#fff" />
            <text x={170 + i * 310} y={502} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={shown}>{w.kinds[i]}</text>
          </g>
        )
      })}
    </g>
  )
}

function Pay({ time, w }: Part) {
  const sent = clamp((time - at('pay') - 0.6) / 1) * w.pieces.length
  const got = answered(time, false)
  const part = (sent + got) / (w.pieces.length + ANSWER)
  return (
    <g>
      <RowLabel y={414}>{w.sent}</RowLabel>
      <Tally x={190} y={392} total={w.pieces.length} done={sent} size={30} gap={8} fill="#4b6cb0" />
      <text x={920} y={416} fontSize={30} fontWeight={750} textAnchor="end" fill={color.ink}>{Math.floor(sent + 0.01)}</text>
      <RowLabel y={462}>{w.got}</RowLabel>
      <Tally x={190} y={440} total={ANSWER} done={got} size={30} gap={8} fill={color.sauce} />
      <text x={920} y={464} fontSize={30} fontWeight={750} textAnchor="end" fill={color.ink}>{Math.floor(got + 0.01)}</text>
      <RowLabel y={512}>{w.time}</RowLabel>
      <rect x={190} y={490} width={524} height={28} rx={6} fill={color.track} />
      <rect x={190} y={490} width={524 * part} height={28} rx={6} fill={color.cheese} />
    </g>
  )
}

function Languages({ time }: Part) {
  return (
    <g>
      {sameSentence.map(({ language, pieces }, i) => {
        const y = 418 + i * 66
        const done = clamp((time - at('language') - 2.4 - i * 1.9) / 1.2) * pieces.length
        return (
          <g key={language}>
            <RowLabel x={40} y={y + 10}>{language}</RowLabel>
            <Tally x={200} y={y - 22} total={pieces.length} done={done} size={44} gap={12} fill={(n) => TONES[n % 8]!} />
            <text x={900} y={y + 15} fontSize={44} fontWeight={750} textAnchor="end" fill={color.ink} opacity={ramp(done, pieces.length - 1, 1)}>{pieces.length}</text>
          </g>
        )
      })}
    </g>
  )
}

function Letters({ time, w }: Part) {
  const word = MOZZARELLA.join('')
  const found = clamp((time - at('letters') - 1.6) / 1.4) * countLetter(word, 'z')
  let z = 0
  return (
    <g>
      <RowLabel y={423}>{w.see}</RowLabel>
      {[...word].map((letter, i) => {
        const lit = letter === 'z' ? clamp(found - z++) : 0
        return (
          <g key={i} transform={`translate(${246 + i * 58} 414)`}>
            <rect x={-25} y={-26} width={50} height={52} rx={7} fill={lit > 0.5 ? color.cheese : color.track} stroke={lit > 0.5 ? color.ink : 'none'} strokeWidth={3} />
            <text y={11} fontSize={32} fontWeight={700} textAnchor="middle" fill={color.ink}>{letter}</text>
          </g>
        )
      })}
      <text x={890} y={427} fontSize={38} fontWeight={750} textAnchor="end" fill={color.leaf} opacity={ramp(found, 1.4, 0.6)}>z: {countLetter(word, 'z')}</text>
      <g opacity={ramp(time, at('letters') + 5.4)}>
        <RowLabel y={495}>{w.sees}</RowLabel>
        <Codes x={280} y={486} pieces={MOZZARELLA} tones={TONES.slice(1)} step={130} />
        <text x={890} y={499} fontSize={38} fontWeight={750} textAnchor="end" fill={color.sauce} opacity={ramp(time, at('letters') + 6.4)}>z: ?</text>
      </g>
    </g>
  )
}

function Models({ time, w }: Part) {
  return (
    <g>
      {[MOZZARELLA, OTHER_CUT].map((pieces, i) => {
        const y = 418 + i * 68
        const start = at('differ') + 4 + i * 1.2
        return (
          <g key={i} opacity={ramp(time, at('differ') + 0.4 + i * 0.4)}>
            <RowLabel x={40} y={y + 10}>{w.model} {i ? 'B' : 'A'}</RowLabel>
            <Strip x={470} y={y} pieces={pieces} tones={i ? TONES.slice(4).concat(TONES) : TONES.slice(1)} size={32} height={54} cut={ramp(time, start + 0.6)} />
            <text x={900} y={y + 14} fontSize={42} fontWeight={750} textAnchor="end" fill={color.ink} opacity={ramp(time, start + 1)}>{pieces.length}</text>
          </g>
        )
      })}
    </g>
  )
}

function Recap({ time, w }: Part) {
  return (
    <g>
      <Node x={170} y={450} width={220} height={84} size={36} text={w.model} fill={color.ink} ink="#fff" />
      {[w.reads, w.writes, w.counts].map((verb, i) => {
        const shown = ramp(time, at('recap') + 0.8 + i * 1.3)
        return (
          <g key={i} opacity={shown}>
            <text x={420 + i * 200} y={420} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink}>{verb}</text>
            <Strip x={420 + i * 200} y={474} pieces={[w.pieces[[0, 3, 5][i]!]!.trim()]} tones={[TONES[[0, 3, 5][i]!]!]} size={34} height={60} />
          </g>
        )
      })}
      <Mark x={914} y={474} ok r={20} opacity={ramp(time, at('recap') + 5.2)} />
    </g>
  )
}
