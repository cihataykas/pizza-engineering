import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { COUNTER_Y, STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { BitRow, bitsOf, css, DESK_Y, LampBoard, pizzaDot, Pixels, Workroom, worthOf } from '../../../shop/NumberParts'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const TABLES = 31
const CALL = 13
/** The lamps of table 13 go on one after the other: 8, then 4, then 1. */
const callAt = (time: number) => (time < at('thirteen') + 0.8 ? 0 : time < at('thirteen') + 1.5 ? 8 : time < at('thirteen') + 2.2 ? 12 : CALL)
const total = (lamps: number) => 2 ** lamps - 1
/** The dot of the picture that we look at. */
const DOTS = 20
const DOT = { column: 13, row: 6 }
const TONE = pizzaDot(DOT.column, DOT.row, DOTS)
const LETTER = 'A'
const CODE = LETTER.charCodeAt(0)
const RIGHTS = 4 + 2

export function Scene({ time, lang }: SceneProps) {
  const part = { time, lang, w: words[lang] }
  return (
    <>
      {time >= at('bits') && time < at('use1') ? <Chip {...part} />
        : time >= at('use1') && time < at('use2') ? <Screen {...part} />
        : time >= at('use2') && time < at('use3') ? <Typing {...part} />
        : time >= at('use3') && time < at('full') ? <Rights {...part} />
        : <Kitchen {...part} />}
      <Plate x={112} y={52} size={32} text="Binary" opacity={during(script, time, 'name', 'bits') + during(script, time, 'recap')} />
      <Board>
        {time < at('many') ? <WhichOne time={time} />
          : time < at('worth') ? <Same {...part} />
          : time < at('thirteen') ? <Worth time={time} />
          : time < at('double') ? <Sum time={time} />
          : time < at('name') ? <Doubling {...part} />
          : time < at('bits') ? <Written time={time} n={CALL} />
          : time < at('use1') ? <BitAndByte {...part} />
          : time < at('use2') ? <Color {...part} />
          : time < at('use3') ? <Letter time={time} />
          : time < at('full') ? <Three {...part} />
          : time < at('recap') ? <Full {...part} />
          : <Written time={time} n={counting(time)} />}
      </Board>
      <Cut time={time} at={[at('worth'), at('bits'), at('use1'), at('use2'), at('use3'), at('full')]} />
    </>
  )
}

const counting = (time: number) => Math.floor(clamp((time - at('recap')) / 5.6, 0, 0.999) * 32)
/** Where eight lamps stand while we add one more and one more. */
const filling = (time: number) => (time < at('full') + 1.6 ? 253 : time < at('full') + 2.6 ? 254 : time < at('full') + 4 ? 255 : 0)

function Burst({ x, y, text, time, tone }: { x: number; y: number; text: string; time: number; tone: string }) {
  const points = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2
    const r = i % 2 ? 0.78 : 1
    return `${(Math.cos(a) * 72 * r).toFixed(1)} ${(Math.sin(a) * 40 * r).toFixed(1)}`
  })
  return (
    <g transform={`translate(${x} ${y}) rotate(${Math.sin(time * 9 + x) * 3}) scale(${1 + Math.sin(time * 13 + x) * 0.05})`}>
      <path d={`M${points.join('L')}Z`} fill={tone} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      <text y={9} fontSize={fitSize(text, 26, 104)} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
    </g>
  )
}

function Mixer({ x, y, time }: { x: number; y: number; time: number }) {
  return (
    <g transform={`translate(${x + Math.sin(time * 40)} ${y})`}>
      <rect x={-34} y={-8} width={68} height={8} rx={4} fill="#5d7378" />
      <rect x={16} y={-66} width={18} height={60} rx={5} fill="#d8412f" />
      <path d="M-36-78H24Q36-78 36-66T24-54H-36Q-42-66-36-78Z" fill="#e8604d" />
      <path d="M-14-54V-30" stroke="#8aa0a4" strokeWidth={6} />
      <path d="M-38-36H10Q8-8-4-8H-24Q-36-8-38-36Z" fill="#dfe8ea" stroke="#9db0b3" strokeWidth={2.5} />
    </g>
  )
}

/** The dining room on the left, the loud kitchen on the right, the lamps on the wall between them. */
function Kitchen({ time, w }: Part) {
  const lamps = time >= at('worth')
  const loud = time < at('many')
  const eight = (time >= at('double') + 2.6 && time < at('name')) || (time >= at('full') && time < at('recap'))
  const n = time < at('thirteen') ? 0 : time < at('double') ? callAt(time) : time < at('name') ? total(eight ? 8 : 5) : time < at('full') ? CALL : time < at('recap') ? filling(time) : counting(time)
  const answer = time >= at('thirteen') + 3 && time < at('double')
  const lost = loud || (time >= at('full') + 4 && time < at('recap'))
  return (
    <g>
      <PlainWall tint="#f2d8a8" />
      <Cook x={858} time={time} pose="standing" look={-1} mood={lost ? -0.5 : 0.8} />
      <Bench x={640} width={296} />
      <Mixer x={716} y={COUNTER_Y - 7} time={loud ? time : 0} />
      <Person x={64} y={362} look={1} time={time} arms={loud || (time >= at('thirteen') && time < at('double')) ? 'wave' : 'down'} mood={loud ? -0.2 : 0.8} />
      <g>
        <path d="M190 270V350M160 352H220" stroke={color.woodDark} strokeWidth={13} strokeLinecap="round" />
        <rect x={124} y={256} width={132} height={16} rx={6} fill={color.wood} />
        <path d="M168 256L176 206H214L222 256Z" fill={color.sauce} />
        <text x={195} y={241} fontSize={28} fontWeight={750} textAnchor="middle" fill="#fff">{loud ? '?' : time >= at('recap') ? n : (time >= at('double') && time < at('name')) || time >= at('full') ? '' : CALL}</text>
      </g>
      {loud && (
        <g>
          <Burst x={700} y={128} text={w.whirr} time={time} tone="#ffd66b" />
          <Burst x={520} y={210} text={w.clang} time={time * 1.1} tone="#ffb9a8" />
          <Bubble x={74} y={176} shift={62} text={w.here} />
          <Bubble x={858} y={84} shift={-16} text={w.which} opacity={ramp(time, at('open') + 2)} />
        </g>
      )}
      {!lamps && !loud && Array.from({ length: TABLES }, (_, i) => {
        // The last row is shorter, so that it ends before the mixer.
        const r = i < 12 ? 0 : i < 23 ? 1 : 2
        const c = i - [0, 12, 23][r]!
        return (
          <g key={i} transform={`translate(${238 + c * 54} ${34 + r * 66})`} opacity={ramp(time, at('many') + 0.5 + i * 0.13, 0.2)}>
            {i + 1 === CALL && <circle r={36} fill="url(#lamp)" />}
            <circle r={16} fill={i + 1 === CALL ? '#ffe27a' : '#71808a'} stroke={i + 1 === CALL ? '#f2a516' : '#46525a'} strokeWidth={3} />
            <text y={37} fontSize={20} fontWeight={750} textAnchor="middle" fill={color.ink}>{i + 1}</text>
          </g>
        )
      })}
      {lamps && (
        <g>
          <path d="M195 206V170H262" stroke={color.ink} strokeWidth={5} fill="none" strokeLinejoin="round" opacity={eight ? 0 : 1} />
          <path d="M262 170V136" stroke={color.ink} strokeWidth={5} fill="none" opacity={eight ? 0 : 1} />
          {eight
            ? <LampBoard x={490} y={18} n={n} count={8} step={72} r={24} />
            : <LampBoard x={480} y={18} n={n} worth={time < at('thirteen') ? (i) => ramp(time, at('worth') + 1.8 + i * 0.7, 0.3) : 1} digits={(time >= at('name') + 1.6 && time < at('bits')) || time >= at('recap') ? 1 : 0} />}
          {answer && <Bubble x={858} y={88} shift={-6} size={26} text={fill(w.table, { n: CALL })} opacity={ramp(time, at('thirteen') + 3)} />}
          {time >= at('double') && time < at('name') && <Plate x={490} y={196} size={36} text={`${n}`} fill={color.leaf} />}
          {time >= at('full') && time < at('recap') && <Plate x={490} y={196} size={36} text={`${n}`} fill={n ? color.leaf : color.sauce} />}
          {time >= at('recap') && <Plate x={490} y={200} size={40} text={`${n}`} fill={color.leaf} />}
        </g>
      )}
    </g>
  )
}

/** All the tables, and the cook’s guess that jumps around. */
function WhichOne({ time }: { time: number }) {
  const guess = (Math.floor(time * 3) * 7) % TABLES
  return (
    <g>
      {Array.from({ length: TABLES }, (_, i) => (
        <g key={i} transform={`translate(${66 + (i % 16) * 55} ${i < 16 ? 420 : 486})`}>
          <rect x={-23} y={-24} width={46} height={48} rx={7} fill={i === guess ? color.cheese : color.track} stroke={i === guess ? '#d9930d' : 'none'} strokeWidth={4} />
          <text y={9} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{i + 1}</text>
        </g>
      ))}
      <text x={66 + 15 * 55} y={500} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text>
    </g>
  )
}

function Same({ time, w }: Part) {
  const lamps = clamp((time - at('many') - 0.5) / 0.13, 0, TABLES)
  return (
    <g>
      {[[w.tables, TABLES, color.counter], [w.lamps, Math.floor(lamps), color.sauce]].map(([name, done, tone], i) => (
        <g key={i}>
          <text x={28} y={428 + i * 72} fontSize={fitSize(`${name}`, 26, 100)} fontWeight={650} fill={color.ink}>{name}</text>
          <Tally x={140} y={408 + i * 72} total={TABLES} done={Number(done)} size={18} gap={5} fill={`${tone}`} />
          <text x={934} y={432 + i * 72} fontSize={42} fontWeight={750} textAnchor="end" fill={`${tone}`}>{done}</text>
        </g>
      ))}
    </g>
  )
}

/** What each lamp stands for, counted out in dots. */
function Worth({ time }: { time: number }) {
  return (
    <g>
      {worthOf(5).map((worth, i) => {
        const x = 100 + i * 190
        const seen = ramp(time, at('worth') + 1.8 + i * 0.7, 0.3)
        return (
          <g key={worth} opacity={0.15 + seen * 0.85}>
            <rect x={x - 86} y={386} width={172} height={138} rx={12} fill={color.track} />
            <text x={x} y={428} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.ink}>{worth}</text>
            {Array.from({ length: worth }, (_, k) => {
              const wide = Math.min(8, worth)
              return <circle key={k} cx={x + ((k % 8) - (wide - 1) / 2) * 19} cy={462 + Math.floor(k / 8) * 26} r={7.5} fill={color.sauce} />
            })}
          </g>
        )
      })}
    </g>
  )
}

function Sum({ time }: { time: number }) {
  const start = at('thirteen')
  const parts = [8, 4, 1]
  return (
    <g>
      {parts.map((part, i) => (
        <g key={part} opacity={ramp(time, start + 0.8 + i * 0.7, 0.3)}>
          <Node x={170 + i * 160} y={454} width={100} height={92} size={50} text={`${part}`} fill="#ffe27a" stroke="#d9930d" />
          <text x={250 + i * 160} y={471} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>{i < 2 ? '+' : '='}</text>
        </g>
      ))}
      <Node x={690} y={454} width={150} height={92} size={58} text={`${CALL}`} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 3)} />
      <Mark x={820} y={454} r={28} ok opacity={ramp(time, start + 3.4)} />
    </g>
  )
}

/** The largest number with 1 to 8 lamps. The bars are as high as the numbers. */
function Doubling({ time, w }: Part) {
  const shown = (time - at('double') - 0.2) / 0.55
  return (
    <g>
      <text x={24} y={420} fontSize={fitSize(w.upTo, 25, 104)} fontWeight={650} fill={color.inkSoft}>{w.upTo}</text>
      <text x={24} y={528} fontSize={fitSize(w.lamps, 25, 104)} fontWeight={650} fill={color.ink}>{w.lamps}</text>
      {Array.from({ length: 8 }, (_, i) => {
        const value = total(i + 1)
        const x = 180 + i * 100
        const height = Math.max(2, (value / 255) * 84)
        const on = clamp(shown - i)
        const lit = i === 4 || i === 7
        return (
          <g key={i} opacity={on}>
            <rect x={x - 30} y={500 - height} width={60} height={height} rx={4} fill={lit ? '#e6a417' : color.counter} />
            <text x={x} y={492 - height} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{value}</text>
            <text x={x} y={529} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{i + 1}</text>
          </g>
        )
      })}
      <path d="M140 501H930" stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}

function Written({ time, n }: { time: number; n: number }) {
  const fresh = time < at('bits') ? clamp((time - at('name') - 1.2) / 0.35, 0, 5) : 5
  return (
    <g>
      <BitRow x={196} y={466} n={n} count={5} step={84} size={70} worth seen={fresh} />
      <text x={666} y={484} fontSize={50} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={fresh >= 5 ? 1 : 0}>=</text>
      <Node x={772} y={466} width={130} height={86} size={54} text={`${n}`} fill={color.leaf} ink="#fff" opacity={fresh >= 5 ? 1 : 0} />
    </g>
  )
}

/** Tiny switches in a chip. */
function Chip({ time }: Part) {
  const n = switches(time)
  const byte = ramp(time, at('bits') + 5)
  const bit = ramp(time, at('bits') + 3.6)
  return (
    <g>
      <rect width={STAGE.width} height={STAGE.shop} fill="#1f6b55" />
      <path d="M0 60H120V120H190M0 180H190M0 300H120V250H190M960 60H840V120H770M960 180H770M960 300H840V250H770M260 0V50H300V70M480 0V70M700 0V50H660V70M260 368V320H300V300M480 368V300M700 368V320H660V300" stroke="#6fc2a4" strokeWidth={7} fill="none" strokeLinejoin="round" />
      {[[0, 60], [0, 180], [0, 300], [960, 60], [960, 180], [960, 300]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={13} fill="#d9a916" />)}
      {Array.from({ length: 9 }, (_, i) => <g key={i} fill="#c9d7d2"><rect x={226 + i * 60} y={54} width={26} height={22} rx={3} /><rect x={226 + i * 60} y={292} width={26} height={22} rx={3} /></g>)}
      <rect x={176} y={70} width={608} height={228} rx={14} fill="#1a2422" />
      <circle cx={204} cy={98} r={9} fill="#46525a" />
      {bitsOf(n, 8).map((on, i) => (
        <g key={i} transform={`translate(${227 + i * 72} 184)`}>
          <rect x={-22} y={-48} width={44} height={96} rx={22} fill={on ? '#8a6410' : '#33474b'} stroke={on ? '#ffd66b' : '#71808a'} strokeWidth={3} />
          <circle cy={on ? -26 : 26} r={17} fill={on ? '#ffe27a' : '#9db0b3'} />
          <text y={on ? 32 : -14} fontSize={26} fontWeight={750} textAnchor="middle" fill="#fff">{on}</text>
        </g>
      ))}
      <rect x={201} y={130} width={52} height={108} rx={26} fill="none" stroke="#ff8d78" strokeWidth={6} opacity={bit} />
      <Plate x={227} y={112} size={26} text="Bit" fill={color.sauce} opacity={bit} />
      <path d="M205 246V258H755V246" stroke="#ffd66b" strokeWidth={5} strokeLinejoin="round" fill="none" opacity={byte} />
      <Plate x={480} y={272} size={26} text="Byte" fill={color.cheese} ink={color.ink} opacity={byte} />
    </g>
  )
}
const FLIPS = [0b01001100, 0b01101100, 0b01101001, 0b11101001, 0b10101011, 0b00101011]
const switches = (time: number) => FLIPS[Math.floor(clamp((time - at('bits')) / 0.8, 0, FLIPS.length - 1))]!

function BitAndByte({ time, w }: Part) {
  const n = switches(time)
  const byte = ramp(time, at('bits') + 5)
  return (
    <g>
      <g opacity={ramp(time, at('bits') + 0.2)}>
        <BitRow x={60} y={446} n={bitsOf(n, 8)[0]!} count={1} size={64} />
        <text x={92} y={518} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('bits') + 3.6)}>1 bit</text>
      </g>
      <path d="M196 392V520" stroke={color.muted} strokeWidth={3} />
      <BitRow x={236} y={446} n={n} count={8} step={68} size={56} />
      <text x={502} y={518} fontSize={28} fontWeight={750} textAnchor="middle" fill="#a86c00" opacity={byte}>{w.byte}</text>
      <text x={810} y={461} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={byte}>=</text>
      <text x={884} y={462} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={byte}>{n}</text>
    </g>
  )
}

const SCREEN = { x: 430, width: 300, height: 206 }
/** The top left corner of the picture on the monitor. */
const PICTURE = { x: SCREEN.x - 100, y: DESK_Y - SCREEN.height - 36 + 3, size: 10 }

function Screen({ time }: Part) {
  const look = ramp(time, at('use1') + 1)
  const [px, py] = [PICTURE.x + (DOT.column + 0.5) * PICTURE.size, PICTURE.y + (DOT.row + 0.5) * PICTURE.size]
  const tone = (c: number, r: number) => css(pizzaDot(c, r, DOTS))
  return (
    <Workroom time={time} person={120} facing={1} desk={[236, 420]}>
      <Monitor x={SCREEN.x} y={DESK_Y} width={SCREEN.width} height={SCREEN.height}>
        <rect width={SCREEN.width} height={SCREEN.height} fill="#33474b" />
        <Pixels x={PICTURE.x - (SCREEN.x - SCREEN.width / 2)} y={3} columns={DOTS} rows={DOTS} size={PICTURE.size} at={tone} />
      </Monitor>
      <g opacity={look}>
        <path d={`M${px} ${py - 8}L770 62M${px} ${py + 8}L770 286`} stroke={color.ink} strokeWidth={4} opacity={0.6} />
        <rect x={px - 8} y={py - 8} width={16} height={16} fill="none" stroke={color.ink} strokeWidth={4} />
        <rect x={704} y={58} width={232} height={232} rx={10} fill={color.ink} />
        <Pixels x={710} y={64} columns={5} rows={5} size={44} gap={3} at={(c, r) => tone(DOT.column - 2 + c, DOT.row - 2 + r)} />
        <rect x={796} y={150} width={46} height={46} fill="none" stroke="#fff" strokeWidth={6} />
      </g>
    </Workroom>
  )
}

/** The color of that dot: three numbers of eight lamps each. */
function Color({ time, w, lang }: Part) {
  const rows = [[w.red, TONE[0], '#ff9a8a', color.sauce], [w.green, TONE[1], '#97dcae', color.leaf], [w.blue, TONE[2], '#a5c3f5', '#3f66ad']] as const
  const all = 256 ** 3
  return (
    <g>
      {rows.map(([name, value, tone, edge], i) => {
        const y = 403 + i * 50
        const seen = ramp(time, at('use1') + 1.8 + i * 0.7)
        return (
          <g key={name} opacity={0.12 + seen * 0.88}>
            <text x={28} y={y + 9} fontSize={fitSize(name, 25, 96)} fontWeight={650} fill={edge}>{name}</text>
            <text x={196} y={y + 11} fontSize={32} fontWeight={750} textAnchor="end" fill={color.ink}>{value}</text>
            <BitRow x={222} y={y} n={value} count={8} step={44} size={38} tone={tone} edge={edge} />
          </g>
        )
      })}
      <Arrow from={[590, 453]} to={[634, 453]} width={7} grow={ramp(time, at('use1') + 4)} />
      <g opacity={ramp(time, at('use1') + 4.4)}>
        <rect x={652} y={396} width={280} height={52} rx={10} fill={css(TONE)} stroke={color.ink} strokeWidth={4} />
        <text x={792} y={482} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>256 × 256 × 256 =</text>
        <text x={792} y={518} fontSize={fitSize(`${formatNumber(all, lang)} ${w.colors}`, 30, 290)} fontWeight={750} textAnchor="middle" fill={color.ink}>{formatNumber(all, lang)} {w.colors}</text>
      </g>
    </g>
  )
}

const KEYS = ['QWERTY', 'ASDFGH', 'ZXCVBN']
function Typing({ time }: Part) {
  const press = ramp(time, at('use2') + 1.6, 0.2)
  const typed = time > at('use2') + 1.8
  return (
    <Workroom time={time} person={120} facing={1} arms="point" desk={[196, 740]}>
      <g transform={`translate(226 ${DESK_Y - 162})`}>
        <rect y={6} width={356} height={160} rx={14} fill="#0d231e" opacity={0.2} />
        <rect width={356} height={160} rx={14} fill="#46525a" />
        {KEYS.flatMap((row, r) => [...row].map((key, c) => {
          const now = key === LETTER
          const down = now ? press * 4 : 0
          return (
            <g key={key} transform={`translate(${14 + r * 10 + c * 53} ${11 + r * 48 + down})`}>
              <rect y={5 - down} width={46} height={40} rx={7} fill="#22312d" />
              <rect width={46} height={40} rx={7} fill={now && press > 0 ? color.cheese : '#f4f8f7'} />
              <text x={23} y={29} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>{key}</text>
            </g>
          )
        }))}
      </g>
      <Monitor x={770} y={DESK_Y} width={270} height={196}>
        <rect width={270} height={34} fill={color.counter} />
        <circle cx={20} cy={17} r={7} fill={color.sauce} />
        <circle cx={42} cy={17} r={7} fill={color.cheese} />
        {typed && <text x={34} y={166} fontSize={150} fontWeight={750} fill={color.ink}>{LETTER}</text>}
        <path d={`M${typed ? 142 : 40} 62V170`} stroke={color.sauce} strokeWidth={6} opacity={Math.sin(time * 7) > -0.2 ? 1 : 0} />
      </Monitor>
    </Workroom>
  )
}

function Letter({ time }: { time: number }) {
  const start = at('use2')
  return (
    <g>
      <Node x={92} y={466} width={96} height={92} size={60} text={LETTER} fill="#fff" stroke={color.ink} opacity={ramp(time, start + 1.8)} />
      <Arrow from={[156, 466]} to={[206, 466]} width={7} grow={ramp(time, start + 2.4)} />
      <Node x={278} y={466} width={118} height={92} size={54} text={`${CODE}`} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 2.8)} />
      <Arrow from={[352, 466]} to={[402, 466]} width={7} grow={ramp(time, start + 3.4)} />
      <BitRow x={424} y={466} n={CODE} count={8} step={64} size={54} worth seen={clamp((time - start - 3.6) / 0.2, 0, 8)} />
    </g>
  )
}

/** Who may do what with a file: three switches. */
function Rights({ time, w }: Part) {
  const rows = [w.read, w.write, w.remove]
  return (
    <Workroom time={time} person={150} facing={1} arms="point" desk={[256, 670]}>
      <Monitor x={590} y={DESK_Y} width={440} height={218}>
        <rect width={440} height={46} fill={color.counter} />
        <text x={18} y={32} fontSize={25} fontWeight={700} fill="#fff">{w.file}</text>
        <GuestHead x={76} y={128} look={3} r={46} />
        {rows.map((name, i) => {
          const on = bitsOf(RIGHTS, 3)[i]!
          const seen = on ? ramp(time, at('use3') + 1.6 + i * 0.9, 0.3) : 0
          const y = 76 + i * 50
          return (
            <g key={name}>
              <text x={152} y={y + 9} fontSize={fitSize(name, 27, 150)} fontWeight={650} fill={color.ink}>{name}</text>
              <rect x={312} y={y - 17} width={72} height={34} rx={17} fill={seen > 0.5 ? color.leaf : '#9db2ac'} />
              <circle cx={329 + seen * 38} cy={y} r={13} fill="#fff" />
              <Mark x={412} y={y} r={14} ok={on === 1} opacity={on ? seen : ramp(time, at('use3') + 3.6)} />
            </g>
          )
        })}
      </Monitor>
    </Workroom>
  )
}

function Three({ time, w }: Part) {
  const start = at('use3')
  return (
    <g>
      {[w.read, w.write, w.remove].map((name, i) => {
        const bit = bitsOf(RIGHTS, 3)[i]!
        const x = 160 + i * 150
        const seen = ramp(time, start + 1.6 + i * 0.9)
        return (
          <g key={name} opacity={0.2 + seen * 0.8}>
            <text x={x} y={410} fontSize={fitSize(name, 25, 140)} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
            <rect x={x - 32} y={424} width={64} height={60} rx={7} fill={bit ? '#ffe27a' : '#dbe3e1'} stroke={bit ? '#d9930d' : '#a9bab5'} strokeWidth={3} />
            <text x={x} y={469} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{bit}</text>
            <text x={x} y={518} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{worthOf(3)[i]}</text>
          </g>
        )
      })}
      <g opacity={ramp(time, start + 4.4)}>
        <Arrow from={[548, 454]} to={[610, 454]} width={7} />
        <text x={632} y={470} fontSize={44} fontWeight={750} fill={color.ink}>4 + 2 =</text>
        <Node x={864} y={454} width={90} height={84} size={54} text={`${RIGHTS}`} fill={color.leaf} ink="#fff" />
      </g>
    </g>
  )
}

/** 255 + 1 needs a ninth lamp, and there is none. */
function Full({ time, w }: Part) {
  const n = filling(time)
  const over = time >= at('full') + 4 ? 1 : 0
  return (
    <g>
      {over > 0 && <text x={20} y={478} fontSize={34} fontWeight={750} fill={color.ink}>255 + 1</text>}
      {!over && <text x={82} y={482} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.leaf}>{n}</text>}
      {over > 0 && (
        <g>
          <rect x={166} y={440} width={54} height={54} rx={6} fill="#fbe3df" stroke={color.sauce} strokeWidth={4} strokeDasharray="7 6" />
          <text x={193} y={480} fontSize={37} fontWeight={750} textAnchor="middle" fill={color.sauce}>1</text>
          <text x={193} y={524} fontSize={fitSize(w.gone, 23, 150)} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.gone}</text>
        </g>
      )}
      <BitRow x={246} y={467} n={n} count={8} step={64} size={54} worth />
      <text x={790} y={482} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
      <Node x={870} y={467} width={110} height={80} size={48} text={`${n}`} fill={over ? color.sauce : color.leaf} ink="#fff" />
    </g>
  )
}
