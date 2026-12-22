import { clamp, during, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { SaucePot } from '../../../shop/Dishes'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Note, Salad } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Room } from '../../../shop/Room'
import { NamedJar } from '../../../shop/Shelf'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const DISH_X = [372, 478, 572] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const all = time < at('ask')
  const lentil = all ? time >= at('open') + 2.6 : true
  // First everything is made again, one dish after the other. Later only the soup.
  const work = all ? clamp((time - at('redo') - 0.4) / 4.8) * 3 : ramp(time, at('make') + 0.6, 2.6)
  const making = (i: number) => (all ? (work > i && work < i + 1 ? Math.sin((work - i) * Math.PI) : 0) : i === 0 && work > 0 && work < 1 ? Math.sin(work * Math.PI) : 0)
  const busy = work > 0 && work < (all ? 3 : 1)
  const soupDone = all ? work >= 1 : work >= 1
  const tired = show('waste', 'ask')

  return (
    <>
      <Room
        time={time}
        back={<Cook x={640} time={time} pose={busy ? 'making' : 'standing'} look={-1} mood={tired > 0.5 ? -0.8 : 0.9} />}
        front={
          <>
            <Person x={70} y={360} look={OWNER} time={time} mood={0.9} arms={time < at('redo') && lentil ? 'point' : 'down'} />
            {DISH_X.map((x, i) => (
              <g key={x}>
                {making(i) > 0 && <ellipse cx={x} cy={COUNTER_Y - 30} rx={56} ry={44} fill={color.cheese} opacity={making(i) * 0.8} />}
                <g transform={`translate(0 ${-making(i) * Math.abs(Math.sin(time * 9)) * 7})`}>
                  {i === 0 && <SaucePot x={x} y={COUNTER_Y - 4} sour={soupDone ? 1 : 0} />}
                  {i === 1 && <Salad x={x} y={COUNTER_Y - 4} />}
                  {i === 2 && <NamedJar x={x} y={COUNTER_Y - 4} text={w.sauce} tone={color.sauce} width={66} />}
                </g>
              </g>
            ))}
          </>
        }
      />
      <g transform="translate(186 184)">
        <path d="M-46 8L-58 178M46 8L58 178" stroke={color.woodDark} strokeWidth={9} strokeLinecap="round" />
        <rect x={-68} y={0} width={136} height={122} rx={7} fill={color.wood} />
        <rect x={-60} y={8} width={120} height={106} rx={4} fill={color.ink} />
        <text y={42} fontSize={fitSize(w.today, 23, 108)} fontWeight={650} textAnchor="middle" fill="#fff">{w.today}</text>
        <text y={84} fontSize={fitSize(lentil ? w.lentil : w.tomato, 28, 108)} fontWeight={750} textAnchor="middle" fill={color.cheese}>{lentil ? w.lentil : w.tomato}</text>
      </g>
      <Plate x={812} y={44} size={32} text="Memoization" opacity={show('name', 'memo') + show('recap')} />
      <Plate x={812} y={44} size={34} text="memo" opacity={show('memo', 'twins')} />

      <Board>
        <g opacity={time < at('twins') ? 1 : show('recap')}>
          {all ? <Everything time={time} w={w} work={work} /> : <Asked time={time} w={w} work={work} />}
        </g>
        <Twins time={time} w={w} opacity={show('twins', 'cost')} />
        <g opacity={show('cost', 'compiler')}>
          {[[w.tiny, 60, 150], [w.big, 640, 150]].map(([text, job, compare], i) => (
            <g key={i}>
              <RowLabel y={431 + i * 66}>{text}</RowLabel>
              <Track x={230} y={398 + i * 66} width={640} height={22} />
              <Track x={230} y={424 + i * 66} width={640} height={22} />
              <rect x={230} y={398 + i * 66} width={Number(job) * ramp(time, at('cost') + 0.8 + i * 1.6, 1)} height={22} rx={5} fill="#d9930d" />
              <rect x={230} y={424 + i * 66} width={Number(compare) * ramp(time, at('cost') + 1.4 + i * 1.6, 0.8)} height={22} rx={5} fill={color.counter} />
              <text x={i ? 392 : 302} y={416 + i * 66} fontSize={20} fontWeight={700} fill={i ? '#fff' : color.inkSoft}>{w.again}</text>
              <text x={392} y={442 + i * 66} fontSize={20} fontWeight={700} fill={color.inkSoft}>{w.same}</text>
              <Mark x={912} y={422 + i * 66} ok={i === 1} opacity={ramp(time, at('cost') + 2.2 + i * 1.6)} />
            </g>
          ))}
        </g>
        <g opacity={show('compiler', 'recap')}>
          <Node x={200} y={454} width={250} height={66} size={28} text="Component" fill={color.track} />
          <text x={358} y={466} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
          <Node x={530} y={454} width={280} height={66} size={28} text="React Compiler" fill={color.counter} ink="#fff" />
          <text x={704} y={466} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>=</text>
          <Node x={822} y={454} width={180} height={66} size={30} text="memo" fill={color.leaf} ink="#fff" opacity={ramp(time, at('compiler') + 2)} />
        </g>
      </Board>
      <Cut time={time} at={[at('ask')]} />
    </>
  )
}

type Words = (typeof words)['en']
const columnX = (i: number) => 320 + i * 230

function Titles({ w }: { w: Words }) {
  return <>{[w.soup, w.salad, w.sauce].map((name, i) => <text key={i} x={columnX(i)} y={412} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>)}</>
}

/** Every dish is made, needed or not. */
function Everything({ time, w, work }: { time: number; w: Words; work: number }) {
  const waste = ramp(time, at('waste') + 1)
  return (
    <g>
      <Titles w={w} />
      <RowLabel y={476}>{w.work}</RowLabel>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Tally x={columnX(i) - 32} y={434} total={1} done={work - i} size={64} fill={i && waste > 0.5 ? '#f0b3a9' : '#d9930d'} />
          <Mark x={columnX(i) + 32} y={436} ok={i === 0} opacity={waste} />
        </g>
      ))}
    </g>
  )
}

/** First the question, then only the work that is needed. */
function Asked({ time, w, work }: { time: number; w: Words; work: number }) {
  return (
    <g>
      <Titles w={w} />
      <RowLabel y={455}>{w.same}</RowLabel>
      {[0, 1, 2].map((i) => {
        const kept = i > 0
        return (
          <g key={i}>
            <Mark x={columnX(i)} y={446} r={19} ok={kept} opacity={ramp(time, at('ask') + 1.6 + i * 0.7)} />
            <Node x={columnX(i)} y={500} width={170} height={48} size={25} text={kept || work >= 1 ? w.ready : w.again} fill={kept || work >= 1 ? color.leaf : '#d9930d'} ink="#fff" opacity={ramp(time, at(kept ? 'keep' : 'make') + 0.8 + (kept ? i * 0.4 : 0))} />
          </g>
        )
      })}
    </g>
  )
}

/** The same words on two pieces of paper. */
function Twins({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  return (
    <g opacity={opacity}>
      {[0, 1].map((i) => <Note key={i} x={330 + i * 300} y={390} width={170} height={132} tone={i ? color.leaf : '#4b6cb0'} lines={w.list} size={28} opacity={ramp(time, at('twins') + 0.6 + i * 1.6)} />)}
      <text x={480} y={474} fontSize={56} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('twins') + 4)}>≠</text>
    </g>
  )
}
