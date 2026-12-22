import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { PlateFromAbove } from '../../../shop/AndroidParts'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { STAGE } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { Note, Tag } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Kind = 0 | 1 | 2
const NAMES = ['Napoli', 'Verdura', 'Funghi'] as const
const SEATS = [{ x: 212, y: 118 }, { x: 748, y: 118 }, { x: 212, y: 254 }, { x: 748, y: 254 }]
const BILL = { x: 480, y: 88 }
/** The five parts of the table. The last one is the bill. */
const READS = ['1', '2', '3', '4', '1 2 3 4']
const isTwo = (part: number) => part === 1 || part === 4

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const carded = time >= at('cards')

  // Order 2 changes four times. In the first part the plate and the bill do not change together.
  const relaid = (part: number) => at('all') + 0.6 + part * 0.85
  const swap = at('hand') + 2.6
  const made = (part: number) => at('two') + 0.8 + (part === 4 ? 1.1 : 0)
  const rerun = at('again') + 1.6
  const kindOf = (part: 1 | 4): Kind => {
    if (time < at('cards')) return time >= (part === 1 ? swap : relaid(4)) ? 2 : 1
    if (time < at('again')) return time >= made(part) ? 0 : 2
    if (time < at('often')) return time >= rerun ? 1 : 0
    if (time < at('recap')) return (Math.floor((time - at('often')) * 3) % 3) as Kind
    return time >= at('recap') + 1.6 ? 2 : 1
  }
  const pulse = (moment: number) => (time >= moment ? clamp(1 - (time - moment) / 0.9) : 0)
  const fresh = (part: number) => Math.max(
    time >= at('all') && !carded ? pulse(relaid(part)) : 0,
    isTwo(part) ? Math.max(part === 1 ? pulse(swap) : 0, carded ? pulse(made(part)) : 0, time >= at('again') ? pulse(rerun) : 0, time >= at('recap') ? pulse(at('recap') + 1.6) : 0) : 0,
  )
  const lifted = (part: number) => time >= at('all') && !carded ? ramp(time, relaid(part) - 0.3, 0.3) * (1 - ramp(time, relaid(part), 0.3)) : 0
  const kinds: Kind[] = [0, kindOf(1), 2, 0]
  const billed: Kind[] = [0, kindOf(4), 2, 0]
  const wrong = show('hand', 'all') * ramp(time, swap + 1)

  // In `name` the cards light up one after another. After that, only the two that read order 2.
  const turn = Math.floor((time - at('name') - 0.8) / 0.8)
  const lit = (part: number) => time >= at('name') && time < at('state') ? (turn === part || turn > 4 ? 1 : 0) : isTwo(part) ? show('change', 'name') + show('state', 'often') : 0

  const arm = during(script, time, 'hand', 'all') * ramp(time, swap - 1, 0.7) * (1 - ramp(time, swap + 0.5, 0.7))
  const asking = Math.max(during(script, time, 'hand', 'all') * (1 - ramp(time, swap, 0.4)) * ramp(time, at('hand') + 0.3), show('change', 'two'))

  return (
    <>
      <rect width={STAGE.width} height={STAGE.shop} fill="#b9835a" />
      <rect width={STAGE.width} height={STAGE.shop} fill="url(#planks)" />
      <rect x={116} y={44} width={728} height={300} rx={26} fill="#0d231e" opacity={0.25} />
      <rect x={112} y={34} width={736} height={300} rx={26} fill="#f3e6cf" />
      <rect x={124} y={46} width={712} height={276} rx={18} fill="none" stroke={color.sauce} strokeWidth={4} opacity={0.55} />
      {SEATS.map(({ x, y }, i) => (
        <g key={i}>
          <GuestHead x={x < 480 ? 58 : 902} y={y} look={i} r={34} />
          <circle cx={x < 480 ? 126 : 834} cy={y - 44} r={17} fill={color.ink} />
          <text x={x < 480 ? 126 : 834} y={y - 36} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{i + 1}</text>
          <PlateFromAbove x={x} y={y} r={54} kind={kinds[i]!} fresh={fresh(i)} opacity={1 - lifted(i)} />
          <Card x={x < 480 ? 326 : 634} y={y - 40} reads={READS[i]!} w={w} name={`${w.plate} ${i + 1}`} opacity={carded ? ramp(time, at('cards') + 0.6 + i * 0.5) : 0} lit={lit(i)} />
        </g>
      ))}
      <g opacity={1 - lifted(4)}>
        {fresh(4) > 0 && <rect x={BILL.x - 81} y={BILL.y - 8} width={162} height={172} rx={11} fill="none" stroke={color.cheese} strokeWidth={9} opacity={fresh(4)} />}
        <Note x={BILL.x} y={BILL.y} width={146} height={156} tone={color.counter}>
          <text y={36} fontSize={22} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.bill}</text>
          {billed.map((kind, i) => (
            <g key={i} transform={`translate(-60 ${62 + i * 27})`}>
              <text fontSize={21} fontWeight={750} fill={color.inkSoft}>{i + 1}</text>
              <text x={22} fontSize={21} fontWeight={650} fill={i === 1 && wrong > 0.5 ? color.sauce : color.ink}>{NAMES[kind]}</text>
            </g>
          ))}
        </Note>
        <Mark x={BILL.x + 74} y={BILL.y + 82} r={18} ok={false} opacity={wrong} />
      </g>
      <Card x={BILL.x} y={BILL.y + 166} reads={READS[4]!} w={w} name={w.bill} wide opacity={carded ? ramp(time, at('cards') + 2.6) : 0} lit={lit(4)} />
      {arm > 0 && (
        <g transform={`translate(${mix(-90, 0, arm)} ${mix(250, 0, arm)})`}>
          <path d="M604 396L680 182" stroke="#dfe9e6" strokeWidth={38} strokeLinecap="round" />
          <path d="M672 204L680 182" stroke="#a8c2ba" strokeWidth={38} strokeLinecap="round" />
          <circle cx={687} cy={163} r={18} fill="#a8714b" />
        </g>
      )}
      {asking > 0 && (
        <g opacity={asking}>
          <path d="M836 62H916Q928 62 928 50V22Q928 10 916 10H790Q778 10 778 22V50Q778 62 790 62H888L896 78L906 62" fill="#fff" stroke={color.ink} strokeWidth={2.5} />
          <text x={853} y={45} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{carded ? NAMES[0] : NAMES[2]}!</text>
        </g>
      )}
      <Plate x={480} y={42} size={32} text="Jetpack Compose" opacity={show('name', 'state') + show('recap')} />
      <Plate x={480} y={42} size={32} text="State" opacity={show('state', 'again')} />
      <Plate x={480} y={42} size={32} text="Recomposition" opacity={show('again', 'often')} />

      <Board>
        {!carded && (
          <g>
            <RowLabel x={60} y={430}>{w.changed}</RowLabel>
            <Tally x={260} y={398} total={5} done={time >= at('hand') ? ramp(time, at('hand') + 0.6) : 0} size={48} gap={14} fill="#d9930d" />
            <RowLabel x={60} y={500}>{w.work}</RowLabel>
            <Tally x={260} y={468} total={5} done={time >= at('all') ? [0, 1, 2, 3, 4].filter((part) => time >= relaid(part)).length : time >= swap ? 1 : 0} size={48} gap={14} fill={color.sauce} />
            {time >= at('all') && <Node x={700} y={458} width={200} height={76} size={42} text="1 → 5" fill="#fbe3df" ink={color.sauce} stroke={color.sauce} opacity={ramp(time, relaid(4) + 0.3)} />}
          </g>
        )}
        {carded && time < at('often') && <Parts time={time} w={w} opacity={1} turn={turn} />}
        <Parts time={time} w={w} opacity={show('recap')} />
        <g opacity={show('often', 'recap')}>
          <RowLabel y={424}>{w.waiter}</RowLabel>
          <RowLabel y={486}>{w.fn}</RowLabel>
          <Track x={180} y={394} width={740} height={44} />
          <Track x={180} y={456} width={740} height={44} />
          <rect x={300} y={398} width={12} height={36} rx={4} fill={color.leaf} />
          {Array.from({ length: 36 }, (_, i) => time > at('often') + 1 + i * 0.09 && <rect key={i} x={190 + i * 20.2} y={460} width={12} height={36} rx={4} fill={color.sauce} />)}
          <text x={920} y={528} fontSize={22} textAnchor="end" fill={color.inkSoft}>{w.second}</text>
        </g>
      </Board>
      <Cut time={time} at={[at('cards'), at('often'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** A small card that says what a part is and which orders it reads. */
function Card({ x, y, name, reads, w, opacity, lit, wide = false }: { x: number; y: number; name: string; reads: string; w: Words; opacity: number; lit: number; wide?: boolean }) {
  if (opacity <= 0) return null
  const width = wide ? 176 : 108
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2 + 2} y={3} width={width} height={wide ? 58 : 80} rx={7} fill="#0d231e" opacity={0.2} />
      <rect x={-width / 2} width={width} height={wide ? 58 : 80} rx={7} fill={lit > 0.5 ? color.cheese : '#fff'} stroke="#4b6cb0" strokeWidth={3} />
      {wide
        ? (
          <>
            <text x={-width / 2 + 12} y={37} fontSize={fitSize(w.reads, 21, 66)} fontWeight={650} fill={color.ink}>{w.reads}</text>
            <Tag x={38} y={29} width={84} text={reads} ink="#fff" fill="#4b6cb0" />
          </>
        )
        : (
          <>
            <text y={27} fontSize={fitSize(name, 21, width - 10)} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
            <text x={-width / 2 + 9} y={61} fontSize={fitSize(w.reads, 21, 54)} fontWeight={650} fill={color.ink}>{w.reads}</text>
            <Tag x={30} y={54} width={34} text={reads} ink="#fff" fill="#4b6cb0" />
          </>
        )}
    </g>
  )
}

/** The changed order at the top, the five functions below. */
function Parts({ time, w, opacity, turn = -1 }: { time: number; w: Words; opacity: number; turn?: number }) {
  if (opacity <= 0) return null
  const recap = time >= at('recap')
  const naming = time >= at('name') && time < at('state')
  const start = recap ? at('recap') + 0.4 : time >= at('again') ? at('again') + 0.4 : at('change')
  const asked = naming ? 0 : time >= at('state') && time < at('again') ? ramp(time, at('state') + 1.4) : time >= at('change') ? ramp(time, start + 0.6) : 0
  const done = recap ? ramp(time, start + 1.2) : time >= at('again') ? ramp(time, start + 1.2) : time >= at('two') && time < at('name') ? ramp(time, at('two') + 0.8) : 0
  const state = time >= at('state')
  return (
    <g opacity={opacity}>
      <g opacity={time >= at('state') ? Math.max(asked, state && !recap ? 1 : 0) : asked}>
        <Node x={480} y={400} width={state ? 270 : 170} height={44} size={25} text={state ? `State: ${w.order} 2` : `${w.order} 2`} fill="#4b6cb0" ink="#fff" />
        <Arrow from={[state ? 345 : 395, 412]} to={[330, 440]} grow={asked} stroke="#4b6cb0" />
        <Arrow from={[state ? 615 : 565, 412]} to={[800, 440]} grow={asked} stroke="#4b6cb0" />
      </g>
      {READS.map((_, part) => {
        const hot = naming ? turn === part || turn > 4 : isTwo(part) && asked > 0.5
        const text = part === 4 ? w.bill : `${w.plate} ${part + 1}`
        return (
          <g key={part} opacity={time < at('change') ? ramp(time, at('cards') + 0.6 + part * 0.5) : 1}>
            <Node x={108 + part * 186} y={472} width={170} height={48} size={26} text={text} fill={hot ? color.cheese : color.track} stroke={hot ? '#d9930d' : 'none'} />
            <text x={108 + part * 186} y={522} fontSize={23} fontWeight={hot ? 750 : 500} textAnchor="middle" fill={hot ? '#8a5a00' : color.inkSoft} opacity={naming ? 0 : done}>{hot ? `↻ ${w.again}` : w.skipped}</text>
            {(time < at('change') || naming) && <text x={108 + part * 186} y={522} fontSize={23} fontWeight={600} textAnchor="middle" fill="#4b6cb0">{w.reads} {READS[part]}</text>}
          </g>
        )
      })}
    </g>
  )
}
