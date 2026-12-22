import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Note, Pegs } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
/** One run of the recipe, in seconds. */
const RUN = 1.6
const PEG = { x: 388, y: 24, step: 150 }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const walled = time >= at('hang')
  const counting = !walled || time < at('order')

  // The recipe runs once in `count`, three times in `stuck` and three times in `use`.
  const from = walled ? at('use') + 0.4 : time >= at('stuck') ? at('stuck') + 0.1 : at('count') + 2.6
  const most = walled || time >= at('stuck') ? (walled ? 3 : 2) : 1
  const passed = clamp((time - from) / RUN, 0, most)
  const runs = Math.floor(passed)
  const step = passed > 0 && passed < most ? (passed % 1) * 4 : -1
  const before = walled || time < at('stuck') ? 0 : 1
  const pizzas = before + runs
  const count = walled ? Math.min(3, runs + (step >= 2 ? 1 : 0)) : pizzas > 0 || step >= 2 ? (step >= 0 && step < 2 ? 0 : 1) : 0
  const off = walled && step >= 0 && step < 3 && time < at('order') ? 1 : 0
  const lift = off ? Math.min(1, step * 2, (3 - step) * 2) : 0

  const skip = show('skip', 'name')
  const mixed = ramp(time, at('skip') + 1.8) * skip
  const sauced = time >= at('order') + 1
  const alone = show('own', 'recap')

  return (
    <>
      <Room
        time={time}
        back={
          <>
            <Pegs x={PEG.x} y={PEG.y} count={2} step={PEG.step} opacity={ramp(time, at('hang') + 0.4)} />
            <Note x={mix(PEG.x, 560, lift)} y={mix(36, 92, lift)} width={84} height={70} tone={color.counter} size={34} lines={[`${walled ? count : 0}`]} opacity={ramp(time, at('hang') + 1.8) * (1 - skip * 0.55)} />
            <Note x={mix(PEG.x + PEG.step, 480, mixed)} y={mix(36, 110, mixed)} width={112} height={70} tone={color.sauce} size={25} lines={[w.sauce]} opacity={sauced ? ramp(time, at('order') + 1) : 0} />
            <Mark x={PEG.x} y={74} r={24} ok={false} opacity={ramp(time, at('skip') + 0.8) * skip} />
            <Cook x={622} time={time} pose={step >= 1 && step < 2 ? 'making' : lift > 0.3 || mixed > 0.3 ? 'holding' : 'standing'} look={-1}
              mood={skip > 0.5 || (!walled && time >= at('stuck')) ? -0.6 : 0.8} />
          </>
        }
        front={
          <>
            <Person x={92} y={360} look={4} time={time} mood={walled && !skip ? 0.8 : 0} />
            {[0, 1, 2].map((i) => {
              const made = counting ? clamp(i < before ? 1 : (passed - (i - before)) * 4 - 1) : 1
              return made > 0 && <Pizza key={i} x={392 + i * 80} y={COUNTER_Y - 12} size={36} order={i} made={made} baked={i < pizzas ? 0.8 : 0.3} />
            })}
          </>
        }
      />
      <Bubble x={98} y={178} shift={34} text={w.how} opacity={show('count', 'stuck')} />
      <Bubble x={622} y={86} shift={-24} text={w.what} opacity={mixed} />
      <Plate x={812} y={44} size={34} text="Hooks" opacity={show('name', 'state') + show('recap')} />
      <Plate x={812} y={44} size={34} text="useState" opacity={show('state', 'rule')} />

      <Board>
        <g opacity={time < at('order') ? 1 : 0}>
          <Recipe lines={walled ? [w.take, w.bake, w.add, w.put] : [w.zero, w.bake, w.add]} step={step} opacity={walled ? ramp(time, at('hang') + 3) : ramp(time, at('open') + 0.8)} />
          <g opacity={walled ? ramp(time, at('hang') + 3) : ramp(time, at('count'))}>
            <RowLabel x={560} y={428}>{w.made}</RowLabel>
            <Tally x={700} y={404} total={3} done={pizzas} size={36} gap={10} fill="#d9930d" />
            <RowLabel x={560} y={496}>{w.count}</RowLabel>
            <Node x={739} y={486} width={86} height={58} size={38} text={`${count}`} fill={color.counter} ink="#fff" />
            <Mark x={816} y={486} r={20} ok={walled} opacity={walled ? ramp(time, at('use') + 5.2) : ramp(time, at('stuck') + 2.2)} />
          </g>
        </g>
        <g opacity={show('order', 'state') + show('rule', 'own')}>
          {[[w.first, w.count, '3', color.counter], [w.second, '', w.sauce, color.sauce]].map(([place, , value, fill], i) => (
            <g key={i} opacity={ramp(time, at('order') + 0.4 + i * 0.8)}>
              <circle cx={150} cy={422 + i * 66} r={26} fill={color.ink} />
              <text x={150} y={430 + i * 66} fontSize={fitSize(place!, 23, 46)} fontWeight={750} textAnchor="middle" fill="#fff">{place}</text>
              <Arrow from={[194, 422 + i * 66]} to={[254, 422 + i * 66]} />
              <Node x={370} y={422 + i * 66} width={200} height={50} size={27} text={mixed > 0.5 && i === 0 ? w.sauce : mixed > 0.5 ? '?' : value!} fill={mixed > 0.5 ? '#fbe3df' : fill} ink={mixed > 0.5 ? color.sauce : '#fff'} stroke={mixed > 0.5 ? color.sauce : 'none'} />
              <Mark x={510} y={422 + i * 66} r={20} ok={mixed < 0.5} opacity={mixed > 0 ? mixed : show('rule', 'own')} />
            </g>
          ))}
          <g opacity={show('rule', 'own')}>
            {[0, 1].map((run) => (
              <g key={run} opacity={ramp(time, at('rule') + 1.6 + run * 1.2)}>
                {[color.counter, color.sauce].map((fill, i) => (
                  <g key={i} transform={`translate(${640 + run * 170} ${398 + i * 66})`}>
                    <rect width={110} height={48} rx={7} fill={fill} />
                    <text x={55} y={34} fontSize={26} fontWeight={750} textAnchor="middle" fill="#fff">{i ? w.second : w.first}</text>
                  </g>
                ))}
              </g>
            ))}
          </g>
        </g>
        <Again time={time} w={w} opacity={show('state', 'rule')} />
        <g opacity={alone}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${170 + i * 310} 0)`} opacity={ramp(time, at('own') + 0.6 + i * 0.9)}>
              <rect x={-124} y={386} width={248} height={140} rx={10} fill={color.track} />
              <text y={418} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>Component {i + 1}</text>
              <Pegs x={-52} y={440} count={2} step={104} />
              <Node x={-52} y={492} width={70} height={46} size={28} text={`${[3, 8, 0][i]}`} fill={color.counter} ink="#fff" />
              <Node x={52} y={492} width={70} height={46} size={28} text={`${[1, 5, 2][i]}`} fill={color.sauce} ink="#fff" />
            </g>
          ))}
        </g>
        <g opacity={show('recap')}>
          <Node x={250} y={454} width={250} height={66} size={29} text="Component" fill={color.track} />
          <Arrow from={[396, 440]} to={[554, 440]} />
          <Arrow from={[554, 470]} to={[396, 470]} />
          <Node x={690} y={454} width={230} height={66} size={29} text="Hooks" fill={color.counter} ink="#fff" />
        </g>
      </Board>
      <Cut time={time} at={[at('hang')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** The recipe, line by line. The line of this moment is yellow. */
function Recipe({ lines, step, opacity }: { lines: string[]; step: number; opacity: number }) {
  const now = step < 0 ? -1 : Math.min(lines.length - 1, Math.floor(step))
  const height = 132 / lines.length
  return (
    <g opacity={opacity}>
      <rect x={60} y={384} width={420} height={146} rx={8} fill="#fffdf6" stroke="#e6d9bb" strokeWidth={2} />
      {lines.map((line, i) => (
        <g key={line} transform={`translate(0 ${391 + i * height})`}>
          {i === now && <rect x={67} width={406} height={height} rx={6} fill={color.cheese} />}
          <text x={84} y={height / 2 + 8} fontSize={23} fontWeight={750} fill={color.inkSoft}>{i + 1}</text>
          <text x={118} y={height / 2 + 8} fontSize={fitSize(line, 24, 340)} fontWeight={650} fill={color.ink}>{line}</text>
        </g>
      ))}
    </g>
  )
}

/** The value changes, and the component runs once more. */
function Again({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const turn = Math.max(0, time - at('state') - 1.4) / 2.2
  const value = 3 + Math.min(3, Math.floor(turn + 0.5))
  const lit = turn > 0 && turn % 1 > 0.5
  return (
    <g opacity={opacity}>
      <text x={250} y={416} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.count}</text>
      <Node x={250} y={466} width={130} height={66} size={40} text={`${value}`} fill={color.counter} ink="#fff" />
      <Arrow from={[330, 456]} to={[566, 456]} opacity={0.3 + (lit ? 0.7 : 0)} />
      <Arrow from={[566, 482]} to={[330, 482]} opacity={0.3 + (lit ? 0 : 0.7)} />
      <Node x={710} y={466} width={270} height={66} size={30} text="Component" fill={lit ? color.cheese : color.track} />
    </g>
  )
}
