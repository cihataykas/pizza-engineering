import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y, Flames, Smoke, STAGE } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import { OrderBook } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { book: 'Book', copy: 'Copy', other: 'Other street', lost: 'How much may we lose?', back: 'How fast must we be back?', live: 'Live copy', backup: 'Backup', orders: 'orders', day: '1 day', hour: '1 hour', empty: 'empty!' },
  tr: { book: 'Defter', copy: 'Kopya', other: 'Başka sokak', lost: 'Ne kadarını kaybedebiliriz?', back: 'Ne kadar çabuk dönmeliyiz?', live: 'Canlı kopya', backup: 'Backup', orders: 'sipariş', day: '1 gün', hour: '1 saat', empty: 'boş!' },
} satisfies Record<Lang, Record<string, string>>

const BOOK = 660
const SHELF = { x: 188, y: 262 }
const SAVED = 9
const TOTAL = 11

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const firstFire = at('fire') + 0.8
  const secondFire = at('again') + 1.4
  const burn = time < at('copy') ? clamp((time - firstFire) / 2.4) : clamp((time - secondFire) / 2.4)
  const flame = burn > 0 && burn < 1 ? Math.sin(burn * Math.PI) : 0
  const home = ease(clamp((time - at('away') - 1) / 4.4))
  const backWay = ease(clamp((time - at('restore') - 0.6) / 3.6))
  const restored = time > at('restore') + 4.2
  const second = time >= at('copy')
  const book = second ? (time < secondFire + 1 || restored) : time < firstFire + 1
  const copyMade = time > at('copy') + 3
  const carrying = (home > 0 && home < 1) || (backWay > 0 && backWay < 1)
  const carrierX = backWay > 0 ? mix(260, BOOK - 70, backWay) : mix(BOOK - 96, 262, home)
  const fear = flame > 0 || (burn >= 1 && !restored)

  return (
    <>
      <House w={w} />
      <clipPath id="backup-kitchen"><rect x={330} width={630} height={STAGE.shop} /></clipPath>
      <g clipPath="url(#backup-kitchen)">
        <PlainWall x={330} width={630} />
        <OvenAt x={852} time={time} scale={0.82} />
        <Cook x={468} time={time} pose={second && time < at('away') && time > at('copy') + 0.8 ? 'making' : 'standing'} mood={fear ? -1 : 0.8} look={1} />
        <Bench x={372} width={356} />
        {book && <OrderBook x={BOOK} y={COUNTER_Y - 6} opacity={1 - clamp(burn * 1.6 - 0.4) * (restored ? 0 : 1)} />}
        {burn > 0.4 && !restored && time !== at('copy') && <path d={`M${BOOK - 34} 256q10-16 24-8q14-14 26 0q12-4 18 8Z`} fill="#3a3f3e" />}
        {flame > 0 && (
          <g transform={`translate(${BOOK} 258) scale(0.62) translate(-818 -260)`} opacity={flame}>
            <Flames time={time} heat={flame * 1.5} />
          </g>
        )}
        {flame > 0 && <Smoke time={time} amount={flame * 0.8} x={BOOK} y={200} />}
        {second && copyMade && home === 0 && <OrderBook x={BOOK - 96} y={COUNTER_Y - 6} tone="#2f6f94" />}
      </g>
      <path d="M330 0V368" stroke={color.ink} strokeWidth={6} />
      {home >= 1 && <OrderBook x={SHELF.x} y={SHELF.y} tone="#2f6f94" />}
      {carrying && (
        <g>
          <Person x={carrierX} y={362} look={4} time={time} walking arms="hold" facing={backWay > 0 ? 1 : -1} mood={0.8} />
          <OrderBook x={carrierX} y={318} tone="#2f6f94" scale={0.8} />
        </g>
      )}
      <Plate x={620} y={48} size={34} text="Backup" opacity={show('name', 'ask') + show('recap')} />

      <Board>
        {show('ask', 'mirror') > 0 ? <Questions time={time} w={w} />
          : show('mirror', 'test') > 0 ? <Mirror time={time} w={w} />
          : show('test', 'recap') > 0 ? <Test time={time} w={w} />
          : <Rows time={time} w={w} burn={restored ? 0 : burn} second={second} copied={copyMade} restored={clamp((time - at('restore') - 4.2) / 1.6)} />}
      </Board>
      <Cut time={time} at={[at('copy')]} />
    </>
  )
}

/** A house somewhere else, with a shelf for the copy. */
function House({ w }: { w: (typeof words)[Lang] }) {
  return (
    <g>
      <rect width={330} height={STAGE.shop} fill="url(#night)" />
      <circle cx={52} cy={52} r={16} fill="#ffeec2" />
      <g fill="#fff"><circle cx={110} cy={40} r={2} /><circle cx={286} cy={62} r={2} /><circle cx={24} cy={120} r={2} /></g>
      <rect y={340} width={330} height={28} fill="#3d4a5c" />
      <path d="M62 140L188 62L314 140Z" fill="#7d4e29" />
      <rect x={80} y={138} width={216} height={204} fill="#e4cfa9" />
      <rect x={98} y={156} width={180} height={134} rx={4} fill="#fff4d8" stroke={color.woodDark} strokeWidth={6} />
      <ellipse cx={188} cy={200} rx={88} ry={50} fill="url(#lamp)" />
      <rect x={118} y={262} width={140} height={10} rx={3} fill={color.wood} />
      <path d="M130 272V288M246 272V288" stroke={color.wood} strokeWidth={6} />
      <Plate x={188} y={320} size={22} text={w.other} />
    </g>
  )
}

const cell = (i: number) => 180 + i * 64

function Rows({ time, w, burn, second, copied, restored }: {
  time: number; w: (typeof words)[Lang]; burn: number; second: boolean; copied: boolean; restored: number
}) {
  const written = second ? (time < at('again') ? SAVED : TOTAL) : Math.min(SAVED, 3 + Math.floor((time - at('open')) * 1.1))
  const gone = burn > 0.5
  return (
    <g>
      <RowLabel y={424}>{w.book}</RowLabel>
      <RowLabel y={500}>{w.copy}</RowLabel>
      {Array.from({ length: TOTAL }, (_, i) => {
        const back = restored * SAVED > i
        const missing = time >= at('restore') + 4.2 && i >= SAVED
        const on = i < written && !gone && !missing
        const lit = on && (time < at('restore') + 4.2 || back)
        return (
          <g key={i}>
            <Node x={cell(i) + 26} y={415} width={54} height={50} size={24} text={lit ? String(i + 1) : missing ? '?' : gone && i < written ? '✕' : ''}
              fill={lit ? color.sauce : '#fff'} ink={lit ? '#fff' : color.sauce} stroke={lit ? 'none' : i < written ? color.sauce : color.track} dashed={missing} />
            {i < SAVED && <Node x={cell(i) + 26} y={491} width={54} height={50} size={24} text={copied && time > at('copy') + 3 + i * 0.25 ? String(i + 1) : ''} fill={copied && time > at('copy') + 3 + i * 0.25 ? '#2f6f94' : color.track} ink="#fff" />}
          </g>
        )
      })}
      <Arrow from={[cell(4) + 26, 466]} to={[cell(4) + 26, 440]} opacity={during(script, time, 'restore', 'name')} stroke={color.leaf} width={6} />
    </g>
  )
}

function Questions({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const row = (y: number, text: string, value: string, wait: number, width: number) => (
    <g opacity={ramp(time, at('ask') + wait)}>
      <text x={40} y={y + 9} fontSize={27} fontWeight={650} fill={color.ink}>{text}</text>
      <rect x={470} y={y - 22} width={300} height={44} rx={7} fill={color.track} />
      <rect x={470} y={y - 22} width={width * ramp(time, at('ask') + wait + 0.6, 1.2)} height={44} rx={7} fill="#d9930d" />
      <text x={790} y={y + 10} fontSize={29} fontWeight={750} fill={color.ink}>{value}</text>
    </g>
  )
  return <g>{row(418, w.lost, w.day, 1, 300)}{row(490, w.back, w.hour, 3.6, 40)}</g>
}

/** Both books lose the same page at the same moment. The old copy still has it. */
function Mirror({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const torn = time > at('mirror') + 4.4
  return (
    <g>
      {[w.book, w.live, w.backup].map((name, r) => {
        const y = 402 + r * 52
        const loses = r < 2 && torn
        return (
          <g key={name}>
            <text x={28} y={y + 9} fontSize={25} fontWeight={650} fill={color.ink}>{name}</text>
            {Array.from({ length: 8 }, (_, i) => {
              const hole = loses && i === 4
              return <Node key={i} x={236 + i * 72} y={y} width={60} height={40} size={23} text={hole ? '✕' : String(i + 1)} fill={hole ? '#fff' : r === 0 ? color.sauce : r === 1 ? '#8a5a9c' : '#2f6f94'} ink={hole ? color.sauce : '#fff'} stroke={hole ? color.sauce : 'none'} dashed />
            })}
            <Mark x={850} y={y} ok={r === 2} opacity={torn ? 1 : 0} />
          </g>
        )
      })}
    </g>
  )
}

function Test({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const opened = ramp(time, at('test') + 1.6)
  return (
    <g>
      <OrderBook x={150} y={508} tone="#2f6f94" scale={1.6} />
      <Arrow from={[240, 456]} to={[330, 456]} grow={opened} />
      <g opacity={opened}>
        <path d="M470 408Q430 392 370 400V508Q430 500 470 516Q510 500 570 508V400Q510 392 470 408Z" fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
        <path d="M470 408V516" stroke={color.ink} strokeWidth={3} />
        <text x={620} y={466} fontSize={32} fontWeight={750} fill={color.sauce}>{w.empty}</text>
        <Mark x={760} y={455} ok={false} r={24} />
      </g>
    </g>
  )
}
