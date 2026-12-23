import type { Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { DiningWall } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import { CountRow, Link, WoodSign } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }
type Name = keyof Words

export interface Branch { name: Name; children: Branch[] }
const leaf = (name: Name): Branch => ({ name, children: [] })
export const MENU: Branch = {
  name: 'menu',
  children: [
    { name: 'pizza', children: [leaf('margherita'), leaf('funghi')] },
    { name: 'drinks', children: [leaf('water'), leaf('lemonade'), leaf('tea')] },
    { name: 'sweets', children: [leaf('cake'), leaf('ice')] },
  ],
}
/** The same seven things as a list in no order. */
export const LIST: Name[] = ['funghi', 'cake', 'tea', 'margherita', 'ice', 'water', 'lemonade']

/** The way from the root down to one name. */
export function pathTo(branch: Branch, name: Name): Name[] {
  if (branch.name === name) return [name]
  for (const child of branch.children) {
    const rest = pathTo(child, name)
    if (rest.length) return [branch.name, ...rest]
  }
  return []
}
const PATH = pathTo(MENU, 'lemonade')

interface Spot { name: Name; parent?: Name; x: number; depth: number; end: boolean }
/** Ends stand side by side. Everything else hangs in the middle above its children. */
function place(branch: Branch, step: number, left: number) {
  const spots: Spot[] = []
  let ends = 0
  const walk = (item: Branch, depth: number, parent?: Name): number => {
    const own: Spot = { name: item.name, parent, x: 0, depth, end: !item.children.length }
    spots.push(own)
    const xs = item.children.map((child) => walk(child, depth + 1, item.name))
    own.x = xs.length ? (xs[0]! + xs.at(-1)!) / 2 : left + (ends++ + 0.5) * step
    return own.x
  }
  walk(branch, 0)
  return spots
}
const SPOTS = place(MENU, 133, 14)
const LEVEL = [42, 121, 200]
const TONE: Partial<Record<Name, string>> = { menu: color.ink, pizza: '#b8321f', drinks: '#1f6390', sweets: '#8a4376' }
const groupOf = (spot: Spot) => (spot.depth === 1 ? spot.name : spot.parent)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('root') ? <LongMenu {...part} />
        : time >= at('use') && time < at('two') ? <Screens {...part} />
        : time >= at('two') && time < at('recap') ? <TwoParents {...part} />
        : <Signs {...part} />}
      <Plate x={150} y={48} size={33} text="Tree" opacity={show('name', 'use') + show('recap')} />

      <Board>
        {time < at('root') ? <CountRow y={456} name={w.looks} total={LIST.length} done={readSoFar(time)} size={56} x={170} />
          : time < at('path') || time >= at('recap') ? <Nested {...part} />
          : time < at('name') ? <Compare {...part} />
          : time < at('parent') ? <UpsideDown {...part} />
          : time < at('use') ? <Family {...part} />
          : time < at('two') ? <SameShape {...part} />
          : <OneOrTwo {...part} />}
      </Board>
      <Cut time={time} at={[at('root'), at('use'), at('two'), at('recap')]} />
    </>
  )
}

const LOOK_AT = [...[0, 1, 2].map((i) => at('want') + 1.9 + i * 1.1), ...[0, 1, 2, 3].map((i) => at('slow') + 0.2 + i * 0.6)]
const readSoFar = (time: number) => LOOK_AT.filter((start) => time >= start).length

/** One long paper with everything on it. */
function LongMenu({ time, w }: Part) {
  const read = readSoFar(time)
  return (
    <g>
      <DiningWall pictures={[90, 850]} />
      <rect x={322} y={18} width={330} height={344} rx={6} fill="#0d231e" opacity={0.18} />
      <rect x={315} y={12} width={330} height={346} rx={6} fill="#fffdf6" />
      <rect x={315} y={12} width={330} height={46} rx={6} fill={color.ink} />
      <text x={480} y={44} fontSize={27} fontWeight={700} textAnchor="middle" fill="#fff">{w.menu}</text>
      {LIST.map((name, i) => {
        const y = 82 + i * 41
        const now = read === i + 1
        const found = now && i === LIST.length - 1
        return (
          <g key={name}>
            {i < read && !found && <rect x={327} y={y - 18} width={306} height={37} rx={6} fill="#fbe3df" />}
            {found && <rect x={327} y={y - 18} width={306} height={37} rx={6} fill="#d5efdf" />}
            {now && <rect x={327} y={y - 18} width={306} height={37} rx={6} fill="none" stroke={found ? color.leaf : color.sauce} strokeWidth={5} />}
            <text x={350} y={y + 9} fontSize={25} fontWeight={650} fill={color.ink}>{w[name]}</text>
            {i < read && <Mark x={608} y={y} r={13} ok={found} />}
          </g>
        )
      })}
      <Person x={208} y={362} look={2} time={time} arms={read ? 'point' : 'down'} mood={read === 7 ? 0.7 : read > 1 ? -0.5 : 0.6} />
      <Bubble x={200} y={184} shift={-20} size={25} text={w.want} opacity={ramp(time, at('want') + 0.2)} />
      <Person x={760} y={362} look={OWNER} time={time} facing={-1} mood={0.2} />
      <Person x={866} y={362} look={5} time={time} facing={-1} mood={read > 4 ? -0.6 : 0.4} />
    </g>
  )
}

const DROP: Record<number, number> = { 0: at('root') + 1.8, 1: at('groups') + 0.3, 2: at('groups') + 2.9 }

/** A sign for every group, and what belongs to it hangs below. */
function Signs({ time, w }: Part) {
  const again = time >= at('recap')
  const path = during(script, time, 'path', 'name')
  const named = during(script, time, 'name', 'parent')
  const family = during(script, time, 'parent', 'use')
  const look = (name: Name) => {
    const i = PATH.indexOf(name)
    return i < 0 ? 0 : path * ramp(time, at('path') + 1.4 + i * 1.3, 0.3)
  }
  const order = (spot: Spot) => SPOTS.filter((other) => other.depth === spot.depth).indexOf(spot)
  const downOf = (spot: Spot) => (again || time >= at('path') ? 1 : ramp(time, DROP[spot.depth]! + order(spot) * (spot.depth === 1 ? 0.6 : 0.38), 0.55))
  const kin = (spot: Spot) => spot.name === 'drinks' || spot.parent === 'drinks'
  const dim = (spot: Spot) => {
    if (path) return PATH.includes(spot.name) ? 1 : 1 - path * ramp(time, at('path') + 1.4 + Math.max(1, spot.depth) * 1.3) * 0.68
    if (family) return kin(spot) ? 1 : 1 - family * ramp(time, at('parent') + 0.5) * 0.6
    return 1
  }
  const ring = (spot: Spot) => {
    if (named) return spot.depth === 0 ? named * ramp(time, at('name') + 3.3) : spot.end ? named * ramp(time, at('name') + 5.2) : 0
    if (family) return spot.name === 'drinks' ? family * ramp(time, at('parent') + 1.4) : 0
    if (again) return spot.depth === 0 ? ramp(time, at('recap') + 1.6) : 0
    return look(spot.name)
  }
  const spotAt = (name: Name) => SPOTS.find((spot) => spot.name === name)!
  const xy = (spot: Spot) => [spot.x, LEVEL[spot.depth]!] as const
  const root = SPOTS[0]!
  return (
    <g>
      <PlainWall tint="#ffd9a0" />
      <rect width={960} height={10} fill={color.woodDark} />
      {/* The ropes. */}
      <path d={`M${root.x - 40} 8V24M${root.x + 40} 8V24`} stroke={color.woodDark} strokeWidth={4} opacity={downOf(root)} />
      {SPOTS.map((spot) => spot.parent && (
        <Link key={spot.name} from={xy(spotAt(spot.parent))} to={xy(spot)} box={[122, 42]} grow={downOf(spot)} opacity={dim(spot)}
          stroke={look(spot.name) > 0.5 || (family > 0 && spot.parent === 'drinks') ? color.sauce : color.woodDark} width={look(spot.name) > 0.5 || (family > 0 && spot.parent === 'drinks') ? 6 : 4} />
      ))}
      {SPOTS.map((spot) => {
        const [x, y] = xy(spot)
        const down = downOf(spot)
        const step = PATH.indexOf(spot.name)
        return (
          <g key={spot.name} transform={`translate(0 ${(1 - down) * -46})`}>
            <WoodSign x={x} y={y} text={w[spot.name]} width={spot.end ? 130 : 122} height={42} size={spot.end ? 22 : 25} ring={ring(spot)} opacity={down * dim(spot)}
              tone={spot.end ? '#fffdf6' : TONE[spot.name]!} ink={spot.end ? color.ink : '#fff'} />
            {spot.end && <rect x={x - 65} y={y + 14} width={130} height={7} rx={3} fill={TONE[groupOf(spot)!]} opacity={down * dim(spot)} />}
            {look(spot.name) > 0 && <Node x={x + 63} y={y - 13} width={30} height={30} size={22} text={String(step + 1)} fill={color.sauce} ink="#fff" opacity={look(spot.name)} />}
          </g>
        )
      })}
      <Plate x={root.x + 128} y={42} size={24} fill={color.sauce} text={w.root} opacity={named * ramp(time, at('name') + 3.5)} />
      <Plate x={480} y={256} size={24} fill={color.sauce} text={w.leaves} opacity={named * ramp(time, at('name') + 5.4)} />
      <Plate x={spotAt('drinks').x + 128} y={LEVEL[1]!} size={22} fill={color.sauce} text={w.parent} opacity={family * ramp(time, at('parent') + 1.6)} />
      {MENU.children[1]!.children.map(({ name }, i) => <Plate key={name} x={spotAt(name).x} y={250} size={22} fill="#1f6390" text={w.child} opacity={family * ramp(time, at('parent') + 4 + i * 0.4)} />)}
      <Person x={96} y={362} scale={0.72} look={WAITER} time={time} arms={time < at('path') ? 'point' : 'down'} mood={0.8} />
      <Person x={860} y={362} scale={0.64} look={OWNER} time={time} facing={-1} mood={0.7} />
      {(path > 0 || again) && <Person x={path ? mix(330, spotAt('lemonade').x - 76, ramp(time, at('path') + 1.2, 3.4)) : 400} y={362} scale={0.72} look={2} time={time} walking={path > 0 && time > at('path') + 1.2 && time < at('path') + 4.6} mood={0.9} arms={path && time > at('path') + 4.6 ? 'point' : 'down'} />}
    </g>
  )
}

/** The same tree as boxes inside boxes. */
function Nested({ time, w }: Part) {
  const again = time >= at('recap')
  const on = (depth: number, i: number) => (again ? 1 : ramp(time, DROP[depth]! + i * (depth === 1 ? 0.6 : 0.38) + 0.2))
  const name = (x: number, y: number, text: string, ink: string) => <text x={x} y={y} fontSize={22} fontWeight={700} fill={ink}>{text}</text>
  const startOf = (g: number) => MENU.children.slice(0, g).reduce((sum, group) => sum + group.children.length, 0)
  return (
    <g>
      <rect x={24} y={378} width={912} height={152} rx={10} fill="#fff" stroke={color.ink} strokeWidth={4} opacity={again ? 1 : 0.35 + on(0, 0) * 0.65} />
      <g opacity={again ? 1 : on(0, 0)}>{name(44, 405, w.menu, color.ink)}</g>
      {!again && LIST.map((item, i) => {
        const loose = ramp(time, at('root') + 0.2) * (1 - ramp(time, at('groups') + 0.1))
        return <Node key={item} x={104 + i * 125.6} y={464} width={123} height={50} size={22} text={w[item]} opacity={loose} />
      })}
      {MENU.children.map((group, g) => {
        const start = startOf(g)
        const x = 42 + start * 125.6
        const width = group.children.length * 125.6 - 10
        const cell = (width - 16) / group.children.length
        return (
          <g key={group.name} opacity={on(1, g)}>
            <rect x={x} y={416} width={width} height={102} rx={8} fill="#fff" stroke={TONE[group.name]} strokeWidth={4} />
            {name(x + 14, 444, w[group.name], TONE[group.name]!)}
            {group.children.map((child, i) => (
              <g key={child.name} opacity={on(2, start + i)}>
                <rect x={x + 10 + i * cell} y={456} width={cell - 4} height={50} rx={6} fill={color.track} />
                <text x={x + 8 + (i + 0.5) * cell} y={489} fontSize={fitSize(w[child.name], 22, cell - 4)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w[child.name]}</text>
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

function Compare({ time, w }: Part) {
  const done = PATH.filter((_, i) => time >= at('path') + 1.5 + i * 1.3).length
  return (
    <g>
      <CountRow y={418} name={w.list} total={LIST.length} done={LIST.length} size={44} x={190} />
      <CountRow y={490} name={w.signs} total={PATH.length} done={done} size={44} x={190} tone={color.leaf} />
      {PATH.map((name, i) => <Node key={name} x={476 + i * 162} y={490} width={122} height={48} size={23} text={w[name]} fill="#e2f3e8" stroke={color.leaf} opacity={ramp(time, at('path') + 1.5 + i * 1.3, 0.3)} />)}
      {[0, 1].map((i) => <Arrow key={i} from={[542 + i * 162, 490]} to={[572 + i * 162, 490]} grow={ramp(time, at('path') + 2.6 + i * 1.3, 0.3)} />)}
    </g>
  )
}

/** A tree in a park, about 130 tall. `flip` turns it on its head. */
function ParkTree({ x, y, flip }: { x: number; y: number; flip: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${flip * 180})`}>
      <path d="M-9 62Q-4 20-8-6H8Q4 20 9 62Z" fill={color.woodDark} />
      <path d="M0 8L-40-22M0 4L40-24M0 0V-34" stroke={color.woodDark} strokeWidth={8} strokeLinecap="round" />
      <path d="M-6 58Q-18 62-30 70M6 58Q18 62 30 70" stroke={color.woodDark} strokeWidth={7} strokeLinecap="round" fill="none" />
      {[[-46, -28], [0, -44], [46, -30]].map(([lx, ly]) => (
        <g key={lx}>
          <circle cx={lx} cy={ly} r={22} fill="#4f9a5b" />
          <circle cx={lx! - 6} cy={ly! - 5} r={8} fill="#7cbd80" />
        </g>
      ))}
    </g>
  )
}

function UpsideDown({ time, w }: Part) {
  const turn = ramp(time, at('name') + 1.8, 1.2)
  return (
    <g>
      <text x={40} y={464} fontSize={fitSize(w.real, 25, 150)} fontWeight={650} fill={color.ink}>{w.real}</text>
      <ParkTree x={260} y={452} flip={0} />
      <Arrow from={[356, 456]} to={[420, 456]} width={7} grow={ramp(time, at('name') + 1.2)} />
      <g opacity={ramp(time, at('name') + 1.4)}><ParkTree x={520} y={454} flip={turn} /></g>
      <Plate x={650} y={396} size={24} fill={color.sauce} text={w.root} opacity={ramp(time, at('name') + 3.5)} />
      <Plate x={660} y={506} size={24} fill={color.sauce} text={w.leaves} opacity={ramp(time, at('name') + 5.4)} />
      <text x={930} y={464} fontSize={fitSize(w.ours, 25, 150)} fontWeight={650} textAnchor="end" fill={color.ink} opacity={ramp(time, at('name') + 2)}>{w.ours}</text>
    </g>
  )
}

function Family({ time, w }: Part) {
  const kids = MENU.children[1]!.children
  return (
    <g>
      {[[230, 1, true], [720, 3, true]].map(([x, count], c) => {
        const start = at('parent') + (c ? 4 : 1.2)
        const list = c ? kids : [kids[1]!]
        const from = [x as number, 404] as const
        return (
          <g key={c} opacity={ramp(time, start)}>
            {list.map((kid, i) => {
              const to = [(x as number) + (i - ((count as number) - 1) / 2) * 140, 496] as const
              return (
                <g key={kid.name}>
                  <Link from={from} to={to} box={[136, 46]} stroke={color.ink} grow={ramp(time, start + 0.3 + i * 0.35)} />
                  <Node x={to[0]} y={to[1]} width={126} height={46} size={24} text={w[kid.name]} fill="#dbeaf3" stroke="#1f6390" />
                </g>
              )
            })}
            <Node x={from[0]} y={from[1]} width={136} height={46} size={25} text={w.drinks} fill="#1f6390" ink="#fff" />
            {!c && <Mark x={from[0] + 60} y={450} r={17} ok opacity={ramp(time, start + 1)} />}
            {!c && <text x={from[0] - 24} y={458} fontSize={25} fontWeight={750} textAnchor="end" fill={color.ink}>{w.one}</text>}
          </g>
        )
      })}
    </g>
  )
}

const FOLDERS: Branch = { name: 'folders', children: [{ name: 'photos', children: [leaf('trip'), leaf('dog')] }, { name: 'school', children: [leaf('math'), leaf('text')] }] }

/** Folders on one screen, a web page on the other. */
function Screens({ time, w }: Part) {
  const page = at('use') + 3
  const rows: [Name, number][] = [['photos', 0], ['trip', 1], ['dog', 1], ['school', 0], ['math', 1], ['text', 1]]
  return (
    <g>
      <PlainWall tint="#cfdcf0" />
      <rect x={30} y={318} width={900} height={50} fill="url(#front)" />
      <rect x={18} y={306} width={924} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={260} y={308} width={380} height={236}>
        {rows.map(([name, depth], i) => {
          const y = 34 + i * 34
          return (
            <g key={name} opacity={ramp(time, at('use') + 0.2 + i * 0.3)}>
              {depth > 0 && <path d={`M62 ${y - 14 - (rows[i - 1]![1] ? 34 : 0)}V${y}H88`} stroke={color.inkSoft} strokeWidth={3} fill="none" />}
              {depth === 0 || name !== 'text'
                ? <path d={`M${44 + depth * 52} ${y - 10}h12l4 4h20v19h-36Z`} fill={color.cheese} stroke="#a8741a" strokeWidth={2} />
                : <path d={`M${50 + depth * 52} ${y - 13}h16l7 7v20h-23Z`} fill="#fff" stroke={color.inkSoft} strokeWidth={2.5} />}
              <text x={94 + depth * 52} y={y + 8} fontSize={23} fontWeight={650} fill={color.ink}>{w[name]}</text>
            </g>
          )
        })}
      </Monitor>
      <g opacity={ramp(time, page - 0.4)}>
        <Monitor x={700} y={308} width={380} height={236}>
          <rect width={380} height={28} fill="#dbe6e3" />
          {[18, 36, 54].map((x) => <circle key={x} cx={x} cy={14} r={5} fill={color.muted} />)}
          {([[12, 38, 356, 188, 'page', color.ink], [26, 72, 328, 40, 'top', '#b8321f'], [26, 120, 100, 96, 'left', '#1f6390'], [136, 120, 218, 96, 'text', '#8a4376']] as const).map(([x, y, width, height, name, tone], i) => (
            <g key={name} opacity={ramp(time, page + 0.3 + i * 0.4)}>
              <rect x={x} y={y} width={width} height={height} rx={6} fill="#fff" stroke={tone} strokeWidth={4} />
              <text x={x + 12} y={i ? y + 28 : y + 25} fontSize={22} fontWeight={700} fill={tone}>{w[name]}</text>
            </g>
          ))}
        </Monitor>
      </g>
    </g>
  )
}

/** Both screens again, as the same kind of picture. */
function SameShape({ time, w }: Part) {
  const small = (branch: Branch, left: number, start: number, step: number) => {
    const spots = place(branch, step, left)
    const xy = (spot: Spot) => [spot.x, 396 + spot.depth * 58] as const
    return (
      <g opacity={ramp(time, start)}>
        {spots.map((spot) => spot.parent && <Link key={spot.name} from={xy(spots.find((other) => other.name === spot.parent)!)} to={xy(spot)} box={[100, 36]} stroke={color.ink} width={4} />)}
        {spots.map((spot) => <Node key={spot.name} x={spot.x} y={xy(spot)[1]} width={spot.depth === 0 ? 150 : spot.end ? 112 : 140} height={36} size={22} text={w[spot.name]} fill={spot.depth === 0 ? color.ink : spot.end ? color.track : '#ffe9a8'} ink={spot.depth === 0 ? '#fff' : color.ink} />)}
      </g>
    )
  }
  return (
    <g>
      {small(FOLDERS, 32, at('use') + 0.3, 114)}
      {small({ name: 'page', children: [leaf('top'), leaf('left'), leaf('text')] }, 514, at('use') + 3.4, 124)}
    </g>
  )
}

/** One sign that hangs from two others. */
function TwoParents({ time, w }: Part) {
  const at2 = at('two')
  const hung = [ramp(time, at2 + 3.6), ramp(time, at2 + 4.6)]
  const bad = ramp(time, at2 + 5.6)
  const p = { menu: [480, 42], drinks: [290, 124], sweets: [670, 124], tea: [150, 212], cake: [810, 212], affogato: [480, 212] } as const
  const sway = Math.sin(time * 5) * 3 * bad
  return (
    <g>
      <PlainWall tint="#ffd9a0" />
      <rect width={960} height={10} fill={color.woodDark} />
      <path d="M440 8V24M520 8V24" stroke={color.woodDark} strokeWidth={4} />
      {([['menu', 'drinks'], ['menu', 'sweets'], ['drinks', 'tea'], ['sweets', 'cake']] as const).map(([a, b]) => <Link key={b} from={p[a]} to={p[b]} box={[140, 46]} width={4} />)}
      {(['drinks', 'sweets'] as const).map((side, i) => <Link key={side} from={p[side]} to={p.affogato} box={[140, 46]} width={6} stroke={bad > 0.5 ? color.sauce : color.woodDark} grow={hung[i]} />)}
      {(['menu', 'drinks', 'sweets'] as const).map((name) => <WoodSign key={name} x={p[name][0]} y={p[name][1]} width={140} height={46} size={26} text={w[name]} tone={TONE[name]} ring={name !== 'menu' ? bad : 0} />)}
      {(['tea', 'cake'] as const).map((name) => <WoodSign key={name} x={p[name][0]} y={p[name][1]} width={140} height={46} size={25} text={w[name]} tone="#fffdf6" ink={color.ink} />)}
      <g transform={`translate(${sway} 0)`}><WoodSign x={480} y={212} width={140} height={46} size={25} text={w.affogato} tone="#ffe9a8" ink={color.ink} opacity={ramp(time, at2 + 0.2)} /></g>
      <Mark x={480} y={164} r={20} ok={false} opacity={bad} />
      <Person x={296} y={362} scale={0.72} look={WAITER} time={time} arms="point" mood={mix(0.7, -0.5, bad)} />
      <Person x={664} y={362} scale={0.72} look={OWNER} time={time} facing={-1} arms="point" mood={mix(0.7, -0.4, bad)} />
      {/* The cup itself, on a small table. */}
      <g opacity={ramp(time, at2 + 0.4)}>
        <path d="M444 324V364M516 324V364" stroke={color.woodDark} strokeWidth={9} />
        <rect x={424} y={316} width={112} height={12} rx={4} fill={color.wood} />
        <path d="M452 268H508L500 316H460Z" fill="#fff" stroke={color.muted} strokeWidth={2.5} />
        <path d="M455 284H505L500 313H460Z" fill="#6a3d22" />
        <circle cx={470} cy={266} r={14} fill="#fff4d8" stroke="#e2cf9f" strokeWidth={2} />
        <circle cx={491} cy={264} r={13} fill="#fff4d8" stroke="#e2cf9f" strokeWidth={2} />
      </g>
    </g>
  )
}

function OneOrTwo({ time, w }: Part) {
  const right = ramp(time, at('two') + 4.8)
  return (
    <g>
      <Link from={[180, 408]} to={[180, 498]} box={[120, 46]} stroke={color.ink} />
      <Node x={180} y={408} width={130} height={46} size={25} text={w.drinks} fill="#1f6390" ink="#fff" />
      <Node x={180} y={498} width={130} height={46} size={25} text={w.tea} fill={color.track} />
      <text x={270} y={462} fontSize={27} fontWeight={750} fill={color.leaf}>{w.one}</text>
      <Mark x={fitX(w.one)} y={453} r={19} ok />
      <g opacity={clamp(0.15 + right)}>
        <Link from={[570, 408]} to={[660, 498]} box={[130, 46]} stroke={color.sauce} />
        <Link from={[750, 408]} to={[660, 498]} box={[130, 46]} stroke={color.sauce} />
        <Node x={570} y={408} width={130} height={46} size={25} text={w.drinks} fill="#1f6390" ink="#fff" />
        <Node x={750} y={408} width={130} height={46} size={25} text={w.sweets} fill="#8a4376" ink="#fff" />
        <Node x={660} y={498} width={136} height={46} size={25} text={w.affogato} fill="#ffe9a8" />
        <text x={760} y={507} fontSize={27} fontWeight={750} fill={color.sauce}>{w.two}</text>
        <Mark x={908} y={498} r={19} ok={false} opacity={right} />
      </g>
    </g>
  )
}
const fitX = (text: string) => 270 + text.length * 15 + 26
