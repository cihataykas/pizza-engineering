import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { GlassPipe, SOUP, SoupBowl, SoupPot } from '../../../shop/NodeParts'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TOP = COUNTER_Y - 6
const GUESTS = [472, 582, 692, 802, 912] as const
const LOOKS = [3, 5, 6, 2, 4] as const
/** The pipe runs over the heads and has a tap between the guests. */
const PIPE = { y: 128, from: 256, to: 930 }
const LENGTH = PIPE.to - PIPE.from
const FLOW = at('pipe') + 1.6

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  if (time < at('pipe')) return <><Giant time={time} w={w} /><Cut time={time} at={[at('pipe')]} /></>

  const later = time >= at('name')
  const run = later ? 1 : clamp((time - FLOW) / 9)
  const parsley = time >= at('parsley')
  // Bowls fill one after another, from left to right.
  const bowl = (i: number) => later ? 1 : clamp((time - FLOW - ((GUESTS[i]! + 54 - PIPE.from) / LENGTH) * 9 - 0.2) / 1.4)
  const cooked = later ? 1 : clamp((time - at('pipe')) / 17)

  return (
    <>
      <PlainWall />
      {/* The kitchen is a little higher than the tables. */}
      <g transform="translate(0 -72)">
        <Cook x={92} time={time} pose="making" mood={0.9} />
        <Bench x={24} width={250} />
        <SoupPot x={188} y={TOP} width={92} height={74} full={0.72} time={time} />
      </g>
      <rect x={10} y={294} width={280} height={14} rx={4} fill={color.woodDark} />
      <path d="M34 306V360M266 306V360" stroke={color.woodDark} strokeWidth={14} />
      {GUESTS.map((x, i) => (
        <Person key={x} x={x} y={326} look={LOOKS[i]!} time={time} scale={0.84} mood={bowl(i) > 0.9 ? 1 : 0} arms={bowl(i) > 0.9 ? 'hold' : 'down'} />
      ))}
      <path d={`M400 0V${PIPE.y - 12}M640 0V${PIPE.y - 12}M880 0V${PIPE.y - 12}`} stroke="#7f9399" strokeWidth={5} />
      {GUESTS.map((x) => (
        <g key={x}>
          <path d={`M${x - 54} ${PIPE.y}V214`} stroke="#7f9399" strokeWidth={14} />
          <path d={`M${x - 54} ${PIPE.y}V214`} stroke="#eaf5f1" strokeWidth={8} />
          {run * LENGTH + PIPE.from > x - 54 && <path d={`M${x - 54} ${PIPE.y}V${TOP - 18}`} stroke={SOUP} strokeWidth={5} strokeDasharray="12 12" strokeDashoffset={-time * 70} />}
        </g>
      ))}
      <GlassPipe d={`M244 ${PIPE.y}H${PIPE.to}`} length={LENGTH + 12} time={time} run={run} />
      {parsley && <Parsley time={time} x={336} from={later ? -10 : at('parsley')} />}
      <Table x={384} width={566} />
      {GUESTS.map((x, i) => <SoupBowl key={x} x={x - 54} y={TOP} full={bowl(i)} time={time} />)}
      <Plate x={640} y={42} size={32} text="Stream" opacity={show('name', 'pipeline') + show('cut')} />
      <Plate x={640} y={42} size={32} text="Pipeline" opacity={show('pipeline', 'cut')} />

      <Board>
        {!later && <Progress time={time} w={w} cooked={cooked} eaten={Math.max(0, cooked - 0.14)} />}
        <g opacity={show('name', 'memory')}><Chunks time={time} since={time - at('name')} /></g>
        <Memory time={time} w={w} opacity={show('memory', 'pipeline')} />
        <g opacity={show('pipeline', 'cut')}>
          {[w.read, w.press, w.save].map((text, i) => (
            <g key={i} opacity={ramp(time, at('pipeline') + 0.3 + i * 1.6)}>
              <Node x={160 + i * 320} y={456} width={190} height={78} size={29} text={text} fill={[color.counter, '#d9930d', color.leaf][i]} ink="#fff" />
              {i > 0 && (
                <g>
                  <GlassPipe d={`M${-60 + i * 320} 456H${60 + i * 320}`} length={120} time={0} run={0} width={24} />
                  {[0, 1, 2].map((n) => {
                    const go = (time * 0.7 + n / 3) % 1
                    const size = i === 1 ? 16 : 10
                    return <rect key={n} x={-58 + i * 320 + go * 100} y={456 - size / 2} width={size} height={size} rx={2.5} fill={SOUP} opacity={Math.sin(go * Math.PI)} />
                  })}
                </g>
              )}
            </g>
          ))}
        </g>
        <Halves time={time} parts={[w.half, w.rest]} opacity={show('cut', 'recap')} />
        <g opacity={show('recap')}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const come = ramp(time, at('recap') + 0.3 + i * 0.9, 0.5)
            const used = ramp(time, at('recap') + 1.3 + i * 0.9, 0.4)
            return (
              <g key={i}>
                <rect x={96 + i * 132} y={424} width={108} height={64} rx={9} fill={color.track} stroke={color.muted} strokeWidth={2} strokeDasharray="6 5" />
                <rect x={96 + i * 132} y={424} width={108} height={64} rx={9} fill={SOUP} opacity={come} />
                <text x={150 + i * 132} y={466} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={0.35 + come * 0.65}>{i + 1}</text>
                <Mark x={196 + i * 132} y={424} r={17} ok opacity={used} />
              </g>
            )
          })}
        </g>
      </Board>
      <Plate x={640} y={42} size={32} text="Stream" opacity={show('recap')} />
      <Cut time={time} at={[at('pipe')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** Everything in one pot: the cook stands behind it on a stool. */
function Giant({ time, w }: { time: number; w: Words }) {
  const full = clamp((time - 0.6) / (at('wait') + 3.6))
  const lift = time > at('heavy') + 1 ? Math.max(0, Math.sin((time - at('heavy') - 1) * 2.6)) : 0
  return (
    <>
      <PlainWall />
      <g transform="translate(0 -88)"><Cook x={262} time={time} pose={full < 1 ? 'making' : 'standing'} mood={full < 1 ? 0.6 : 0} /></g>
      <path d={`M${262 + Math.sin(time * 7) * (full < 1 ? 8 : 0)} 158L${292 + Math.sin(time * 7) * (full < 1 ? 14 : 0)} 208`} stroke={color.woodDark} strokeWidth={9} strokeLinecap="round" />
      <g transform={`rotate(${-lift * 1.6} 150 358)`}>
        <SoupPot x={262} y={358} width={252} height={178} full={full} time={time} />
      </g>
      <Person x={mix(620, 450, ramp(time, at('heavy') + 0.1, 0.9))} y={364} look={WAITER} time={time} walking={time > at('heavy') + 0.1 && time < at('heavy') + 1} facing={-1} mood={time > at('heavy') + 1 ? -0.8 : 0.2} arms={time > at('heavy') + 1 ? 'point' : 'down'} opacity={time < at('heavy') ? 0 : ramp(time, at('heavy'), 0.3)} />
      {GUESTS.slice(2).map((x, i) => (
        <Person key={x} x={x} y={326} look={LOOKS[i + 2]!} time={time} scale={0.84} mood={time > at('wait') + 1.5 ? -0.8 : 0.3} arms={time > at('wait') + 1.5 && i === 1 ? 'wave' : 'down'} />
      ))}
      <Table x={594} width={356} />
      {GUESTS.slice(2).map((x) => <SoupBowl key={x} x={x - 54} y={TOP} full={0} time={time} />)}
      <Bubble x={450} y={176} shift={30} text={w.heavy} opacity={time > at('heavy') + 1.6 ? ramp(time, at('heavy') + 1.6, 0.3) : 0} />
      <Board>
        <Progress time={time} w={w} cooked={full} eaten={0} />
      </Board>
    </>
  )
}

/** How much soup is made, and how many of the hundred bowls are served. */
function Progress({ time, w, cooked, eaten }: { time: number; w: Words; cooked: number; eaten: number }) {
  return (
    <g>
      {[[w.cooked, cooked, '#c4650f'], [w.eaten, eaten, color.leaf]].map(([name, value, fill], i) => (
        <g key={i}>
          <RowLabel y={432 + i * 66}>{name}</RowLabel>
          <Track x={170} y={398 + i * 66} width={600} height={50} />
          {Number(value) > 0.01 && <rect x={170} y={398 + i * 66} width={600 * Number(value)} height={50} rx={6} fill={String(fill)} />}
          <text x={862} y={432 + i * 66} fontSize={28} fontWeight={750} textAnchor="middle" fill={i === 1 && value === 0 && time > 3 ? color.sauce : color.ink}>{Math.floor(Number(value) * 100)} / 100</text>
        </g>
      ))}
    </g>
  )
}

/** Small pieces pass by, one after another. */
function Chunks({ time, since }: { time: number; since: number }) {
  return (
    <g>
      <clipPath id="node-chunks"><rect x={40} y={390} width={880} height={130} /></clipPath>
      <path d="M40 496H880" stroke={color.muted} strokeWidth={5} strokeLinecap="round" />
      <path d="M868 484L884 496L868 508" stroke={color.muted} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <g clipPath="url(#node-chunks)">
        {Array.from({ length: 9 }, (_, i) => {
          const x = -120 + ((time * 56 + i * 124) % 1116)
          return (
            <g key={i} transform={`translate(${x} 0)`} opacity={ramp(since, 0.2, 0.6)}>
              <rect y={418} width={106} height={62} rx={9} fill={SOUP} />
              <text x={53} y={458} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>chunk</text>
            </g>
          )
        })}
      </g>
    </g>
  )
}

/** A long file, and the small part of it that is in memory now. */
function Memory({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const go = clamp((time - at('memory') - 1) / 5.5)
  const x = 170 + go * 640
  return (
    <g opacity={opacity}>
      <RowLabel y={432}>{w.file}</RowLabel>
      <Track x={170} y={398} width={690} height={50} />
      <rect x={170} y={398} width={x - 170} height={50} rx={6} fill="#c9d7d2" />
      <rect x={x} y={392} width={50} height={62} rx={7} fill={SOUP} stroke={color.ink} strokeWidth={4} />
      <text x={912} y={432} fontSize={25} fontWeight={750} textAnchor="middle" fill={color.ink}>10 GB</text>
      <text x={28} y={508} fontSize={fitSize(w.memory, 25, 136)} fontWeight={650} fill={color.ink}>{w.memory}</text>
      <Track x={170} y={474} width={690} height={50} />
      <rect x={170} y={474} width={50} height={50} rx={7} fill={SOUP} />
      <Mark x={256} y={499} r={18} ok opacity={ramp(time, at('memory') + 3.4)} />
    </g>
  )
}

/** One word cut in two by the end of a chunk, then joined again. */
function Halves({ time, parts, opacity }: { time: number; parts: string[]; opacity: number }) {
  if (opacity <= 0) return null
  const cut = ramp(time, at('cut') + 2.6, 0.7)
  const join = ramp(time, at('cut') + 5, 0.7)
  const gap = (cut - join) * 54
  return (
    <g opacity={opacity}>
      {parts.map((text, i) => (
        <g key={text} transform={`translate(${i ? gap : -gap} 0)`}>
          <rect x={i ? 422 : 178} y={410} width={i ? 360 : 240} height={76} rx={10} fill={i ? '#f7b877' : SOUP} />
          <text className="code" x={i ? 432 : 408} y={461} fontSize={38} fontWeight={700} textAnchor={i ? 'start' : 'end'} fill={color.ink}>{text}</text>
        </g>
      ))}
      <path d="M420 394V502" stroke={color.sauce} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" opacity={cut * (1 - join)} />
      <Mark x={420} y={510} r={18} ok opacity={join} />
    </g>
  )
}

/** A box on the pipe that lets green leaves fall in. */
function Parsley({ x, time, from }: { x: number; time: number; from: number }) {
  const land = ramp(time, from + 0.3, 0.6)
  return (
    <g opacity={land}>
      <g transform={`translate(${x} ${mix(80, 112, land)})`}>
        <path d="M-34-52H34L12-4H-12Z" fill="#dfe9e6" stroke="#7f9399" strokeWidth={3} strokeLinejoin="round" />
        <path d="M-28-52Q-30-70-14-66Q-8-80 4-70Q18-78 20-64Q32-62 28-52Z" fill={color.leaf} />
      </g>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
        const start = from + 1.2 + i * 0.7
        if (time < start) return null
        const go = ((time - start) * 80) % 560
        return <path key={i} transform={`translate(${x + go} ${PIPE.y + Math.sin(go * 0.06 + i) * 3}) rotate(${go * 2})`} d="M-7 0Q0-7 7 0Q0 7-7 0Z" fill={color.leaf} stroke="#fff" strokeWidth={1.4} />
      })}
    </g>
  )
}
