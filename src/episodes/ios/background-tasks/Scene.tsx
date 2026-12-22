import { clamp, during, follow, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { BigWindow, Bolt, Caretaker, DoorShutter, LightSwitch, Sign, StreetWall } from '../../../shop/IosParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bread } from '../../../shop/SwiftParts'
import { Battery } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type Words = (typeof words)['en']
const { at } = script
/** When the light in our kitchen is on. Outside of these times everything stands still. */
const LIGHT: [number, number][] = [
  [-9, at('off') + 2.4], [at('finish') - 0.3, at('finish') + 5.4], [at('night') + 3, at('night') + 6.2],
  [at('name') - 0.3, at('name') + 2.4], [at('extra') - 0.3, at('extra') + 4.6], [at('later') + 4, at('maybe') - 0.3],
  [at('recap') - 0.3, at('recap') + 2.2], [at('recap') + 4.6, 999],
]
const NIGHT = { x: 176, width: 750 }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const between = (from: string, to?: string) => time >= at(from) && (to === undefined || time < at(to))
  const light = Math.max(0, ...LIGHT.map(([from, to]) => ramp(time, from, 0.25) * (1 - ramp(time, to, 0.25))))
  const last = LIGHT.findLast(([from]) => time >= from)!
  // The cook only moves while the light is on.
  const work = Math.min(time, last[1])
  const maybe = between('maybe', 'recap')
  const night = time < at('open') + 4 ? ramp(time, at('open') + 1, 3) : 1
  const charge = follow([[0, 0.62], [at('why'), 0.5], [at('finish') + 5, 0.38], [at('night') + 0.6, 0.34], [at('night') + 6.5, 0.95], [at('name') - 0.4, 0.95], [at('name'), 0.6], [at('later') + 1, 0.4], [at('later') + 4.4, 0.85]], time)
  const charging = between('night', 'name') || (between('later', 'recap') && time > at('later') + 1)
  const baker = maybe ? Math.max(...[0, 1, 2].map((i) => ramp(time, at('maybe') + 1.4 + i * 1.9, 0.3) * (1 - ramp(time, at('maybe') + 2.5 + i * 1.9, 0.3)))) : time < at('finish') ? 1 : 0
  const noted = between('note', 'name') ? ramp(time, at('note') + 1.6) : between('later') ? ramp(time, at('later') + 0.5) : 0
  const reach = LIGHT.some(([from, to]) => Math.abs(time - from) < 0.7 || Math.abs(time - to) < 0.7)
  const dough = between('night', 'name') || between('later') || time >= at('recap') + 4

  return (
    <>
      <StreetWall />
      <rect width={960} height={368} fill="#132347" opacity={0.18 + night * 0.5} />

      {/* The bakery next door. */}
      <rect x={36} y={116} width={178} height={134} rx={4} fill="#1b2a40" />
      <rect x={46} y={126} width={158} height={114} fill={baker > 0.5 ? '#ffe9b0' : '#26344d'} />
      <Bread x={90} y={236} size={0.74} /><Bread x={160} y={236} size={0.74} />
      {baker <= 0.5 && <rect x={46} y={126} width={158} height={114} fill="#1a2740" opacity={0.55} />}
      <rect x={28} y={246} width={194} height={12} rx={4} fill="url(#marble)" />
      <Sign x={125} y={62} width={178} height={40} size={25} text={w.building[0]!} fill="#8a5a00" ink="#fff" />

      {/* Our shop. */}
      <DoorShutter x={286} y={166} width={104} height={180} down={ramp(time, at('open') + 1.2, 2.6)} lit={light}>
        {noted > 0 && (
          <g opacity={noted}>
            <rect x={6} y={46} width={92} height={74} rx={4} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
            <circle cx={52} cy={48} r={6} fill={color.sauce} />
            {w.wake.split('\n').map((line, i) => <text key={line} x={52} y={80 + i * 27} fontSize={fitSize(line, 23, 84)} fontWeight={750} textAnchor="middle" fill={color.ink}>{line}</text>)}
          </g>
        )}
      </DoorShutter>
      <Sign x={338} y={98} width={150} height={44} size={27} text={w.sign} fill={color.sauce} ink="#fff" />
      <BigWindow x={446} y={88} width={236} height={172}>
        <Cook x={530} time={work} pose="making" mood={light > 0.5 ? 0.9 : 0.1} />
        <rect x={446} y={246} width={236} height={14} fill={color.wood} />
        <rect x={446} y={260} width={236} height={13} fill={color.counterDark} />
        {dough
          ? <path d="M584 246Q588 214 622 212T662 246Z" fill={color.dough} stroke="#d9b877" strokeWidth={3} />
          : <Pizza x={530} y={240} size={34} order={0} made={between('finish', 'note') ? clamp(0.5 + (work - at('finish')) / 9) : between('extra', 'later') ? clamp(0.55 + (work - at('extra')) / 9) : clamp(0.3 + work * 0.03, 0, 0.5)} />}
        {dough && <Pizza x={530} y={240} size={34} order={0} made={1} />}
        <rect x={446} y={88} width={236} height={172} fill="#101c36" opacity={(1 - light) * 0.68} />
      </BigWindow>

      {/* The caretaker, the switch and the one battery. */}
      <LightSwitch x={746} y={236} on={light} />
      <path d="M746 208V150H868" stroke="#1b2a40" strokeWidth={5} fill="none" />
      <rect x={858} y={36} width={76} height={138} rx={9} fill="#e8eeec" />
      <Battery x={867} y={48} level={charge} scale={1.92} />
      <Bolt x={838} y={96} size={1.1} opacity={charging ? 0.75 + Math.sin(time * 6) * 0.25 : 0} />
      <Caretaker x={816} y={362} time={time} facing={-1} arms={reach && !maybe ? 'point' : 'down'} />

      <Bubble x={530} y={84} size={24} shift={-10} text={w.moment} opacity={between('finish', 'note') ? ramp(time, at('finish') + 0.5) * (1 - ramp(time, at('finish') + 5)) : 0} />
      <Bubble x={816} y={176} size={23} shift={-40} text={w.fine} opacity={between('finish', 'note') ? ramp(time, at('finish') + 2.4) : 0} />
      <Plate x={564} y={42} size={30} text="Suspended" opacity={show('name', 'extra')} />
      <Plate x={564} y={42} size={30} text="Background task" opacity={show('later', 'maybe') + show('recap')} />

      <Board>
        <g opacity={show('open', 'why')}>
          {w.todo.map((text, i) => {
            const stopped = ramp(time, at('off') + 2.6)
            const part = [0.62, 0.3, 0.12][i]! * clamp((work - at('open') - 0.5) / 7)
            return (
              <g key={text} transform={`translate(${180 + i * 300} 0)`}>
                <text y={414} fontSize={28} fontWeight={650} textAnchor="middle" fill={color.ink}>{text}</text>
                <rect x={-120} y={434} width={240} height={36} rx={8} fill={color.track} stroke={color.ink} strokeWidth={3} />
                <rect x={-120} y={434} width={240 * part} height={36} rx={8} fill={stopped > 0.5 ? color.muted : '#d9930d'} />
                <path d="M-8 486V514M8 486V514" stroke={color.sauce} strokeWidth={9} strokeLinecap="round" opacity={stopped} />
              </g>
            )
          })}
        </g>
        <g opacity={show('why', 'finish')}>
          <g transform="translate(108 454) rotate(-90) scale(1.5)"><Battery x={-15} y={-31} level={charge} /></g>
          {w.building.map((text, i) => (
            <g key={text} opacity={ramp(time, at('why') + 0.6 + i * 0.8)}>
              <path d={i ? `M${206 + i * 236} 454h40` : 'M176 454H246'} stroke={color.ink} strokeWidth={5} />
              <Node x={344 + i * 236} y={454} width={196} height={70} size={27} text={text} fill={i === 1 ? color.cheese : '#fff'} stroke={color.ink} />
            </g>
          ))}
        </g>
        <Timeline time={time} w={w} charge={charge} opacity={show('finish', 'name')} />
        <g opacity={show('name', 'extra')}>
          <Node x={200} y={454} width={270} height={76} size={30} text={w.screen} fill={color.cheese} />
          <Arrow from={[346, 454]} to={[424, 454]} width={5} grow={ramp(time, at('name') + 1.8)} />
          <Node x={560} y={454} width={250} height={76} size={30} text="Suspended" fill={color.ink} ink="#fff" opacity={ramp(time, at('name') + 2.4)} />
          {[w.memory, w.works].map((text, i) => (
            <g key={text} opacity={ramp(time, at('name') + 4 + i * 1.3)}>
              <Mark x={726} y={426 + i * 58} r={20} ok={i === 0} />
              <text x={758} y={436 + i * 58} fontSize={fitSize(text, 27, 180)} fontWeight={650} fill={color.ink}>{text}</text>
            </g>
          ))}
        </g>
        <Life time={time} w={w} opacity={show('extra', 'maybe')} />
        <g opacity={show('maybe', 'recap')}>
          {[w.often, w.rarely].map((text, row) => (
            <g key={text}>
              <text x={28} y={431 + row * 70} fontSize={fitSize(text, 26, 190)} fontWeight={650} fill={color.ink}>{text}</text>
              <rect x={232} y={394 + row * 70} width={698} height={56} rx={8} fill={color.track} />
              {[0, 1, 2].map((i) => {
                const seen = ramp(time, at('maybe') + 1.4 + i * 1.9, 0.3)
                const x = 340 + i * 220
                return row === 0
                  ? <g key={i} opacity={seen}><rect x={x - 46} y={400} width={92} height={44} rx={6} fill={color.leaf} /><Mark x={x} y={422} r={17} ok /></g>
                  : <g key={i} opacity={seen} fill={color.muted}>{[-22, 0, 22].map((dx) => <circle key={dx} cx={x + dx} cy={492} r={7} />)}</g>
              })}
            </g>
          ))}
        </g>
        <g opacity={show('recap')}>
          {w.recap.map((text, i) => (
            <g key={text} transform={`translate(${166 + i * 314} 0)`} opacity={ramp(time, at('recap') + i * 1.7)}>
              {i > 0 && <Arrow from={[-184, 454]} to={[-136, 454]} width={5} />}
              <Node x={0} y={454} width={252} height={76} size={27} text={text} fill={i === 2 ? color.cheese : '#fff'} stroke={color.ink} />
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('finish'), at('name'), at('extra'), at('maybe'), at('recap')]} />
    </>
  )
}

/** One night in the building: when our light is on, and how full the battery is. */
function Timeline({ time, w, opacity }: { time: number; w: Words; charge: number; opacity: number }) {
  if (opacity <= 0) return null
  const now = follow([[at('finish'), 0], [at('finish') + 5.4, 0.25], [at('note'), 0.27], [at('night'), 0.42], [at('night') + 3, 0.62], [at('night') + 6.2, 0.86], [at('night') + 7.4, 1]], time)
  const x = (part: number) => NIGHT.x + part * NIGHT.width
  const level = (part: number) => follow([[0, 0.5], [0.42, 0.25], [0.86, 0.95], [1, 1]], part)
  const points = Array.from({ length: 41 }, (_, i) => (i / 40) * now)
  const block = (from: number, to: number, text: string) => now > from && (
    <g>
      <rect x={x(from)} y={412} width={(Math.min(to, now) - from) * NIGHT.width} height={46} rx={6} fill={color.cheese} />
      <text x={x((from + to) / 2)} y={444} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(now, to - 0.06, 0.05)}>{text}</text>
    </g>
  )
  return (
    <g opacity={opacity}>
      {[w.evening, w.night, w.morning].map((text, i) => <text key={text} x={[x(0), x(0.55), x(1)][i]} y={401} fontSize={22} fontWeight={600} textAnchor={(['start', 'middle', 'end'] as const)[i]} fill={color.inkSoft}>{text}</text>)}
      <text x={28} y={444} fontSize={26} fontWeight={650} fill={color.ink}>{w.light}</text>
      <text x={28} y={506} fontSize={26} fontWeight={650} fill={color.ink}>{w.battery}</text>
      <rect x={NIGHT.x} y={412} width={NIGHT.width} height={46} rx={6} fill={color.ink} opacity={0.82} />
      <rect x={NIGHT.x} y={470} width={NIGHT.width} height={58} rx={6} fill={color.track} />
      {block(0, 0.25, w.pizza)}
      {block(0.62, 0.86, w.dough)}
      <path d={`M${x(0)} 528${points.map((part) => `L${x(part)} ${528 - level(part) * 54}`).join('')}L${x(now)} 528Z`} fill={color.leaf} />
      <Bolt x={x(0.54)} y={498} opacity={ramp(now, 0.55, 0.05)} />
      <path d={`M${x(now)} 408V532`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

/** The life of an app after it leaves the screen. */
function Life({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const now = follow([[at('extra'), 0], [at('extra') + 1.6, 0.2], [at('extra') + 4.6, 0.38], [at('extra') + 6, 0.5], [at('later'), 0.5], [at('later') + 4, 0.7], [at('later') + 6, 0.97]], time)
  const parts = [
    { from: 0, to: 0.2, text: w.screen, tone: color.cheese, ink: color.ink },
    { from: 0.2, to: 0.38, text: w.extra, tone: '#ffb52e', ink: color.ink },
    { from: 0.38, to: 0.7, text: 'Suspended', tone: color.ink, ink: '#fff' },
    { from: 0.7, to: 0.97, text: w.task, tone: color.leaf, ink: '#fff' },
  ]
  const x = (part: number) => mix(36, 924, part)
  return (
    <g opacity={opacity}>
      <rect x={x(0)} y={420} width={x(1) - x(0)} height={62} rx={8} fill={color.track} />
      {parts.map((part) => now > part.from && (
        <g key={part.from}>
          <rect x={x(part.from) + 2} y={420} width={Math.max(0, x(Math.min(now, part.to)) - x(part.from) - 4)} height={62} rx={8} fill={part.tone} />
          <text x={x((part.from + part.to) / 2)} y={460} fontSize={fitSize(part.text, 27, x(part.to) - x(part.from) - 18)} fontWeight={700} textAnchor="middle" fill={part.ink} opacity={ramp(now, part.from + (part.to - part.from) * 0.7, 0.03)}>{part.text}</text>
        </g>
      ))}
      <text x={x(0.29)} y={516} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('extra') + 3)}>{w.save}</text>
      <g opacity={ramp(time, at('later') + 3.4)}>
        <path d={`M${x(0.7)} 408V494`} stroke={color.sauce} strokeWidth={6} strokeLinecap="round" />
        <text x={x(0.7)} y={518} fontSize={fitSize(w.picks, 25, 380)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.picks}</text>
      </g>
    </g>
  )
}
