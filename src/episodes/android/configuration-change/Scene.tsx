import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Device } from '../../../shop/AndroidParts'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { StockBox, Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const AXLE = { x: 545, y: 176 }
const TALL = { w: 236, h: 316 }
const WIDE = { w: 452, h: 244 }
const LINES = ['2 × Napoli', '1 × Funghi', '1 × Verdura']
const BOX = { x: 868, y: 256 }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)

  // One turn: the room swings, the old things fall away, the new ones are put up.
  const last = time >= at('fast') ? at('fast') + 1 : time >= at('destroy') ? at('destroy') - 9 : time >= at('unpack') ? at('unpack') + 0.3 : time >= at('why') ? Infinity : at('turn') + 0.4
  const quick = time >= at('fast') ? 0.35 : time >= at('unpack') ? 0.6 : 1
  const swing = ramp(time, last, 1.5 * quick)
  const toTall = time >= at('fast')
  const gone = ramp(time, last + 1.4 * quick, 0.7 * quick)
  const opened = ramp(time, last + 2 * quick, 0.7 * quick)
  const built = ramp(time, last + 2.7 * quick, 1.2 * quick)
  // In `destroy` the room does not turn. It is only taken down and put up again.
  const swap = time >= at('destroy') && time < at('saved')
  const down = swap ? ramp(time, at('destroy') + 1.2, 0.8) * (1 - ramp(time, at('destroy') + 3.4, 0.9)) : 0

  const wide = toTall ? opened < 0.01 : opened > 0.01
  const from = toTall ? WIDE : TALL
  const to = toTall ? TALL : WIDE
  const turning = opened < 0.01
  const angle = turning ? swing * (toTall ? -90 : 90) : 0
  const frame = turning ? from : { w: mix(from.h, to.w, opened), h: mix(from.w, to.h, opened) }
  const shown = turning ? 1 - gone : built * (1 - down)
  const dark = during(script, time, 'name', 'fast') * ramp(time, at('name') + 4.2, 0.8)

  // How many lines of the order are on the wall.
  const boxed = time >= at('box')
  const packed = boxed ? ramp(time, at('box') + 1.4, 1.4) : 0
  const unpacked = ramp(time, at('unpack') + 2.5, 1.1)
  const flying = (packed > 0 && packed < 1) || (time >= at('unpack') && unpacked > 0 && unpacked < 1)
  const written = time < at('turn')
    ? clamp((time - at('open') - 0.8) / 3.6) * 3
    : time < at('why') ? (turning ? 3 : 0)
      : time < at('unpack') ? 3
        : time < at('destroy') ? (turning || unpacked > 0.98 ? 3 : 0)
          : time < at('saved') ? (time < at('destroy') + 1.8 ? 3 : 0)
            : time < at('fast') ? (time >= at('saved') + 3.2 ? 3 : 0)
              : time < at('recap') ? (turning ? 3 : 2) : 3
  const foreign = time >= at('name') + 2.4 && time < at('fast')
  const wall = { x: AXLE.x + (wide ? -96 : 0), y: AXLE.y - 26 }
  const sad = (time >= at('turn') + 4 && time < at('why')) || (time >= at('fast') + 2 && time < at('recap'))

  return (
    <>
      <PlainWall />
      <path d={`M${AXLE.x} ${AXLE.y}V338`} stroke={color.woodDark} strokeWidth={26} />
      <path d={`M${AXLE.x - 86} 346L${AXLE.x - 60} 330H${AXLE.x + 60}L${AXLE.x + 86} 346Z`} fill={color.woodDark} />
      <Person x={218} y={360} look={3} time={time} mood={sad ? -0.8 : 0.7} arms={time < at('turn') ? 'point' : 'down'} />
      {boxed && (
        <g opacity={ramp(time, at('box') + 0.2)}>
          <Table x={806} width={124} />
          <StockBox x={BOX.x} y={BOX.y} size={1.55}>
            {(packed > 0.95 && unpacked < 0.05) || time >= at('name') ? <path d="M-16-26H16M-16-18H16M-16-10H6" stroke={color.woodDark} strokeWidth={4} strokeLinecap="round" /> : <g />}
          </StockBox>
        </g>
      )}
      <g transform={`translate(${AXLE.x} ${AXLE.y}) rotate(${angle})`}>
        <Shell w={frame.w} h={frame.h} dark={dark} bare={1 - shown} />
        <Furniture wide={wide} shown={shown} time={time} lines={written} dark={dark} w={w} foreign={foreign} other={lang === 'en' ? 'Sipariş' : 'Order'} missing={time >= at('fast') && !turning && time < at('recap')} />
        {swing > 0 && swing < 1 && (
          <g stroke={color.sauce} strokeWidth={8} fill="none" strokeLinecap="round">
            <path d="M-54-150A160 160 0 0 1 60-148" />
          </g>
        )}
      </g>
      {time >= at('why') && time < at('box') && [[-60, -122], [82, 90], [80, -92]].map(([x, y], i) => (
        <Mark key={i} x={AXLE.x + x!} y={AXLE.y + y!} r={20} ok={i < 2} opacity={ramp(time, at('why') + 0.8 + i * 1.1)} />
      ))}
      {flying && (
        <g transform={`translate(${mix(wall.x, BOX.x, packed < 1 ? packed : 1 - unpacked)} ${mix(wall.y, BOX.y - 40, packed < 1 ? packed : 1 - unpacked) - Math.sin((packed < 1 ? packed : unpacked) * Math.PI) * 60}) scale(${mix(1, 0.45, packed < 1 ? packed : 1 - unpacked)})`}>
          <Sheet lines={3} dark={0} title={w.order} foreign={false} />
        </g>
      )}
      <Bubble x={222} y={176} shift={6} text={w.my} opacity={show('lost', 'why') + (time >= at('fast') + 2 ? show('fast', 'recap') : 0)} />
      <Plate x={152} y={46} size={23} text="Configuration change" opacity={show('name', 'saved') + show('recap')} />
      <Plate x={866} y={134} size={24} text="Saved state" opacity={show('saved', 'recap')} />

      <Board>
        <Compare time={time} w={w} opacity={time < at('name') ? 1 : 0} />
        <g opacity={show('name', 'destroy')}>
          {[w.turn, w.language, w.dark].map((text, i) => (
            <g key={i} transform={`translate(${174 + i * 306} 0)`} opacity={ramp(time, at('name') + 0.6 + i * 1.6)}>
              <rect x={-138} y={386} width={276} height={140} rx={12} fill={color.track} />
              {i === 0 && (
                <g transform={`rotate(${ramp(time, at('name') + 1.2, 0.8) * 90} 0 438)`}><Device x={0} y={482} w={50} h={88} /></g>
              )}
              {i === 1 && <><Node x={-62} y={438} width={74} height={54} size={29} text={lang.toUpperCase()} fill="#fff" stroke={color.ink} /><Arrow from={[-16, 438]} to={[18, 438]} /><Node x={64} y={438} width={74} height={54} size={29} text={lang === 'en' ? 'TR' : 'EN'} fill="#4b6cb0" ink="#fff" /></>}
              {i === 2 && <g><circle cy={438} r={37} fill="#1b2c52" /><path d="M8 414A26 26 0 1 0 24 450A22 22 0 0 1 8 414Z" fill="#ffeec2" /></g>}
              <text y={514} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
            </g>
          ))}
        </g>
        <g opacity={show('destroy', 'saved') + show('recap')}>
          <Node x={210} y={454} width={270} height={76} size={29} text={w.old} fill={color.track} stroke={color.sauce} dashed />
          <Mark x={344} y={418} r={22} ok={false} opacity={time >= at('recap') ? ramp(time, at('recap') + 0.6) : ramp(time, at('destroy') + 1.4)} />
          <Arrow from={[372, 454]} to={[572, 454]} grow={time >= at('recap') ? ramp(time, at('recap') + 1) : ramp(time, at('destroy') + 2.2)} width={6} />
          <Node x={736} y={454} width={290} height={76} size={29} text={w.fresh} fill={color.counter} ink="#fff" opacity={time >= at('recap') ? ramp(time, at('recap') + 1.6) : ramp(time, at('destroy') + 3.2)} />
          <text x={472} y={436} fontSize={fitSize(w.built, 23, 190)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={time >= at('recap') ? ramp(time, at('recap') + 1) : ramp(time, at('destroy') + 2.2)}>{w.built}</text>
        </g>
        <g opacity={show('saved', 'fast')}>
          {[[w.inside, w.lost], [w.box, w.kept]].map(([what, then], i) => (
            <g key={i} opacity={ramp(time, at('saved') + 0.4 + i * 2)}>
              <Node x={220} y={420 + i * 70} width={300} height={54} size={27} text={what!} fill={i ? '#e9c48d' : color.track} />
              <Arrow from={[390, 420 + i * 70]} to={[470, 420 + i * 70]} />
              <Node x={610} y={420 + i * 70} width={240} height={54} size={27} text={then!} fill={i ? '#e2f3e8' : '#fbe3df'} stroke={i ? color.leaf : color.sauce} />
              <Mark x={770} y={420 + i * 70} r={22} ok={i === 1} />
            </g>
          ))}
        </g>
        <g opacity={show('fast', 'recap')}>
          <RowLabel y={430}>{w.builders}</RowLabel>
          <RowLabel y={496}>Android</RowLabel>
          <Track x={170} y={398} width={750} height={48} />
          <Track x={170} y={464} width={750} height={48} />
          <rect x={170} y={398} width={750 * ramp(time, at('fast') + 0.3, 3)} height={48} rx={6} fill="#b98d52" />
          <text x={196} y={431} fontSize={26} fontWeight={700} fill="#fff" opacity={ramp(time, at('fast') + 1)}>{w.days}</text>
          <rect x={170} y={464} width={12} height={48} rx={4} fill={color.sauce} />
          <text x={200} y={497} fontSize={26} fontWeight={700} fill={color.ink} opacity={ramp(time, at('fast') + 1.4)}>{w.blink}</text>
        </g>
      </Board>
      <Cut time={time} at={[at('why'), at('fast')]} />
    </>
  )
}

type Words = (typeof words)['en']

function Shell({ w, h, dark, bare }: { w: number; h: number; dark: number; bare: number }) {
  return (
    <g>
      <rect x={-w / 2 + 5} y={-h / 2 + 7} width={w} height={h} rx={14} fill="#0d231e" opacity={0.25} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="#22312d" />
      <rect x={-w / 2 + 11} y={-h / 2 + 11} width={w - 22} height={h - 22} rx={5} fill="#ffe9c4" />
      <rect x={-w / 2 + 11} y={-h / 2 + 11} width={w - 22} height={h - 22} rx={5} fill="#c9b48d" opacity={bare * 0.8} />
      <rect x={-w / 2 + 11} y={-h / 2 + 11} width={w - 22} height={h - 22} rx={5} fill="#22335a" opacity={dark} />
    </g>
  )
}

/** Lamp, table and order. Upright rooms put them under each other, wide ones next to each other. */
function Furniture({ wide, shown, time, lines, dark, w, foreign, other, missing }: { wide: boolean; shown: number; time: number; lines: number; dark: number; w: Words; foreign: boolean; other: string; missing: boolean }) {
  if (shown <= 0) return null
  const top = wide ? -111 : -147
  const floor = wide ? 111 : 147
  const x = wide ? 112 : 0
  return (
    <g opacity={shown} transform={`translate(0 ${(1 - shown) * 24})`}>
      <rect x={wide ? -215 : -107} y={floor - 16} width={wide ? 430 : 214} height={16} fill={color.wood} />
      <ellipse cx={x} cy={top + 60} rx={96} ry={70} fill="url(#lamp)" />
      <path d={`M${x} ${top}V${top + 14}`} stroke={dark > 0.5 ? '#fff' : color.ink} strokeWidth={4} />
      <path d={`M${x - 26} ${top + 34}Q${x - 24} ${top + 12} ${x} ${top + 12}T${x + 26} ${top + 34}Z`} fill={color.counter} />
      <ellipse cx={x} cy={top + 34} rx={26} ry={5} fill="#ffe9b0" />
      <g transform={`translate(${wide ? -96 : 0} -26)`}><Sheet lines={lines} dark={dark} title={foreign ? other : w.order} foreign={foreign} missing={missing} /></g>
      <path d={`M${x - 58} ${floor - 62}V${floor - 12}M${x + 58} ${floor - 62}V${floor - 12}`} stroke={color.woodDark} strokeWidth={9} />
      <rect x={x - 72} y={floor - 68} width={144} height={12} rx={4} fill={color.wood} />
      <Pizza x={x} y={floor - 78} size={38} order={0} baked={0.9} steam={wide ? time : undefined} />
    </g>
  )
}

/** The order on the wall. Its middle is at 0, 0. */
function Sheet({ lines, dark, title, foreign, missing = false }: { lines: number; dark: number; title: string; foreign: boolean; missing?: boolean }) {
  return (
    <g>
      <rect x={-78} y={-66} width={160} height={136} rx={5} fill="#0d231e" opacity={0.18} />
      <rect x={-80} y={-69} width={160} height={136} rx={5} fill={dark > 0.5 ? '#33456f' : '#fffdf6'} />
      <path d="M-80-39V-64Q-80-69-75-69H75Q80-69 80-64V-39Z" fill={foreign ? '#4b6cb0' : color.sauce} />
      <text y={-46} fontSize={fitSize(title, 22, 146)} fontWeight={700} textAnchor="middle" fill="#fff">{title}</text>
      {LINES.map((text, i) => {
        const shown = clamp(lines - i)
        const letters = Math.ceil(text.length * shown)
        return (
          <g key={i} transform={`translate(-68 ${-10 + i * 32})`}>
            {missing && i === 2 && <rect x={-6} y={-24} width={148} height={32} rx={5} fill={color.cheese} />}
            <path d="M0 7H136" stroke="#b9ad8c" strokeWidth={2.5} strokeDasharray="6 5" />
            <text fontSize={22} fontWeight={650} fill={dark > 0.5 ? '#fff' : color.ink}>{text.slice(0, letters)}</text>
            {missing && i === 2 && <text x={68} fontSize={24} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text>}
          </g>
        )
      })}
    </g>
  )
}

/** What was in the room before, and what is in it after the turn. */
function Compare({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const second = time >= at('why')
  const names = [w.lamp, w.table, w.order]
  const after = (i: number) => second
    ? i < 2 ? ramp(time, at('unpack') + 1.6 + i * 0.3) : ramp(time, at('unpack') + 3.5)
    : i < 2 ? ramp(time, at('turn') + 3.4 + i * 0.5) : ramp(time, at('lost') + 0.6)
  const planned = second && time < at('box')
  const middle = second && time < at('unpack')
  return (
    <g opacity={opacity}>
      <RowLabel y={430}>{w.before}</RowLabel>
      <RowLabel y={500}>{planned ? w.plan : middle ? w.box : w.after}</RowLabel>
      {names.map((name, i) => {
        const x = 330 + i * 240
        const good = i < 2 || second
        const below = planned ? ramp(time, at('why') + 0.8 + i * 1.1) : middle ? (i === 2 ? ramp(time, at('box') + 3) : 0) : after(i)
        const has = planned ? i < 2 : middle ? true : good
        return (
          <g key={i}>
            <Node x={x} y={421} width={190} height={54} size={27} text={name} fill="#fff6d6" stroke="#d9930d" />
            <Node x={x} y={491} width={190} height={54} size={27} text={has ? name : '–'} fill={has ? (planned ? '#dbe4f5' : middle ? '#e9c48d' : '#e2f3e8') : '#fff'} stroke={has ? (planned ? '#4b6cb0' : middle ? '#b98d52' : color.leaf) : color.sauce} dashed={!has} opacity={below} />
            {below < 1 && <rect x={x - 95} y={464} width={190} height={54} rx={7} fill={color.track} opacity={1 - below} />}
            <Mark x={x + 96} y={468} r={18} ok={has} opacity={below} />
          </g>
        )
      })}
    </g>
  )
}
