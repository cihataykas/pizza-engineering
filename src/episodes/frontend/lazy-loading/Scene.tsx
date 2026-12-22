import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Crate } from '../../../shop/Station'
import { GLASS, menu, MenuCard, PAVEMENT, Storefront } from '../../../shop/Storefront'
import { BehindGlass } from '../../../shop/Window'
import type { SceneProps } from '../../types'
import { BOXES, script, SECONDS } from './script'

const { at } = script
const words = {
  en: { closed: 'Closed', wait: 'When do\nyou open?', want: 'Desserts,\nplease!', carries: 'Carries', open: 'Window', isOpen: 'open', sec: 's', desserts: 'Desserts', menu: 'menu', now: 'right away', later: 'later', click: 'click', loading: 'loading', ready: 'ready' },
  tr: { closed: 'Kapalı', wait: 'Ne zaman\naçılıyor?', want: 'Tatlı\nlütfen!', carries: 'Taşıma', open: 'Vitrin', isOpen: 'açık', sec: 'sn', desserts: 'Tatlılar', menu: 'menü', now: 'hemen', later: 'sonra', click: 'tıklama', loading: 'yükleniyor', ready: 'hazır' },
} satisfies Record<Lang, Record<string, string>>

const tones = [color.counter, '#a8486b', '#2f6f94', '#8a5aa8', '#b0701c', '#54706a']
const files = ['menu', 'desserts', 'drinks', 'party', 'photos', 'map']
/** When each round of carrying starts. One second of video is one second of work. */
const HEAVY = at('heavy') + 0.7
const FIRST = at('first') + 1.4
const DESSERT = at('ask') + 2.6

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const lazy = time >= at('first')
  const carried = lazy ? clamp((time - FIRST) / SECONDS) + clamp((time - DESSERT) / SECONDS) : clamp((time - HEAVY) / (BOXES * SECONDS)) * BOXES
  const opened = lazy ? ramp(time, FIRST + SECONDS, 0.6) : ramp(time, HEAVY + BOXES * SECONDS, 0.6)
  const current = Math.floor(carried)
  const part = carried % 1
  const working = part > 0
  const dessert = lazy ? ramp(time, DESSERT + SECONDS, 0.4) : 0
  const asked = lazy && time > at('ask') + 1.2
  const unused = show('waste', 'first')

  return (
    <>
      <Storefront>
        {menu.slice(0, 3).map((item, i) => <MenuCard key={item.name} x={356 + i * 98} y={106} scale={0.84} item={item} />)}
        <DessertCorner w={w} loading={asked && dessert === 0} shown={dessert} time={time} />
        {Array.from({ length: BOXES }, (_, i) => {
          const inside = i < current
          return inside && (
            <g key={i}>
              <Box x={386 + i * 98} y={294} index={i} />
              <Mark x={416 + i * 98} y={250} r={14} ok={i === 0} opacity={unused * ramp(time, at('waste') + 0.8 + i * 0.4)} />
            </g>
          )
        })}
        <BehindGlass>
          <g transform={`translate(0 ${-opened * (GLASS.height - 4)})`}>
            <rect x={GLASS.x} y={GLASS.y} width={GLASS.width} height={GLASS.height} fill="#dfe8e5" />
            {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${GLASS.x} ${GLASS.y + 14 + i * 16}H${GLASS.x + GLASS.width}`} stroke="#a9bcb6" strokeWidth={3} />)}
            <Plate x={630} y={198} size={30} text={w.closed} />
          </g>
        </BehindGlass>
      </Storefront>
      {/* The boxes that still wait on the pavement. */}
      {Array.from({ length: BOXES }, (_, i) => {
        const taken = i < current || (i === current && working)
        return !taken && <Box key={i} x={138 + (i % 2) * 62} y={PAVEMENT - Math.floor((BOXES - 1 - i) / 2) * 44} index={i} />
      })}
      <Person x={48} y={PAVEMENT} look={time >= at('again') ? 1 : 5} time={time} mood={opened > 0.5 ? (asked && dessert < 0.5 ? 0.2 : 1) : time > at('heavy') + 2 ? -0.7 : 0} />
      <Person x={working ? mix(226, 306, ease(part)) : 262} y={PAVEMENT} look={OWNER} time={time} walking={working} arms={working ? 'hold' : 'down'} mood={lazy ? 1 : working ? -0.3 : 0.2} />
      {working && <Box x={mix(226, 306, ease(part)) + 8} y={mix(PAVEMENT - 48, 294, part * 0.3)} index={current} />}
      <Bubble x={56} y={180} shift={18} text={w.wait} opacity={ramp(time, at('open') + 1.6) * show('open', 'heavy')} />
      <Bubble x={56} y={180} shift={18} text={w.want} opacity={ramp(time, at('ask') + 0.9) * show('ask', 'again') + ramp(time, at('again') + 0.6) * show('again', 'name')} />
      <Plate x={630} y={56} size={34} text="Lazy loading" opacity={show('name', 'split') + show('recap')} />

      <Board>
        {time >= at('split') && time < at('early') ? <Split time={time} />
          : time >= at('early') && time < at('near') ? <Early time={time} w={w} />
          : time >= at('near') && time < at('recap') ? <Near time={time} w={w} />
          : <Timeline time={time} w={w} lazy={lazy} />}
      </Board>
      <Cut time={time} at={[at('first')]} />
    </>
  )
}

function Box({ x, y, index }: { x: number; y: number; index: number }) {
  return (
    <Crate x={x} y={y} width={58} height={42} tone={tones[index]}>
      <circle cy={-20} r={14} fill="#fffdf6" />
      <text y={-12} fontSize={22} fontWeight={750} textAnchor="middle" fill={color.ink}>{index + 1}</text>
    </Crate>
  )
}

/** The dessert part of the window: a button first, and a cake once it has arrived. */
function DessertCorner({ w, loading, shown, time }: { w: (typeof words)[Lang]; loading: boolean; shown: number; time: number }) {
  return (
    <g transform="translate(790 0)">
      <rect x={-124} y={106} width={248} height={126} rx={8} fill="#fffdf6" stroke="#e6d9bb" strokeWidth={2} />
      <text y={138} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.desserts}</text>
      {loading && [0, 1, 2].map((i) => <circle key={i} cx={-30 + i * 30} cy={184 - Math.max(0, Math.sin(time * 7 - i)) * 9} r={8} fill={color.muted} />)}
      {!loading && shown === 0 && (
        <g>
          <rect x={-34} y={160} width={68} height={48} rx={8} fill={color.counter} />
          <path d="M0 171V197M-13 184H13" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
      {shown > 0 && [-72, 0, 72].map((x, i) => (
        <g key={x} transform={`translate(${x} 216) scale(${shown})`}>
          <path d="M-20-24H20L14 0H-14Z" fill={['#b0701c', '#a8486b', '#7d4e29'][i]} />
          <path d="M-24-24Q-26-42-8-42Q-4-60 8-48Q26-44 24-24Z" fill={['#fff0c4', '#f7c9d8', '#6b3f28'][i]} />
          <circle cy={-52} cx={4} r={6} fill={color.sauce} />
        </g>
      ))}
    </g>
  )
}

const SECOND = 92
const sx = (second: number) => 176 + second * SECOND

/** One lane for carrying, one lane that shows when the window is open. */
function Timeline({ time, w, lazy }: { time: number; w: (typeof words)[Lang]; lazy: boolean }) {
  // In the second round the guest asks for desserts 3 seconds after the start.
  const now = lazy ? (time < at('ask') ? clamp(time - FIRST, 0, 3) : time < at('again') ? 3 + clamp(time - DESSERT, 0, 2) : 5 + clamp(time - at('again') - 1, 0, 3)) : clamp(time - HEAVY, 0, 8)
  const jobs = lazy ? [[0, 0], [3, 1]] as const : Array.from({ length: BOXES }, (_, i) => [i, i] as const)
  const openAt = lazy ? 1 : BOXES
  return (
    <g>
      <RowLabel y={417}>{w.carries}</RowLabel>
      <rect x={sx(0)} y={390} width={8 * SECOND} height={40} rx={6} fill={color.track} />
      {jobs.map(([start, box]) => now > start && (
        <g key={box}>
          <rect x={sx(start) + 1} y={390} width={clamp(now - start) * SECOND - 2 > 0 ? clamp(now - start) * SECOND - 2 : 0} height={40} rx={6} fill={tones[box]} />
          {now > start + 0.5 && <text x={sx(start) + SECOND / 2} y={418} fontSize={24} fontWeight={700} textAnchor="middle" fill="#fff">{box + 1}</text>}
        </g>
      ))}
      <RowLabel y={473}>{w.open}</RowLabel>
      <rect x={sx(0)} y={446} width={8 * SECOND} height={40} rx={6} fill={color.track} />
      {now > openAt && <rect x={sx(openAt) + 1} y={446} width={(now - openAt) * SECOND} height={40} rx={6} fill={color.leaf} />}
      {now > openAt + 0.8 && <text x={sx(openAt) + 14} y={474} fontSize={24} fontWeight={700} fill="#fff">{w.isOpen}</text>}
      <g fontSize={22} fill={color.inkSoft} textAnchor="middle">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((s) => <text key={s} x={sx(s)} y={520} fontWeight={s === openAt && now >= openAt ? 750 : 450} fill={s === openAt && now >= openAt ? color.ink : color.inkSoft}>{s}</text>)}
        <text x={28} y={520} textAnchor="start">{w.sec}</text>
      </g>
    </g>
  )
}

/** One big file is cut into six. */
function Split({ time }: { time: number }) {
  const p = ramp(time, at('split') + 1.8, 1.6)
  return (
    <g>
      <Node x={480} y={454} width={mix(420, 520, p)} height={96} text="app.js" mono size={34} fill={color.ink} ink="#fff" opacity={1 - ramp(p, 0, 0.5)} />
      {files.map((file, i) => (
        <Node key={file} x={mix(480, 160 + (i % 3) * 320, p)} y={mix(454, 420 + Math.floor(i / 3) * 68, p)} width={270} height={54} text={`${file}.js`} mono size={25} fill={tones[i]} ink="#fff" opacity={ramp(p, 0.1, 0.4)} />
      ))}
    </g>
  )
}

/** What everyone sees comes first, the rest can wait. */
function Early({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const p = ramp(time, at('early') + 1.8, 1)
  const row = (y: number, list: number[], label: string, wait: number) => (
    <g>
      <RowLabel y={y + 9}>{label}</RowLabel>
      {list.map((i, n) => <Node key={i} x={mix(960, 296 + n * 132, clamp(p * 1.8 - wait - n * 0.1))} y={y} width={122} height={50} text={files[i]!} mono size={20} fill={tones[i]} ink="#fff" />)}
    </g>
  )
  return (
    <g>
      {row(418, [0], w.now, 0)}
      {row(488, [1, 2, 3, 4, 5], w.later, 0.3)}
    </g>
  )
}

/** Loading starts when the mouse comes near, so the click finds it ready. */
function Near({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('near')
  const move = ease(clamp((t - 2) / 3.6))
  const x = mix(420, 226, move)
  const load = clamp((t - 4) / 2)
  const clicked = t > 6.4
  return (
    <g>
      <circle cx={170} cy={452} r={118} fill={color.cheese} opacity={load > 0 ? 0.35 : 0.15} clipPath="url(#board-only)" />
      <clipPath id="board-only"><rect y={372} width={960} height={168} /></clipPath>
      <Node x={170} y={452} width={176} height={62} text={w.desserts} size={26} fill={clicked ? color.leaf : color.counter} ink="#fff" />
      <path d={`M${x} 462V498L${x + 9} 489L${x + 16} 505L${x + 24} 501L${x + 17} 486H${x + 30}Z`} fill="#fff" stroke={color.ink} strokeWidth={3} strokeLinejoin="round" />
      <text x={490} y={414} fontSize={24} fontWeight={650} fill={color.ink}>desserts.js</text>
      <rect x={490} y={430} width={420} height={40} rx={6} fill={color.track} />
      <rect x={490} y={430} width={420 * load} height={40} rx={6} fill={tones[1]} />
      <text x={490} y={508} fontSize={24} fontWeight={650} fill={color.ink}>{load >= 1 ? w.ready : load > 0 ? w.loading : ''}</text>
      <Arrow from={[690, 500]} to={[640, 500]} opacity={clicked ? 1 : 0} />
      <text x={704} y={508} fontSize={24} fontWeight={650} fill={color.ink} opacity={clicked ? 1 : 0}>{w.click}</text>
      <Mark x={868} y={500} ok opacity={clicked ? 1 : 0} />
    </g>
  )
}
