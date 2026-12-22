import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, textWidth } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { AppBar, Phone } from '../../../shop/Phone'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: {
    cards: ['Menu', 'Napoli', 'Cheese', 'Cart', 'Pay', 'Done'], see: 'Napoli?', back: 'Back,\nplease', where: 'Hmm…', stack: 'Stack', card: 'Card',
    lost: 'Menu = ?', top: 'top', twice: 'pay twice?',
  },
  tr: {
    cards: ['Menü', 'Napoli', 'Peynir', 'Sepet', 'Ödeme', 'Tamam'], see: 'Napoli?', back: 'Geri\nlütfen', where: 'Hımm…', stack: 'Yığın', card: 'Kart',
    lost: 'Menü = ?', top: 'üst', twice: 'iki kez mi?',
  },
} satisfies Record<Lang, { cards: string[] } & Record<string, string | string[]>>

/** Every push and pop in the story: when, and by how many cards. */
const moves: [number, number][] = [
  [at('push') + 1.4, 1], [at('push-more') + 1.6, 1], [at('pop') + 1.6, -1],
  [at('name'), -1], [at('name') + 2.2, 1],
  [at('words') + 1, 1], [at('words') + 3.6, -1],
  [at('memory') + 0.6, 1], [at('memory') + 1.6, 1], [at('memory') + 2.6, 1], [at('memory') + 3.6, 1],
  [at('reset') + 3, -5],
  [at('recap') + 1, 1], [at('recap') + 2.4, 1], [at('recap') + 4, -1],
]
/** How many cards are in the stack. A fraction means that a card is still moving. */
export const depthAt = (time: number) => moves.reduce((sum, [when, by]) => sum + by * ramp(time, when, 0.8), 1)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const stacked = time >= at('push')
  const depth = stacked ? depthAt(time) : 1
  const phone = ramp(time, at('name') + 0.4)
  const swapped = ease(clamp((time - at('swap') - 2) / 1.6))
  const searching = time >= at('stuck') + 2 && !stacked

  return (
    <>
      <PlainWall />
      <TruckWindow />
      <Cook x={150} time={time} seed={1} look={searching ? 1 : 0.4} pose={searching ? 'reaching' : 'standing'} mood={searching ? -0.7 : 1} />
      <Bench x={46} width={436} />
      {stacked ? (
        <g>
          {w.cards.map((name, i) => {
            const amount = clamp(depth - i)
            return amount > 0 ? (
              <g key={name} transform={`translate(${300 + i * 17} ${258 - i * 5 - (1 - amount) * 74}) rotate(${(1 - amount) * 14})`} opacity={Math.min(1, amount * 1.6)}>
                <Card name={name} index={i} lit={i === Math.ceil(depth) - 1} />
              </g>
            ) : null
          })}
        </g>
      ) : (
        <g>
          <g transform={`translate(${mix(300, 836, swapped)} ${mix(258, 330, swapped) - Math.sin(swapped * Math.PI) * 120}) rotate(${swapped * 28}) scale(${mix(1, 0.7, swapped)})`}>
            <Card name={w.cards[0]!} index={0} lit={swapped < 0.5} />
          </g>
          <g transform={`translate(300 ${258 - (1 - ramp(time, at('swap') + 2.8)) * 60})`} opacity={ramp(time, at('swap') + 2.8)}>
            <Card name={w.cards[1]!} index={1} lit />
          </g>
          <Pile over={swapped} />
        </g>
      )}
      <Person x={572} y={360} look={5} time={time} facing={-1} arms={time < at('swap') ? 'down' : 'point'} mood={time >= at('stuck') && !stacked ? -0.6 : 0.8} />
      <Bubble x={572} y={182} shift={26} text={w.see} opacity={show('swap', 'stuck')} />
      <Bubble x={572} y={182} shift={26} text={w.back} opacity={show('stuck', 'push') + show('pop', 'name')} />
      <Bubble x={150} y={82} shift={20} text={w.where} opacity={ramp(time, at('stuck') + 2.4) * show('stuck', 'push')} />

      <Phone x={730} y={36} width={176} height={308} opacity={phone}>
        {w.cards.map((name, i) => {
          const amount = clamp(depth - i)
          return amount > 0 ? (
            <g key={name} transform={`translate(${(1 - ease(amount)) * 176} 0)`}>
              <Screen name={name} index={i} />
            </g>
          ) : null
        })}
      </Phone>
      <Plate x={562} y={42} size={30} text="Navigation stack" opacity={show('name', 'words') + show('recap')} />
      <Plate x={640} y={150} size={30} text="push" fill={color.leaf} opacity={ramp(time, at('words') + 0.8) * (1 - ramp(time, at('words') + 3.2, 0.3))} />
      <Plate x={640} y={150} size={30} text="pop" fill={color.sauce} opacity={ramp(time, at('words') + 3.5) * show('words', 'memory')} />

      <Board>
        <RowLabel y={456}>{stacked ? w.stack : w.card}</RowLabel>
        {stacked ? (
          w.cards.map((name, i) => {
            const amount = clamp(depth - i)
            const top = i === Math.ceil(depth - 0.01) - 1
            const x = 206 + i * 136
            return (
              <g key={name}>
                <rect x={x - 60} y={418} width={120} height={60} rx={8} fill="none" stroke="#d5e2de" strokeWidth={2.5} strokeDasharray="6 5" />
                <g transform={`translate(0 ${(amount - 1) * 50})`}>
                  <Node x={x} y={448} width={120} height={60} text={name} size={25} fill={top ? color.counter : '#cfe0da'} ink={top ? '#fff' : color.ink} opacity={amount} />
                </g>
                {top && (
                  <g>
                    <path d={`M${x - 11} 498L${x} 486L${x + 11} 498Z`} fill={color.ink} />
                    <text x={x} y={520} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.top}</text>
                  </g>
                )}
              </g>
            )
          })
        ) : (
          <>
            <Node x={246} y={448} width={180} height={60} text={swapped > 0.5 ? w.cards[1]! : w.cards[0]!} size={27} fill={color.counter} ink="#fff" />
            <Arrow from={[470, 448]} to={[356, 448]} stroke={color.sauce} opacity={ramp(time, at('stuck') + 1)} />
            <Node x={590} y={448} width={210} height={60} text={w.lost} size={27} dashed fill="#fff" stroke={color.sauce} opacity={ramp(swapped, 0.6, 0.4)} />
            <Mark x={730} y={448} ok={false} opacity={ramp(time, at('stuck') + 1)} />
          </>
        )}
        <Heavy time={time} depth={depth} />
        <g opacity={during(script, time, 'reset', 'recap') * (1 - ramp(time, at('reset') + 2.8))}>
          <Arrow from={[886, 402]} to={[752, 402]} stroke={color.sauce} />
          <Node x={820} y={398} text={w.twice} size={22} fill={color.sauce} ink="#fff" />
        </g>
      </Board>
      <Cut time={time} at={[at('push')]} />
    </>
  )
}

/** Behind the cook: the open side of the truck and the park outside. */
function TruckWindow() {
  return (
    <g>
      <rect x={30} y={52} width={452} height={150} rx={6} fill={color.counterDark} />
      <rect x={38} y={60} width={436} height={134} fill="url(#day)" />
      <path d="M38 194V160Q120 128 220 156T400 150T474 158V194Z" fill="#a2cda8" />
      <circle cx={428} cy={92} r={16} fill="#fff3c4" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M${24 + i * 33} 36H${57 + i * 33}V62a16.5 10 0 0 1-33 0Z`} fill={i % 2 ? '#fffaf0' : color.sauce} />
      ))}
    </g>
  )
}

/** A card that stands on the counter. Its bottom left corner is 0, 0. */
function Card({ name, index, lit }: { name: string; index: number; lit: boolean }) {
  const size = Math.min(26, 96 / textWidth(name, 1))
  return (
    <g>
      <rect x={3} y={-143} width={114} height={148} rx={8} fill="#0d231e" opacity={0.2} />
      <rect y={-148} width={114} height={148} rx={8} fill="#fffdf6" stroke={lit ? color.counter : '#cbbd98'} strokeWidth={lit ? 4 : 2} />
      <rect y={-148} width={114} height={36} rx={8} fill={index % 2 ? color.sauce : color.counter} />
      <text x={57} y={-122} fontSize={size} fontWeight={700} textAnchor="middle" fill="#fff">{name}</text>
      <g transform="translate(57 -58)">
        <Picture index={index} />
      </g>
    </g>
  )
}

function Picture({ index }: { index: number }) {
  if (index === 0) {
    return (
      <g>
        {[-32, 0, 32].map((y, i) => (
          <g key={y}>
            <Pizza x={-30} y={y} size={18} order={i} baked={0.8} />
            <rect x={-4} y={y - 5} width={48} height={9} rx={4} fill={color.muted} />
          </g>
        ))}
      </g>
    )
  }
  if (index === 1) return <Pizza x={0} y={0} size={46} order={0} baked={0.8} />
  if (index === 2) return <path d="M-38 22V-4L30-26L40-6V22ZM-38-4H40" fill={color.cheese} stroke="#c9922a" strokeWidth={4} strokeLinejoin="round" />
  if (index === 3) return <path d="M-42-28H-28L-18 10H26L36-16H-24M-12 26h.1M20 26h.1" fill="none" stroke={color.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
  if (index === 4) {
    return (
      <g>
        <rect x={-42} y={-28} width={84} height={56} rx={7} fill="#4b6cb0" />
        <rect x={-42} y={-14} width={84} height={13} fill={color.ink} />
        <rect x={-32} y={10} width={30} height={8} rx={3} fill="#fff" />
      </g>
    )
  }
  return <Mark x={0} y={0} ok r={36} />
}

/** The same card as a screen of the app. */
function Screen({ name, index }: { name: string; index: number }) {
  return (
    <g>
      <rect width={176} height={308} fill="#fffdf6" />
      <path d="M0 0V308" stroke="#0d231e" strokeOpacity={0.25} strokeWidth={4} />
      <AppBar width={176} title={name} back={index > 0} fill={index % 2 ? color.sauce : color.counter} />
      <g transform="translate(88 146) scale(1.45)">
        <Picture index={index} />
      </g>
      <rect x={24} y={236} width={128} height={12} rx={6} fill={color.track} />
      <rect x={24} y={260} width={92} height={12} rx={6} fill={color.track} />
    </g>
  )
}

/** The messy corner where cards get lost. */
function Pile({ over }: { over: number }) {
  return (
    <g>
      <rect x={742} y={286} width={176} height={64} rx={4} fill={color.wood} />
      <rect x={742} y={286} width={176} height={64} rx={4} fill="url(#planks)" />
      {[[760, 280, -14], [806, 272, 9], [850, 282, -5], [786, 264, 20], [868, 268, 14]].map(([x, y, turn], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <rect x={-26} y={-26} width={62} height={48} rx={4} fill={i % 2 ? '#f3ead2' : '#fffdf6'} stroke="#cbbd98" strokeWidth={2} />
          <path d="M-14-12H20M-14 0H12" stroke={color.muted} strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
      <rect x={736} y={300} width={188} height={12} rx={3} fill={color.woodDark} opacity={0.6 + over * 0.4} />
    </g>
  )
}

/** Memory in use: it grows with every screen that stays below. */
function Heavy({ time, depth }: { time: number; depth: number }) {
  const opacity = during(script, time, 'memory', 'reset')
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <rect x={146} y={386} width={800} height={18} rx={9} fill={color.track} />
      <rect x={146} y={386} width={(depth / 6) * 800} height={18} rx={9} fill={depth > 4.5 ? color.sauce : '#d9930d'} />
      <RowLabel y={403}>RAM</RowLabel>
    </g>
  )
}
