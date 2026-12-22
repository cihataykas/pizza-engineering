import { clamp, during, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { color, orderColor } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { menu, MenuCard, PAVEMENT, Storefront } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { hand: 'By hand', fixes: 'Fixes', round: 'Make them\nround!', stencil: 'Stencil', name: 'name', price: 'price', props: 'props' },
  tr: { hand: 'Elle', fixes: 'Düzeltme', round: 'Yuvarlak\nolsun!', stencil: 'Kalıp', name: 'isim', price: 'fiyat', props: 'props' },
} satisfies Record<Lang, Record<string, string>>

const PARTS = 4
/** The card that gets forgotten. */
const MISSED = 3
const cardX = (i: number) => 354 + i * 112

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const byHand = time < at('stencil')

  const drawn = time < at('rest') ? clamp((time - at('first') - 0.5) / 5) * PARTS : PARTS + clamp((time - at('rest')) / 6) * PARTS * 4
  const fixed = clamp((time - at('round') - 2.2) / 3.4) * 4
  const stamped = clamp((time - at('stamp') - 0.3) / 6) * menu.length
  const stencilRound = time >= at('change') + 2.4

  const cards = menu.map((item, i) => {
    if (byHand) {
      const turn = i > MISSED ? i - 1 : i
      return { item, parts: clamp(drawn - i * PARTS, 0, PARTS), round: i !== MISSED && fixed >= turn + 1 }
    }
    return { item, parts: clamp((stamped - i) * 2) * PARTS, round: stencilRound }
  })
  // The live update at the end: a new price arrives.
  const live = time >= at('alive') + 3
  if (live) cards[0] = { ...cards[0]!, item: { ...menu[0]!, price: 99 } }
  const pop = ramp(time, at('alive') + 3, 0.3) * (1 - ramp(time, at('alive') + 3.3, 0.5))

  return (
    <>
      <Storefront>
        {cards.map((card, i) => (
          <MenuCard key={i} x={cardX(i)} y={120 - (i === 0 ? pop * 8 : 0)} {...card} />
        ))}
        <Mark x={cardX(MISSED) + 94} y={132} ok={false} opacity={show('missed', 'stencil')} r={19} />
      </Storefront>
      <Person x={104} y={PAVEMENT} look={3} time={time} mood={show('missed', 'stencil') > 0.5 ? -1 : stamped > 4 ? 1 : 0} />
      <Person x={262} y={PAVEMENT} look={OWNER} time={time} arms={byHand && drawn < 20 ? 'point' : 'down'} mood={show('missed', 'stencil') > 0.5 ? -1 : 1} />
      <Bubble x={236} y={176} shift={-50} text={w.round} opacity={show('round', 'missed')} />
      <Plate x={630} y={56} size={36} text="Component" opacity={show('name', 'props')} />
      <Plate x={630} y={56} size={36} text="Component" opacity={show('recap')} />

      <Board>
        {byHand ? (
          <g>
            <RowLabel y={438}>{w.hand}</RowLabel>
            <Tally x={170} y={418} total={20} done={drawn} size={28} gap={8} fill={(i) => orderColor[menu[Math.floor(i / 4)]!.order as 0 | 1 | 2]} />
            {time >= at('round') && (
              <g opacity={ramp(time, at('round'))}>
                <RowLabel y={492}>{w.fixes}</RowLabel>
                <Tally x={170} y={472} total={5} done={fixed} size={28} gap={8} />
              </g>
            )}
          </g>
        ) : (
          <Stencil time={time} w={w} stamped={stamped} round={stencilRound} show={show} />
        )}
      </Board>
      <CodeCard source={code} title="React" opacity={show('code', 'alive')} size={23} />
      <Cut time={time} at={[at('stencil')]} />
    </>
  )
}

function Stencil({ time, w, stamped, round, show }: {
  time: number
  w: (typeof words)[Lang]
  stamped: number
  round: boolean
  show: (from: string, to?: string) => number
}) {
  const tree = show('nesting', 'code')
  const highlight = show('props', 'nesting')
  return (
    <g>
      <g opacity={1 - tree}>
        <MenuCard x={46} y={380} scale={0.94} round={round} opacity={ramp(time, at('stencil') + 0.4)} />
        <text x={168} y={404} fontSize={23} fontWeight={650} fill={color.ink} opacity={ramp(time, at('stencil') + 0.4)}>
          {w.stencil}
        </text>
        <g fontSize={22} fill={color.ink} opacity={ramp(time, at('stencil') + 0.4)}>
          <text x={168} y={456}>{w.name}</text>
          <text x={168} y={490}>{w.price}</text>
        </g>
        {menu.map((item, i) => {
          const x = 240 + i * 140
          const on = clamp((stamped - i) * 2)
          return (
            <g key={item.name} opacity={0.35 + on * 0.65}>
              <rect x={x} y={422} width={130} height={84} rx={8} fill={color.track} stroke={highlight > 0 ? color.sauce : on > 0 && on < 1 ? color.counter : 'none'} strokeWidth={3} />
              <g fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>
                <text x={x + 65} y={456} fill={orderColor[item.order as 0 | 1 | 2]}>{item.name}</text>
                <text x={x + 65} y={490}>{i === 0 && time >= at('alive') + 3 ? 99 : item.price}</text>
              </g>
            </g>
          )
        })}
        <Plate x={870} y={398} size={22} text={w.props} opacity={highlight} fill={color.sauce} />
      </g>
      {tree > 0 && (
        <g opacity={tree}>
          <Arrow from={[258, 454]} to={[346, 454]} stroke={color.muted} />
          <Arrow from={[566, 454]} to={[654, 454]} stroke={color.muted} />
          <Node x={196} y={454} text="Menu" mono size={24} height={52} fill={color.ink} ink="#fff" />
          <Node x={458} y={454} text="PizzaCard" mono size={24} height={52} fill={color.counter} ink="#fff" />
          <Node x={740} y={454} text="PriceTag" mono size={24} height={52} fill={color.sauce} ink="#fff" />
        </g>
      )}
    </g>
  )
}
