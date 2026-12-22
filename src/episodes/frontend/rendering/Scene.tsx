import { clamp, during, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { Bubble, Cut, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PAVEMENT, Storefront } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { painted: 'Painted', old: 'Old sketch', next: 'New sketch', bubble: 'This one\nis 100 now' },
  tr: { painted: 'Boyanan', old: 'Eski taslak', next: 'Yeni taslak', bubble: 'Bu artık\n100 oldu' },
} satisfies Record<Lang, Record<string, string>>

const prices = [90, 80, 85, 95, 75, 80, 70, 90, 85, 95, 80, 75]
const CHANGED = 7
const NEW_PRICE = 100

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const slowWay = time < at('sketch')

  const wiped = clamp((time - at('wipe') - 0.6) / 3)
  const repainted = clamp((time - at('repaint') - 0.2) / 6) * 12
  const patched = time >= at('patch') + 2
  const flash = ramp(time, at('patch') + 1.6, 0.4) * (1 - ramp(time, at('patch') + 4.5, 0.8))

  const tile = (i: number) => {
    if (!slowWay) return { opacity: 1, price: i === CHANGED && patched ? NEW_PRICE : prices[i]! }
    if (time >= at('repaint')) return { opacity: clamp(repainted - i), price: i === CHANGED ? NEW_PRICE : prices[i]! }
    // The sponge moves from left to right.
    return { opacity: 1 - clamp(wiped * 7 - (i % 6)), price: prices[i]! }
  }
  // Two pizzas trade places to show that each one keeps its own key.
  const swap = ramp(time, at('keys') + 2, 1.2)
  const spot = (i: number) => (i === 1 ? 1 + 3 * swap : i === 4 ? 4 - 3 * swap : i)
  const spongeX = 350 + wiped * 560

  return (
    <>
      <Storefront>
        {prices.map((_, i) => (
          <Tile key={i} index={i} spot={spot(i)} {...tile(i)} glow={i === CHANGED ? Math.max(flash, show('change', 'wipe')) : 0} tag={show('keys', 'code')} />
        ))}
        {slowWay && wiped > 0 && wiped < 1 && (
          <g transform={`translate(${spongeX} ${200 + Math.sin(time * 8) * 70})`}>
            <rect x={-34} y={-22} width={68} height={44} rx={10} fill="#ffd66b" />
            <rect x={-34} y={8} width={68} height={14} rx={6} fill="#6fb77e" />
            <g fill="#fff" opacity={0.85}>
              <circle cx={-40} cy={-20} r={9} />
              <circle cx={-52} cy={0} r={6} />
              <circle cx={-44} cy={18} r={8} />
            </g>
          </g>
        )}
      </Storefront>
      <Person x={104} y={PAVEMENT} look={5} time={time} mood={patched ? 1 : 0} />
      <Person x={256} y={PAVEMENT} look={OWNER} time={time} mood={slowWay && time >= at('wipe') ? -0.6 : 1}
        arms={(time >= at('wipe') && slowWay) || flash > 0 ? 'point' : 'down'} />
      <Bubble x={236} y={176} shift={-40} text={w.bubble} opacity={show('change', 'wipe')} />
      <Plate x={630} y={56} size={36} text="Rendering" opacity={show('name', 'react') + show('recap')} />

      <Board>
        {slowWay ? (
          <g>
            <RowLabel y={462}>{w.painted}</RowLabel>
            <Tally x={180} y={432} total={12} done={repainted} size={44} gap={12} fill={(i) => (i === CHANGED ? color.sauce : color.muted)} />
          </g>
        ) : (
          <Sketches time={time} w={w} done={patched ? 1 : 0} />
        )}
      </Board>
      <CodeCard source={code} title="React" opacity={show('code', 'cost')} />
      <Cut time={time} at={[at('sketch')]} />
    </>
  )
}

function Tile({ index, spot, price, opacity, glow, tag }: { index: number; spot: number; price: number; opacity: number; glow: number; tag: number }) {
  const x = 348 + (spot % 6) * 96
  const y = 108 + Math.floor(index / 6) * 95 - (index === 1 ? Math.sin((spot - 1) / 3 * Math.PI) * 10 : 0)
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect width={86} height={86} rx={8} fill="#fffdf6" stroke={glow > 0 ? color.sauce : '#e6d9bb'} strokeWidth={2 + glow * 4} />
      <Pizza x={43} y={30} size={29} order={index} baked={0.8} />
      <text x={43} y={74} fontSize={25} fontWeight={750} textAnchor="middle" fill={price === NEW_PRICE ? color.sauce : color.ink}>
        {price}
      </text>
      {tag > 0 && (
        <g opacity={tag}>
          <rect x={52} y={-8} width={40} height={27} rx={6} fill={color.ink} />
          <text x={72} y={12} fontSize={20} fontWeight={700} textAnchor="middle" fill={color.cheese}>{index + 1}</text>
        </g>
      )}
    </g>
  )
}

/** Two small drawings of the window, compared square by square. */
function Sketches({ time, w, done }: { time: number; w: (typeof words)[Lang]; done: number }) {
  const drawn = clamp((time - at('sketch') - 1.5) / 3.5) * 12
  const scan = clamp((time - at('compare') - 0.6) / 4.6) * 12
  const found = scan > CHANGED
  const comparing = scan > 0 && scan < 12
  const grid = (x: number, title: string, count: number, next: boolean) => (
    <g transform={`translate(${x} 0)`}>
      <text y={400} fontSize={23} fontWeight={650} fill={color.ink}>{title}</text>
      {prices.map((price, i) => {
        const here = comparing && Math.floor(scan) === i
        const different = next && i === CHANGED
        return (
          <g key={i} transform={`translate(${(i % 6) * 54} ${412 + Math.floor(i / 6) * 50})`} opacity={clamp(count - i)}>
            <rect width={49} height={44} rx={5} fill={different && found ? color.sauce : '#fffdf6'} stroke={here ? color.counter : '#cfdcd8'} strokeWidth={here ? 5 : 2} />
            <text x={24.5} y={29} fontSize={20} fontWeight={650} textAnchor="middle" fill={different && found ? '#fff' : color.ink}>
              {different ? NEW_PRICE : price}
            </text>
          </g>
        )
      })}
    </g>
  )
  return (
    <g>
      {grid(28, w.old, 12, false)}
      {grid(390, w.next, drawn, true)}
      <g opacity={ramp(time, at('patch'))}>
        <text x={748} y={400} fontSize={23} fontWeight={650} fill={color.ink}>{w.painted}</text>
        <Tally x={748} y={414} total={1} done={done} size={44} fill={color.sauce} />
        <text x={808} y={448} fontSize={32} fontWeight={750} fill={color.ink}>{done} / 12</text>
      </g>
    </g>
  )
}
