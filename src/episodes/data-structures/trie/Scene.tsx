import type { ReactNode } from 'react'
import { fill, formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { DiningWall } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Pizza } from '../../../shop/Pizza'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import { LetterBox, Link, type Point } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

export const NAMES = ['MARGHERITA', 'MARINARA', 'MONTANARA', 'NAPOLI']
/** One box of the trie. `start` is the beginning that it stands for. */
export interface Box { start: string; letter: string; depth: number; row: number; end: boolean; names: string[] }
/** Every beginning gets one box. It is made by the first name that needs it, and lies in the row of that name. */
export function build(names: string[]) {
  const boxes = new Map<string, Box>()
  names.forEach((name, row) => {
    for (let depth = 1; depth <= name.length; depth++) {
      const start = name.slice(0, depth)
      const box = boxes.get(start) ?? { start, letter: start.at(-1)!, depth, row, end: false, names: [] }
      box.names.push(name)
      if (depth === name.length) box.end = true
      boxes.set(start, box)
    }
  })
  return boxes
}
export const TRIE = build(NAMES)
const BOXES = [...TRIE.values()]
const LETTERS = NAMES.join('').length
const fits = (start: string) => (start ? TRIE.get(start)?.names ?? [] : NAMES)
const nice = (name: string) => name[0]! + name.slice(1).toLowerCase()

const ROOT: Point = [240, 50]
const spot = (depth: number, row: number): Point => [ROOT[0] + depth * 66, ROOT[1] + row * 72]
const boxAt = (box: Box) => spot(box.depth, box.row)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('share') ? <Searching {...part} />
        : time >= at('use') && time < at('typo') ? <Uses {...part} />
        : time >= at('typo') && time < at('recap') ? <Typo {...part} />
        : <Tabletop {...part} />}
      <Plate x={560} y={326} size={33} text="Trie" opacity={show('name', 'use') + show('recap')} />
      <Board>
        {time < at('slow') ? <Typing {...part} />
          : time < at('share') ? <Reading {...part} />
          : time < at('split') ? <Shared {...part} />
          : time < at('type') || time >= at('recap') ? <Saved {...part} />
          : time < at('name') ? <TypeSteps {...part} />
          : time < at('steps') ? <LetterSteps {...part} />
          : time < at('end') ? <SameSteps {...part} />
          : time < at('use') ? <Ends {...part} />
          : time < at('typo') ? <Rest {...part} />
          : <Memory {...part} />}
      </Board>
      <Cut time={time} at={[at('share'), at('use'), at('typo'), at('recap')]} />
    </>
  )
}

/** The search field and the names below it. */
function SearchScreen({ width, typed, w, size = 23, list = fits(typed), mark = 0 }: { width: number; typed: string; w: Words; size?: number; list?: string[]; mark?: number }) {
  return (
    <g>
      <rect width={width} height={500} fill="#fffdf6" />
      <rect x={10} y={22} width={width - 20} height={44} rx={10} fill="#fff" stroke={color.ink} strokeWidth={3} />
      <text x={22} y={53} fontSize={typed ? 27 : 22} fontWeight={typed ? 750 : 500} fill={typed ? color.ink : color.inkSoft}>{typed || w.search}</text>
      <path d={`M${width - 32} 42a8 8 0 1 0-.1 0M${width - 25} 49l7 8`} stroke={color.ink} strokeWidth={3.5} strokeLinecap="round" fill="none" />
      {list.map((name, i) => (
        <g key={name} transform={`translate(0 ${88 + i * 46})`}>
          <rect x={10} width={width - 20} height={39} rx={8} fill={color.track} />
          {mark > 0 && typed && <rect x={10} width={7} height={39} rx={3} fill={color.leaf} opacity={mark} />}
          <text x={24} y={28} fontSize={fitSize(nice(name), size, width - 44)} fontWeight={650} fill={color.ink}>{nice(name)}</text>
        </g>
      ))}
    </g>
  )
}

const typedFirst = (time: number) => (time < at('open') + 4 ? '' : time < at('show') + 3.6 ? 'M' : time < at('slow') ? 'MO' : 'M')

/** A guest, a phone and the menu that the phone has to read. */
function Searching({ time, w }: Part) {
  const typed = typedFirst(time)
  const slow = time >= at('slow')
  const read = slow ? Math.floor(clamp((time - at('slow') - 0.5) / 2) * 4.99) : 0
  const long = ramp(time, at('slow') + 3.6, 2.6)
  const visible = time >= at('show') + 0.6
  return (
    <g>
      <DiningWall pictures={[92, 868]} />
      <Person x={150} y={362} look={2} time={time} arms="hold" mood={long > 0.4 ? -0.6 : 0.7} />
      <Phone x={282} y={26} width={230} height={306}><SearchScreen width={230} typed={typed} w={w} list={visible ? fits(typed) : []} mark={1} /></Phone>
      <g transform="translate(700 0)">
        <rect x={-104} y={24} width={220} height={350} rx={5} fill="#0d231e" opacity={0.18} />
        <rect x={-110} y={18} width={220} height={356} rx={5} fill="#fffdf6" />
        <clipPath id="trie-menu"><rect x={-110} y={62} width={220} height={306} /></clipPath>
        <g clipPath="url(#trie-menu)">
          <g transform={`translate(0 ${-long * 1500})`}>
            {NAMES.map((name, i) => (
              <g key={name}>
                {read > i && <rect x={-102} y={76 + i * 52} width={204} height={44} rx={7} fill={fits(typed).includes(name) ? '#d5efdf' : '#fbe3df'} />}
                {read === i + 1 && long < 0.05 && <rect x={-102} y={76 + i * 52} width={204} height={44} rx={7} fill="none" stroke={color.sauce} strokeWidth={5} />}
                <text x={-90} y={106 + i * 52} fontSize={24} fontWeight={650} fill={color.ink}>{nice(name)}</text>
              </g>
            ))}
            {Array.from({ length: 44 }, (_, i) => <rect key={i} x={-90} y={300 + i * 40} width={90 + ((i * 53) % 86)} height={13} rx={6} fill="#c3d2cd" />)}
          </g>
        </g>
        <rect x={-110} y={18} width={220} height={44} rx={5} fill={color.sauce} />
        <text y={49} fontSize={25} fontWeight={700} textAnchor="middle" fill="#fff">{w.menu}</text>
      </g>
    </g>
  )
}

/** A wooden table from above, with the phone on it. */
function TableTop({ typed, w, children }: { typed: string; w: Words; children: ReactNode }) {
  return (
    <g>
      <rect width={960} height={368} fill="#d8ab72" />
      {[74, 148, 222, 296].map((y) => <path key={y} d={`M0 ${y}H960`} stroke="#b98448" strokeWidth={2.5} />)}
      {[[250, 0], [640, 0], [420, 74], [860, 74], [300, 148], [720, 148], [500, 222], [900, 222], [360, 296], [700, 296]].map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y}v74`} stroke="#b98448" strokeWidth={2.5} />)}
      <Pizza x={846} y={352} order={0} size={50} baked={1} />
      <Phone x={20} y={20} width={166} height={318}><SearchScreen width={166} typed={typed} w={w} size={22} mark={1} /></Phone>
      {children}
    </g>
  )
}

const TYPE = [{ start: 'M', time: at('type') + 0.7 }, { start: 'MA', time: at('type') + 3.7 }, { start: 'MAR', time: at('type') + 4.7 }]
const STEP = ['M', 'MA', 'MAR'].map((start, i) => ({ start, time: at('steps') + 0.6 + i * 1 }))
const typedAt = (time: number) => (time >= at('steps') && time < at('end') ? STEP : time >= at('type') && time < at('name') ? TYPE : []).filter((item) => time >= item.time).at(-1)?.start ?? (time >= at('end') && time < at('use') ? 'MAR' : '')

/** The letters on the table. */
function Tabletop({ time, w }: Part) {
  const typed = typedAt(time)
  const early = time < at('split')
  const merge = ramp(time, at('share') + 5.2, 0.9)
  const born = (box: Box) => {
    if (box.row === 0) return at('share') + 0.2 + box.depth * 0.13
    if (box.row === 1) return at('share') + 1.9 + box.depth * 0.13
    if (box.row === 2) return at('split') + 0.4 + box.depth * 0.16
    return at('split') + 2.6 + box.depth * 0.16
  }
  const on = (box: Box) => (time >= at('type') ? 1 : ramp(time, born(box), 0.3))
  const lit = (start: string) => typed.startsWith(start)
  const under = (start: string) => !typed || start.startsWith(typed) || typed.startsWith(start)
  const ending = during(script, time, 'end', 'use')
  const again = time >= at('recap')
  const forks = time >= at('split') && time < at('type') ? ramp(time, at('split') + 4.2) : 0
  const shared = (box: Box) => box.names.length > 1
  const parent = (box: Box) => TRIE.get(box.start.slice(0, -1))
  return (
    <TableTop typed={typed} w={w}>
      {BOXES.map((box) => {
        const from = parent(box) ? boxAt(parent(box)!) : ROOT
        // The first box of the second name has nothing to hold on to until its beginning has moved up.
        const grow = box.row === 1 && box.depth === 4 && early ? merge : on(box)
        const hot = typed !== '' && lit(box.start)
        return <Link key={box.start} from={from} to={boxAt(box)} box={parent(box) ? [44, 44] : [24, 24]} stroke={hot ? color.sauce : '#5b3515'} width={hot ? 8 : 5} grow={grow} opacity={under(box.start) || ending ? 1 : 0.25} />
      })}
      <circle cx={ROOT[0]} cy={ROOT[1]} r={12} fill={color.ink} stroke="#fff" strokeWidth={3} />
      {BOXES.map((box) => {
        const [x, y] = boxAt(box)
        const hot = typed !== '' && lit(box.start)
        const fork = forks > 0 && BOXES.filter((other) => parent(other) === box).length > 1
        const glow = again && shared(box) ? ramp(time, at('recap') + 1.4 + box.depth * 0.5) : early && shared(box) && box.depth < 4 ? ramp(time, at('share') + 3.6) : fork ? forks : 0
        const plain = ending > 0 && box.start === 'MAR' ? ending * ramp(time, at('end') + 3) : 0
        return (
          <g key={box.start}>
            <LetterBox x={x} y={y} letter={box.letter} tone={hot || (glow > 0.5 && !fork) ? color.cheese : '#fffdf6'} opacity={on(box) * (under(box.start) || ending ? 1 : 0.3)} 
              end={box.end && time >= at('end') ? (time >= at('use') ? 1 : ramp(time, at('end') + 0.5 + box.row * 0.3)) : 0} />
            {(plain > 0 || fork) && <rect x={x - 27} y={y - 27} width={54} height={54} rx={9} fill="none" stroke={color.sauce} strokeWidth={6} opacity={plain || forks} />}
          </g>
        )
      })}
      {forks > 0 && <circle cx={ROOT[0]} cy={ROOT[1]} r={19} fill="none" stroke={color.sauce} strokeWidth={6} opacity={forks} />}
      {/* The second name lies there whole. Then its beginning moves up onto the same letters. */}
      {early && merge < 1 && ['M', 'MA', 'MAR'].map((start, i) => {
        const [x, y] = spot(i + 1, 1)
        const here = ramp(time, at('share') + 1.9 + (i + 1) * 0.13, 0.3)
        return <LetterBox key={start} x={x} y={mix(y, ROOT[1], merge)} letter={start.at(-1)!} opacity={here * (1 - ramp(merge, 0.8, 0.2))} tone={time > at('share') + 3.9 ? color.cheese : '#fffdf6'} />
      })}
    </TableTop>
  )
}

/** A word in big letters. The first `lit` letters are the ones we typed or share. */
function Word({ x, y, text, lit, size = 38, tone = color.cheese, opacity = 1 }: { x: number; y: number; text: string; lit: number; size?: number; tone?: string; opacity?: number }) {
  return (
    <g opacity={opacity}>
      {[...text].map((letter, i) => <LetterBox key={i} x={x + i * (size + 5)} y={y} letter={letter} size={size} tone={i < lit ? tone : '#fff'} />)}
    </g>
  )
}

function Typing({ time, w }: Part) {
  const rows = ['M', 'MO']
  return (
    <g>
      <RowLabel y={410}>{w.typed}</RowLabel>
      <text x={250} y={410} fontSize={fitSize(w.fit, 25, 400)} fontWeight={650} fill={color.ink}>{w.fit}</text>
      {rows.map((start, r) => {
        const y = 448 + r * 54
        const on = ramp(time, r ? at('show') + 3.6 : at('open') + 4)
        const list = ramp(time, r ? at('show') + 4.2 : at('show') + 0.6)
        return (
          <g key={start}>
            {[0, 1].map((i) => i < 2 - (r ? 0 : 1) && <LetterBox key={i} x={50 + i * 48} y={y} letter={start[i]!} size={42} tone={color.cheese} opacity={0.18 + on * 0.82} />)}
            {fits(start).map((name, i) => <Node key={name} x={336 + i * 190} y={y} width={176} height={44} size={24} text={nice(name)} fill="#d5efdf" stroke={color.leaf} opacity={list} />)}
          </g>
        )
      })}
    </g>
  )
}

function Reading({ time, w, lang }: Part) {
  const few = clamp((time - at('slow') - 0.5) / 2)
  const many = ramp(time, at('slow') + 3.6, 2.6)
  return (
    <g>
      <text x={28} y={424} fontSize={fitSize(fill(w.many, { n: 4 }), 25, 180)} fontWeight={650} fill={color.ink}>{fill(w.many, { n: 4 })}</text>
      <rect x={230} y={396} width={5 + few * 3} height={42} rx={2} fill={color.leaf} />
      <text x={254} y={428} fontSize={30} fontWeight={750} fill={color.leaf}>{Math.floor(few * 4.01)}</text>
      <text x={28} y={496} fontSize={fitSize(fill(w.many, { n: formatNumber(5000, lang) }), 25, 180)} fontWeight={650} fill={color.ink}>{fill(w.many, { n: formatNumber(5000, lang) })}</text>
      <rect x={230} y={468} width={Math.max(5, many * 540)} height={42} rx={4} fill={color.sauce} opacity={0.2 + many * 0.8} />
      <text x={932} y={500} fontSize={32} fontWeight={750} textAnchor="end" fill={color.sauce}>{formatNumber(Math.round(many * 5000), lang)}</text>
      <text x={932} y={424} fontSize={fitSize(w.looks, 26, 200)} fontWeight={650} textAnchor="end" fill={color.ink}>{w.looks}</text>
    </g>
  )
}

function Shared({ time }: Part) {
  const on = ramp(time, at('share') + 3.6)
  return (
    <g>
      {[0, 1].map((r) => <Word key={r} x={60} y={416 + r * 62} text={NAMES[r]!} size={48} lit={on > 0.5 ? 3 : 0} opacity={ramp(time, at('share') + (r ? 1.7 : 0))} />)}
      <path d="M36 512v10H190v-10" stroke={color.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={on} />
      <g opacity={ramp(time, at('share') + 5.4)}>
        <text x={776} y={466} fontSize={52} fontWeight={750} textAnchor="middle" fill={color.leaf}>2 → 1</text>
        <Word x={733} y={502} text="MAR" lit={3} size={38} />
      </g>
    </g>
  )
}

function Saved({ time, w }: Part) {
  const again = time >= at('recap')
  const names = again || time >= at('type') ? 4 : 2 + (time >= at('split') + 1.6 ? 1 : 0) + (time >= at('split') + 3.4 ? 1 : 0)
  const letters = NAMES.slice(0, names).join('').length
  const boxes = build(NAMES.slice(0, names)).size
  return (
    <g>
      {[[w.letters, letters, color.sauce], [w.boxes, boxes, color.leaf]].map(([name, count, tone], i) => (
        <g key={i}>
          <text x={28} y={426 + i * 72} fontSize={fitSize(String(name), 25, 118)} fontWeight={650} fill={color.ink}>{String(name)}</text>
          <Tally x={160} y={404 + i * 72} total={LETTERS} done={Number(count)} size={17} gap={4} fill={String(tone)} />
          <text x={900} y={428 + i * 72} fontSize={36} fontWeight={750} textAnchor="middle" fill={String(tone)}>{Number(count)}</text>
        </g>
      ))}
    </g>
  )
}

function TypeSteps({ time, w }: Part) {
  return (
    <g>
      <text x={28} y={424} fontSize={fitSize(w.typed, 25, 180)} fontWeight={650} fill={color.ink}>{w.typed}</text>
      <text x={28} y={500} fontSize={fitSize(w.fit, 25, 180)} fontWeight={650} fill={color.ink}>{w.fit}</text>
      {TYPE.map(({ start, time: when }, i) => {
        const on = ramp(time, when)
        const x = 300 + i * 220
        return (
          <g key={start} opacity={0.18 + on * 0.82}>
            <Word x={x - (start.length - 1) * 23.5} y={416} text={start} lit={3} size={42} />
            <Arrow from={[x, 442]} to={[x, 464]} width={5} />
            <text x={x} y={508} fontSize={44} fontWeight={750} textAnchor="middle" fill={color.leaf} opacity={on}>{fits(start).length}</text>
          </g>
        )
      })}
    </g>
  )
}

function LetterSteps({ time, w }: Part) {
  return (
    <g>
      {[...'MARI'].map((letter, i) => {
        const x = 90 + i * 128
        const on = ramp(time, at('name') + 1.8 + i * 0.7)
        return (
          <g key={i} opacity={0.15 + on * 0.85}>
            <LetterBox x={x} y={446} letter={letter} size={68} tone={color.cheese} />
            {i < 3 && <Arrow from={[x + 40, 446]} to={[x + 82, 446]} width={6} />}
            <text x={x} y={514} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{i + 1}.</text>
          </g>
        )
      })}
      <g opacity={ramp(time, at('name') + 5.4)}>
        <path d="M596 446L624 426V466Z" fill={color.ink} />
        <rect x={620} y={404} width={300} height={84} rx={14} fill={color.ink} />
        <text x={770} y={457} fontSize={fitSize(w.say, 31, 280)} fontWeight={700} textAnchor="middle" fill="#fff">{w.say}</text>
      </g>
    </g>
  )
}

function SameSteps({ time, w, lang }: Part) {
  const done = STEP.filter((item) => time >= item.time).length
  return (
    <g>
      <text x={28} y={426} fontSize={fitSize(w.names, 25, 150)} fontWeight={650} fill={color.ink}>{w.names}</text>
      <text x={28} y={496} fontSize={fitSize(w.steps, 25, 150)} fontWeight={650} fill={color.ink}>{w.steps}</text>
      {[4, 1000, 1_000_000].map((count, i) => {
        const x = 310 + i * 240
        const on = i ? ramp(time, at('steps') + 3 + i * 0.9) : 1
        return (
          <g key={count} opacity={on}>
            <Node x={x} y={417} width={210} height={54} size={31} text={formatNumber(count, lang)} fill={color.track} />
            <Tally x={x - 54} y={472} total={3} done={i ? 3 : done} size={32} gap={6} fill={color.leaf} />
            <text x={x + 76} y={500} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.leaf}>{i ? 3 : done}</text>
          </g>
        )
      })}
    </g>
  )
}

function Ends({ time, w }: Part) {
  return (
    <g>
      {['MARINARA', 'MAR'].map((text, r) => {
        const on = ramp(time, at('end') + (r ? 3 : 0.4))
        const ok = TRIE.get(text)!.end
        return (
          <g key={text} opacity={on}>
            {[...text].map((letter, i) => <LetterBox key={i} x={58 + i * 55} y={416 + r * 74} letter={letter} size={48} tone={r ? '#fff' : '#d5efdf'} end={ok && i === text.length - 1 ? 1 : 0} />)}
            <Mark x={532} y={416 + r * 74} r={20} ok={ok} />
            <text x={570} y={426 + r * 74} fontSize={fitSize(ok ? w.name : w.start, 29, 360)} fontWeight={700} fill={ok ? color.leaf : color.sauce}>{ok ? w.name : w.start}</text>
          </g>
        )
      })}
    </g>
  )
}

/** A search box on a screen, and a keyboard on a phone. */
function Uses({ time }: Part) {
  const typed = 'mar'.slice(0, 1 + Math.floor(clamp((time - at('use') - 0.3) / 1.4) * 2.01))
  const key = at('use') + 3
  const done = ramp(time, key + 1.4, 0.3)
  return (
    <g>
      <PlainWall tint="#cfdcf0" />
      <rect x={30} y={318} width={900} height={50} fill="url(#front)" />
      <rect x={18} y={306} width={924} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={300} y={308} width={460} height={236}>
        <rect x={24} y={22} width={412} height={52} rx={26} fill="#fff" stroke={color.ink} strokeWidth={3.5} />
        <text x={48} y={58} fontSize={29} fontWeight={700} fill={color.ink}>{typed}</text>
        <path d="M398 45a9 9 0 1 0-.1 0M405 53l9 9" stroke={color.ink} strokeWidth={4} strokeLinecap="round" fill="none" />
        {fits(typed.toUpperCase()).map((name, i) => (
          <g key={name} transform={`translate(24 ${88 + i * 47})`}>
            <rect width={412} height={41} rx={8} fill={color.track} />
            <text x={24} y={30} fontSize={27} fill={color.ink}><tspan fontWeight={750}>{name.toLowerCase().slice(0, typed.length)}</tspan><tspan fontWeight={450}>{name.toLowerCase().slice(typed.length)}</tspan></text>
          </g>
        ))}
      </Monitor>
      <Phone x={650} y={36} width={210} height={262} opacity={ramp(time, key - 0.5)}>
        <rect x={14} y={24} width={182} height={52} rx={10} fill="#fff" stroke={color.muted} strokeWidth={2.5} />
        <text x={26} y={59} fontSize={27} fontWeight={700} fill={color.ink}>{done > 0.5 ? 'napoli' : 'nap'}</text>
        <rect y={92} width={210} height={170} fill="#d5dedb" />
        <rect x={12} y={102} width={186} height={38} rx={8} fill={done > 0.5 ? color.cheese : '#fff'} stroke={color.ink} strokeWidth={2.5} />
        <text x={105} y={129} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>napoli</text>
        {[10, 9, 7].map((keys, r) => Array.from({ length: keys }, (_, i) => (
          <rect key={`${r}-${i}`} x={105 - keys * 10 + i * 20 + 1.5} y={149 + r * 29} width={17} height={25} rx={4} fill="#fff" />
        )))}
        <rect x={56} y={236} width={98} height={20} rx={5} fill="#fff" />
      </Phone>
    </g>
  )
}

/** What was typed, and the rest that the trie adds. */
function Rest({ time, w }: Part) {
  return (
    <g>
      {[['MARINARA', 3, w.search, at('use') + 1.4], ['NAPOLI', 3, w.keyboard, at('use') + 4]].map(([text, lit, name, start], r) => {
        const on = ramp(time, Number(start), 0.6)
        return (
          <g key={r} opacity={r ? 0.15 + ramp(time, Number(start) - 1) * 0.85 : 1}>
            <text x={28} y={424 + r * 74} fontSize={fitSize(String(name), 25, 150)} fontWeight={650} fill={color.ink}>{String(name)}</text>
            {[...String(text)].map((letter, i) => <LetterBox key={i} x={226 + i * 62} y={415 + r * 74} letter={letter} size={52} tone={i < Number(lit) ? color.cheese : '#fff'} dashed={i >= Number(lit)} opacity={i < Number(lit) ? 1 : ramp(on, (i - 3) * 0.18, 0.2)} />)}
          </g>
        )
      })}
    </g>
  )
}

/** People understand a small mistake. The path of letters does not. */
function Typo({ time, w }: Part) {
  const stop = ramp(time, at('typo') + 3.4)
  const p = (i: number): Point => [566 + i * 116, 116]
  const wrong: Point = [798, 244]
  return (
    <g>
      <PlainWall tint="#ffd9a0" />
      <Person x={110} y={362} look={2} time={time} mood={0.7} arms="point" />
      <Person x={330} y={362} look={WAITER} time={time} facing={-1} mood={0.9} />
      <Bubble x={118} y={180} shift={10} size={25} text={w.wrong} opacity={ramp(time, at('typo') + 0.2)} />
      <Bubble x={330} y={116} shift={-10} size={24} text={w.right} opacity={ramp(time, at('typo') + 1.2)} />
      <rect x={470} y={26} width={470} height={316} rx={10} fill="#b98448" />
      <rect x={478} y={34} width={454} height={300} rx={6} fill="#d8ab72" />
      <circle cx={506} cy={116} r={11} fill={color.ink} stroke="#fff" strokeWidth={3} />
      <Link from={[506, 116]} to={p(0)} box={[60, 60]} stroke={color.sauce} width={8} grow={ramp(time, at('typo') + 2)} />
      <Link from={p(0)} to={p(1)} box={[64, 64]} stroke={color.sauce} width={8} grow={ramp(time, at('typo') + 2.5)} />
      <Link from={p(1)} to={p(2)} box={[64, 64]} stroke="#5b3515" />
      <Link from={p(1)} to={wrong} box={[64, 64]} stroke={color.sauce} dashed grow={stop} />
      <LetterBox x={p(0)[0]} y={116} letter="M" size={62} tone={time > at('typo') + 2.2 ? color.cheese : '#fffdf6'} />
      <LetterBox x={p(1)[0]} y={116} letter="A" size={62} tone={time > at('typo') + 2.8 ? color.cheese : '#fffdf6'} />
      <LetterBox x={p(2)[0]} y={116} letter="R" size={62} />
      <path d={`M${p(2)[0] + 34} 116h22`} stroke="#5b3515" strokeWidth={5} strokeLinecap="round" />
      <path d={`M${p(2)[0] + 68} 116h2M${p(2)[0] + 82} 116h2`} stroke="#5b3515" strokeWidth={6} strokeLinecap="round" />
      <LetterBox x={wrong[0]} y={wrong[1]} letter="G" size={62} dashed ink={color.sauce} opacity={stop} />
      <Mark x={wrong[0] + 60} y={wrong[1]} r={22} ok={false} opacity={ramp(time, at('typo') + 3.8)} />
      <Plate x={606} y={246} size={fitSize(w.ends, 25, 190)} fill={color.sauce} text={w.ends} opacity={ramp(time, at('typo') + 3.9)} />
    </g>
  )
}

function Memory({ time, w }: Part) {
  const cell = 31
  return (
    <g>
      <RowLabel y={412}>{w.memory}</RowLabel>
      {BOXES.map((box, i) => {
        const on = ramp(time, at('typo') + 0.6 + i * 0.16, 0.25)
        return (
          <g key={box.start}>
            <rect x={30 + i * cell} y={436} width={28} height={50} rx={4} fill={color.track} stroke={color.muted} strokeWidth={1.5} />
            <g opacity={on}>
              <rect x={30 + i * cell} y={436} width={28} height={50} rx={4} fill={color.cheese} stroke="#a8741a" strokeWidth={2} />
              <text x={44 + i * cell} y={469} fontSize={23} fontWeight={750} textAnchor="middle" fill={color.ink}>{box.letter}</text>
            </g>
          </g>
        )
      })}
      <text x={928} y={412} fontSize={27} fontWeight={750} textAnchor="end" fill={color.ink} opacity={ramp(time, at('typo') + 5.4)}>{w.boxes}: {BOXES.length}</text>
    </g>
  )
}
