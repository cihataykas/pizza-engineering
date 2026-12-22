import { fill } from '../../../engine/language'
import { activeAt, clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { Smoke } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Flame } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { Buzzer, DiningWall, GuestTable, JobNote, JobSign, KitchenPass, LongShelf, walk, type BuzzerState, type JobKind } from '../../../shop/NodeParts'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const FIRST = 190
const SECOND = 474
const PASS = 628
/** In the third part the same small evening runs again and again, in seconds. */
const EVENING = 7
const states: BuzzerState[] = ['pending', 'fulfilled', 'rejected']

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const notes = time < at('buzzer')
  const looping = time >= at('list')
  const lap = time - activeAt(script.cues, time).start
  const calling = time >= at('callback') && time < at('promise')

  const lights = time - at('lights')
  const state: BuzzerState = looping
    ? lap > 0.9 && lap < 4.6 ? 'pending' : 'fulfilled'
    : lights > 1.7 && lights < 3.5 ? 'fulfilled' : lights > 4.2 ? 'rejected' : 'pending'
  const given = looping ? 1 : ramp(time, at('buzzer') + 1.6, 1)

  const move = notes
    ? walk([[0, FIRST], [0.6, FIRST], [2.4, PASS], [4.4, PASS], [6, FIRST + 80], [99, FIRST + 80]], time, 1)
    : looping
      ? walk([[0, PASS], [1.2, PASS], [2, SECOND], [4.6, SECOND], [5.3, PASS], [EVENING, PASS]], lap, 1)
      : { x: PASS, walking: false, facing: 1 }
  const serving = looping && !move.walking && Math.abs(move.x - SECOND) < 2
  const plate = looping ? (state === 'fulfilled' && lap > 4.6 ? 1 : 0) : state === 'pending' ? 0 : 1
  const burnt = state === 'rejected'

  return (
    <>
      <DiningWall pictures={[96]} />
      <KitchenPass x={752} width={180}>
        <Cook x={842} time={time} pose={plate ? 'standing' : 'making'} mood={burnt ? -0.7 : 0.7} />
        {burnt && <Smoke time={time} amount={0.7} x={892} y={236} />}
      </KitchenPass>
      <LongShelf x={690} y={262} width={262} />
      {!notes && plate > 0 && <Pizza x={888} y={251} size={40} order={0} baked={burnt ? 1.9 : 0.9} />}

      <GuestTable x={96} n={1} look={3} time={time} mood={notes && time > at('burnt') ? -0.4 : 0.5} />
      {!notes && (
        <GuestTable x={380} n={2} look={5} time={time} mood={0.8}>
          {looping && <Pizza x={0} y={-6} size={32} order={2} baked={0.9} />}
        </GuestTable>
      )}

      {notes && <Tower time={time} />}
      {calling && (
        <Note x={612} y={36} width={176} height={104} tone="#4b6cb0" size={27} lines={[w.ready, w.call]} opacity={show('callback', 'promise')} />
      )}

      <Person x={move.x} y={364} look={WAITER} time={time} walking={move.walking} facing={move.facing} mood={notes ? (time > at('burnt') ? -0.7 : 0.4) : burnt ? -0.4 : 0.8}
        arms={serving || (!notes && !calling && given > 0.5) || (notes && time < 2.8) ? 'hold' : 'down'} />
      {notes && time < 2.8 && <JobNote x={move.x} y={322} kind="call" size={0.9} />}
      {!notes && !calling && given > 0.02 && !serving && <Buzzer x={mix(740, move.x, given)} y={mix(230, 298, given)} state={state} time={time} size={0.68} opacity={ramp(given, 0, 0.2)} />}
      {serving && <JobNote x={move.x} y={322} kind="order" table={2} size={0.86} />}

      <Plate x={400} y={44} size={32} text="Callback" opacity={show('callback', 'promise')} />
      <Plate x={400} y={44} size={32} text="Promise" opacity={show('promise', 'await') + show('once', 'recap')} />
      <Plate x={400} y={44} size={32} text="async / await" opacity={show('await', 'once')} />
      <Plate x={440} y={44} size={28} text="Callback, Promise, await" opacity={show('recap')} />

      <Board>
        <g opacity={notes ? 1 : 0}><Chain time={time} w={w} /></g>
        <g opacity={show('buzzer', 'list') + show('promise', 'await')}>
          {states.map((which, i) => {
            const named = time >= at('promise')
            const born = named ? at('promise') + [1.4, 2.8, 3.8][i]! : i ? at('lights') + [0, 1.7, 4.2][i]! : at('buzzer') + 2
            const x = [150, 480, 790][i]!
            const text = named ? which : [w.waits, w.done, w.bad][i]!
            return (
              <g key={which} opacity={ramp(time, born, 0.4)}>
                <Buzzer x={x - 40} y={456} state={which} time={time} size={1.05} />
                <text x={x + 20} y={465} fontSize={fitSize(text, 28, 150)} fontWeight={700} fill={color.ink}>{text}</text>
                {i === 1 && <Arrow from={[330, 455]} to={[376, 455]} />}
                {i === 2 && <text x={682} y={464} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>/</text>}
              </g>
            )
          })}
        </g>
        <List time={time} w={w} lap={lap} opacity={show('list', 'callback') + show('await', 'once')} />
        <g opacity={show('callback', 'promise')}>
          <Node x={180} y={456} width={230} height={74} size={29} text={w.fn} fill="#4b6cb0" ink="#fff" opacity={ramp(time, at('callback') + 0.5)} />
          <Arrow from={[310, 440]} to={[620, 440]} opacity={ramp(time, at('callback') + 2)} />
          <Node x={760} y={456} width={240} height={74} size={29} text={w.kitchen} fill={color.track} opacity={ramp(time, at('callback') + 2)} />
          <Arrow from={[620, 474]} to={[310, 474]} stroke={color.leaf} opacity={ramp(time, at('callback') + 4.2)} />
          <text x={465} y={508} fontSize={fitSize(w.later, 25, 290)} fontWeight={700} textAnchor="middle" fill={color.leaf} opacity={ramp(time, at('callback') + 4.2)}>{w.later}</text>
        </g>
        <g opacity={show('once', 'recap')}>
          {[w.buzzer, 'Promise'].map((name, row) => (
            <g key={row}>
              <RowLabel y={row ? 506 : 446}>{name}</RowLabel>
              {[0, 1, 2, 3].map((i) => {
                const which = row ? 1 : [1, 2, 1, 2][i]!
                return <Buzzer key={i} x={250 + i * 180} y={row ? 498 : 438} state={states[which]!} time={0} size={0.6} opacity={ramp(time, at('once') + 0.5 + i * 0.7 + row * 2.2, 0.4)} />
              })}
              {row === 1 && [0, 1, 2].map((i) => <path key={i} d={`M${284 + i * 180} 498H${396 + i * 180}`} stroke={color.leaf} strokeWidth={6} strokeLinecap="round" opacity={ramp(time, at('once') + 3.2 + i * 0.7, 0.4)} />)}
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => <text key={i} x={250 + i * 180} y={402} fontSize={fitSize(fill(w.evening, { n: i + 1 }), 22, 160)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('once') + 0.5 + i * 0.7, 0.4)}>{fill(w.evening, { n: i + 1 })}</text>)}
        </g>
        <g opacity={show('recap')}>
          {['Callback', 'Promise', 'await'].map((name, i) => (
            <g key={name} opacity={ramp(time, at('recap') + 0.4 + i * 1.1)}>
              <rect x={40 + i * 306} y={388} width={268} height={134} rx={12} fill={color.track} />
              <text x={174 + i * 306} y={426} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>
              {i === 0 && <JobNote x={174} y={512} kind="call" size={1.15} />}
              {i === 1 && <Buzzer x={480} y={476} state={state} time={time} size={0.8} />}
              {i === 2 && [0, 1, 2].map((line) => <rect key={line} x={720} y={442 + line * 23} width={line === 1 ? 132 : 100} height={15} rx={5} fill={line === 1 ? '#d9930d' : color.muted} />)}
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('buzzer')]} />
    </>
  )
}

type Words = (typeof words)['en']
const steps: JobKind[] = ['pizza', 'coffee', 'bill']
const born = [4 - 1.4, at('nested') + 1.6, at('nested') + 3.6]

/** Notes on the wall, each pinned to the corner of the one before. */
function Tower({ time }: { time: number }) {
  return (
    <g>
      {steps.map((kind, i) => {
        const x = 452 + i * 84
        const y = 24 + i * 76
        const bad = ramp(time, at('burnt') + 0.8 + i * 0.9)
        return (
          <g key={kind} opacity={ramp(time, born[i]!)}>
            <Note x={x} y={y} width={132} height={84} tone={['#4b6cb0', '#8a5a36', color.leaf][i]}>
              <g transform="translate(-38 48) scale(1.25)"><JobSign kind={kind} /></g>
              <path d="M-10 48H12M4 40L12 48L4 56" stroke={color.inkSoft} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <g transform="translate(38 48) scale(1.15)"><JobSign kind="call" /></g>
            </Note>
            <circle cx={x} cy={y + 5} r={6} fill={color.sauce} stroke="#fff" strokeWidth={2} />
            {bad > 0 && (
              <g opacity={bad}>
                <Note x={x - 104} y={y + 8} width={78} height={64} tone={color.sauce} turn={-4}>
                  <Flame x={-14} y={56} size={0.82} time={time} />
                  <text x={16} y={48} fontSize={32} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text>
                </Note>
                <circle cx={x - 68} cy={y + 14} r={5} fill={color.ink} />
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The same notes as boxes inside boxes. */
function Chain({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {steps.map((kind, i) => {
        const inset = i * 200
        const bad = ramp(time, at('burnt') + 0.8 + i * 0.9)
        return (
          <g key={kind} opacity={ramp(time, i ? born[i]! : 0.6)}>
            <rect x={36 + inset} y={384 + i * 12} width={888 - inset - i * 14} height={146 - i * 24} rx={10} fill={['#e4eaf6', '#f1e6dc', '#e2f3e8'][i]} stroke={['#4b6cb0', '#8a5a36', color.leaf][i]} strokeWidth={3} />
            <g transform={`translate(${78 + inset} 450) scale(1.4)`}><JobSign kind={kind} /></g>
            <text x={112 + inset} y={i < 2 ? 450 : 459} fontSize={fitSize(w.ready, 23, 112)} fontWeight={650} fill={color.ink}>{w.ready}</text>
            <text x={112 + inset} y={i < 2 ? 480 : 489} fontSize={fitSize(w.call, 23, 190)} fontWeight={750} fill={color.inkSoft} opacity={i < 2 ? 1 - ramp(time, born[i + 1]! - 0.6, 0.5) : 1}>{w.call}</text>
            {i < 2 && <text x={112 + inset} y={480} fontSize={fitSize(w.then, 23, 100)} fontWeight={750} fill={color.inkSoft} opacity={ramp(time, born[i + 1]!)}>{w.then} →</text>}
            <Mark x={78 + inset + (i === 2 ? 270 : 0)} y={i < 2 ? 502 : 456} r={i < 2 ? 14 : 18} ok={false} opacity={bad} />
          </g>
        )
      })}
    </g>
  )
}

/** One list from top to bottom. The list stops, the waiter does not. */
function List({ time, w, lap, opacity }: { time: number; w: Words; lap: number; opacity: number }) {
  if (opacity <= 0) return null
  const named = time >= at('await')
  const lines = [w.order, w.wait, w.serve, w.bill]
  const now = lap < 0.9 ? 0 : lap < 4.6 ? 1 : lap < 6 ? 2 : 3
  const x = (s: number) => 590 + (s / EVENING) * 320
  return (
    <g opacity={opacity}>
      <rect x={36} y={382} width={400} height={150} rx={8} fill="#fffdf6" stroke="#e6d9bb" strokeWidth={2} />
      {lines.map((line, i) => (
        <g key={i} transform={`translate(0 ${387 + i * 35})`}>
          {i === now && <rect x={42} width={388} height={35} rx={6} fill={color.cheese} />}
          <text x={56} y={25} fontSize={23} fontWeight={750} fill={color.inkSoft}>{i + 1}</text>
          {named && i === 1 && <Node x={134} y={17.5} width={92} height={30} size={22} text="await" fill={color.ink} ink="#fff" />}
          <text x={named && i === 1 ? 190 : 88} y={25} fontSize={fitSize(line, 23, named && i === 1 ? 234 : 330)} fontWeight={650} fill={color.ink}>{line}</text>
        </g>
      ))}
      {[named ? w.fn : w.list, named ? w.thread : w.waiter].map((name, i) => (
        <g key={i}>
          <text x={464} y={434 + i * 62} fontSize={fitSize(name, 24, 120)} fontWeight={650} fill={color.ink}>{name}</text>
          <Track x={590} y={404 + i * 62} width={320} height={46} />
        </g>
      ))}
      <rect x={590} y={404} width={x(Math.min(lap, 0.9)) - 590} height={46} rx={6} fill={color.counter} />
      {lap > 0.9 && <rect x={x(0.9)} y={405.5} width={x(Math.min(lap, 4.6)) - x(0.9)} height={43} rx={6} fill="#fff" stroke={color.muted} strokeWidth={2.5} strokeDasharray="6 5" />}
      {lap > 3 && <text x={x(0.9) + 12} y={435} fontSize={fitSize(w.pauses, 23, 140)} fontWeight={650} fill={color.inkSoft}>{w.pauses}</text>}
      {lap > 4.6 && <rect x={x(4.6)} y={404} width={x(lap) - x(4.6)} height={46} rx={6} fill={color.counter} />}
      <rect x={590} y={466} width={x(clamp(lap, 0, EVENING)) - 590} height={46} rx={6} fill={color.leaf} />
      {lap > 3.9 && <text x={604} y={497} fontSize={fitSize(w.on, 23, 156)} fontWeight={700} fill="#fff">{w.on}</text>}
    </g>
  )
}
