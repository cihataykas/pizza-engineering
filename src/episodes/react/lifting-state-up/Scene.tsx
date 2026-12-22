import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Slice } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const pads = time < at('up')
  const sold = time >= at('sell') + 1.8
  // In the second part the left waiter sells one slice, and the owner changes the number.
  const gone = time >= at('ask') + 1.6
  const told = time >= at('ask') + 4
  const slices = pads ? (sold ? 1 : 3) : gone ? 2 : 3
  const number = told ? 2 : 3
  const wrong = show('promise', 'up')
  const news = clamp((time - at('ask') - 2.4) / 1.4)
  const word = clamp((time - (time < at('ask') ? at('down') + 0.8 : at('ask') + 4.2)) / 1.2)

  return (
    <>
      <PlainWall />
      {!pads && (
        <g>
          <Person x={480} y={318} look={OWNER} time={time} mood={1} arms="hold" />
          <Note x={606} y={62} width={136} height={104} tone={color.counter} opacity={ramp(time, at('up') + 1.4)}>
            <text y={38} fontSize={fitSize(w.slices, 21, 124)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.slices}</text>
            <text y={88} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>{number}</text>
          </Note>
        </g>
      )}
      <Bench x={352} width={256} />
      {[0, 1, 2].map((i) => i < slices && <Slice key={i} x={406 + i * 74} y={COUNTER_Y - 34} size={34} />)}

      <Person x={56} y={360} look={3} time={time} mood={sold ? 1 : 0.2} arms={sold || (!pads && gone) ? 'hold' : 'down'} />
      <Person x={904} y={360} look={4} time={time} mood={wrong > 0.6 ? -0.8 : 0.2} facing={-1} />
      <Person x={226} y={362} look={WAITER} time={time} mood={0.8} arms={sold || !pads ? 'down' : 'hold'} />
      <Person x={734} y={362} look={8} time={time} mood={wrong > 0.6 ? -0.5 : 0.8} facing={pads ? 1 : -1} />
      {pads && sold && [0, 1].map((i) => <Slice key={i} x={44 + i * 26} y={290} size={18} />)}
      {!pads && gone && <Slice x={56} y={290} size={20} />}
      {pads && (
        <g>
          <Pad x={146} text={sold ? '1' : '3'} glow={clamp(1 - Math.abs(time - at('sell') - 2) / 0.8)} />
          <Pad x={822} text="3" glow={0} />
        </g>
      )}
      <Bubble x={734} y={168} shift={-60} text={w.promise} opacity={show('promise', 'up')} />
      {!pads && (
        <g>
          {/* The number goes down, the news goes up. */}
          {word > 0 && word < 1 && [226, 734].map((x) => (
            <circle key={x} cx={mix(480, x, word)} cy={mix(150, 200, word) - Math.sin(word * Math.PI) * 40} r={24} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
          ))}
          {word > 0 && word < 1 && [226, 734].map((x) => (
            <text key={x} x={mix(480, x, word)} y={mix(160, 210, word) - Math.sin(word * Math.PI) * 40} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{number}</text>
          ))}
          <Bubble x={236} y={172} shift={36} text={w.sold} opacity={during(script, time, 'ask', 'name') * ramp(time, at('ask') + 1.8) * (1 - ramp(news, 0.9, 0.1))} />
        </g>
      )}
      <Plate x={250} y={60} size={32} text="Lifting state up" opacity={show('name', 'flow') + show('recap')} />

      <Board>
        {pads ? (
          <g>
            {[[w.really, slices, color.counter], [w.left, sold ? 1 : 3, color.track], [w.right, 3, color.track]].map(([name, value, fill], i) => (
              <g key={i}>
                <text x={190 + i * 290} y={416} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
                <Node x={190 + i * 290} y={470} width={110} height={70} size={40} text={`${value}`} fill={String(fill)} ink={i ? color.ink : '#fff'} />
                {i > 0 && <Mark x={274 + i * 290} y={470} r={22} ok={i === 1} opacity={ramp(time, at('sell') + 3 + (i - 1) * 0.6)} />}
              </g>
            ))}
          </g>
        ) : (
          <Tree time={time} w={w} number={number} news={news} />
        )}
      </Board>
      <Cut time={time} at={[at('up')]} />
    </>
  )
}

function Pad({ x, text, glow }: { x: number; text: string; glow: number }) {
  return (
    <Note x={x} y={182} width={64} height={74} tone="#4b6cb0" size={38} lines={[text]}>
      {glow > 0 && <rect x={-36} y={-4} width={72} height={82} rx={8} fill="none" stroke={color.cheese} strokeWidth={6} opacity={glow} />}
    </Note>
  )
}

/** The owner above, the waiters below, and the shop next door. */
function Tree({ time, w, number, news }: { time: number; w: (typeof words)['en']; number: number; news: number }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const below = time >= at('down') + 1
  const next = show('closest', 'again')
  const again = show('again', 'recap')
  const flash = again > 0 && Math.sin((time - at('again')) * 4) > 0
  const down = ramp(time, at('down') + 0.8)
  const up = Math.max(news > 0 && time < at('name') ? 1 : 0, show('flow', 'closest'), show('recap'))
  const lit = flash ? { fill: color.cheese, stroke: '#d9930d' } : { fill: '#fff', stroke: color.counter }
  return (
    <g>
      {[270, 690].map((x, i) => (
        <g key={x}>
          <Arrow from={[480 + (i ? 60 : -60), 428]} to={[x + (i ? -20 : 20), 462]} opacity={down} stroke={color.counter} />
          <Arrow from={[x + (i ? -74 : 74), 466]} to={[480 + (i ? 12 : -12), 434]} opacity={up * (i === 0 || time >= at('name') ? 1 : 0)} stroke={color.sauce} />
          <Node x={x} y={496} width={230} height={52} size={26} text={below ? `${i ? w.right : w.left}: ${number}` : i ? w.right : w.left} {...lit} />
        </g>
      ))}
      <Node x={480} y={404} width={250} height={48} size={27} text={`${w.owner}: ${number}`} fill={color.counter} ink="#fff" />
      <g opacity={show('flow', 'closest')}>
        <text x={620} y={436} fontSize={24} fontWeight={700} fill={color.counter}>↓ props</text>
        <text x={340} y={436} fontSize={24} fontWeight={700} textAnchor="end" fill={color.sauce}>↑ function</text>
      </g>
      <g opacity={next}>
        <Node x={826} y={404} width={150} height={44} size={23} text={w.baker} dashed stroke={color.muted} fill="#fff" ink={color.inkSoft} />
        <Mark x={922} y={404} r={16} ok={false} opacity={ramp(time, at('closest') + 2)} />
      </g>
      <g opacity={again}><RowLabel x={36} y={412}>Render</RowLabel></g>
    </g>
  )
}
