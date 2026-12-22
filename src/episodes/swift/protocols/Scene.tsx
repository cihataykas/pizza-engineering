import { during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Easel } from '../../../shop/Charts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Toaster } from '../../../shop/Machine'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Robot } from '../../../shop/Robot'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
/** The cook, the robot and the toaster, each behind or on a counter of its own. */
const PLACE = [432, 640, 848]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const list = time >= at('list')
  const first = time < at('list')

  // The robot shows a pizza in `wrong`. In `test` the two bakers work, one after the other.
  const proof = ramp(time, at('wrong') + 0.6, 1.8)
  const work = [ramp(time, at('test') + 0.4, 1.6), ramp(time, at('test') + 2.4, 1.6)]
  const cookMade = time >= at('test') ? work[0]! : 0
  const robotMade = first ? proof : time >= at('test') ? work[1]! : 0
  const busy = [cookMade > 0 && cookMade < 1, robotMade > 0 && robotMade < 1]
  const doubt = time >= at('looks')
  const burnt = time >= at('promise') && time < at('recap')
  const baked = (made: number) => ramp(made, 0.7, 0.3) * 0.9
  const flop = ramp(time, at('test') + 4.4, 0.3) * (1 - ramp(time, at('test') + 5.4, 0.3))
  const hop = first && time >= at('open') ? [0, 1, 2].map((i) => Math.sin(ramp(time, at('open') + 1.6 + i * 0.7, 0.6) * Math.PI) * 10) : [0, 0, 0]
  const tasting = ramp(time, at('promise') + 0.6, 1.2)

  return (
    <>
      <PlainWall tint={first ? '#ffe3cf' : '#e7f3d4'} />
      <g transform={`translate(0 ${-hop[0]!})`}><Cook x={PLACE[0]!} time={time} pose={busy[0] ? 'making' : 'standing'} look={-1} mood={0.9} /></g>
      <Robot x={PLACE[1]!} y={316 - hop[1]!} time={time} mood={first && doubt && proof < 0.5 ? -0.7 : 0.8} look={-1} arms={busy[1] ? 'work' : 'down'} scarf="#4b6cb0" />
      {PLACE.map((x) => <Bench key={x} x={x - 90} width={180} />)}
      <Toaster x={PLACE[2]!} y={256 - hop[2]!} pop={flop} />
      {cookMade > 0 && <Pizza x={PLACE[0]!} y={250} size={42} order={0} made={cookMade} baked={baked(cookMade)} />}
      {robotMade > 0 && !(burnt && tasting >= 0.05) && <Pizza x={PLACE[1]!} y={250} size={42} order={1} made={robotMade} baked={baked(robotMade)} />}
      {burnt && tasting >= 0.05 && <Pizza x={mix(PLACE[1]!, 262, tasting)} y={mix(250, 296, tasting) - Math.sin(tasting * Math.PI) * 120} size={36} order={1} baked={1.8} />}

      {list && <List time={time} w={w} />}
      <Person x={list ? 262 : 232} y={362} look={OWNER} time={time} mood={burnt && tasting > 0.9 ? -0.9 : first && proof > 0.8 ? 0.2 : 0.8}
        arms={(time >= at('looks') && time < at('wrong')) || (time >= at('test') && time < at('name')) ? 'point' : burnt && tasting > 0.6 ? 'hold' : 'down'} />
      {burnt && tasting >= 0.95 && <Pizza x={262} y={296} size={36} order={1} baked={1.8} />}
      {first && <Person x={86} y={362} look={2} time={time} mood={0.3} />}

      {[0, 1, 2].map((i) => (
        <Mark key={i} x={PLACE[i]!} y={318} r={23} ok={i === 0} opacity={first ? ramp(time, at('looks') + 1.6 + i * 1) : 0} />
      ))}
      {[0, 1, 2].map((i) => (
        <Mark key={`t${i}`} x={PLACE[i]!} y={318} r={23} ok={i < 2} opacity={list && time < at('promise') ? ramp(time, at('test') + [2, 4, 5][i]!) : 0} />
      ))}
      <Bubble x={240} y={144} shift={34} text={w.who} opacity={show('looks', 'wrong')} />
      <Bubble x={PLACE[0]!} y={92} shift={0} text={w.hello} opacity={show('ext', 'promise') * ramp(time, at('ext') + 2)} />
      <Bubble x={PLACE[1]!} y={92} shift={0} text={time > at('ext') + 4.6 ? w.beep : w.hello} opacity={show('ext', 'promise') * ramp(time, at('ext') + 2.4)} />
      <Plate x={752} y={40} size={34} text="Protocol" opacity={show('name', 'ext') + show('recap')} />
      <Plate x={848} y={132} size={32} text="Extension" opacity={show('ext', 'promise')} />

      <Board>
        <Table time={time} w={w} who opacity={first ? 1 : 0} />
        <Table time={time} w={w} opacity={show('list', 'name')} />
        <g opacity={show('name', 'types') + show('recap')}>
          <Node x={480} y={414} width={230} height={56} size={30} text={w.bake} fill={color.counter} ink="#fff" />
          {[[w.cook, w.hand], [w.robot, w.motor]].map(([name, how], i) => (
            <g key={i} opacity={ramp(time, at('name') + 1.6 + i * 1.4)}>
              <Arrow from={[i ? 742 : 218, 414]} to={[i ? 608 : 352, 414]} />
              <Node x={i ? 838 : 122} y={414} width={180} height={56} size={28} text={name!} fill={i ? '#4b6cb0' : color.sauce} ink="#fff" />
              <Node x={i ? 838 : 122} y={490} width={180} height={50} size={26} text={how!} fill="#fff3c9" />
            </g>
          ))}
          <text x={480} y={500} fontSize={fitSize(w.can, 27, 400)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.can}</text>
        </g>
        <g opacity={show('types', 'ext')}>
          {['struct', 'class', 'enum', 'actor'].map((kind, i) => (
            <g key={kind} opacity={ramp(time, at('types') + 0.4 + i * 0.5)}>
              <Node x={124 + i * 160} y={418} width={140} height={54} size={28} text={kind} fill={[color.sauce, '#4b6cb0', '#8a5aa8', '#b0720a'][i]} ink="#fff" />
              <Arrow from={[124 + i * 160, 450]} to={[124 + i * 160, 474]} />
              <Mark x={124 + i * 160} y={502} r={20} ok opacity={ramp(time, at('types') + 3 + i * 0.4)} />
            </g>
          ))}
          <Node x={828} y={418} width={200} height={54} size={28} text="Protocol" fill={color.ink} ink="#fff" />
          <Node x={828} y={496} width={200} height={50} size={26} text={w.compiler} fill={color.cheese} opacity={ramp(time, at('types') + 2.6)} />
          <Arrow from={[720, 496]} to={[660, 498]} opacity={ramp(time, at('types') + 2.6)} />
        </g>
        <g opacity={show('ext', 'promise')}>
          <Node x={150} y={454} width={220} height={66} size={28} text="Extension" fill={color.cheese} />
          <Arrow from={[272, 440]} to={[352, 420]} opacity={ramp(time, at('ext') + 1.6)} />
          <Arrow from={[272, 468]} to={[352, 490]} opacity={ramp(time, at('ext') + 1.6)} stroke={time > at('ext') + 4.6 ? color.muted : color.ink} />
          {[[w.cook, w.hello], [w.robot, time > at('ext') + 4.6 ? w.beep : w.hello]].map(([name, says], i) => (
            <g key={i} opacity={ramp(time, at('ext') + 1.8)}>
              <Node x={460} y={418 + i * 74} width={180} height={54} size={28} text={name!} fill={i ? '#4b6cb0' : color.sauce} ink="#fff" />
              <Node x={746} y={418 + i * 74} width={330} height={54} size={27} text={says!} fill={i && time > at('ext') + 4.6 ? '#dfe7f7' : '#fff3c9'} stroke={i && time > at('ext') + 4.6 ? '#4b6cb0' : 'none'} />
            </g>
          ))}
        </g>
        <g opacity={show('promise', 'recap')}>
          {[[w.compiler, w.there, true], [w.owner, w.good, false]].map(([who, asks, ok], i) => (
            <g key={i} opacity={ramp(time, at('promise') + (i ? 1.6 : 3.4))}>
              <Node x={190} y={490 - i * 72} width={270} height={54} size={27} text={String(who)} fill={i ? color.sauce : color.cheese} ink={i ? '#fff' : color.ink} />
              <Arrow from={[338, 490 - i * 72]} to={[398, 490 - i * 72]} />
              <Node x={550} y={490 - i * 72} width={280} height={54} size={27} text={String(asks)} />
              <Pizza x={768} y={488 - i * 72} size={42} order={1} baked={1.8} />
              <Mark x={862} y={490 - i * 72} r={22} ok={Boolean(ok)} />
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('list')]} />
    </>
  )
}

/** What a baker must be able to do. */
function List({ time, w }: { time: number; w: Words }) {
  const items = [w.dough, w.bake, w.greet]
  const starts = [at('list') + 2, at('list') + 3.2, at('ext') + 0.4]
  return (
    <Easel x={26} y={34} width={176} height={258}>
      <rect width={176} height={52} fill={color.counter} />
      <text x={88} y={36} fontSize={fitSize(w.baker, 29, 160)} fontWeight={750} textAnchor="middle" fill="#fff">{w.baker}</text>
      {items.map((item, i) => (
        <g key={i} transform={`translate(0 ${84 + i * 62})`} opacity={ramp(time, starts[i]!)}>
          {i === 2 && <rect x={6} y={-24} width={164} height={48} rx={7} fill={color.cheese} />}
          <circle cx={24} r={9} fill={color.sauce} />
          <text x={41} y={8} fontSize={fitSize(item, 25, 112)} fontWeight={650} fill={color.ink}>{item}</text>
        </g>
      ))}
    </Easel>
  )
}

/** Three who want the job. First we ask who they are, then what they can do. */
function Table({ time, w, who = false, opacity }: { time: number; w: Words; who?: boolean; opacity: number }) {
  if (opacity <= 0) return null
  const names = [w.cook, w.robot, w.toaster]
  const x = (i: number) => 400 + i * 216
  return (
    <g opacity={opacity}>
      {names.map((name, i) => (
        <g key={i} opacity={ramp(time, who ? at('open') + 0.6 + i * 0.7 : at('list') + 0.4)}>
          <Node x={x(i)} y={406} width={196} height={44} size={26} text={name} fill={[color.sauce, '#4b6cb0', '#8a5aa8'][i]} ink="#fff" />
        </g>
      ))}
      {who ? (
        <g>
          <RowLabel x={36} y={480}>{w.who}</RowLabel>
          {[0, 1, 2].map((i) => <Mark key={i} x={x(i)} y={471} r={23} ok={i === 0} opacity={ramp(time, at('looks') + 1.6 + i)} />)}
          <g opacity={ramp(time, at('wrong') + 2.4)}>
            <circle cx={x(1)} cy={471} r={34} fill="none" stroke={color.cheese} strokeWidth={6} />
            <text x={x(1) + 50} y={481} fontSize={32} fontWeight={750} fill={color.ink}>?</text>
          </g>
        </g>
      ) : (
        <g>
          {[w.dough, w.bake].map((skill, row) => (
            <g key={row} opacity={ramp(time, at('list') + 2 + row * 1.2)}>
              <RowLabel x={36} y={463 + row * 50}>{skill}</RowLabel>
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <rect x={x(i) - 98} y={434 + row * 50} width={196} height={42} rx={7} fill={color.track} />
                  <Mark x={x(i)} y={455 + row * 50} r={17} ok={i < 2 || row === 1} opacity={ramp(time, at('test') + [1, 3, 4.4][i]! + row * 0.6)} />
                </g>
              ))}
            </g>
          ))}
        </g>
      )}
    </g>
  )
}
