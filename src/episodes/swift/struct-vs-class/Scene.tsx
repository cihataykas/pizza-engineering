import { during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { GuestHead } from '../../../shop/Lessons'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Lamp } from '../../../shop/Kitchen'
import { Table } from '../../../shop/Library'
import { Chalkboard } from '../../../shop/Machine'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import { Door, MenuSheet, PageStack, Strike } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const LIST = ['Napoli', 'Funghi', 'Oliva'] as const
const TONES = [color.sauce, '#4b6cb0', '#8a5aa8']

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const wall = time < at('copies')
  const paper = time >= at('copies') && time < at('name')
  const real = time >= at('name')
  const cow = time >= at('cow') && time < at('recap')

  const crossed = ramp(time, at('change') + 2.4, 0.9)
  const upset = wall && time >= at('gone') + 0.6
  const own = ramp(time, at('own') + 1, 0.8)
  const friend = time >= at('again') && paper
  const copy = ramp(time, at('again') + 1.6, 1.2)
  const later = ramp(time, at('again') + 4.2, 0.6)
  const door = time >= at('shared')
  const closed = time >= at('shared') + 2.4
  const write = ramp(time, at('cow') + 3.6, 0.8)

  return (
    <>
      <PlainWall tint={wall ? undefined : paper ? '#e7f3d4' : '#fdeccd'} />
      {wall && (
        <g>
          <Chalkboard x={352} y={42} width={210} height={190}>
            <text x={105} y={38} fontSize={fitSize(w.menu, 29, 180)} fontWeight={750} textAnchor="middle" fill={color.cheese}>{w.menu}</text>
            {LIST.map((name, i) => (
              <g key={name} transform={`translate(105 ${76 + i * 43})`}>
                <text y={9} fontSize={29} fontWeight={650} textAnchor="middle" fill="#fff" opacity={i === 2 ? 1 - crossed * 0.55 : 1}>{name}</text>
                {i === 2 && <Strike width={150} amount={crossed} />}
              </g>
            ))}
          </Chalkboard>
          <Person x={mix(170, 296, ramp(time, at('change') + 0.4, 1.4))} y={362} look={0} time={time} mood={time >= at('change') + 0.6 ? 0.8 : 0.3} walking={time > at('change') + 0.4 && time < at('change') + 1.8} arms={time >= at('change') + 2 && time < at('gone') ? 'wave' : 'down'} />
          <Person x={664} y={362} look={3} time={time} mood={upset ? -0.8 : 0.6} facing={-1} />
          <Person x={836} y={362} look={4} time={time} mood={upset ? -0.8 : 0.6} facing={-1} />
          <Bubble x={296} y={172} shift={-68} text={w.no} opacity={show('change', 'gone') * ramp(time, at('change') + 1.8)} />
          <Bubble x={670} y={174} shift={50} text={w.where} opacity={show('gone', 'copies') * ramp(time, at('gone') + 0.6)} />
        </g>
      )}
      {paper && (
        <g>
          <Lamp x={340} y={58} />
          <Lamp x={620} y={58} />
          {[0, 1, 2].map((i) => {
            const x = 200 + i * 280
            const given = ramp(time, at('copies') + 0.8 + i * 0.8, 0.6)
            const swapped = i === 2 && friend && copy >= 1
            return (
              <g key={i}>
                <Person x={x} y={362} look={[0, 3, 4][i]!} time={time} mood={given > 0.5 ? 0.9 : 0} arms={given > 0.3 ? 'hold' : 'down'} facing={i === 2 ? -1 : 1} />
                <MenuSheet x={x} y={mix(180, 262, given)} lines={LIST} width={108} size={20} tone={TONES[i]} opacity={given} crossed={i === 0 ? [0, 0, own] : swapped ? [later, 0, 1] : i === 1 ? [0, 0, 0] : []} />
              </g>
            )
          })}
          {friend && copy > 0 && copy < 1 && <MenuSheet x={mix(200, 760, copy)} y={262 - Math.sin(copy * Math.PI) * 170} lines={LIST} crossed={[0, 0, 1]} width={108} size={20} tone={TONES[0]} />}
          <Bubble x={756} y={172} shift={40} text={w.same} opacity={show('again', 'name') * (1 - ramp(time, at('again') + 3, 0.4))} />
        </g>
      )}
      {real && !cow && (
        <g>
          <Person x={96} y={362} look={0} time={time} mood={0.8} arms="hold" />
          <MenuSheet x={96} y={262} lines={LIST} crossed={[0, 0, 1]} width={108} size={20} tone={TONES[0]} />
          <Person x={262} y={362} look={3} time={time} mood={0.8} arms="hold" facing={-1} />
          <MenuSheet x={262} y={262} lines={LIST} width={108} size={20} tone={TONES[1]} />
          {door
            ? <Door x={620} sign={closed ? w.closed : w.open} signTone={closed ? color.sauce : color.leaf} />
            : (
              <Chalkboard x={540} y={102} width={160} height={150}>
                {LIST.map((name, i) => <text key={name} x={80} y={44 + i * 42} fontSize={28} fontWeight={650} textAnchor="middle" fill="#fff">{name}</text>)}
              </Chalkboard>
            )}
          <Person x={472} y={362} look={4} time={time} mood={closed ? 0 : 0.6} arms={show('shared', 'cow') > 0.5 ? 'point' : 'down'} />
          <Person x={770} y={362} look={5} time={time} mood={closed ? 0 : 0.6} facing={-1} arms={show('shared', 'cow') > 0.5 ? 'point' : 'down'} />
          <Person x={890} y={362} look={6} time={time} mood={closed ? 0 : 0.6} facing={-1} />
          <rect x={18} y={90} width={330} height={272} rx={12} fill="none" stroke={color.sauce} strokeWidth={5} opacity={show('prefer', 'shared')} />
          <rect x={402} y={90} width={540} height={272} rx={12} fill="none" stroke={color.counter} strokeWidth={5} opacity={show('shared', 'cow')} />
          <Plate x={180} y={48} size={33} text="Struct" fill={color.sauce} />
          <Plate x={620} y={48} size={33} text="Class" fill={color.counter} opacity={ramp(time, at('name') + 2.8)} />
        </g>
      )}
      {cow && (
        <g>
          <Person x={190} y={360} look={0} time={time} mood={0.6} arms="point" />
          <Person x={770} y={360} look={3} time={time} mood={0.6} facing={-1} arms="point" />
          <Table x={284} width={392} />
          <PageStack x={mix(480, 390, write)} y={256} tone={color.sauce} width={118} />
          {write > 0 && <PageStack x={mix(480, 580, write)} y={256} tone="#4b6cb0" fresh={ramp(time, at('cow') + 4.4, 0.3)} width={118} opacity={write} />}
          <Plate x={480} y={62} size={34} text="Copy on write" opacity={ramp(time, at('cow') + 3.8)} />
          <Node x={480} y={132} width={230} height={46} size={26} text={write > 0.5 ? w.real : w.shared} fill={write > 0.5 ? color.sauce : color.leaf} ink="#fff" opacity={ramp(time, at('cow') + 1.6)} />
        </g>
      )}

      <Board>
        <g opacity={wall ? 1 : 0}>
          {[0, 3, 4].map((look, i) => (
            <g key={look} opacity={ramp(time, at('open') + 0.5 + i * 0.7)}>
              <GuestHead x={150} y={398 + i * 56} look={look} r={24} />
              <Arrow from={[190, 398 + i * 56]} to={[424, 434 + i * 20]} stroke={TONES[i]} />
              <Mark x={92} y={398 + i * 56} r={17} ok={false} opacity={i > 0 && upset ? ramp(time, at('gone') + 0.8) : 0} />
            </g>
          ))}
          <MenuSheet x={510} y={388} lines={LIST} width={150} size={29} tone={color.counter} crossed={[0, 0, crossed]} />
          <Node x={756} y={454} width={220} height={62} size={30} text={`1 × ${w.menu}`} fill={color.counter} ink="#fff" />
        </g>
        <g opacity={paper ? 1 : 0}>
          {[0, 3, 4].map((look, i) => (
            <g key={look} opacity={ramp(time, at('copies') + 0.8 + i * 0.8)}>
              <GuestHead x={96 + i * 216} y={454} look={look} r={26} />
              <Arrow from={[130 + i * 216, 454]} to={[158 + i * 216, 454]} />
              <MenuSheet x={222 + i * 216} y={394} lines={LIST} width={104} size={26} tone={TONES[i]} crossed={i === 0 ? [0, 0, own] : i === 2 && friend ? [later, 0, copy >= 1 ? 1 : 0] : []} />
            </g>
          ))}
          <Node x={840} y={454} width={196} height={62} size={29} text={`3 × ${w.menu}`} fill={color.counter} ink="#fff" opacity={ramp(time, at('copies') + 3)} />
        </g>
        <Both time={time} w={w} opacity={during(script, time, 'name', 'cow') + show('recap')} />
        <g opacity={show('cow', 'recap')}>
          {[0, 1].map((i) => (
            <Node key={i} x={110} y={420 + i * 70} width={150} height={52} size={27} text={i ? w.mine : w.yours} fill={i ? '#4b6cb0' : color.sauce} ink="#fff" />
          ))}
          <Arrow from={[194, 420]} to={[300, mix(446, 420, write)]} />
          <Arrow from={[194, 490]} to={[300, mix(464, 490, write)]} />
          <Cells y={mix(455, 420, write)} />
          {write > 0 && <Cells y={mix(455, 490, write)} opacity={write} changed />}
          <Node x={810} y={455} width={230} height={56} size={26} text={write > 0 ? w.write : w.array} fill={write > 0 ? color.cheese : color.track} />
        </g>
      </Board>
      <Cut time={time} at={[at('copies'), at('name'), at('shared'), at('cow'), at('recap')]} />
    </>
  )
}

/** The places of an array. */
function Cells({ y, changed = false, opacity = 1 }: { y: number; changed?: boolean; opacity?: number }) {
  return (
    <g opacity={opacity}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={318 + i * 58} y={y - 24} width={52} height={48} rx={6} fill={changed && i === 3 ? color.sauce : '#cfe4de'} stroke={color.counter} strokeWidth={3} />
      ))}
      {changed && <path d={`M${506} ${y - 11}L${528} ${y + 11}M528 ${y - 11}L506 ${y + 11}`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />}
    </g>
  )
}

/** Change one. On the left the other stays, on the right there is no other. */
function Both({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const left = Math.max(during(script, time, 'prefer', 'shared'), during(script, time, 'name', 'prefer'))
  const right = Math.max(during(script, time, 'shared', 'cow'), during(script, time, 'name', 'prefer'))
  const last = time >= at('recap') ? 1 : 0
  return (
    <g opacity={opacity}>
      <g opacity={0.4 + 0.6 * Math.max(left, last)}>
        <rect x={26} y={384} width={436} height={144} rx={10} fill={color.track} />
        <GuestHead x={74} y={456} look={0} r={24} />
        <MenuSheet x={156} y={400} lines={LIST} width={96} size={24} tone={TONES[0]} crossed={[0, 0, 1]} />
        <GuestHead x={258} y={456} look={3} r={24} />
        <MenuSheet x={340} y={400} lines={LIST} width={96} size={24} tone={TONES[1]} />
        <Mark x={426} y={456} r={20} ok opacity={ramp(time, at('prefer') + 1.6)} />
      </g>
      <g opacity={(0.4 + 0.6 * Math.max(right, last)) * ramp(time, at('name') + 2.8)}>
        <rect x={498} y={384} width={436} height={144} rx={10} fill={color.track} />
        {[4, 5].map((look, i) => (
          <g key={look}>
            <GuestHead x={548} y={422 + i * 68} look={look} r={24} />
            <Arrow from={[584, 422 + i * 68]} to={[660, 446 + i * 20]} />
          </g>
        ))}
        {time < at('shared')
          ? <MenuSheet x={752} y={400} lines={LIST} width={130} size={26} tone={color.counter} />
          : <Node x={762} y={456} width={184} height={70} size={31} text={time >= at('shared') + 2.4 ? w.closed : w.open} fill={time >= at('shared') + 2.4 ? color.sauce : color.leaf} ink="#fff" />}
        <Mark x={894} y={456} r={20} ok opacity={ramp(time, at('shared') + 3)} />
      </g>
    </g>
  )
}
