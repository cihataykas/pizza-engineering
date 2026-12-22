import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, orderColor } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { menu, MenuCard, PAVEMENT, Storefront, type MenuItem } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { want: 'Funghi,\nplease!', stencil: 'Stencil', list: 'Owner’s list', card: 'Card', text: 'text', items: 'list', fn: 'function' },
  tr: { want: 'Funghi\nlütfen!', stencil: 'Kalıp', list: 'Sahibin listesi', card: 'Kart', text: 'yazı', items: 'liste', fn: 'fonksiyon' },
} satisfies Record<Lang, Record<string, string>>

const cardX = (i: number) => 354 + i * 112
const CARVED = 4
const FUNGHI = 2
const [LIED, NEW_PRICE] = [60, 88]

/** Which card is being pressed, and how far along the press is. */
const press = (time: number, start: number, seconds: number, total: number) => {
  const done = clamp((time - start) / seconds) * total
  return { done, index: Math.min(Math.floor(done), total - 1), part: done >= total ? 1 : done % 1 }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const carved = time < at('blank')
  const first = press(time, at('open') + 2, 9, CARVED)
  const second = press(time, at('slips') + 0.4, 7, menu.length)
  const now = carved ? first : second
  const lift = Math.abs(now.part - 0.5) * 2
  const pressing = carved ? time > at('open') + 1 && first.done < CARVED : time > at('blank') + 0.4 && second.done < menu.length

  const lied = time > at('readonly') + 2.4 && time < at('ask') + 3.6
  const listed = time > at('ask') + 1.6 ? NEW_PRICE : menu[FUNGHI]!.price
  const redrawn = time > at('ask') + 3.6
  const funghi = lied ? LIED : redrawn ? NEW_PRICE : menu[FUNGHI]!.price
  const pop = ramp(time, at('ask') + 3.6, 0.3) * (1 - ramp(time, at('ask') + 3.9, 0.5))
  const cards: MenuItem[] = carved ? Array.from({ length: CARVED }, () => menu[0]!) : menu.map((item, i) => (i === FUNGHI ? { ...item, price: funghi } : item))
  const slip = menu[second.index]!
  const flying = ease(clamp(second.part * 2))

  return (
    <>
      <Storefront>
        {cards.map((item, i) => (
          <MenuCard key={i} x={cardX(i)} y={122 - (i === FUNGHI ? pop * 8 : 0)} item={item} parts={clamp((now.done - i - 0.5) * 5) * 4} />
        ))}
        {pressing && (
          <g transform={`translate(${cardX(now.index)} ${122 - lift * 14})`}>
            <MenuCard x={0} y={0} opacity={0.96} />
            {carved && <text x={52} y={94} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>Napoli</text>}
            {carved && <text x={52} y={130} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink}>90</text>}
          </g>
        )}
        <Mark x={cardX(FUNGHI) + 92} y={132} r={19} ok={redrawn} opacity={lied ? ramp(time, at('readonly') + 2.8) : show('ask', 'more') * (redrawn ? 1 : 0)} />
      </Storefront>
      <Person x={100} y={PAVEMENT} look={4} time={time} mood={carved && time > at('guest') ? -0.7 : second.done > 2.5 ? 1 : 0} />
      <Person x={256} y={PAVEMENT} look={OWNER} time={time} mood={time > at('guest') && carved ? -0.6 : lied ? -0.8 : 1} arms={pressing ? 'point' : 'down'} />
      {!carved && pressing && time > at('slips') + 0.4 && second.part < 0.5 && (
        <Slip x={mix(320, cardX(second.index) + 52, flying)} y={mix(262, 206, flying)} item={slip} />
      )}
      <Bubble x={100} y={180} text={w.want} opacity={show('guest', 'blank')} />
      <Plate x={630} y={56} size={36} text="Props" opacity={show('name', 'oneway') + show('recap')} />

      <Board>
        {carved ? <Carved w={w} done={first.done} missing={show('guest', 'blank')} />
          : time >= at('more') && time < at('recap') ? <Kinds time={time} w={w} />
          : <Flow time={time} w={w} item={time < at('readonly') ? (second.done > 0 ? slip : undefined) : { ...menu[FUNGHI]!, price: listed }} price={time < at('readonly') ? undefined : funghi} filled={time < at('readonly') ? clamp((second.part - 0.5) * 5) : 1} />}
      </Board>
      <Cut time={time} at={[at('blank')]} />
    </>
  )
}

function Slip({ x, y, item }: { x: number; y: number; item: MenuItem }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-52} y={-28} width={108} height={60} rx={4} fill="#0d231e" opacity={0.18} />
      <rect x={-54} y={-31} width={108} height={60} rx={4} fill="#fffdf6" stroke={orderColor[item.order as 0 | 1 | 2]} strokeWidth={3} />
      <g fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>
        <text y={-7}>{item.name}</text>
        <text y={19}>{item.price}</text>
      </g>
    </g>
  )
}

/** The name is part of the stencil, so it can only repeat itself. */
function Carved({ w, done, missing }: { w: (typeof words)[Lang]; done: number; missing: number }) {
  return (
    <g>
      <RowLabel y={400}>{w.stencil}</RowLabel>
      <Node x={106} y={458} width={156} height={82} text="Napoli 90" size={25} fill={color.counter} ink="#fff" />
      <Arrow from={[200, 458]} to={[252, 458]} stroke={color.muted} />
      {Array.from({ length: CARVED }, (_, i) => (
        <Node key={i} x={330 + i * 136} y={458} width={124} height={64} text="Napoli 90" size={22} opacity={clamp((done - i - 0.5) * 5)} />
      ))}
      <Node x={866} y={458} width={112} height={64} text="Funghi" size={24} fill="#fff" stroke={color.sauce} dashed opacity={missing} />
      <Mark x={914} y={424} ok={false} opacity={missing} />
    </g>
  )
}

/** Values leave the list, enter the component, and a card comes out. */
function Flow({ time, w, item, price, filled }: { time: number; w: (typeof words)[Lang]; item?: MenuItem; price?: number; filled: number }) {
  const wrong = price !== undefined && item !== undefined && price !== item.price
  const step = (time * 0.7) % 1
  const moving = item !== undefined && (time < at('name') || (time >= at('oneway') && time < at('readonly')) || (time > at('ask') + 1.6 && time < at('ask') + 3.8))
  return (
    <g>
      <RowLabel y={402}>{w.list}</RowLabel>
      <g className="code" fontSize={23} fill={color.inkSoft}>
        <text x={28} y={448}>name</text>
        <text x={28} y={502}>price</text>
      </g>
      <Node x={186} y={440} width={140} height={42} text={item?.name ?? '…'} size={24} fill="#fffdf6" stroke={color.counter} />
      <Node x={186} y={494} width={140} height={42} text={item ? String(item.price) : '…'} size={24} fill={time > at('ask') + 1.6 && time < at('more') ? color.cheese : '#fffdf6'} stroke={color.counter} />
      <Arrow from={[268, 467]} to={[372, 467]} />
      <Node x={478} y={467} width={190} height={70} text="MenuCard" mono size={26} fill={color.ink} ink="#fff" />
      <Arrow from={[584, 467]} to={[656, 467]} />
      {moving && [0, 0.5].map((shift) => {
        const p = (step + shift) % 1
        return <circle key={shift} cx={mix(272, 356, p)} cy={467} r={9} fill={color.sauce} opacity={Math.sin(p * Math.PI)} />
      })}
      <MenuCard x={690} y={384} scale={0.92} opacity={1} />
      {item && filled > 0 && <MenuCard x={690} y={384} scale={0.92} item={price === undefined ? item : { ...item, price }} opacity={filled} />}
      <text x={806} y={452} fontSize={24} fontWeight={650} fill={color.ink}>{w.card}</text>
      {price !== undefined && (
        <g>
          <text x={806} y={498} fontSize={28} fontWeight={750} fill={wrong ? color.sauce : color.ink}>{price}</text>
          <Mark x={872} y={488} ok={!wrong} />
        </g>
      )}
    </g>
  )
}

/** Props can be more than words. */
function Kinds({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const kinds = [[w.text, 'Funghi'], [w.items, '80, 85, 90'], [w.fn, 'onOrder']] as const
  return (
    <g>
      {kinds.map(([label, value], i) => {
        const p = ramp(time, at('more') + 0.6 + i * 1.5, 0.8)
        const y = 404 + i * 50
        return (
          <g key={label} opacity={0.15 + p * 0.85}>
            <RowLabel y={y + 9}>{label}</RowLabel>
            <Node x={290} y={y} width={230} height={42} text={value} mono size={23} fill={i === 2 ? color.cheese : color.track} />
            <Arrow from={[420, y]} to={[600, 454 + (i - 1) * 16]} grow={p} stroke={color.counter} />
          </g>
        )
      })}
      <Node x={730} y={454} width={220} height={84} text="MenuCard" mono size={28} fill={color.ink} ink="#fff" />
    </g>
  )
}
