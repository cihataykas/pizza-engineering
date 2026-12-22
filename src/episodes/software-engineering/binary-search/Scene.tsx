import { clamp, during, ease, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import { OrderBook } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { guests, mostLooks, search, TARGET } from './search'

const { at } = script
const words = {
  en: { ask: "I'm Mia B.\nAm I in it?", look: 'Look', left: 'names left', one: 'name left', after: 'After Leo!', yes: 'Welcome,\nMia!', wow: 'Only 20?', names: 'names', looks: 'looks', sorted: 'sorted', mixed: 'mixed up', name: 'name', index: 'sorted index', row: 'guest card', you: 'you', computer: 'computer', of: 'of' },
  tr: { ask: 'Ben Mia B.\nListede miyim?', look: 'Bakış', left: 'isim kaldı', one: 'isim kaldı', after: 'Leo’dan sonra!', yes: 'Hoş geldin\nMia!', wow: 'Sadece 20 mi?', names: 'isim', looks: 'bakış', sorted: 'sıralı', mixed: 'karışık', name: 'isim', index: 'sıralı index', row: 'müşteri kartı', you: 'sen', computer: 'bilgisayar', of: '/' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const looks = search(guests, TARGET)
/** When each look happens. */
const moments = [
  at('middle') + 1.2,
  at('again') + 0.4, at('again') + 2.2, at('again') + 3.8, at('again') + 5.2, at('again') + 6.5,
  at('found') + 0.3, at('found') + 1.1, at('found') + 1.9, at('found') + 2.7,
]
const FOUND = moments[looks.length - 1]!
/** How long it takes to see which half goes. */
const verdict = (i: number) => (i === 0 ? at('half') + 0.4 : moments[i]! + 0.7)

const number = (n: number, lang: Lang) => n.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')
const readAt = (time: number) => Math.max(0, Math.floor((time - at('slow') - 0.4) * 9))
/** The same names in a useless order. 337 shares no factor with 1,000. */
const shuffled = (i: number) => guests[(i * 337 + 121) % guests.length]!

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const step = moments.findLastIndex((moment) => time >= moment)
  const look = looks[step]
  const mixed = time >= at('sorted') && time < at('guess')
  const reading = time < at('middle')
  const place = look ? look.middle : reading ? readAt(time) : 0
  const lastTurn = look ? moments[step]! : -9
  const found = time >= FOUND + 0.5
  const gone = look && !found ? ramp(time, verdict(step), 0.4) : 0
  const goesLeft = look ? guests[look.middle]! < TARGET : false

  return (
    <>
      <PlainWall tint="#c7b6d8" />
      <Flags time={time} />
      <Lectern />
      <BigBook
        place={mixed ? 499 : place}
        nameAt={mixed ? shuffled : (i) => guests[i]}
        turn={reading ? ((time - at('slow') - 0.4) * 2.2) % 1 : mixed ? 1 : clamp((time - lastTurn) / 0.45)}
        turning={reading ? time > at('slow') + 0.4 : true}
        gone={mixed ? 0 : gone} goesLeft={goesLeft} mark={found && !mixed ? ramp(time, FOUND + 0.5) : 0}
      />
      <Mark x={620} y={62} ok={false} r={22} opacity={ramp(time, at('sorted') + 2) * show('sorted', 'guess')} />
      <Person x={98} y={364} look={4} time={time} mood={found ? 1 : reading && time > at('slow') + 2 ? -0.6 : 0.4} arms={found && time < at('million') ? 'wave' : 'down'} />
      <Person x={318} y={364} look={WAITER} time={time} mood={mixed ? -0.7 : reading && time > at('slow') + 2 ? -0.5 : 0.8} arms="point" />
      <g opacity={ramp(time, at('million'), 0.8) * (1 - ramp(time, at('sorted') - 0.4, 0.4))}>
        {[0, 1, 2, 3, 4].map((i) => (
          <OrderBook key={i} x={892 + (i % 2) * 6} y={364 - i * 62} tone={[color.sauce, color.leaf, '#4b6cb0', '#d9930d', '#8a5aa8'][i]} scale={0.94} opacity={ramp(time, at('million') + i * 0.4, 0.3)} />
        ))}
      </g>

      <Bubble x={98} y={182} shift={34} text={w.ask} opacity={show('open', 'slow')} />
      <Bubble x={318} y={182} shift={-36} text={w.after} opacity={ramp(time, at('middle') + 4) * show('middle', 'half')} />
      <Bubble x={318} y={182} shift={-40} text={w.yes} opacity={time < at('name') ? ramp(time, FOUND + 1) * show('found', 'name') : 0} />
      <Bubble x={98} y={182} shift={24} text={w.wow} opacity={ramp(time, at('million') + 4) * show('million', 'index')} />
      <Plate x={620} y={34} size={34} text="Binary search" opacity={show('name', 'million') + show('recap')} />

      <Board>
        {time >= at('guess') && time < at('recap') ? <Guess time={time} w={w} />
          : mixed ? <Order time={time} w={w} />
          : time >= at('index') && time < at('sorted') ? <Index time={time} w={w} />
          : time >= at('million') && time < at('index') ? <Million time={time} w={w} lang={lang} />
          : <Range time={time} w={w} lang={lang} step={time >= at('recap') ? Math.min(looks.length - 1, Math.floor((time - at('recap')) / 0.5)) : step} />}
      </Board>
      <Cut time={time} at={[at('middle'), at('million'), at('index'), at('sorted'), at('guess'), at('recap')]} />
    </>
  )
}

function Flags({ time }: { time: number }) {
  const tones = [color.sauce, color.cheese, color.leaf, '#4b6cb0']
  return (
    <g>
      <path d="M0 14Q240 66 480 18T960 20" stroke={color.ink} strokeWidth={2.5} fill="none" opacity={0.5} />
      {Array.from({ length: 19 }, (_, i) => {
        const x = 22 + i * 51
        const y = x < 480 ? 14 + Math.sin((x / 480) * Math.PI) * 25 : 19 - Math.sin(((x - 480) / 480) * Math.PI) * -1 * -22
        return <path key={i} d={`M${x - 12} ${y}H${x + 12}L${x + Math.sin(time * 2 + i) * 2.5} ${y + 26}Z`} fill={tones[i % 4]} />
      })}
    </g>
  )
}

const BOOK = { x: 620, top: 76, page: 196, height: 212 }

function Lectern() {
  return (
    <g>
      <ellipse cx={BOOK.x} cy={362} rx={110} ry={9} fill="url(#ground)" />
      <rect x={BOOK.x - 14} y={290} width={28} height={64} fill={color.woodDark} />
      <path d={`M${BOOK.x - 74} 362Q${BOOK.x - 70} 344 ${BOOK.x - 20} 344H${BOOK.x + 20}Q${BOOK.x + 70} 344 ${BOOK.x + 74} 362Z`} fill={color.woodDark} />
      <rect x={BOOK.x - 216} y={286} width={432} height={16} rx={5} fill={color.wood} />
    </g>
  )
}

/** An open book. The name we look at is at the top of the right page. */
function BigBook({ place, nameAt, turn, turning, gone, goesLeft, mark }: {
  place: number; nameAt: (i: number) => string | undefined; turn: number; turning: boolean; gone: number; goesLeft: boolean; mark: number
}) {
  const { x, top, page, height } = BOOK
  // The pile of pages on each side shows how deep in the book we are.
  const before = 3 + (place / 1000) * 14
  const after = 3 + (1 - place / 1000) * 14
  const flip = Math.cos(clamp(turn) * Math.PI)
  return (
    <g>
      <rect x={x - page - 18} y={top - 8} width={page * 2 + 36} height={height + 18} rx={8} fill={color.sauce} />
      <rect x={x - page - 18} y={top - 8} width={page * 2 + 36} height={height + 18} rx={8} fill="#0d231e" opacity={0.18} />
      <rect x={x - page - before + 3} y={top + 3} width={page} height={height} rx={4} fill="#d9cfb4" />
      <rect x={x + after - 3} y={top + 3} width={page} height={height} rx={4} fill="#d9cfb4" />
      <rect x={x - page} y={top} width={page} height={height} rx={4} fill="#fffdf6" />
      <rect x={x} y={top} width={page} height={height} rx={4} fill="#fffdf6" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} fontSize={24} fill={color.inkSoft}>
          {i > 0 && <path d={`M${x + 16} ${top + 13 + i * 40}H${x + page - 16}`} stroke="#d5e2de" strokeWidth={2} />}
          {i > 0 && <path d={`M${x - page + 16} ${top + 13 + i * 40}H${x - 16}`} stroke="#d5e2de" strokeWidth={2} />}
          <text x={x - page + 28} y={top + 42 + i * 40}>{nameAt(place - 5 + i)}</text>
          {i > 0 && <text x={x + 28} y={top + 42 + i * 40}>{nameAt(place + i)}</text>}
        </g>
      ))}
      <rect x={x + 10} y={top + 8} width={page - 20} height={42} rx={7} fill={mark > 0 ? color.leaf : color.cheese} />
      <text x={x + 28} y={top + 39} fontSize={29} fontWeight={750} fill={mark > 0 ? '#fff' : color.ink}>{nameAt(place)}</text>
      <Mark x={x + page - 32} y={top + 29} ok r={15} opacity={mark} />
      {gone > 0 && (
        <g opacity={gone}>
          <rect x={goesLeft ? x - page : x} y={top} width={page} height={height} rx={4} fill="#5d6b67" opacity={0.72} />
          <Mark x={goesLeft ? x - page / 2 : x + page / 2} y={top + height / 2} ok={false} r={38} />
        </g>
      )}
      <path d={`M${x} ${top}V${top + height}`} stroke="#0d231e" strokeOpacity={0.25} strokeWidth={5} />
      {turning && turn > 0 && turn < 1 && (
        <path d={`M${x} ${top}Q${x + flip * page * 0.5} ${top - 26} ${x + flip * page} ${top - 10}V${top + height - 10}Q${x + flip * page * 0.5} ${top + height - 22} ${x} ${top + height}Z`} fill="#f6f0dc" stroke="#cdbf98" strokeWidth={1.5} />
      )}
    </g>
  )
}

const STRIP = { x: 40, width: 880 }
const stripX = (place: number) => STRIP.x + (place / guests.length) * STRIP.width

/** The whole list as one bar. The green part is where the name can still be. */
function Range({ time, w, lang, step }: { time: number; w: Words; lang: Lang; step: number }) {
  const recap = time >= at('recap')
  const reading = step < 0
  const read = reading && time < at('middle') ? readAt(time) : 0
  const look = looks[step]
  const drop = look && !recap ? (step === looks.length - 1 ? 0 : ease(clamp((time - verdict(step)) / 0.5))) : 0
  const next = looks[step + 1]
  const low = look ? look.low + ((next?.low ?? look.low) - look.low) * drop : 0
  const high = look ? look.high + ((next?.high ?? look.high) - look.high) * drop : guests.length - 1
  const x = stripX(low)
  const width = Math.max(7, stripX(high + 1) - x)
  const count = Math.round(high - low + 1)
  return (
    <g>
      <text x={40} y={404} fontSize={27} fontWeight={700} fill={color.ink}>
        {look ? `${w.look} ${step + 1}` : read > 0 ? `${w.look} ${read}` : `${number(guests.length, lang)} ${w.names}`}
      </text>
      {look && <text x={920} y={404} fontSize={27} fontWeight={700} textAnchor="end" fill={color.counter}>{number(count, lang)} {count === 1 ? w.one : w.left}</text>}
      <rect x={STRIP.x} y={424} width={STRIP.width} height={36} rx={6} fill={color.track} stroke={color.muted} strokeWidth={2} strokeDasharray="5 5" />
      <rect x={x} y={424} width={width} height={36} rx={Math.min(6, width / 2)} fill={step === looks.length - 1 ? color.leaf : color.counter} />
      {read > 0 && <rect x={STRIP.x} y={424} width={Math.max(4, stripX(read) - STRIP.x)} height={36} rx={2} fill={color.sauce} />}
      {look && <path d={`M${stripX(look.middle + 0.5)} 428L${stripX(look.middle + 0.5) - 11} 412H${stripX(look.middle + 0.5) + 11}Z`} fill={color.sauce} stroke="#fff" strokeWidth={2} />}
      {looks.map((l, i) => (
        <Node key={i} x={83 + i * 88.2} y={498} width={80} height={46} size={23} text={i <= step ? number(l.left, lang) : ''}
          fill={i === step ? color.cheese : i < step ? '#d6e6e0' : color.track} opacity={reading ? 0.45 : 1} />
      ))}
    </g>
  )
}

function Million({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const start = at('million')
  return (
    <g>
      {[1_000, 1_000_000].map((count, i) => {
        const most = mostLooks(count)
        const done = clamp((time - start - 0.4 - i * 1.8) / 2) * most
        return (
          <g key={count}>
            <RowLabel y={427 + i * 66}>{`${number(count, lang)} ${w.names}`}</RowLabel>
            <Tally x={282} y={406 + i * 66} total={20} done={done} size={22} gap={4} fill={i ? color.leaf : color.counter} />
            <text x={932} y={427 + i * 66} fontSize={25} fontWeight={700} textAnchor="end" fill={color.ink} opacity={done >= most ? 1 : 0}>{most} {w.looks}</text>
          </g>
        )
      })}
    </g>
  )
}

function Index({ time, w }: { time: number; w: Words }) {
  const start = at('index')
  const seek = ramp(time, start + 2.2, 0.8)
  return (
    <g>
      <Node x={110} y={456} width={150} height={56} size={25} text={w.name} fill={color.cheese} />
      <Arrow from={[192, 456]} to={[262, 456]} opacity={ramp(time, start + 0.8)} />
      <text x={455} y={404} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.index}</text>
      {Array.from({ length: 15 }, (_, i) => {
        const hit = i === 9
        const tried = [7, 11, 9].indexOf(i)
        const lit = tried >= 0 ? ramp(time, start + 2 + tried * 0.7, 0.3) : 0
        return (
          <g key={i}>
            <rect x={276 + i * 24} y={478 - (12 + i * 3)} width={20} height={14 + i * 3 + 22} rx={3} fill={hit && lit > 0.5 ? color.leaf : lit > 0.5 ? color.cheese : '#cfdcd8'} />
          </g>
        )
      })}
      <Arrow from={[646, 456]} to={[716, 456]} opacity={ramp(time, start + 4)} />
      <Node x={822} y={456} width={190} height={56} size={24} text={w.row} fill={color.counter} ink="#fff" opacity={ramp(time, start + 4.2) * seek} />
    </g>
  )
}

function Order({ time, w }: { time: number; w: Words }) {
  const letters = [...'ACEGIKMOQSUWY']
  const mess = [...'SEYKAWGQCUIOM']
  return (
    <g>
      {[letters, mess].map((row, r) => {
        const y = 426 + r * 66
        const on = ramp(time, at('sorted') + 0.8 + r * 2)
        return (
          <g key={r}>
            <RowLabel y={y + 9}>{r ? w.mixed : w.sorted}</RowLabel>
            {row.map((letter, i) => (
              <Node key={letter} x={216 + i * 51} y={y} width={44} height={46} size={25} text={letter}
                fill={i === 6 ? color.cheese : r === 0 && i > 6 && on < 0.5 ? color.track : r === 0 && i < 6 ? (on > 0.5 ? '#dfe5e3' : color.track) : color.track}
                ink={r === 0 && i < 6 && on > 0.5 ? color.muted : color.ink} />
            ))}
            <Mark x={908} y={y} ok={r === 0} opacity={on} />
          </g>
        )
      })}
    </g>
  )
}

function Guess({ time, w }: { time: number; w: Words }) {
  const mia = guests.indexOf(TARGET)
  return (
    <g>
      <rect x={STRIP.x} y={440} width={STRIP.width} height={40} rx={7} fill={color.track} />
      {[...'AEIMRVZ'].map((letter) => {
        const first = guests.findIndex((name) => name[0]! >= letter)
        return <text key={letter} x={Math.min(906, stripX(first) + 12)} y={469} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{letter}</text>
      })}
      {[{ place: mia, text: w.you, tone: color.sauce, y: 400, start: 0.6 }, { place: 499, text: w.computer, tone: color.counter, y: 518, start: 4 }].map(({ place, text, tone, y, start }) => {
        const on = ramp(time, at('guess') + start)
        const up = y < 440
        return (
          <g key={text} opacity={on}>
            <path d={up ? `M${stripX(place)} 436V414` : `M${stripX(place)} 484V500`} stroke={tone} strokeWidth={5} />
            <rect x={stripX(place) - 3} y={440} width={6} height={40} fill={tone} />
            <Node x={stripX(place)} y={y} size={23} height={34} text={text} fill={tone} ink="#fff" />
          </g>
        )
      })}
    </g>
  )
}
