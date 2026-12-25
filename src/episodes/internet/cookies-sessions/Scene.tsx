import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Notebook } from '../../../shop/AndroidParts'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { BrowserWindow, NET, OpenLock } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import { SmallShop, Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const ID = '7C2'
const LONG = 'q8Zr-4KfT-x1Vb-9LmE'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time >= at('name') && time < at('session') ? <Browser {...part} />
        : time >= at('third') && time < at('recap') ? <Adverts {...part} />
        : <Shop {...part} />}
      <Plate x={592} y={50} size={36} text="Cookie" opacity={show('name', 'session')} />
      <Plate x={300} y={50} size={36} text="Session" opacity={show('session', 'out')} />
      <Board>
        {time < at('card') ? <Forgets {...part} />
          : time < at('name') ? <Links {...part} />
          : time < at('session') ? <Visits {...part} />
          : time < at('steal') ? <Page {...part} />
          : time < at('third') ? <Guess {...part} />
          : time < at('recap') ? <Trail {...part} />
          : <Halves {...part} />}
      </Board>
      <Cut time={time} at={[at('name'), at('session'), at('third'), at('recap')]} />
    </>
  )
}

/** The card with the number. */
function Card({ x, y, text = ID, size = 1, turn = 0, tone = color.cheese, opacity = 1 }: { x: number; y: number; text?: string; size?: number; turn?: number; tone?: string; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      <rect x={-41} y={-25} width={86} height={56} rx={8} fill="#0d231e" opacity={0.2} /><rect x={-43} y={-28} width={86} height={56} rx={8} fill={tone} stroke={color.ink} strokeWidth={3} />
      <text y={11} fontSize={30} fontWeight={800} textAnchor="middle" fill={color.ink}>{text}</text>
    </g>
  )
}

/** The counter with the book on the right, the guest on the left. */
function Shop({ time, w }: Part) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const thief = time >= at('steal') && time < at('third')
  const give = ease(clamp((time - at('card') - 0.6) / 1.4))
  const has = time >= at('card') && give >= 1
  const torn = time >= at('out') && time < at('steal') ? clamp((time - at('out') - 1.6) / 1.2) : 0
  const gone = time >= at('out') && time < at('recap')
  const both = time >= at('back') + 4
  const rows = time < at('card') + 3 || (gone && torn > 0.1 && !thief) ? [] : [[ID, 'Mia', both ? w.both : w.onePizza]]
  return (
    <g>
      <PlainWall tint="#d9930d" />
      <Person x={842} y={344} look={WAITER} time={time} facing={-1} mood={show('again', 'card') ? 0 : 0.7} arms={show('back', 'name') ? 'point' : 'hold'} />
      <rect x={420} y={286} width={540} height={82} fill={color.counter} /><rect x={404} y={274} width={568} height={18} rx={6} fill="url(#marble)" />
      <Notebook x={636} y={268} width={330} head={[w.number, w.guest, w.order]} widths={[0.3, 0.26, 0.44]} rows={rows} lit={[0]} glow={show('back', 'name') * ramp(time, at('back') + 2) + show('session', 'out')} />
      {torn > 0 && torn < 1 && <g transform={`translate(${636 - torn * 120} ${150 + torn * 160}) rotate(${torn * -70})`} opacity={1 - ramp(torn, 0.8, 0.2)}><rect x={-140} y={-18} width={280} height={36} fill="#fffdf6" stroke={color.muted} strokeWidth={2} /><text x={-126} y={9} fontSize={23} fontWeight={650} fill={color.ink}>{ID}   Mia</text></g>}
      <Person x={150} y={362} look={thief ? 5 : 1} time={time} mood={time >= at('again') && time < at('card') ? -0.2 : 0.8} arms={has ? 'hold' : time < at('card') ? 'wave' : 'down'} />

      <Bubble x={150} y={164} shift={40} text={w.pizza} opacity={ramp(time, 0.8) * show('open', 'again')} />
      <Bubble x={150} y={164} shift={40} text={w.juice} opacity={ramp(time, at('again') + 0.8) * show('again', 'card')} />
      <Bubble x={842} y={140} shift={10} text={w.who} opacity={ramp(time, at('again') + 3) * show('again', 'card')} />
      <Bubble x={842} y={140} shift={10} text={w.hello} opacity={ramp(time, at('back') + 3) * show('back', 'name') + ramp(time, at('steal') + 1.6) * show('steal', 'third')} />
      <Bubble x={842} y={140} shift={10} text={w.who} opacity={ramp(time, at('out') + 3.6) * show('out', 'steal')} />
      {time >= at('card') && <Card x={mix(770, 206, give)} y={mix(230, 262, give) - Math.sin(give * Math.PI) * 60} opacity={ramp(time, at('card') + 0.2, 0.2)} tone={gone && !thief && torn > 0.5 ? '#c9d2cf' : color.cheese} turn={-6} />}
      {show('open', 'again') > 0 && <g opacity={1 - ramp(time, 4, 1)}><Pizza x={436} y={262} size={30} order={0} baked={1} /></g>}
    </g>
  )
}

function Browser({ time, w }: Part) {
  const loop = ((time - at('name')) * 0.5) % 1
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <BrowserWindow x={40} y={76} width={420} height={250} url="https://pizza.example" lock>
        <rect width={408} height={200} fill="#fff6e0" /><rect width={408} height={44} fill={color.sauce} /><Word x={18} y={32} text={w.hello} size={26} room={360} fill="#fff" weight={750} />
        <Pizza x={90} y={120} size={56} order={0} baked={1} />
      </BrowserWindow>
      <Card x={370} y={262} size={1.15} />
      <g transform="translate(790 326)"><rect x={-70} y={-210} width={140} height={210} rx={10} fill="#33474b" />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={-54} y={-192 + i * 46} width={108} height={34} rx={5} fill="#55696d" /><circle cx={38} cy={-175 + i * 46} r={6} fill="#7be0a0" /></g>)}</g>
      <Arrow from={[482, 206]} to={[700, 206]} stroke={NET} width={6} /><Card x={mix(500, 680, loop)} y={206} size={0.9} opacity={Math.min(1, loop * 8, (1 - loop) * 8)} />
    </g>
  )
}

/** The same advertiser hangs in three shops. */
function Adverts({ time, w }: Part) {
  const now = clamp((time - at('third') - 0.4) / 4.4) * 3
  const blocked = ramp(time, at('third') + 6)
  const x = now < 1 ? mix(60, 250, ease(now)) : now < 2 ? mix(250, 560, ease(now - 1)) : mix(560, 870, ease(Math.min(1, now - 2)))
  return (
    <g>
      <Street />
      {['Pizza', w.shoes, w.books].map((name, i) => (
        <g key={i}>
          <SmallShop x={146 + i * 310} name={name} />
          <g transform={`translate(${268 + i * 310} 186)`}><rect x={-34} y={-44} width={68} height={84} rx={6} fill="#8a5aa8" stroke={color.ink} strokeWidth={4} /><Word x={0} y={-12} anchor="middle" text={w.ad} size={21} room={60} fill="#fff" weight={750} /><path d="M-18 14Q0-6 18 14Q0 34-18 14Z" fill="#fff" /><circle cy={14} r={6} fill={color.ink} /></g>
          <Mark x={296 + i * 310} y={146} ok={false} r={19} opacity={blocked} />
        </g>
      ))}
      <Person x={x} y={364} look={1} time={time} scale={0.86} walking={now < 3} mood={0.5} arms="hold" />
      <Card x={x + 34} y={290} text="A9" size={0.8} tone="#d5b9e6" opacity={ramp(now, 0.8, 0.2)} />
    </g>
  )
}

function Forgets({ time, w }: Part) {
  const again = time >= at('again')
  const fade = 1 - ramp(time, 4, 1.4)
  return (
    <g>
      <Node x={300} y={452} width={400} height={76} size={34} text={`Mia: ${w.onePizza}`} fill="#fff3cf" stroke="#d9930d" opacity={again ? 0 : fade * ramp(time, 1.6)} />
      <Node x={300} y={452} width={400} height={76} size={32} text={w.gone} stroke={color.muted} dashed opacity={again ? 1 : ramp(time, 5)} />
      <g opacity={again ? ramp(time, at('again') + 1.4) : 0}><Node x={730} y={452} width={360} height={76} size={34} text={`?: ${w.juice}`} fill="#fbe3de" stroke={color.sauce} /></g>
    </g>
  )
}

/** The card and the line in the book belong together. */
function Links({ time, w }: Part) {
  const back = time >= at('back')
  const on = back ? 1 : ramp(time, at('card') + 3)
  const both = time >= at('back') + 4
  return (
    <g>
      <Card x={170} y={454} size={1.7} opacity={back ? 1 : ramp(time, at('card') + 1)} />
      <Arrow from={[270, 454]} to={[420, 454]} grow={back ? ramp(time, at('back') + 1.6) : on} stroke={NET} width={6} />
      <g opacity={on}>{[[ID, 500, 120], ['Mia', 640, 140], [both ? w.both : w.onePizza, 822, 204]].map(([text, x, width], i) => <Node key={i} x={x as number} y={454} width={width as number} height={72} size={30} text={text as string} fill={i ? '#dfe9fb' : color.cheese} stroke={i === 2 && both ? color.leaf : 'none'} />)}</g>
    </g>
  )
}

function Visits({ time, w }: Part) {
  return (
    <g>
      {[1, 2, 3].map((n, i) => {
        const x = 172 + i * 308
        return <g key={n} opacity={ramp(time, at('name') + 1.6 + i * 1.1)}><rect x={x - 134} y={388} width={268} height={134} rx={12} fill="#dfe9fb" /><Word x={x} y={424} anchor="middle" text={`${w.visit} ${n}`} size={27} room={240} weight={700} /><Card x={x - 40} y={474} size={1.05} /><Mark x={x + 60} y={474} ok r={22} /></g>
      })}
    </g>
  )
}

function Page({ time, w }: Part) {
  const out = time >= at('out') ? ramp(time, at('out') + 1.6) : 0
  return (
    <g>
      <Card x={150} y={454} size={1.6} tone={out > 0.5 ? '#c9d2cf' : color.cheese} />
      <path d="M240 454H350" stroke={out > 0.5 ? color.muted : NET} strokeWidth={6} strokeDasharray={out > 0.5 ? '12 10' : undefined} />
      <g opacity={1 - out} transform={`translate(${out * 60} ${out * 40}) rotate(${out * 8} 600 454)`}>
        <rect x={370} y={384} width={540} height={138} rx={12} fill="#fffdf6" stroke={NET} strokeWidth={4} />
        {[['Mia', 0], [w.logged, 1], [w.both, 2]].map(([text, i]) => <g key={i} opacity={time >= at('out') ? 1 : ramp(time, at('session') + 1 + (i as number) * 0.9)}><Mark x={408} y={410 + (i as number) * 42} ok r={14} /><Word x={440} y={420 + (i as number) * 42} text={text as string} size={28} room={440} weight={i ? 600 : 750} /></g>)}
      </g>
      <g opacity={ramp(out, 0.8, 0.2)}><Mark x={420} y={454} ok={false} r={26} /><Word x={470} y={465} text={w.nothing} size={33} room={440} weight={700} /></g>
    </g>
  )
}

function Guess({ time, w }: Part) {
  return (
    <g>
      {[[ID, w.easy, 0.4], [LONG, w.hard, 3]].map(([text, note, start], i) => {
        const y = 418 + i * 74
        return <g key={i} opacity={ramp(time, at('steal') + (start as number))}><Node x={250} y={y} width={420} height={56} size={30} mono text={text as string} fill={i ? '#dcefe4' : '#fbe3de'} /><Mark x={500} y={y} ok={!!i} r={20} /><Word x={540} y={y + 10} text={note as string} size={28} room={270} /></g>
      })}
      <g opacity={ramp(time, at('steal') + 5)}><OpenLock x={876} y={452} size={1.3} /><text x={876} y={510} fontSize={26} fontWeight={750} textAnchor="middle" fill={NET}>HTTPS</text></g>
    </g>
  )
}

function Trail({ time, w }: Part) {
  const now = clamp((time - at('third') - 0.4) / 4.4) * 3
  const blocked = ramp(time, at('third') + 6)
  return (
    <g>
      <Word x={480} y={412} anchor="middle" text={blocked > 0.5 ? w.blocked : w.saw} size={29} room={860} weight={700} fill={blocked > 0.5 ? color.leaf : color.ink} />
      {['Pizza', w.shoes, w.books].map((name, i) => <g key={i} opacity={ramp(now, i + 0.8, 0.2)}><Node x={172 + i * 308} y={472} width={270} height={64} size={29} text={name} fill={blocked > 0.5 ? color.track : '#d5b9e6'} />{i > 0 && <Arrow from={[2 + i * 308 + 10, 472]} to={[22 + i * 308 + 10, 472]} stroke={color.ink} />}<Mark x={298 + i * 308} y={442} ok={false} r={15} opacity={blocked} /></g>)}
    </g>
  )
}

function Halves({ time, w }: Part) {
  return (
    <g>
      {[['Cookie', w.you], ['Session', w.shop]].map(([name, who], i) => {
        const x = 250 + i * 460
        return (
          <g key={name} opacity={ramp(time, at('recap') + 0.6 + i * 2.6)}>
            <rect x={x - 210} y={384} width={420} height={140} rx={14} fill={i ? '#dfe9fb' : '#fff3cf'} />
            <Word x={x - 188} y={422} text={who!} size={25} room={220} fill={color.inkSoft} /><Word x={x + 188} y={422} anchor="end" text={name!} size={28} room={150} weight={750} />
            {i ? <Node x={x} y={480} width={360} height={56} size={28} text={`Mia: ${w.both}`} fill="#fffdf6" stroke={NET} /> : <Card x={x} y={480} size={1.15} />}
          </g>
        )
      })}
    </g>
  )
}
