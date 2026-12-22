import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { COUNTER_Y, SPOT } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { id: 'no', guest: 'guest', pizza: 'pizza', paid: 'paid', yes: 'yes', no: 'no', ada: 'What did\nAda order?', answer: 'Verdura!', index: 'index', rows: 'Rows read', memory: 'In mind' },
  tr: { id: 'no', guest: 'müşteri', pizza: 'pizza', paid: 'ödendi', yes: 'evet', no: 'hayır', ada: 'Ada ne\nistemişti?', answer: 'Verdura!', index: 'index', rows: 'Okunan satır', memory: 'Akılda' },
} satisfies Record<Lang, Record<string, string>>

const rows = [
  { id: 1, guest: 'Can', pizza: 'Napoli', paid: true },
  { id: 2, guest: 'Mert', pizza: 'Funghi', paid: false },
  { id: 3, guest: 'Ada', pizza: 'Verdura', paid: true },
  { id: 4, guest: 'Ela', pizza: 'Diavola', paid: false },
]
const TARGET = 2

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const inMind = time < at('book')
  const leaving = ease(clamp((time - at('leave') - 1.5) / 3))
  const newCook = time >= at('blank')
  const thoughts = clamp((time - at('open') - 0.6) / 4) * rows.length
  const crowd = show('many', 'cost')

  return (
    <>
      <Room
        time={time}
        back={
          <>
            {!newCook && <Cook x={mix(SPOT.counter, 1040, leaving)} time={time} pose="standing" look={leaving > 0 ? 1 : 0} />}
            {newCook && <Cook x={mix(200, SPOT.counter, inMind ? ramp(time, at('blank'), 1.4) : 1)} time={time} pose="standing" skin="#8a5a3c" scarf="#e0a326" mood={inMind ? -0.6 : 1} look={-0.5} />}
          </>
        }
        front={
          <>
            {[0, 1, 2].map((i) => (
              <Person key={i} x={[52, 128, 204][i]!} y={362 + i * 2} look={[3, 5, 4][i]!} time={time} mood={newCook && inMind ? -0.8 : 0.4} />
            ))}
            {[0, 1, 2, 3].map((i) => (
              <Person key={`c${i}`} x={330 + i * 92} y={366} look={i + 3} time={time} mood={1} opacity={crowd} arms={i % 2 ? 'wave' : 'down'} />
            ))}
            {!inMind && crowd < 0.5 && <Book x={SPOT.counter + 104} />}
          </>
        }
      />
      {inMind && !newCook && leaving < 0.98 && (
        <Thought x={mix(SPOT.counter, 1040, leaving)} count={thoughts} />
      )}
      {newCook && inMind && <Bubble x={SPOT.counter + 6} y={96} text="?" size={40} opacity={ramp(time, at('blank') + 1.6)} />}
      <Bubble x={206} y={196} shift={30} text={w.ada} opacity={show('ask', 'name')} />
      <Bubble x={SPOT.counter + 14} y={102} shift={30} text={w.answer} opacity={ramp(time, at('ask') + 4.4) * show('ask', 'name')} />
      <Plate x={470} y={56} size={36} text="Database" opacity={show('name', 'scan') + show('recap')} />

      <Board>
        {inMind ? (
          <g>
            <RowLabel y={462}>{w.memory}</RowLabel>
            {rows.map((row, i) => (
              <g key={row.id} opacity={clamp(thoughts - i) * (1 - leaving)} transform={`translate(${leaving * 300} 0)`}>
                <rect x={170 + i * 192} y={424} width={178} height={58} rx={29} fill={color.track} />
                <text x={259 + i * 192} y={461} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.ink}>{row.guest}: {row.pizza}</text>
              </g>
            ))}
          </g>
        ) : (
          <Table time={time} w={w} />
        )}
      </Board>
      <CodeCard source={code} title="SQL" opacity={show('code', 'many')} />
      <Cut time={time} at={[at('blank'), at('book')]} />
    </>
  )
}

/** A cloud over the cook with one small order per puff. */
function Thought({ x, count }: { x: number; count: number }) {
  return (
    <g transform={`translate(${x + 128} 92)`}>
      <g fill="#fff">
        <circle cx={-82} cy={40} r={6} />
        <circle cx={-72} cy={26} r={9} />
        <path d="M-58 14Q-74-12-46-26Q-40-58-6-50Q14-70 42-54Q76-58 78-28Q100-10 78 12Q62 34 34 24Q8 40-14 26Q-44 36-58 14Z" />
      </g>
      {rows.map((row, i) => (
        <text key={row.id} x={-26 + (i % 2) * 62} y={-14 + Math.floor(i / 2) * 28} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={clamp(count - i)}>
          {row.guest}
        </text>
      ))}
    </g>
  )
}

function Book({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${COUNTER_Y - 8})`}>
      <path d="M-46 0L-38-34H38L46 0Z" fill={color.sauce} />
      <path d="M-41-3L-34-33Q-16-41 0-33V-1Q-18-9-41-3Z" fill="#fffdf6" />
      <path d="M41-3L34-33Q16-41 0-33V-1Q18-9 41-3Z" fill="#f3ecd8" />
      <path d="M-30-26H-8M-32-18H-8M-34-10H-8M8-26H30M8-18H32M8-10H34" stroke={color.muted} strokeWidth={2} />
    </g>
  )
}

const COLUMNS = [
  { x: 24, width: 62 },
  { x: 86, width: 140 },
  { x: 226, width: 140 },
  { x: 366, width: 124 },
]

function Table({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const written = clamp((time - at('book') - 0.8) / 4.6) * rows.length
  const column = Math.floor((time - at('columns') - 0.8) / 1.2)
  const scanTime = time >= at('scan') ? time - at('scan') - 1 : time - at('ask') - 1.4
  const reading = (time >= at('ask') && time < at('name')) || (time >= at('scan') && time < at('index'))
  const read = clamp(scanTime / 0.8, 0, TARGET + 1)
  const indexed = ramp(time, at('index') + 0.5)
  const jump = ramp(time, at('index') + 2.6, 0.8)
  const found = (reading && read >= TARGET + 1) || (time >= at('index') && jump >= 1 && time < at('code'))
  const heads = [w.id, w.guest, w.pizza, w.paid]
  const sorted = rows.toSorted((a, b) => a.guest.localeCompare(b.guest))

  return (
    <g>
      <rect x={24} y={382} width={466} height={28} rx={5} fill={color.counter} />
      {COLUMNS.map((c, i) => (
        <g key={i}>
          {time >= at('columns') && time < at('ask') && column === i && <rect x={c.x} y={382} width={c.width} height={148} rx={5} fill={color.cheese} opacity={0.55} />}
          <text x={c.x + 12} y={403} fontSize={20} fontWeight={700} fill={column === i && time < at('ask') && time >= at('columns') ? color.ink : '#fff'}>{heads[i]}</text>
        </g>
      ))}
      {rows.map((row, i) => {
        const y = 412 + i * 30
        const here = reading && !found && Math.floor(read) === i
        const hit = found && i === TARGET
        const cells = [String(row.id), row.guest, row.pizza, row.paid ? w.yes : w.no]
        return (
          <g key={row.id} opacity={clamp(written - i)}>
            <rect x={24} y={y} width={466} height={28} rx={5} fill={hit ? color.cheese : here ? '#cfe4de' : i % 2 ? '#fff' : color.track} opacity={time >= at('columns') && time < at('ask') ? 0.35 : 1} />
            {cells.map((cell, j) => (
              <text key={j} x={COLUMNS[j]!.x + 12} y={y + 21} fontSize={20} fontWeight={hit ? 700 : 500} fill={color.ink}>{cell}</text>
            ))}
          </g>
        )
      })}
      {time >= at('scan') && time < at('index') && (
        <g opacity={during(script, time, 'scan', 'index')}>
          <text x={540} y={430} fontSize={24} fontWeight={650} fill={color.ink}>{w.rows}</text>
          <text x={540} y={486} fontSize={46} fontWeight={750} fill={color.sauce}>
            {Math.round(10 ** (clamp((time - at('scan') - 0.8) / 5) * 6)).toLocaleString('en-US')}
          </text>
        </g>
      )}
      {indexed > 0 && (
        <g opacity={indexed}>
          <rect x={650} y={382} width={250} height={28} rx={5} fill={color.sauce} />
          <text x={664} y={403} fontSize={20} fontWeight={700} fill="#fff">{w.index}</text>
          {sorted.map((row, i) => {
            const y = 412 + i * 30
            const hit = row.guest === rows[TARGET]!.guest && jump > 0
            return (
              <g key={row.id}>
                <rect x={650} y={y} width={250} height={28} rx={5} fill={hit ? color.cheese : i % 2 ? '#fff' : color.track} />
                <text x={664} y={y + 21} fontSize={20} fontWeight={hit ? 700 : 500} fill={color.ink}>{row.guest}</text>
                <text x={884} y={y + 21} fontSize={20} fontWeight={600} textAnchor="end" fill={color.inkSoft}>{row.id}</text>
              </g>
            )
          })}
          <Plate x={452} y={396} size={22} text="+1" fill={color.leaf} opacity={ramp(time, at('cost') + 1.6) * during(script, time, 'cost', 'recap')} />
          <Plate x={868} y={396} size={22} text="+1" fill={color.leaf} opacity={ramp(time, at('cost') + 2.6) * during(script, time, 'cost', 'recap')} />
          <Arrow from={[642, 426]} to={[500, 486]} grow={jump} stroke={color.sauce} />
        </g>
      )}
    </g>
  )
}
