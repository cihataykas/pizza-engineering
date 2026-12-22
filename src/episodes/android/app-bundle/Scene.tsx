import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Device, KitPart, PostBox, type KitKind } from '../../../shop/AndroidParts'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Index = 0 | 1 | 2
const KINDS: KitKind[] = ['plate', 'words', 'plug']
const TONGUES = ['EN', 'TR', 'DE']
const PARTS = KINDS.flatMap((kind) => ([0, 1, 2] as Index[]).map((index) => ({ kind, index, text: TONGUES[index] })))
const TOP = COUNTER_Y - 7
/** What each kitchen needs: plate, language, plug. */
const NEEDS: Index[][] = [[0, 1, 0], [2, 0, 1], [1, 2, 2]]
const CASE = { x: 206, y: 346, width: 336, height: 246 }
const cell = (row: number, column: number) => ({ x: CASE.x + 62 + column * 106, y: CASE.y - CASE.height + 46 + row * 78 })
const VERSIONS = [6, 8, 10, 12, 14, 16]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const packing = time < at('heavy')
  const heavy = time >= at('heavy') && time < at('crate')
  const depot = time >= at('crate') && time < at('many')
  const store = (time >= at('name') && time < at('min')) || time >= at('recap')

  return (
    <>
      <PlainWall />
      {packing && <Packing time={time} w={w} />}
      {heavy && <Heavy time={time} />}
      {depot && <Depot time={time} />}
      {time >= at('many') && time < at('name') && <Crowded time={time} />}
      {store && <Store time={time} w={w} />}
      {time >= at('min') && time < at('test') && <Versions time={time} />}
      {time >= at('test') && time < at('recap') && <Tests time={time} w={w} />}
      <Plate x={480} y={40} size={32} text="Device fragmentation" opacity={show('many', 'name')} />
      <Plate x={374} y={48} size={30} text="Android App Bundle" opacity={show('name', 'min') + show('recap')} />
      <Plate x={480} y={46} size={32} text={w.minimum} opacity={show('min', 'test')} />

      <Board>
        <g opacity={show('open', 'heavy')}>
          {NEEDS.map((need, i) => {
            const opacity = ramp(time, at('open') + 0.8 + i * 1.2)
            return (
              <g key={i} transform={`translate(${170 + i * 310} 0)`} opacity={opacity}>
                <rect x={-142} y={384} width={284} height={142} rx={12} fill={color.track} />
                <text y={418} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.kitchen} {i + 1}</text>
                {need.map((index, k) => <KitPart key={k} kind={KINDS[k]!} index={index} text={TONGUES[index]} x={-82 + k * 82} y={474} scale={1.15} />)}
              </g>
            )
          })}
        </g>
        <g opacity={show('heavy', 'crate')}>
          <RowLabel y={466}>{w.used}</RowLabel>
          <Tally x={210} y={432} total={9} done={ramp(time, at('heavy') + 1.4) + ramp(time, at('heavy') + 2) + ramp(time, at('heavy') + 2.6)} size={48} gap={12} fill={color.leaf} />
          <text x={848} y={469} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('heavy') + 3)}>3 / 9</text>
        </g>
        <g opacity={show('crate', 'pick')}>
          {[w.plate, w.language, w.plug].map((name, row) => (
            <g key={row} opacity={ramp(time, at('crate') + 1 + row * 1.1)} transform={`translate(${170 + row * 310} 0)`}>
              <rect x={-142} y={384} width={284} height={142} rx={12} fill="#dbe4f5" />
              <text y={418} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
              {([0, 1, 2] as Index[]).map((index) => <KitPart key={index} kind={KINDS[row]!} index={index} text={TONGUES[index]} x={-82 + index * 82} y={474} scale={1.15} />)}
            </g>
          ))}
        </g>
        <g opacity={show('pick', 'many')}>
          {[0, 1].map((i) => {
            const start = i ? at('other') + 0.6 : at('pick') + 0.6
            const y = 418 + i * 74
            return (
              <g key={i} opacity={ramp(time, start)}>
                <RowLabel y={y + 9}>{`${w.kitchen} ${i + 1}`}</RowLabel>
                {NEEDS[i]!.map((index, k) => <g key={k} opacity={ramp(time, start + 0.3 + k * 0.9)}><rect x={206 + k * 130} y={y - 31} width={112} height={62} rx={9} fill={color.track} /><KitPart kind={KINDS[k]!} index={index} text={TONGUES[index]} x={262 + k * 130} y={y} scale={1.02} /></g>)}
                <Arrow from={[606, y]} to={[668, y]} opacity={ramp(time, start + 3)} />
                <Node x={770} y={y} width={180} height={60} size={27} text={`${w.box} ${i + 1}`} fill="#e9c48d" stroke="#b98d52" opacity={ramp(time, start + 3.2)} />
                <Mark x={890} y={y} r={20} ok opacity={ramp(time, start + 3.6)} />
              </g>
            )
          })}
        </g>
        <g opacity={show('many', 'name')}>
          {[['5″', '7″', '11″'], TONGUES, VERSIONS.slice(3).map(String)].map((values, i) => (
            <g key={i} opacity={ramp(time, at('many') + 1.2 + i * 1.3)} transform={`translate(${170 + i * 310} 0)`}>
              <rect x={-142} y={384} width={284} height={142} rx={12} fill={color.track} />
              <text y={418} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{[w.screens, w.language, 'Android'][i]}</text>
              {values.map((value, k) => <Node key={k} x={-88 + k * 88} y={476} width={78} height={62} size={29} text={value} fill={['#fff6d6', '#dbe4f5', '#e2f3e8'][i]} stroke={['#d9930d', '#4b6cb0', color.leaf][i]} />)}
            </g>
          ))}
        </g>
        <Chain time={time} w={w} start={at('name')} opacity={show('name', 'parts')} />
        <Chain time={time} w={w} start={at('recap')} opacity={show('recap')} />
        <g opacity={show('parts', 'min')}>
          {[w.pictures, w.language, w.code].map((name, row) => {
            const start = at('parts') + 0.5 + row * 1.6
            return (
              <g key={row} opacity={ramp(time, start)} transform={`translate(${170 + row * 310} 0)`}>
                <rect x={-142} y={384} width={284} height={142} rx={12} fill={color.track} />
                <text y={418} fontSize={fitSize(name, 25, 260)} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
                {([0, 1, 2] as Index[]).map((index) => {
                  const mine = NEEDS[0]![row] === index
                  const chosen = mine ? ramp(time, start + 0.7) : 0
                  return (
                    <g key={index} opacity={mine ? 1 : 1 - ramp(time, start + 0.7) * 0.65}>
                      {row === 1
                        ? <Node x={-86 + index * 86} y={476} width={76} height={62} size={29} text={TONGUES[index]!} fill={chosen > 0.5 ? color.cheese : '#fff'} stroke={chosen > 0.5 ? '#d9930d' : color.muted} />
                        : <g><rect x={-124 + index * 86} y={445} width={76} height={62} rx={7} fill={chosen > 0.5 ? color.cheese : '#fff'} stroke={chosen > 0.5 ? '#d9930d' : color.muted} strokeWidth={2.5} />{row === 0 ? <Pizza x={-86 + index * 86} y={476} size={14 + index * 6} order={0} baked={0.9} /> : <Chip x={-86 + index * 86} y={476} pins={index + 2} />}</g>}
                      {mine && <Mark x={-54 + index * 86} y={446} r={14} ok opacity={chosen} />}
                    </g>
                  )
                })}
              </g>
            )
          })}
        </g>
        <g opacity={show('min', 'test')}>
          {[w.phones, w.work].map((name, row) => {
            const grown = ramp(time, at('min') + 3, 1.6)
            return (
              <g key={row}>
                <RowLabel y={430 + row * 66}>{name}</RowLabel>
                <Track x={190} y={398 + row * 66} width={720} height={48} />
                <rect x={190} y={398 + row * 66} width={720 * (row ? mix(0.3, 0.66, grown) : mix(0.56, 0.93, grown)) * ramp(time, at('min') + 0.4, 1)} height={48} rx={7} fill={row ? '#d9930d' : color.leaf} />
              </g>
            )
          })}
        </g>
        <g opacity={show('test', 'recap')}>
          {[w.fits, w.works].map((name, row) => (
            <g key={row}>
              <RowLabel y={438 + row * 66}>{name}</RowLabel>
              {[0, 1, 2, 3].map((i) => {
                const bad = row === 1 && i === 2
                const shown = ramp(time, at('test') + (row ? 2.6 + i * 0.7 : 0.6 + i * 0.3))
                return (
                  <g key={i}>
                    <rect x={210 + i * 178} y={402 + row * 66} width={150} height={52} rx={8} fill={bad && shown > 0.5 ? '#fbe3df' : shown > 0.5 ? '#e2f3e8' : color.track} />
                    <Mark x={285 + i * 178} y={428 + row * 66} r={19} ok={!bad} opacity={shown} />
                  </g>
                )
              })}
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('heavy'), at('crate'), at('many'), at('name'), at('min'), at('test'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** Where a part lies in the full box, from the middle of its top edge. */
const pile = (i: number) => ({ x: i < 5 ? -92 + i * 46 : -70 + (i - 5) * 46, y: i < 5 ? -12 : -48 })

/** Every part of the set goes into one box. */
function Packing({ time, w }: { time: number; w: Words }) {
  const box = { x: 690, y: TOP, height: 84 }
  const placed = (i: number) => ramp(time, at('all') + 0.6 + i * 0.46, 0.6)
  return (
    <g>
      {[0, 1, 2].map((row) => (
        <g key={row}>
          <rect x={218} y={84 + row * 58} width={280} height={8} rx={3} fill={color.woodDark} opacity={0.9} />
        </g>
      ))}
      <Cook x={120} time={time} pose={time > at('all') && time < at('all') + 5 ? 'reaching' : 'standing'} look={1} mood={0.8} />
      <Bench x={40} width={850} />
      <Pizza x={215} y={TOP - 5} size={36} order={0} baked={0.9} steam={time} />
      <PostBox x={box.x} y={box.y} width={250} height={box.height} text={time > at('all') + 5 ? w.all : undefined}>
        {PARTS.map((part, i) => placed(i) >= 1 && <KitPart key={i} {...part} {...pile(i)} />)}
      </PostBox>
      {PARTS.map((part, i) => {
        const go = placed(i)
        const from = { x: 270 + (i % 3) * 88, y: 84 + Math.floor(i / 3) * 58 - (part.kind === 'plate' ? [14, 20, 27][part.index]! : 20) }
        const to = { x: box.x + pile(i).x, y: box.y - box.height + pile(i).y }
        return go < 1 && <KitPart key={i} {...part} x={mix(from.x, to.x, go)} y={mix(from.y, to.y, go) - Math.sin(go * Math.PI) * 24} />
      })}
    </g>
  )
}

/** One guest, one full box, and three things that are of use. */
function Heavy({ time }: { time: number }) {
  const h = at('heavy')
  return (
    <g>
      <Table x={330} width={320} />
      <PostBox x={490} y={256} width={250} height={84} text="9 kg">
        {PARTS.map((part, i) => {
          const mine = NEEDS[0]![Math.floor(i / 3)] === part.index
          return !(mine && time > h + 1) && <g key={i} opacity={mine ? 1 : 1 - ramp(time, h + 2.4) * 0.55}><KitPart {...part} {...pile(i)} /></g>
        })}
      </PostBox>
      <Person x={210} y={360} look={1} time={time} mood={-0.6} arms={time > h + 1 ? 'point' : 'down'} />
      <Table x={722} width={200} />
      {NEEDS[0]!.map((index, k) => {
        const go = ramp(time, h + 1 + k * 0.6, 0.8)
        const from = pile(k * 3 + index)
        return go > 0 && <KitPart key={k} kind={KINDS[k]!} index={index} text={TONGUES[index]} x={mix(490 + from.x, 762 + k * 62, go)} y={mix(172 + from.y, k === 0 ? 242 : 236, go) - Math.sin(go * Math.PI) * 40} />
      })}
      <Mark x={822} y={190} r={22} ok opacity={ramp(time, h + 3)} />
    </g>
  )
}

/** The big crate with everything sorted: plates, languages, plugs. */
function Case({ time, start, picks, picked, code = false }: { time: number; start: number; picks: Index[]; picked: (row: number) => number; code?: boolean }) {
  const inside = (row: number, column: number) => ramp(time, start + 0.8 + (row * 3 + column) * 0.3, 0.4)
  return (
    <g>
      <rect x={CASE.x + 5} y={CASE.y - CASE.height + 6} width={CASE.width} height={CASE.height} rx={6} fill="#0d231e" opacity={0.2} />
      <rect x={CASE.x} y={CASE.y - CASE.height} width={CASE.width} height={CASE.height} rx={6} fill="#2f6f94" />
      {[0, 1, 2].map((row) => [0, 1, 2].map((column) => {
        const { x, y } = cell(row, column)
        const mine = picks[row] === column ? picked(row) : 0
        return (
          <g key={`${row}${column}`}>
            <rect x={x - 49} y={y - 34} width={98} height={68} rx={4} fill={mine > 0.5 ? color.cheese : '#d8e8f0'} />
            {code && row === 0
              ? <g opacity={inside(row, column)}><Pizza x={x} y={y} size={15 + column * 7} order={0} baked={0.9} /></g>
              : code && row === 2
                ? <Chip x={x} y={y} pins={column + 2} opacity={inside(row, column)} />
                : <KitPart kind={KINDS[row]!} index={column as Index} text={TONGUES[column]} x={x} y={y} scale={1.08} opacity={inside(row, column)} />}
          </g>
        )
      }))}
    </g>
  )
}

function Depot({ time }: { time: number }) {
  const second = time >= at('other')
  const start = second ? at('other') : time >= at('pick') ? at('pick') : Infinity
  const need = NEEDS[second ? 1 : 0]!
  const guest = time >= at('pick')
  const slide = 1 - ramp(time, at('crate') + 0.1, 0.8)
  const sent = second ? ramp(time, at('other') + 4.2, 0.6) : ramp(time, at('pick') + 4.4, 0.6)
  return (
    <g>
      <g transform={`translate(${slide * -560} 0)`}><Case time={time} start={at('crate')} picks={need} picked={(row) => ramp(time, start + 0.6 + row * 0.9, 0.3)} /></g>
      <Person x={104} y={360} look={6} time={time} mood={0.8} arms={start < Infinity && time < start + 3.6 ? 'point' : 'down'} />
      <Table x={604} width={150} />
      <PostBox x={679} y={256} width={108} height={64} closed={start < Infinity ? sent : 0} />
      {start < Infinity && need.map((index, row) => {
        const go = ramp(time, start + 0.9 + row * 0.9, 0.8)
        const from = cell(row, index)
        return go > 0 && go < 1 && <KitPart key={row} kind={KINDS[row]!} index={index} text={TONGUES[index]} x={mix(from.x, 679, go)} y={mix(from.y, 190, go) - Math.sin(go * Math.PI) * 50} />
      })}
      {guest && <Person x={866} y={360} look={second ? 5 : 3} time={time} facing={-1} mood={sent > 0.5 ? 1 : 0.4} arms={sent > 0.5 ? 'wave' : 'down'} opacity={ramp(time, start + 0.1, 0.4)} />}
    </g>
  )
}

const SHAPES = [
  { w: 58, h: 112 }, { w: 48, h: 90 }, { w: 98, h: 108, fold: true }, { w: 64, h: 124 }, { w: 138, h: 96 }, { w: 52, h: 82 }, { w: 58, h: 118 }, { w: 90, h: 122 },
  { w: 150, h: 104 }, { w: 54, h: 104 }, { w: 62, h: 122 }, { w: 46, h: 78 }, { w: 104, h: 116, fold: true }, { w: 60, h: 100 }, { w: 84, h: 118 }, { w: 56, h: 110 },
]
const SCREENS = ['#ffe3b0', '#dbe4f5', '#e2f3e8', '#fbe3df', '#fffdf6']

/** Two shelves full of devices. No two are the same. */
function Crowded({ time }: { time: number }) {
  return (
    <g>
      {[0, 1].map((row) => {
        const shelf = SHAPES.slice(row * 8, row * 8 + 8)
        const gap = (860 - shelf.reduce((sum, item) => sum + item.w, 0)) / 7
        const y = 202 + row * 142
        return (
          <g key={row}>
            <rect x={36} y={y} width={888} height={12} rx={4} fill={color.woodDark} />
            {shelf.map((item, i) => {
              const x = 50 + shelf.slice(0, i).reduce((sum, other) => sum + other.w + gap, 0) + item.w / 2
              return (
                <Device key={i} x={x} y={y} w={item.w} h={item.h} fold={item.fold} fill={SCREENS[(i + row * 2) % 5]} opacity={ramp(time, at('many') + 0.2 + (row * 8 + i) * 0.26, 0.3)}>
                  <Pizza x={0} y={-6} size={Math.min(item.w, item.h) * 0.27} order={(i + row) % 3} baked={0.9} />
                </Device>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

/** The bundle on the left, three phones on the right. Each gets its own small package. */
function Store({ time, w }: { time: number; w: Words }) {
  const recap = time >= at('recap')
  const parts = time >= at('parts') && !recap
  const start = recap ? at('recap') : at('name')
  const wait = recap ? 2.2 : 3.4
  const picked = (row: number) => parts ? ramp(time, at('parts') + 1.2 + row * 1.6, 0.4) : 0
  const phones = [{ x: 640, w: 62, h: 118 }, { x: 754, w: 82, h: 132 }, { x: 868, w: 66, h: 104 }]
  return (
    <g>
      <Case time={parts ? Infinity : recap ? time + 3 : time} start={start} picks={NEEDS[0]!} picked={picked} code />
      <Person x={104} y={360} look={6} time={time} mood={0.8} arms="point" />
      <Bench x={584} width={350} />
      {phones.map((phone, i) => {
        const go = parts ? 1 : ramp(time, start + wait + i * 0.9, 1)
        const done = go >= 1
        const y = TOP
        return (
          <g key={i} opacity={parts && i ? 0.4 : 1}>
            <Device x={phone.x} y={y} w={phone.w} h={phone.h} fill={parts ? '#fffdf6' : done ? '#e2f3e8' : '#fffdf6'}>
              {parts && i === 0
                ? (
                  <g>
                    <g opacity={picked(0)}><Pizza x={0} y={-26} size={17} order={0} baked={0.9} /></g>
                    <text y={18} fontSize={22} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={picked(1)}>TR</text>
                    <Chip x={0} y={38} pins={2} opacity={picked(2)} scale={0.6} />
                  </g>
                )
                : done && <Pizza x={0} y={0} size={18 + (i % 2) * 6} order={i} baked={0.9} />}
            </Device>
            {go > 0 && !done && <PostBox x={mix(CASE.x + CASE.width, phone.x, go)} y={mix(200, y - phone.h * 0.3, go) - Math.sin(go * Math.PI) * 70} width={50} height={36} closed={1} />}
            <Mark x={phone.x + phone.w / 2} y={y - phone.h} r={16} ok opacity={parts ? 0 : ramp(time, start + wait + 1 + i * 0.9)} />
          </g>
        )
      })}
      {parts && <Mark x={phones[0]!.x + 33} y={TOP - 120} r={18} ok opacity={ramp(time, at('parts') + 5.4)} />}
      <text x={759} y={330} fontSize={30} fontWeight={700} textAnchor="middle" fill="#fff">{w.store}</text>
    </g>
  )
}

/** Six phones from old to new. The gate shows where the app begins to work. */
function Versions({ time }: { time: number }) {
  const m = at('min')
  const gate = mix(3, 1, ramp(time, m + 3, 1.6))
  const x = (i: number) => 250 + i * 122
  const line = x(gate) - 61
  return (
    <g>
      <Person x={104} y={360} look={6} time={time} mood={0.8} arms="point" />
      <Bench x={184} width={736} />
      {VERSIONS.map((version, i) => {
        const works = x(i) > line
        return (
          <g key={version} opacity={ramp(time, m + 0.2 + i * 0.2)}>
            <Device x={x(i)} y={TOP} w={52 + i * 5} h={96 + i * 7} fill={works ? '#e2f3e8' : '#cfd6d3'}>
              <text y={12} fontSize={34} fontWeight={750} textAnchor="middle" fill={works ? color.ink : color.inkSoft}>{version}</text>
            </Device>
            <Mark x={x(i)} y={TOP - 122 - i * 7} r={16} ok={works} />
          </g>
        )
      })}
      <g opacity={ramp(time, m + 1.4)}>
        <path d={`M${line} 88V${TOP}`} stroke={color.sauce} strokeWidth={8} strokeLinecap="round" />
        <path d={`M${line} 84H${line + 44}L${line + 34} 99L${line + 44} 114H${line}Z`} fill={color.sauce} />
      </g>
    </g>
  )
}

/** The same screen on four phones. On one of them it breaks. */
function Tests({ time, w }: { time: number; w: Words }) {
  const t = at('test')
  const phones = [{ x: 280, w: 96, h: 176 }, { x: 446, w: 88, h: 150 }, { x: 606, w: 74, h: 128 }, { x: 800, w: 168, h: 156 }]
  return (
    <g>
      <Person x={104} y={360} look={6} time={time} mood={time > t + 4.4 ? -0.6 : 0.7} arms="point" />
      <Bench x={184} width={736} />
      {phones.map((phone, i) => {
        const broken = i === 2
        const on = ramp(time, t + 0.8 + i * 0.4)
        const size = Math.min(phone.w, phone.h) * 0.24
        return (
          <g key={i}>
            <Device x={phone.x} y={TOP} w={phone.w} h={phone.h} fold={i === 3}>
              <g opacity={on}>
                <Pizza x={broken ? 22 : i === 3 ? -40 : 0} y={broken ? 24 : -phone.h * 0.16} size={broken ? 30 : size + 4} order={0} baked={0.9} />
                <g transform={broken ? 'translate(16 14) rotate(8)' : i === 3 ? 'translate(38 0)' : `translate(0 ${phone.h * 0.24})`}>
                  <rect x={i === 3 ? -34 : -phone.w * 0.38} y={-17} width={i === 3 ? 68 : phone.w * 0.76} height={34} rx={7} fill={color.leaf} />
                  <text y={8} fontSize={fitSize(w.order, 21, i === 3 ? 62 : phone.w * 0.7)} fontWeight={700} textAnchor="middle" fill="#fff">{w.order}</text>
                </g>
              </g>
            </Device>
            <Mark x={phone.x + phone.w / 2} y={TOP - phone.h} r={18} ok={!broken} opacity={ramp(time, t + 2.6 + i * 0.7)} />
          </g>
        )
      })}
    </g>
  )
}

/** A processor. `pins` makes the three look different. */
function Chip({ x, y, pins, opacity = 1, scale = 1 }: { x: number; y: number; pins: number; opacity?: number; scale?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {Array.from({ length: pins }, (_, i) => {
        const at = (i - (pins - 1) / 2) * (28 / pins)
        return <path key={i} d={`M${at}-24V24M-24 ${at}H24`} stroke="#8aa0a4" strokeWidth={4} />
      })}
      <rect x={-17} y={-17} width={34} height={34} rx={5} fill={color.ink} />
      <rect x={-8} y={-8} width={16} height={16} rx={3} fill={['#4b6cb0', '#d9930d', '#2b8a57'][clamp(pins - 2, 0, 2)]} />
    </g>
  )
}

function Chain({ time, w, start, opacity }: { time: number; w: Words; start: number; opacity: number }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      <Node x={150} y={456} width={230} height={84} size={30} text={w.bundle} fill="#2f6f94" ink="#fff" opacity={ramp(time, start + 0.6)} />
      <text x={150} y={528} fontSize={24} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, start + 1)}>{w.once}</text>
      <Arrow from={[274, 456]} to={[346, 456]} opacity={ramp(time, start + 1.4)} />
      <Node x={450} y={456} width={190} height={84} size={30} text={w.store} fill={color.counter} ink="#fff" opacity={ramp(time, start + 1.8)} />
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={ramp(time, start + 3.2 + i * 0.7)}>
          <Arrow from={[554, 456 + (i - 1) * 12]} to={[634, 456 + (i - 1) * 50]} />
          <Node x={770} y={456 + (i - 1) * 50} width={250} height={42} size={25} text={`${w.phone} ${i + 1}`} fill="#e9c48d" stroke="#b98d52" />
        </g>
      ))}
    </g>
  )
}
