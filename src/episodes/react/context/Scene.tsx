import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { COUNTER_Y, Lamp } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Flame } from '../../../shop/Library'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const SPOTS = [84, 262, 436, 610, 842] as const
const LOOKS = [OWNER, 3, 5, 4] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const byHand = time < at('speaker')
  // Four steps from the first hand to the last.
  const hop = clamp((time - at('pass') - 0.5) / 5) * 4
  const at4 = Math.min(3, Math.floor(hop))
  const noteX = mix(SPOTS[at4]!, SPOTS[at4 + 1]!, ramp(hop - at4, 0.35, 0.65))
  const full = byHand ? Math.floor(clamp((time - at('more') - 0.6) / 3) * 4) : 0

  const said = ramp(time, at('speaker') + 2.6)
  const changed = time >= at('change') + 1.2
  const lampsOn = changed ? ramp(time, at('change') + 1.4) : 0
  const lit = byHand ? (hop >= 3.9 ? 1 : 0) : said * (1 - lampsOn)
  const waves = !byHand && ((time > at('speaker') + 1.4 && time < at('free')) || (time > at('change') + 0.4 && time < at('drilling')) || time >= at('recap'))

  return (
    <>
      <PlainWall />
      {lit > 0 && <rect width={960} height={368} fill="#3a1d0a" opacity={lit * 0.22} />}
      <g opacity={0.25 + lampsOn * 0.75}><Lamp x={350} /><Lamp x={700} /></g>
      {lampsOn > 0 && [350, 700].map((x) => <ellipse key={x} cx={x} cy={110} rx={190} ry={150} fill="url(#lamp)" opacity={lampsOn} />)}
      <Cook x={SPOTS[4]} time={time} pose={lit > 0.5 || lampsOn > 0.5 ? 'holding' : 'standing'} look={-1} mood={0.8} />
      {!byHand && (
        <g opacity={ramp(time, at('speaker') + 0.6)}>
          <path d="M818 172Q812 128 842 126" stroke={color.ink} strokeWidth={5} fill="none" />
          <circle cx={818} cy={174} r={9} fill={color.sauce} stroke={color.ink} strokeWidth={3} />
        </g>
      )}
      <Bench x={748} width={190} />
      {[776, 908].map((x) => (
        <g key={x}>
          <rect x={x - 7} y={COUNTER_Y - 38} width={14} height={32} rx={3} fill="#fffaf0" stroke="#d9c79f" strokeWidth={2} />
          <Flame x={x} y={COUNTER_Y - 38} size={0.5} time={time} opacity={lit} />
        </g>
      ))}
      {LOOKS.map((look, i) => (
        <Person key={look} x={SPOTS[i]!} y={360} look={look} time={time}
          mood={i === 0 ? 1 : byHand ? (full > 1 ? -0.8 : -0.1) : 0.9}
          arms={i === 0 ? (byHand ? 'point' : 'hold') : byHand && (full > 0 || (at4 === i && hop > 0)) ? 'hold' : 'down'} />
      ))}
      {byHand && time >= at('open') + 1.6 && (
        <News x={noteX} y={262 - Math.sin(clamp(hop - at4) * Math.PI) * 26} opacity={ramp(time, at('open') + 1.6) * (time < at('more') ? 1 : 0)} />
      )}
      {full > 0 && [1, 2, 3].map((i) => Array.from({ length: full }, (_, j) => (
        <Note key={`${i}${j}`} x={SPOTS[i]! + (j % 2 ? 12 : -12)} y={252 - j * 16} width={46} height={46} turn={(j * 37 + i * 20) % 30 - 15} tone={[color.sauce, color.leaf, '#d9930d', '#4b6cb0'][j]} />
      )))}
      {!byHand && (
        <g transform={`translate(${SPOTS[0] + 42} 244)`}>
          <path d="M0-16V-52" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
          <rect x={-14} y={-20} width={28} height={52} rx={6} fill={color.ink} />
          <circle cy={-4} r={8} fill={color.cheese} />
          <path d="M-7 14H7M-7 22H7" stroke="#8aa0a4" strokeWidth={3} />
          {waves && [0, 1, 2].map((i) => {
            const grow = (time * 0.7 + i / 3) % 1
            return <path key={i} d={`M${10 + grow * 40} ${-60 - grow * 34}Q${34 + grow * 60} ${-40} ${10 + grow * 40} ${-20 + grow * 34}`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" fill="none" opacity={1 - grow} />
          })}
        </g>
      )}
      <Bubble x={92} y={150} shift={28} text={changed ? w.lamps : w.candles} opacity={show('open', 'pass') + show('speaker', 'free') * ramp(time, at('speaker') + 1.4) + ramp(time, at('change') + 0.3) * show('change', 'drilling')} />
      <Bubble x={436} y={172} text={w.what} opacity={clamp(1 - Math.abs(hop - 2.1) / 0.5) * show('pass', 'more')} />
      <Plate x={480} y={44} size={34} text="Prop drilling" opacity={show('drilling', 'name')} />
      <Plate x={480} y={44} size={34} text="Context" opacity={show('name', 'good') + show('recap')} />

      <Board><Chain time={time} w={w} hop={byHand ? hop : 0} byHand={byHand} /></Board>
      <Cut time={time} at={[at('speaker')]} />
    </>
  )
}

/** A note with a small candle on it. */
function News({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return (
    <Note x={x} y={y} width={56} height={60} tone={color.sauce} opacity={opacity}>
      <rect x={-5} y={36} width={10} height={18} rx={2} fill={color.muted} />
      <path d="M0 18Q8 28 0 34Q-8 28 0 18Z" fill="#ff8f2e" />
    </Note>
  )
}

/** Components from top to bottom, drawn from left to right. */
function Chain({ time, w, hop, byHand }: { time: number; w: (typeof words)['en']; hop: number; byHand: boolean }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const x = (i: number) => 100 + i * 190
  const drilled = byHand ? hop : show('drilling', 'name') > 0.5 ? 4 : 0
  const linked = byHand || show('drilling', 'name') > 0 ? 0 : ramp(time, at('speaker') + 1.6)
  const good = show('good', 'cost')
  const cost = show('cost', 'recap')
  const flash = cost > 0 && Math.sin((time - at('cost')) * 4.5) > 0
  return (
    <g>
      <g opacity={1 - good}>
        {[0, 1, 2, 3, 4].map((i) => {
          const end = i === 0 || i === 4
          const passes = !end && drilled >= i
          return (
            <g key={i}>
              {i > 0 && <Arrow from={[x(i) - 122, 488]} to={[x(i) - 72, 488]} stroke={drilled >= i ? color.sauce : color.muted} />}
              {i > 0 && drilled >= i && <text x={x(i) - 96} y={472} fontSize={20} fontWeight={700} textAnchor="middle" fill={color.sauce}>props</text>}
              <Node x={x(i)} y={488} width={130} height={56} size={25} text={i === 0 ? w.owner : i === 4 ? w.cook : `${i}`} fill={i === 4 && flash ? color.cheese : end ? color.counter : passes ? '#fbe3df' : color.track} ink={end && !(i === 4 && flash) ? '#fff' : color.ink} stroke={passes ? color.sauce : 'none'} />
            </g>
          )
        })}
        {linked > 0 && (
          <g opacity={linked}>
            <path d={`M${x(0)} 456V424Q${x(0)} 404 ${x(0) + 20} 404H${x(4) - 20}Q${x(4)} 404 ${x(4)} 424V448`} fill="none" stroke={color.leaf} strokeWidth={6} strokeDasharray="14 9" strokeDashoffset={-time * 40} />
            <path d={`M${x(4) - 12} 440L${x(4)} 454L${x(4) + 12} 440`} fill="none" stroke={color.leaf} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            <Node x={480} y={404} width={190} height={44} size={25} text={time >= at('name') ? 'Context' : w.channel} fill={color.leaf} ink="#fff" />
          </g>
        )}
      </g>
      <g opacity={good}>
        {w.good.map((text, i) => (
          <g key={text} opacity={ramp(time, at('good') + 1.4 + i * 1)}>
            <Node x={170 + i * 300} y={454} width={230} height={66} size={28} text={text} fill="#e2f3e8" stroke={color.leaf} />
            <Mark x={285 + i * 300} y={424} ok />
          </g>
        ))}
      </g>
    </g>
  )
}
