import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { COUNTER_Y, OVEN_SLOTS } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Branch, Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const after = (id: string, wait = 0) => time >= at(id) + wait
  const nested = after('nest')

  const cooking = time - at('bake')
  const made = clamp((cooking - 0.4) / 1.8)
  const ride = ramp(cooking, 2.4, 0.9)
  const baked = clamp((cooking - 3.2) / 1.4)
  const pizza = !nested && cooking > 0 && (
    <Pizza x={mix(430, OVEN_SLOTS[1], ride)} y={mix(COUNTER_Y - 12, 262, ride) - Math.sin(ride * Math.PI) * 30} size={mix(46, 38, ride)} order={2} made={made} baked={baked} />
  )

  return (
    <>
      <Room
        time={time}
        back={<Cook x={620} time={time} pose={after('bake') && cooking < 2.4 ? 'making' : 'standing'} look={-1} />}
        baking={ride > 0.6 && pizza}
        front={
          <>
            <Person x={62} y={360} look={2} time={time} mood={1} arms={after('open', 0.4) && !after('slip') ? 'point' : 'down'} />
            <Person x={184} y={362} look={WAITER} time={time} mood={1} arms="hold" />
            {ride <= 0.6 && pizza}
          </>
        }
      />
      <Bubble x={70} y={180} shift={34} text={w.order} opacity={show('open', 'slip')} />
      {nested ? (
        <TableSlip time={time} w={w} />
      ) : (
        <Note x={430} y={38} width={150} height={168} tone={color.sauce} opacity={ramp(time, at('open') + 1.6)}>
          <text y={44} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>Pizza</text>
          {w.parts.map((part, i) => (
            <g key={part} opacity={ramp(time, at('slip') + 0.8 + i * 0.8)}>
              <circle cx={-54} cy={74 + i * 34} r={6} fill={[color.sauce, color.cheese, '#362c3d'][i]} />
              <text x={-40} y={82 + i * 34} fontSize={fitSize(part, 23, 105)} fontWeight={600} fill={color.ink}>{part}</text>
            </g>
          ))}
        </Note>
      )}
      <Plate x={812} y={44} size={36} text="JSX" opacity={show('name', 'looks') + show('recap')} />

      <Board>
        <Path time={time} w={w} opacity={nested ? 0 : 1} />
        <Tree time={time} w={w} opacity={show('nest', 'looks') + show('recap')} />
        <g opacity={show('looks', 'translate')}>
          <rect x={150} y={388} width={660} height={132} rx={10} fill="#fff6d6" stroke="#d9930d" strokeWidth={3} />
          <text x={176} y={424} fontSize={26} fontWeight={750} fill={color.ink}>JavaScript</text>
          <Node x={480} y={470} width={240} height={60} size={32} text="JSX" fill={color.counter} ink="#fff" />
          <text x={700} y={479} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>≈ HTML</text>
        </g>
        <g opacity={show('translate', 'what')}>
          {[['JSX', color.counter], [w.tool, '#d9930d'], ['JavaScript', '#4b6cb0'], [w.browser, color.ink]].map(([text, fill], i) => (
            <g key={i} opacity={ramp(time, at('translate') + 0.4 + i * 1)}>
              <Node x={125 + i * 237} y={454} width={184} height={62} size={27} text={text!} fill={fill} ink="#fff" />
              {i > 0 && <Arrow from={[125 + i * 237 - 141, 454]} to={[125 + i * 237 - 97, 454]} />}
            </g>
          ))}
        </g>
        <g opacity={show('what', 'fresh')}>
          {[[w.you, w.what, 0.3], ['React', w.how, 2]].map(([who, does, wait], i) => (
            <g key={i} opacity={ramp(time, at('what') + Number(wait))}>
              <text x={280 + i * 400} y={418} fontSize={27} fontWeight={750} textAnchor="middle" fill={color.ink}>{who}</text>
              <Node x={280 + i * 400} y={470} width={300} height={62} size={28} text={String(does)} fill={i ? color.counter : color.cheese} ink={i ? '#fff' : color.ink} />
            </g>
          ))}
        </g>
        <g opacity={show('fresh', 'recap')}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Note key={i} x={200 + i * 140} y={396} width={96} height={118} lines={[w.anew, `${i + 1}`]} size={24} tone={color.counter} opacity={ramp(time, at('fresh') + 1.4 + i * 0.7, 0.4)} />
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('nest')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** Slip, kitchen, pizza. */
function Path({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const steps = [
    { text: w.slip, fill: color.sauce, from: at('open') + 1.6 },
    { text: w.kitchen, fill: color.counter, from: at('bake') + 0.2 },
    { text: w.real, fill: '#d9930d', from: at('bake') + 3.4 },
  ]
  return (
    <g opacity={opacity}>
      {steps.map(({ text, fill, from }, i) => {
        const x = 180 + i * 300
        const on = ramp(time, from)
        return (
          <g key={i}>
            <Node x={x} y={454} width={200} height={66} size={28} text={text} fill={color.track} ink={color.inkSoft} />
            <Node x={x} y={454} width={200} height={66} size={28} text={text} fill={fill} ink="#fff" opacity={on} />
            {i > 0 && <Arrow from={[x - 192, 454]} to={[x - 108, 454]} opacity={0.25 + on * 0.75} />}
          </g>
        )
      })}
    </g>
  )
}

function Tree({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const inside = ['Pizza', 'Pizza', w.drink]
  const filled = time >= at('blank') + 2
  const guest = ramp(time, at('blank'))
  return (
    <g opacity={opacity}>
      {inside.map((_, i) => <Branch key={i} from={[480, 412]} to={[330 + i * 190, 472]} opacity={ramp(time, at('nest') + 1.4 + i * 0.7)} />)}
      <Branch from={[480, 412]} to={[140, 472]} opacity={guest} />
      <Node x={480} y={404} width={190} height={46} size={25} text={w.table} fill={color.counter} ink="#fff" />
      <Node x={140} y={492} width={160} height={48} size={25} text={filled ? 'Ada' : w.guest} fill={filled ? color.cheese : '#fff'} stroke={color.ink} dashed={!filled} opacity={guest} />
      {inside.map((text, i) => <Node key={i} x={330 + i * 190} y={492} width={160} height={48} size={25} text={text} fill="#fff" stroke={color.sauce} opacity={ramp(time, at('nest') + 1.4 + i * 0.7)} />)}
    </g>
  )
}

/** The slip of a whole table, with three small slips on it. */
function TableSlip({ time, w }: { time: number; w: Words }) {
  const filled = ramp(time, at('blank') + 2)
  // Every new slip has something else on it.
  const slips = Math.floor(clamp((time - at('fresh') - 0.7) / 3.5) * 5)
  return (
    <Note x={424} y={28} width={280} height={184} tone={color.counter}>
      <text x={-124} y={46} fontSize={25} fontWeight={750} fill={color.ink}>{w.table}</text>
      <g opacity={ramp(time, at('blank'))}>
        <rect x={2} y={20} width={124} height={36} rx={5} fill={filled > 0.5 ? color.cheese : '#fff'} stroke={color.ink} strokeWidth={2.5} strokeDasharray={filled > 0.5 ? undefined : '6 5'} />
        <text x={64} y={46} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={filled}>Ada</text>
      </g>
      {['Pizza', 'Pizza', w.drink].map((text, i) => (
        <Note key={i} x={-88 + i * 88} y={74} width={80} height={96} tone={i < 2 ? color.sauce : '#4b6cb0'} opacity={ramp(time, at('nest') + 1.4 + i * 0.7)}>
          <text y={36} fontSize={fitSize(text, 21, 72)} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
          {i < 2 ? <Pizza x={0} y={66} size={30} order={i + slips} baked={0.8} /> : <path d="M-12 46H12L8 86H-8Z" fill="#b9d7ee" stroke="#4b6cb0" strokeWidth={2.5} />}
        </Note>
      ))}
    </Note>
  )
}
