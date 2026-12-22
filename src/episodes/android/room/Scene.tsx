import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Device, Lens, Notebook } from '../../../shop/AndroidParts'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TOP = COUNTER_Y - 7
const BOOK = 545
const HELPER = 4
const PAPER = '#fff6d6'
const BLUE = '#4b6cb0'

/** The letters from left to right. Arabic is read from the right. */
const tiles = (text: string) => (/[\u0600-\u06ff]/.test(text) ? [...text].reverse() : [...text])

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const early = time < at('check')
  const checking = time >= at('check') && time < at('rows')
  const fixed = time >= at('check') + 3.4
  const live = time >= at('live')
  const changed = time >= at('flow') + 1.2
  const migrating = time >= at('migrate')
  const column = migrating ? ramp(time, at('migrate') + 3.4, 0.8) : 0

  const orders = [['1', 'Napoli', '4', '18:10'], ['2', 'Funghi', '2', '18:25'], ['3', changed ? 'Funghi' : 'Verdura', '4', '18:40'], ['4', 'Napoli', '4', '19:05']]
  const known = time < at('open') + 4 ? Math.floor(clamp((time - at('open') - 0.4) / 3) * 3.01) : live && time >= at('live') + 0.8 ? 4 : 3
  const rows = orders.slice(0, known).map((row) => column > 0.4 ? row : row.slice(0, 3))
  const glow = time >= at('rows') && time < at('live') ? ramp(time, at('rows') + 1) : time >= at('flow') && time < at('main') ? ramp(time, at('flow') + 0.6) : 0
  const lit = time >= at('flow') ? [2] : [0, 2]

  // The answer: cards that fly from the notebook to the counter.
  const cards = [
    { text: 'Napoli', start: at('rows') + 2.2, row: 0 },
    { text: time >= at('flow') + 3 ? 'Funghi' : 'Verdura', start: at('rows') + 3, row: 2 },
    { text: 'Napoli', start: at('live') + 2.8, row: 3 },
  ]
  const helper = !early
  const lensX = checking ? 268 + Math.sin((time - at('check')) * 1.9) * 44 : 0
  const pulse = clamp(1 - Math.abs(time - at('flow') - 3.3) / 0.9)

  return (
    <>
      <PlainWall />
      {checking && (
        <g>
          <path d="M96 58L136 34L176 58" stroke={color.woodDark} strokeWidth={4} fill="none" />
          <circle cx={136} cy={34} r={5} fill={color.ink} />
          <rect x={72} y={58} width={128} height={48} rx={6} fill={color.woodDark} />
          <text x={136} y={91} fontSize={fitSize(w.closed, 27, 112)} fontWeight={700} textAnchor="middle" fill="#fff">{w.closed}</text>
        </g>
      )}
      <Bench x={218} width={512} />
      <Notebook x={BOOK} y={TOP} width={340} head={column > 0.4 ? w.head : w.head.slice(0, 3)} rows={rows} widths={column > 0.4 ? [0.17, 0.35, 0.23, 0.25] : [0.2, 0.5, 0.3]} lit={lit} glow={glow} fresh={time < at('open') + 4 ? known - 1 : live && time > at('live') + 0.8 && time < at('live') + 4 ? 3 : changed && time < at('main') ? 2 : -1} />
      {column > 0 && column < 1 && <rect x={BOOK + 82} y={TOP - 188} width={80} height={180} fill="none" stroke={color.leaf} strokeWidth={5} opacity={Math.sin(column * Math.PI)} />}

      {!checking && <Person x={58} y={360} look={3} time={time} mood={time >= at('ask') + 4 && early ? -0.7 : 0.7} />}
      {!checking && <Person x={150} y={360} look={WAITER} time={time} mood={time >= at('ask') + 4 && early ? -0.8 : 0.8} arms={early && time < at('ask') ? 'point' : 'down'} />}
      {early && time >= at('ask') && (
        <g>
          <Question x={mix(160, 290, ramp(time, at('ask') + 1.8, 0.8))} text={w.wrong} opacity={ramp(time, at('ask') + 0.5)} />
          <Mark x={352} y={176} r={21} ok={false} opacity={ramp(time, at('ask') + 4)} />
        </g>
      )}
      {checking && (
        <g>
          <Person x={150} y={360} look={HELPER} time={time} mood={fixed ? 1 : 0.2} arms="point" />
          <Question x={290} text={fixed ? w.right : w.wrong} opacity={ramp(time, at('check') + 0.3)} />
          <Mark x={352} y={176} r={21} ok={fixed} opacity={ramp(time, at('check') + 1.8)} />
          <Lens x={lensX} y={222} r={23} opacity={fixed ? 1 - ramp(time, at('check') + 5) : 1} />
        </g>
      )}
      {helper && !checking && <Person x={826} y={360} look={HELPER} time={time} facing={-1} mood={0.9} arms={glow > 0 || (live && time < at('name')) ? 'point' : 'down'} />}
      {helper && !checking && cards.map((card, i) => {
        const flight = ramp(time, card.start, 0.9)
        if (flight <= 0) return null
        const y = TOP - 54 - i * 58
        return (
          <g key={i}>
            {i === 1 && pulse > 0 && <rect x={222} y={y - 6} width={136} height={66} rx={9} fill="none" stroke={color.cheese} strokeWidth={7} opacity={pulse} />}
            <Note x={mix(BOOK, 290, flight)} y={mix(TOP - 150 + card.row * 35, y, flight) - Math.sin(flight * Math.PI) * 30} width={124} height={54} size={25} tone={color.leaf} lines={[card.text]} opacity={clamp(flight * 3)} />
          </g>
        )
      })}
      <Bubble x={824} y={176} shift={-10} text={w.here} opacity={show('main', 'migrate') * ramp(time, at('main') + 2.8)} />
      <Plate x={826} y={150} size={34} text="Room" opacity={show('name', 'main') + show('recap')} />
      <Plate x={BOOK} y={34} size={27} text="SQLite" opacity={show('sqlite', 'flow') + show('recap')} />
      <Plate x={826} y={88} size={30} text="Flow" fill={BLUE} opacity={show('flow', 'main')} />
      <Plate x={826} y={150} size={30} text="Migration" opacity={show('migrate', 'recap')} />

      <Board>
        <g opacity={show('open', 'ask')}>
          {[w.evening, w.closed, w.morning].map((text, i) => (
            <g key={i} opacity={ramp(time, at('open') + 0.6 + i * 1.5)}>
              <Node x={170 + i * 310} y={456} width={230} height={104} text="" fill={i === 1 ? color.ink : PAPER} stroke={i === 1 ? 'none' : '#d9930d'} />
              <text x={170 + i * 310} y={443} fontSize={26} fontWeight={650} textAnchor="middle" fill={i === 1 ? '#fff' : color.inkSoft}>{text}</text>
              {i === 1
                ? <path d="M484 458A19 19 0 1 0 496 486A16 16 0 0 1 484 458Z" fill="#ffeec2" />
                : <text x={170 + i * 310} y={484} fontSize={30} fontWeight={750} textAnchor="middle" fill={color.ink}>{i ? 3 : Math.max(1, known)} {w.orders}</text>}
              {i < 2 && <Arrow from={[292 + i * 310, 456]} to={[358 + i * 310, 456]} opacity={ramp(time, at('open') + 1.8 + i * 1.5)} />}
              {i === 2 && <Mark x={905} y={408} r={20} ok opacity={ramp(time, at('open') + 4.4)} />}
            </g>
          ))}
        </g>
        <g opacity={show('ask', 'late')}>
          {[[w.question, w.typo], [w.book, w.word]].map(([name, text], row) => (
            <g key={row} opacity={ramp(time, at('ask') + 0.8 + row * 2)}>
              <RowLabel y={430 + row * 66}>{name}</RowLabel>
              {tiles(text!).map((letter, i) => {
                const off = tiles(w.typo)[i] !== tiles(w.word)[i]
                const found = ramp(time, at('ask') + 3.8)
                return <Node key={i} x={230 + i * 62} y={420 + row * 66} width={52} height={54} size={33} text={letter} fill={off && found > 0.5 ? (row ? '#e2f3e8' : '#fbe3df') : color.track} stroke={off && found > 0.5 ? (row ? color.leaf : color.sauce) : 'none'} />
              })}
            </g>
          ))}
          <Arrow from={[560, 453]} to={[640, 453]} opacity={ramp(time, at('ask') + 4.2)} />
          <Node x={760} y={453} width={210} height={76} size={32} text={w.nothing} fill="#fff" stroke={color.sauce} dashed opacity={ramp(time, at('ask') + 4.6)} />
          <Mark x={864} y={416} r={20} ok={false} opacity={ramp(time, at('ask') + 4.9)} />
        </g>
        <g opacity={show('late', 'check')}>
          <path d="M120 476H840" stroke={color.muted} strokeWidth={6} strokeLinecap="round" />
          <path d={`M120 476H${120 + 720 * ramp(time, at('late') + 0.4, 2.4)}`} stroke={color.sauce} strokeWidth={8} strokeLinecap="round" />
          <circle cx={120} cy={476} r={14} fill={color.ink} />
          <text x={120} y={440} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.wrote}</text>
          <g opacity={ramp(time, at('late') + 2.4)}>
            <Mark x={840} y={476} r={22} ok={false} />
            <text x={840} y={440} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.seen}</text>
            <text x={840} y={526} fontSize={24} textAnchor="middle" fill={color.inkSoft}>{w.guest}</text>
          </g>
        </g>
        <g opacity={show('check', 'rows')}>
          {[fixed ? w.right : w.wrong, ...w.others].map((text, i) => {
            const looked = ramp(time, i ? at('check') + 3.8 + i * 0.8 : at('check') + 1.8)
            const ok = i > 0 || fixed
            return (
              <g key={i}>
                <Node x={174 + i * 306} y={456} width={250} height={76} size={31} text={text} fill={looked < 0.5 ? color.track : ok ? '#e2f3e8' : '#fbe3df'} stroke={looked < 0.5 ? 'none' : ok ? color.leaf : color.sauce} />
                <Mark x={296 + i * 306} y={418} r={21} ok={ok} opacity={looked} />
              </g>
            )
          })}
        </g>
        <g opacity={show('rows', 'name')}>
          <Node x={150} y={456} width={220} height={70} size={30} text={w.right} fill="#dbe4f5" stroke={BLUE} />
          <Arrow from={[268, 456]} to={[334, 456]} opacity={ramp(time, at('rows') + 1.4)} />
          {cards.map((card, i) => (
            <g key={i}>
              <Node x={440 + i * 190} y={456} width={170} height={70} size={30} text={card.text} fill="#e2f3e8" stroke={color.leaf} opacity={ramp(time, card.start + 0.6)} />
              {i === 2 && <Mark x={902} y={422} r={18} ok opacity={ramp(time, card.start + 0.9)} />}
            </g>
          ))}
        </g>
        <Chain time={time} w={w} start={at('name')} below={w.book} opacity={show('name', 'sqlite')} />
        <Chain time={time} w={w} start={at('recap')} below="SQLite" opacity={show('recap')} />
        <g opacity={show('sqlite', 'flow')}>
          {[w.building, w.phone].map((text, i) => (
            <g key={i}>
              <rect x={40 + i * 450} y={386} width={430} height={140} rx={12} fill={i ? color.track : '#dbe4f5'} />
              <text x={62 + i * 450} y={420} fontSize={25} fontWeight={700} fill={color.ink}>{text}</text>
            </g>
          ))}
          {[w.wrong, w.right].map((text, i) => {
            const step = at('sqlite') + 2.4 + i * 1.6
            const x = i ? mix(350, 700, ramp(time, step + 1.2, 1)) : 150
            return (
              <g key={i} opacity={ramp(time, step - 0.6)}>
                <Node x={x} y={472} width={180} height={62} size={27} text={text} fill="#fff" stroke={i ? color.leaf : color.sauce} dashed={!i} />
                <Mark x={x + 88} y={442} r={18} ok={i === 1} opacity={ramp(time, step)} />
              </g>
            )
          })}
        </g>
        <g opacity={show('flow', 'main')}>
          <Node x={170} y={456} width={230} height={84} size={30} text={w.data} fill={PAPER} stroke="#d9930d" />
          <Mark x={280} y={414} r={18} ok opacity={ramp(time, at('flow') + 1.4)} />
          <Arrow from={[294, 456]} to={[364, 456]} opacity={ramp(time, at('flow') + 1.6)} />
          <Node x={480} y={456} width={210} height={84} size={32} text="Flow" fill={BLUE} ink="#fff" opacity={ramp(time, at('flow') + 1.8)} />
          <Arrow from={[594, 456]} to={[664, 456]} opacity={ramp(time, at('flow') + 2.4)} />
          <Node x={790} y={456} width={230} height={84} size={30} text={w.screen} fill="#e2f3e8" stroke={color.leaf} opacity={ramp(time, at('flow') + 2.8)} />
          <Mark x={900} y={414} r={18} ok opacity={ramp(time, at('flow') + 3.2)} />
        </g>
        <Threads time={time} w={w} opacity={show('main', 'migrate')} />
        <g opacity={show('migrate', 'recap')}>
          {[0, 1, 2].map((i) => {
            const done = ramp(time, at('migrate') + 4 + i * 0.6, 0.5)
            const x = 120 + i * 150
            return (
              <g key={i} opacity={ramp(time, at('migrate') + 0.6 + i * 0.4)}>
                <Device x={x} y={526} w={84} h={138} fill={done > 0.5 ? '#e2f3e8' : '#fffdf6'}>
                  {[0, 1, 2].map((row) => <path key={row} d={`M-28 ${-34 + row * 18}H-8M-2 ${-34 + row * 18}H${done > 0.5 ? 12 : 28}`} stroke="#8aa0a4" strokeWidth={6} />)}
                  {done > 0.5 && [0, 1, 2].map((row) => <path key={row} d={`M18 ${-34 + row * 18}H30`} stroke={color.leaf} strokeWidth={8} />)}
                  <text y={44} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>{done > 0.5 ? 'v2' : 'v1'}</text>
                </Device>
                <Mark x={x + 42} y={398} r={17} ok opacity={done} />
              </g>
            )
          })}
          <Node x={590} y={456} width={90} height={64} size={31} text="v1" fill={color.track} />
          <Arrow from={[644, 456]} to={[780, 456]} width={6} grow={ramp(time, at('migrate') + 3, 0.8)} />
          <text x={710} y={432} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('migrate') + 3)}>Migration</text>
          <Node x={836} y={456} width={90} height={64} size={31} text="v2" fill={color.leaf} ink="#fff" opacity={ramp(time, at('migrate') + 3.8)} />
        </g>
      </Board>
      <Cut time={time} at={[at('check'), at('rows'), at('migrate')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** A question on a card that stands on the counter. */
function Question({ x, text, opacity }: { x: number; text: string; opacity: number }) {
  return <Note x={x} y={TOP - 70} width={136} height={70} size={28} tone={BLUE} lines={[text]} opacity={opacity} />
}

function Chain({ time, w, start, below, opacity }: { time: number; w: Words; start: number; below: string; opacity: number }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      {[w.app, 'Room', below].map((text, i) => (
        <g key={i} opacity={ramp(time, start + 0.4 + i * 0.9)}>
          <Node x={170 + i * 310} y={456} width={220} height={84} size={31} text={text} fill={[PAPER, color.counter, '#dbe7f1'][i]} stroke={['#d9930d', 'none', '#2f5d8a'][i]} ink={i === 1 ? '#fff' : color.ink} />
          {i > 0 && <><Arrow from={[290 + (i - 1) * 310, 442]} to={[360 + (i - 1) * 310, 442]} /><Arrow from={[360 + (i - 1) * 310, 472]} to={[290 + (i - 1) * 310, 472]} stroke={color.leaf} opacity={ramp(time, start + 2.6)} /></>}
        </g>
      ))}
    </g>
  )
}

/** Reading on the thread of the screen stops the pictures. Reading somewhere else does not. */
function Threads({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const m = at('main')
  const part = clamp((time - m - 0.6) / 5)
  const x = 228
  const width = 610
  return (
    <g opacity={opacity}>
      {[w.own, w.other].map((name, row) => {
        const y = 398 + row * 68
        return (
          <g key={row}>
            <text x={28} y={y + 34} fontSize={fitSize(name, 25, 190)} fontWeight={650} fill={color.ink}>{name}</text>
            <Track x={x} y={y} width={width} height={50} />
          </g>
        )
      })}
      {Array.from({ length: 24 }, (_, i) => i / 24 < part && !(i > 4 && i < 12) && <rect key={i} x={x + 6 + i * 25.3} y={404} width={17} height={38} rx={4} fill={color.leaf} />)}
      {part > 5 / 24 && (
        <g>
          <rect x={x + 5 * 25.3 + 4} y={400} width={Math.min(part - 5 / 24, 7 / 24) * width} height={46} rx={6} fill={color.sauce} />
          <text x={x + 8.5 * 25.3 + 4} y={432} fontSize={25} fontWeight={700} textAnchor="middle" fill="#fff" opacity={ramp(part, 0.42, 0.06)}>{w.frozen}</text>
          <Mark x={x + 8.5 * 25.3 + 4} y={394} r={15} ok={false} opacity={ramp(part, 0.46, 0.05)} />
        </g>
      )}
      {part > 0.6 && (
        <g>
          <rect x={x + 0.6 * width} y={468} width={Math.min(part - 0.6, 0.3) * width} height={46} rx={6} fill={BLUE} />
          <text x={x + 0.75 * width} y={500} fontSize={25} fontWeight={700} textAnchor="middle" fill="#fff" opacity={ramp(part, 0.8, 0.06)}>{w.reads}</text>
        </g>
      )}
      <Mark x={884} y={491} r={23} ok opacity={ramp(part, 0.92, 0.06)} />
    </g>
  )
}
