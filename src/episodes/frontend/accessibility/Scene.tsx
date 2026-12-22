import { clamp, during, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Cut, Mark, Node, Plate, textWidth } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { menu, PAVEMENT, Storefront } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: {
    image: 'image', nothing: '…', order: 'Order', button: 'Order, button', what: ['Pizza with salami', 'Pizza with peppers', 'Pizza with mushrooms'], ordered: 'Funghi ordered', see: 'On the screen', hear: 'What the phone says',
    cast: 'arm in a cast', sun: 'bright sun', noise: 'noisy room', keyboard: 'keyboard', contrast: 'strong contrast', captions: 'captions', waiter: 'Ask the waiter', page: 'Web page', built: 'help built in', photo: 'photo', told: 'photo + text', box: 'box', real: 'button',
  },
  tr: {
    image: 'resim', nothing: '…', order: 'Sipariş', button: 'Sipariş, düğme', what: ['Salamlı pizza', 'Biberli pizza', 'Mantarlı pizza'], ordered: 'Funghi sipariş edildi', see: 'Ekranda', hear: 'Telefonun söylediği',
    cast: 'alçıdaki kol', sun: 'parlak güneş', noise: 'gürültülü yer', keyboard: 'klavye', contrast: 'güçlü kontrast', captions: 'altyazı', waiter: 'Garsona sor', page: 'Web sayfası', built: 'yardım içinde hazır', photo: 'foto', told: 'foto + yazı', box: 'kutu', real: 'düğme',
  },
} satisfies Record<Lang, Record<string, string | string[]>>

const SHOWN = 3
const cardX = (i: number) => 356 + i * 136
const BUTTON = SHOWN
/** Which item the reader is on. The button comes after the cards. */
const steps: [number, number][] = [
  [at('pictures') + 2.6, 0], [at('pictures') + 4.4, 1], [at('pictures') + 6, 2], [at('sign') + 1.6, BUTTON],
  [at('words') + 1.4, 2], [at('button') + 1.6, BUTTON],
  [at('order') + 0.8, 0], [at('order') + 2.2, 1], [at('order') + 3.6, 2], [at('order') + 4.8, BUTTON],
  // The Tab key skips pictures and stops only at things you can press.
  [at('keyboard') + 0.2, -1], [at('keyboard') + 3, BUTTON],
]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const last = steps.findLast(([start]) => start <= time)
  const focus = last?.[1] ?? -1
  const fresh = last ? ramp(time, last[0], 0.25) : 0
  const named = time >= at('words')
  const real = time >= at('button')
  const pressed = (time > at('order') + 5.8 && time < at('name')) || (time > at('keyboard') + 6 && time < at('alone'))
  const said = focus < 0 ? w.nothing : pressed ? w.ordered : focus === BUTTON ? (real ? w.button : w.image) : named ? `${menu[focus]!.name}. ${w.what[focus]}. ${menu[focus]!.price}` : w.image
  const talking = focus >= 0 && said !== w.nothing

  return (
    <>
      <Storefront>
        {menu.slice(0, SHOWN).map((item, i) => (
          <g key={item.name}>
            <rect x={cardX(i) + 3} y={121} width={122} height={128} rx={8} fill="#0d231e" opacity={0.16} />
            <rect x={cardX(i)} y={116} width={122} height={128} rx={8} fill="#fffdf6" />
            <Pizza x={cardX(i) + 61} y={named ? 156 : 180} size={named ? 42 : 50} order={item.order} baked={0.8} />
            {named && (
              <g opacity={ramp(time, at('words') + 0.8 + i * 0.6)} textAnchor="middle" fill={color.ink} fontWeight={700}>
                <text x={cardX(i) + 61} y={204} fontSize={23}>{item.name}</text>
                <text x={cardX(i) + 61} y={232} fontSize={23}>{item.price}</text>
              </g>
            )}
          </g>
        ))}
        <OrderButton text={w.order} real={real} down={pressed} />
        {focus >= 0 && focus < BUTTON && <rect x={cardX(focus) - 7} y={109} width={136} height={142} rx={12} fill="none" stroke={color.ink} strokeWidth={7} opacity={fresh} />}
        {focus === BUTTON && <rect x={767} y={142} width={144} height={76} rx={14} fill="none" stroke={color.ink} strokeWidth={7} strokeDasharray={real ? undefined : '10 8'} opacity={fresh} />}
      </Storefront>
      <Ela time={time} mood={pressed ? 1 : named ? 0.7 : time > at('sign') + 2 ? -0.5 : 0.4} />
      <Phone time={time} talking={talking} />
      <Plate x={630} y={56} size={34} text="Accessibility" opacity={show('name', 'many') + show('recap')} />

      <Board>
        {time >= at('many') && time < at('keyboard') ? <Everyone time={time} w={w} />
          : time >= at('alone') && time < at('recap') ? <BuiltIn time={time} w={w} />
          : <Reader w={w} focus={focus} said={said} fresh={fresh} named={named} real={real} keys={time >= at('keyboard') && time < at('alone')} pressed={pressed} />}
      </Board>
      <Cut time={time} at={[at('words')]} />
    </>
  )
}

/** Ela wears dark glasses and carries a white cane. */
function Ela({ time, mood }: { time: number; mood: number }) {
  const bob = Math.sin(time * 2.2 + 12)
  return (
    <g>
      <Person x={150} y={PAVEMENT} look={6} time={time} mood={mood} arms="hold" />
      <path d={`M128 ${294 + bob}L76 352`} stroke={color.ink} strokeWidth={8} strokeLinecap="round" />
      <path d={`M128 ${294 + bob}L76 352`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <path d="M86 341L76 352" stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(153 ${PAVEMENT - 143 + bob})`}>
        <rect x={-17} y={-7} width={15} height={12} rx={5} fill={color.ink} />
        <rect x={3} y={-7} width={15} height={12} rx={5} fill={color.ink} />
        <path d="M-3-3H4M-17-4L-24-6M18-4L23-6" stroke={color.ink} strokeWidth={2.5} />
      </g>
    </g>
  )
}

function Phone({ time, talking }: { time: number; talking: boolean }) {
  const y = PAVEMENT - 78
  return (
    <g>
      <rect x={164} y={y - 16} width={24} height={42} rx={5} fill={color.ink} />
      <rect x={167} y={y - 11} width={18} height={31} rx={2} fill="#8fd3bd" />
      {talking && [0, 1, 2].map((i) => (
        <path key={i} d={`M${198 + i * 13} ${y - 8 - i * 6}q${8 + i * 3} ${12 + i * 6} 0 ${24 + i * 12}`} stroke={color.ink} strokeWidth={4.5} strokeLinecap="round" fill="none" opacity={0.35 + 0.6 * Math.max(0, Math.sin(time * 8 - i * 1.2))} />
      ))}
    </g>
  )
}

function OrderButton({ text, real, down }: { text: string; real: boolean; down: boolean }) {
  return (
    <g transform={`translate(839 ${180 + (down ? 4 : 0)})`}>
      {real && !down && <rect x={-60} y={-22} width={120} height={56} rx={9} fill={color.counterDark} />}
      <rect x={-60} y={-27} width={120} height={54} rx={9} fill={real ? color.counter : '#fffdf6'} stroke={real ? 'none' : color.muted} strokeWidth={3} strokeDasharray="7 6" />
      <text y={9} fontSize={25} fontWeight={700} textAnchor="middle" fill={real ? '#fff' : color.ink}>{text}</text>
    </g>
  )
}

/** The page as a row of things, and the sentence the phone reads for one of them. */
function Reader({ w, focus, said, fresh, named, real, keys, pressed }: {
  w: (typeof words)[Lang]; focus: number; said: string; fresh: number; named: boolean; real: boolean; keys: boolean; pressed: boolean
}) {
  const size = Math.min(30, 500 / textWidth(said, 1))
  return (
    <g>
      <text x={28} y={400} fontSize={22} fontWeight={650} fill={color.inkSoft}>{w.see}</text>
      {[0, 1, 2, BUTTON].map((i) => {
        const y = 412 + Math.floor(i / 2) * 58
        const x = 28 + (i % 2) * 150
        const on = i === focus
        const text = i === BUTTON ? (real ? w.real : w.box) : named ? w.told : w.photo
        return (
          <g key={i}>
            <rect x={x} y={y} width={138} height={48} rx={7} fill={on ? color.cheese : color.track} stroke={on ? color.ink : 'none'} strokeWidth={4} />
            <text x={x + 69} y={y + 32} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.ink}>{text}</text>
          </g>
        )
      })}
      <Arrow from={[330, 466]} to={[378, 466]} stroke={color.muted} />
      <text x={400} y={400} fontSize={22} fontWeight={650} fill={color.inkSoft}>{w.hear}</text>
      <rect x={400} y={412} width={532} height={106} rx={10} fill={color.ink} />
      <text x={666} y={keys ? 452 : 475} fontSize={size} fontWeight={700} textAnchor="middle" fill={color.cheese} opacity={0.4 + fresh * 0.6}>{said}</text>
      {keys && (
        <g>
          <Node x={612} y={490} width={90} height={38} size={23} text="Tab" fill={pressed ? '#3d564f' : '#fff'} ink={pressed ? '#fff' : color.ink} />
          <Node x={722} y={490} width={104} height={38} size={23} text="Enter" fill={pressed ? '#fff' : '#3d564f'} ink={pressed ? color.ink : '#fff'} />
        </g>
      )}
    </g>
  )
}

/** Three everyday moments, and the feature that helps in each. */
function Everyone({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const pairs = [[w.cast, w.keyboard], [w.sun, w.contrast], [w.noise, w.captions]] as const
  return (
    <g>
      {pairs.map(([moment, help], i) => {
        const p = ramp(time, at('many') + 1.6 + i * 1.6)
        const y = 404 + i * 50
        return (
          <g key={moment} opacity={0.15 + 0.85 * p}>
            <Node x={196} y={y} width={300} height={42} size={24} text={moment} />
            <Arrow from={[362, y]} to={[470, y]} grow={p} stroke={color.counter} />
            <Node x={646} y={y} width={320} height={42} size={24} text={help} fill={color.counter} ink="#fff" />
            <Mark x={842} y={y} ok opacity={p} />
          </g>
        )
      })}
    </g>
  )
}

function BuiltIn({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const p = clamp((time - at('alone') - 3.4) / 0.6)
  return (
    <g>
      <Node x={240} y={424} width={300} height={56} size={26} text={w.waiter} fill={color.cheese} />
      <Mark x={428} y={424} ok opacity={ramp(time, at('alone') + 1)} />
      <Node x={240} y={494} width={300} height={56} size={26} text={w.page} fill={color.ink} ink="#fff" />
      <Arrow from={[404, 494]} to={[486, 494]} stroke={color.counter} grow={p} />
      <Node x={654} y={494} width={312} height={56} size={26} text={w.built} fill={color.counter} ink="#fff" opacity={p} />
      <Mark x={850} y={494} ok opacity={p} />
    </g>
  )
}
