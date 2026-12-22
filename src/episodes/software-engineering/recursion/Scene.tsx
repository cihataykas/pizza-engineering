import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Coin } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { GiftBox } from '../../../shop/Drawers'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { countBoxes, countFiles, gift, shop, type Box, type Folder } from './folders'
import { script } from './script'

const { at } = script
const words = {
  en: { many: 'How many?', another: 'Another one!', four: 'Four boxes!', box: 'box', memory: 'memory', full: 'full!', real: 'real boxes', program: 'program', stop: 'stop', shop: 'Shop', photos: 'Photos', menus: 'Menus', old: 'Old', help: 'Too many!' },
  tr: { many: 'Kaç tane?', another: 'Bir tane daha!', four: 'Dört kutu!', box: 'kutu', memory: 'hafıza', full: 'doldu!', real: 'gerçek kutu', program: 'program', stop: 'dur', shop: 'Dükkân', photos: 'Fotoğraf', menus: 'Menüler', old: 'Eski', help: 'Çok fazla!' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const TOP = COUNTER_Y - 7
const spots = [{ x: 376, size: 138 }, { x: 550, size: 108 }, { x: 692, size: 82 }, { x: 806, size: 60 }] as const
const tones = [color.sauce, color.leaf, '#4b6cb0', '#8a5aa8'] as const
const ribbons = [color.cheese, '#fff4dc', color.cheese, '#fff4dc'] as const
/** The gift, seen from the outside to the inside. */
const boxes: Box[] = []
for (let box: Box | undefined = gift; box; box = box.inside) boxes.push(box)

const opens = [at('inside') + 0.5, at('inside') + 3.2, at('same') + 2, at('stop') + 0.6]
const answers = boxes.map((_, i) => at('back') + 1.6 + (boxes.length - 1 - i) * 1.7)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const files = time >= at('folders') && time < at('endless')
  const endless = time >= at('endless') && time < at('limits')
  const crash = ramp(time, at('overflow') + 1.6, 0.3) * (endless ? 1 : 0)
  const shake = crash * Math.sin(time * 40) * 3 * Math.max(0, 1 - (time - at('overflow') - 1.6) / 1.5)
  const mood = endless ? -0.4 - 0.6 * ramp(time, at('endless') + 3) : 0.9

  return (
    <>
      <g transform={`translate(${shake} 0)`}>
        <PlainWall tint="#e9b7a0" />
        <Bench x={262} width={640} />
        {files ? <Screen time={time} w={w} /> : endless ? <Pile time={time} /> : <Gift time={time} />}
        {crash > 0 && <rect x={262} width={698} height={256} fill={color.sauce} opacity={crash * 0.25} />}
        <Mark x={582} y={136} ok={false} r={50} opacity={crash} />
        <Person x={118} y={364} look={OWNER} time={time} mood={mood} arms={time < at('inside') || (endless && time > at('endless') + 3) ? 'wave' : 'point'} />
      </g>

      <Bubble x={118} y={146} shift={0} text={w.many} opacity={show('open', 'inside')} />
      <Bubble x={118} y={146} shift={-12} text={w.another} opacity={ramp(time, at('inside') + 1.6) * show('inside', 'same')} />
      <Bubble x={118} y={146} shift={-12} text={w.four} opacity={ramp(time, answers[0]! + 0.4) * show('back', 'name')} />
      <Bubble x={118} y={146} shift={4} text={w.help} opacity={ramp(time, at('endless') + 3.4) * show('endless', 'limits')} />
      <Plate x={620} y={40} size={34} text="Recursion" opacity={show('name', 'base') + show('recap')} />
      <Plate x={650} y={40} size={34} text="Base case" fill={color.leaf} opacity={show('base', 'folders')} />
      <Plate x={582} y={40} size={34} text="Stack overflow" fill={color.sauce} opacity={ramp(time, at('overflow') + 3.4) * show('overflow', 'limits')} />

      <Board>
        {files ? <Sum time={time} w={w} />
          : endless ? <Memory time={time} w={w} crash={crash} />
          : time >= at('limits') && time < at('recap') ? <Shrink time={time} w={w} />
          : <Calls time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('folders'), at('endless'), at('limits'), at('recap')]} />
    </>
  )
}

/** Four boxes that come out of each other, and the answer that goes back. */
function Gift({ time }: { time: number }) {
  const last = boxes.length - 1
  return (
    <g>
      {boxes.map((_, i) => i).reverse().map((i) => {
        const spot = spots[i]!
        const parent = spots[i - 1]
        const out = i === 0 ? 1 : clamp((time - opens[i - 1]! - 0.5) / 1.2)
        if (out <= 0) return null
        const move = ease(out)
        const x = parent ? mix(parent.x, spot.x, move) : spot.x
        const y = parent ? TOP - parent.size * 0.12 * (1 - move) - Math.sin(out * Math.PI) * 92 : TOP
        const open = ramp(time, opens[i]!, 0.5)
        const answer = ramp(time, answers[i]!, 0.4)
        return (
          <g key={i}>
            <GiftBox x={x} y={y} size={mix((parent?.size ?? spot.size) * 0.72, spot.size, move)} open={open} tone={tones[i]} ribbon={ribbons[i]}>
              {i === last && <Coin x={0} y={mix(-24, -76, ramp(time, opens[last]! + 0.4, 0.8))} r={17} opacity={ramp(time, opens[last]! + 0.3, 0.2)} />}
            </GiftBox>
            {i === last && time >= at('base') && time < at('folders') && (
              <rect x={x - 48} y={TOP - 128} width={96} height={134} rx={10} fill="none" stroke={color.leaf} strokeWidth={5} strokeDasharray="10 7" />
            )}
            {answer > 0 && (
              <g transform={`translate(${x} ${y - spot.size * 0.38}) scale(${0.5 + answer * 0.5})`} opacity={answer}>
                <circle r={21} fill="#fff" stroke={color.ink} strokeWidth={3} />
                <text y={10} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.ink}>{countBoxes(boxes[i]!)}</text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

const callX = (i: number) => 122 + i * 238

/** Each box asks the next one, then waits for its answer. */
function Calls({ time, w }: { time: number; w: Words }) {
  const done = time >= at('recap')
  return (
    <g>
      {boxes.map((box, i) => {
        const asked = i === 0 ? 1 : ramp(time, opens[i - 1]! + 1.2)
        const answer = ramp(time, answers[i]!, 0.4)
        const last = i === boxes.length - 1
        const inside = box.inside ? countBoxes(box.inside) : 0
        const stop = last ? ramp(time, at('stop') + 2) : 0
        return (
          <g key={i} opacity={asked}>
            {i > 0 && <Arrow from={[callX(i - 1) + 66, 420]} to={[callX(i) - 66, 420]} />}
            <Node x={callX(i)} y={420} width={120} height={50} size={26} text={`${w.box} ${i + 1}`} fill={tones[i]} ink="#fff" />
            {last && <Mark x={callX(i) + 60} y={396} ok r={15} opacity={stop} />}
            <Node x={callX(i)} y={494} width={130} height={46} size={26}
              text={last ? (stop > 0.4 ? '1' : '?') : answer > 0.4 || done ? `1 + ${inside} = ${inside + 1}` : '1 + ?'}
              fill={answer > 0.4 || done ? '#d6ebe0' : color.track} ink={answer > 0.4 || done ? color.ink : color.inkSoft} />
            {!last && answer > 0 && <Arrow from={[callX(i + 1) - 70, 494]} to={[callX(i) + 74, 494]} stroke={color.leaf} grow={ramp(time, answers[i]! - 0.4, 0.4)} />}
          </g>
        )
      })}
    </g>
  )
}

const places: Record<Folder['name'], { x: number; y: number; parent?: Folder['name']; start: number }> = {
  shop: { x: 366, y: 128, start: 6.8 },
  photos: { x: 546, y: 80, parent: 'shop', start: 2.6 },
  menus: { x: 546, y: 176, parent: 'shop', start: 5.4 },
  old: { x: 730, y: 176, parent: 'menus', start: 4 },
}
const all = (folder: Folder): Folder[] => [folder, ...folder.folders.flatMap(all)]
const folders = all(shop)
const counted = (name: Folder['name'], time: number) => ramp(time, at('folders') + places[name].start, 0.4)

/** A screen with folders inside folders. */
function Screen({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <path d="M560 236H604L614 256H550Z" fill="#8fa19f" />
      <rect x={286} y={22} width={592} height={224} rx={12} fill={color.ink} />
      <rect x={298} y={34} width={568} height={200} rx={5} fill="#f2f8f6" />
      {folders.map(({ name }) => {
        const { x, y, parent } = places[name]
        const from = parent && places[parent]
        return from && <path key={name} d={`M${from.x + 42} ${from.y}H${from.x + 76}V${y}H${x - 42}`} stroke={color.muted} strokeWidth={4} fill="none" />
      })}
      {folders.map((folder) => {
        const { x, y } = places[folder.name]
        const done = counted(folder.name, time)
        return (
          <g key={folder.name} transform={`translate(${x} ${y})`}>
            {Array.from({ length: folder.files }, (_, i) => (
              <rect key={i} x={-26 + i * 11} y={-34} width={18} height={26} rx={2} fill="#fff" stroke={color.inkSoft} strokeWidth={2} />
            ))}
            <path d="M-38-22H-12L-4-14H38V24H-38Z" fill="#e0a83c" />
            <path d="M-38-8H38V24H-38Z" fill={color.cheese} />
            <text y={46} fontSize={21} fontWeight={650} textAnchor="middle" fill={color.ink}>{w[folder.name]}</text>
            <g transform="translate(0 8)">
              <circle r={17} fill={done > 0.5 ? color.leaf : '#fff'} />
              <text y={8} fontSize={23} fontWeight={750} textAnchor="middle" fill={done > 0.5 ? '#fff' : color.inkSoft}>{done > 0.5 ? countFiles(folder) : '?'}</text>
            </g>
          </g>
        )
      })}
    </g>
  )
}

function Sum({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {folders.map((folder, i) => {
        const x = 122 + i * 238
        const done = counted(folder.name, time)
        const parts = [folder.files, ...folder.folders.map(countFiles)]
        const sum = parts.length > 1 ? `${parts.join(' + ')} = ${countFiles(folder)}` : `${folder.files}`
        const waiting = [folder.files, ...folder.folders.map((inside) => (counted(inside.name, time) > 0.5 ? countFiles(inside) : '?'))].join(' + ')
        return (
          <g key={folder.name}>
            <Node x={x} y={420} width={160} height={50} size={26} text={w[folder.name]} fill={color.cheese} />
            <Node x={x} y={494} width={186} height={46} size={26} text={done > 0.5 ? sum : waiting} fill={done > 0.5 ? '#d6ebe0' : color.track} ink={done > 0.5 ? color.ink : color.inkSoft} />
          </g>
        )
      })}
    </g>
  )
}

const MEMORY = 27
const pileAt = (time: number) => clamp((time - at('endless') - 0.6) / (at('overflow') + 1.4 - at('endless') - 0.6)) * MEMORY

/** Boxes that never stop coming. */
function Pile({ time }: { time: number }) {
  const count = pileAt(time)
  return (
    <g>
      {Array.from({ length: Math.ceil(count) }, (_, i) => {
        const land = clamp((count - i) * 1.6)
        const row = Math.floor(i / 9)
        return <GiftBox key={i} x={302 + (i % 9) * 70} y={TOP - row * 70 - (1 - ease(land)) * 60} size={62} tone={tones[i % 4]} ribbon={ribbons[i % 4]} opacity={land} />
      })}
    </g>
  )
}

function Memory({ time, w, crash }: { time: number; w: Words; crash: number }) {
  return (
    <g>
      <RowLabel y={456}>{w.memory}</RowLabel>
      <Tally x={152} y={432} total={MEMORY} done={pileAt(time)} size={22} gap={3} fill={crash > 0.5 ? color.sauce : color.counter} />
      <text x={842} y={456} fontSize={29} fontWeight={750} fill={color.sauce} opacity={crash}>{w.full}</text>
    </g>
  )
}

/** Real boxes run out of room. A program does not, so it needs a sign. */
function Shrink({ time, w }: { time: number; w: Words }) {
  const start = at('limits')
  const sign = ramp(time, start + 5, 0.4)
  return (
    <g>
      <RowLabel y={427}>{w.real}</RowLabel>
      <RowLabel y={498}>{w.program}</RowLabel>
      {Array.from({ length: 7 }, (_, i) => {
        const size = 48 - i * 7
        return <rect key={i} x={250 + i * 62 - size / 2} y={440 - size} width={size} height={size} rx={3} fill={tones[i % 4]} opacity={ramp(time, start + 0.4 + i * 0.3, 0.3)} />
      })}
      <Mark x={690} y={416} ok opacity={ramp(time, start + 2.6)} />
      {Array.from({ length: 11 }, (_, i) => {
        const on = ramp(time, start + 2.4 + i * 0.25, 0.3)
        return <rect key={i} x={234 + i * 62} y={472} width={34} height={34} rx={3} fill={tones[i % 4]} opacity={on * (i > 7 ? 1 - sign : 1)} />
      })}
      <g transform={`translate(752 489) scale(${0.6 + sign * 0.4})`} opacity={sign}>
        <path d="M-14-34H14L34-14V14L14 34H-14L-34 14V-14Z" fill={color.sauce} stroke="#fff" strokeWidth={3} />
        <text y={8} fontSize={24} fontWeight={750} textAnchor="middle" fill="#fff">{w.stop}</text>
      </g>
      <Mark x={820} y={489} ok opacity={ramp(time, start + 5.6)} />
    </g>
  )
}
