import { during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { NumberPanel } from '../../../shop/IosParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Cable } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person, WAITER } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const LINE = '#4b6cb0'
/** Every push of a button at the cook's panel, and what it does. */
const PUSHES = [
  [at('press') + 1.2, 1], [at('press') + 2.8, 1], [at('binding') + 2.6, 1], [at('binding') + 4.6, -1],
  [at('follow') + 1, 1], [at('follow') + 2.6, 1], [at('follow') + 4.2, 1], [at('who') + 1.2, -1],
] as const
/** The news needs a moment to travel through the line. */
const TRAVEL = 0.5

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const paper = time < at('line')

  const value = 4 + PUSHES.reduce((sum, [start, step]) => sum + (time >= start + TRAVEL ? step : 0), 0)
  const push = PUSHES.find(([start]) => time >= start - 0.25 && time < start + 0.25)
  const travel = PUSHES.find(([start]) => time >= start && time < start + TRAVEL)
  const flash = Math.max(0, ...PUSHES.map(([start]) => 1 - Math.abs(time - start - TRAVEL - 0.35) / 0.5))
  const wrote = time >= at('apart') + 2.6
  const flight = ramp(time, at('copy') + 0.8, 1.8)
  const line = ramp(time, at('line') + 0.6, 1.6)
  const panel = ramp(time, at('line') + 1.8)
  const reader = ramp(time, at('read') + 1)
  const wrong = paper ? ramp(time, at('apart') + 4) : 0

  return (
    <>
      <PlainWall width={262} tint="#e6d6f2" />
      <PlainWall x={262} width={346} />
      <PlainWall x={608} width={352} tint="#ffe3b0" />
      {!paper && <Cable from={[520, 66]} to={[858, 74]} sag={-46} stroke={LINE} width={8} grow={line} />}
      {!paper && <Cable from={[418, 66]} to={[132, 74]} sag={-46} stroke={LINE} width={8} grow={ramp(time, at('read') + 0.4, 1.2)} />}
      {travel && (() => {
        const way = (time - travel[0]) / TRAVEL
        return <circle cx={mix(858, 520, way)} cy={70 - Math.sin(way * Math.PI) * 34} r={12} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
      })()}

      <NumberPanel x={469} y={62} width={180} value={`${value}`} title={w.tonight} glow={flash} />
      <NumberPanel x={132} y={74} width={130} value={`${value}`} tone={LINE} glow={flash * reader} opacity={reader} />
      {/* The wall between the rooms hides the line, except where it goes through. */}
      {[254, 600].map((x) => (
        <g key={x}>
          <rect x={x} width={16} height={346} fill={color.woodDark} />
          <rect x={x} width={5} height={346} fill={color.wood} />
        </g>
      ))}
      {!paper && line > 0.3 && <circle cx={608} cy={42} r={12} fill={color.ink} stroke={LINE} strokeWidth={5} />}
      {!paper && reader > 0 && <circle cx={262} cy={42} r={12} fill={color.ink} stroke={LINE} strokeWidth={5} opacity={reader} />}

      <Cook x={742} time={time} pose={!paper && push ? 'reaching' : 'standing'} look={paper && flight < 0.9 ? -1 : 1} mood={wrong > 0.5 ? 0 : 0.8} />
      <Bench x={640} width={296} />
      {!paper && <NumberPanel x={862} y={76} width={140} value={panel > 0.5 && time < at('press') ? undefined : `${value}`} buttons press={push ? (push[1] > 0 ? '+' : '−') : undefined} tone={LINE} glow={flash} opacity={panel} />}
      {paper && flight > 0 && (
        <Note x={mix(469, 862, flight)} y={mix(100, 104, flight) - Math.sin(flight * Math.PI) * 70} width={104} height={104} tone={color.sauce}>
          <text y={36} fontSize={fitSize(w.copy, 21, 92)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.copy}</text>
          <text y={86} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>{wrote ? 6 : 4}</text>
        </Note>
      )}
      <Person x={336} y={362} look={OWNER} time={time} mood={0.7} arms={time < at('copy') ? 'point' : 'down'} />
      <Person x={paper || reader < 0.01 ? 88 : mix(88, 132, reader)} y={362} look={WAITER} time={time} mood={0.7} />
      <Bubble x={742} y={92} shift={-20} size={24} text={w.more} opacity={paper ? ramp(time, at('apart') + 0.5) * (1 - ramp(time, at('apart') + 3.6)) : 0} />
      <Mark x={926} y={104} r={22} ok={false} opacity={wrong} />
      <Bubble x={336} y={150} shift={-15} size={21} text={w.who} opacity={show('who', 'recap')} />
      <Plate x={469} y={218} size={30} text="@State" opacity={show('state', 'who') + show('recap')} />
      <Plate x={704} y={42} size={28} text="@Binding" fill={LINE} opacity={(show('binding', 'who') + show('recap'))} />

      <Board>
        {paper ? (
          <g>
            <text x={270} y={414} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.owner}</text>
            <Node x={270} y={470} width={150} height={82} size={48} text="4" fill={color.counter} ink="#fff" />
            <Node x={690} y={470} width={150} height={82} text="" dashed fill="#fff" stroke={color.muted} />
            <g opacity={ramp(time, at('copy') + 2.2)}>
              <text x={690} y={414} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.cook}: {w.copy}</text>
              <Node x={690} y={470} width={150} height={82} size={48} text={wrote ? '6' : '4'} dashed fill="#fff" stroke={wrote ? color.sauce : color.muted} />
              <text x={480} y={490} fontSize={62} fontWeight={750} textAnchor="middle" fill={wrote ? color.sauce : color.leaf}>{wrote ? '≠' : '='}</text>
            </g>
            <Mark x={802} y={470} r={24} ok={false} opacity={wrong} />
          </g>
        ) : (
          <Web time={time} w={w} value={value} line={line} reader={reader} flash={flash} />
        )}
      </Board>
      <Cut time={time} at={[at('line')]} />
    </>
  )
}

/** One value in the middle, a line in both directions to the cook, and one that only goes to the waiter. */
function Web({ time, w, value, line, reader, flash }: { time: number; w: (typeof words)['en']; value: number; line: number; reader: number; flash: number }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const named = time >= at('state')
  const bound = time >= at('binding')
  const asked = show('who', 'recap')
  const empty = time < at('press')
  return (
    <g>
      <text x={480} y={404} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{named ? '@State' : w.owner}</text>
      {flash > 0 && <rect x={396} y={410} width={168} height={102} rx={14} fill={color.cheese} opacity={flash} />}
      <Node x={480} y={461} width={150} height={84} size={50} text={`${value}`} fill={color.counter} ink="#fff" />
      <g opacity={line}>
        <Arrow from={[566, 446]} to={[676, 446]} stroke={color.counter} width={5} />
        <Arrow from={[676, 478]} to={[566, 478]} stroke={LINE} width={5} />
        <text x={810} y={404} fontSize={26} fontWeight={700} textAnchor="middle" fill={bound ? LINE : color.ink}>{bound ? '@Binding' : w.cook}</text>
        <Node x={810} y={461} width={250} height={84} size={empty ? 27 : 28} text={empty ? w.empty : named ? w.child : '+   −'} dashed={empty} fill={flash > 0.3 ? '#fff2c4' : '#e4eaf6'} stroke={LINE} />
      </g>
      <g opacity={reader}>
        <Arrow from={[394, 461]} to={[284, 461]} stroke={color.counter} width={5} />
        <text x={150} y={404} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{asked > 0.5 ? w.none : named ? w.child : w.waiter}</text>
        <Node x={150} y={461} width={250} height={84} size={28} text={w.reads} fill={flash > 0.3 ? '#fff2c4' : color.track} stroke={color.muted} />
      </g>
      <g opacity={asked}>
        <circle cx={556} cy={424} r={20} fill={color.sauce} />
        <text x={556} y={434} fontSize={28} fontWeight={750} textAnchor="middle" fill="#fff">?</text>
        <Mark x={928} y={424} r={19} ok opacity={ramp(time, at('who') + 4)} />
        <Mark x={268} y={424} r={19} ok opacity={ramp(time, at('who') + 4.4)} />
      </g>
    </g>
  )
}
