import type { ReactNode } from 'react'
import { fill } from '../../../engine/language'
import { during, ease, follow, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Caretaker, RoomFromAbove, RuleBar, TableFromAbove } from '../../../shop/IosParts'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { TopPizza } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
/** One step in the picture. The three rooms are 11, 8 and 15 steps wide. */
const STEP = 46
const FLOOR = { x: 206, y: 100, height: 226 }
const ROOMS = [11, 8, 15]
const TABLE = { y: 164, height: 96 }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const fixed = time < at('rules')
  const plan = time < at('solve') || time >= at('recap')
  const fight = time >= at('fight') && time < at('name')

  const room = follow(
    [
      [at('small') + 0.4, 11], [at('small') + 1.6, 8], [at('wide') + 0.4, 8], [at('wide') + 1.6, 15],
      [at('rules') - 0.01, 15], [at('rules'), 11], [at('fit') + 0.6, 11], [at('fit') + 1.8, 8], [at('fit') + 2.5, 8], [at('fit') + 4, 15], [at('fight') - 0.01, 15],
      [at('fight'), 8], [at('name') - 0.01, 8], [at('name'), 11], [at('recap') - 0.01, 11], [at('recap') + 0.8, 11], [at('recap') + 2, 15], [at('recap') + 3.4, 9],
    ],
    time, ease,
  )
  const width = room * STEP
  const table = fixed ? 4 * STEP : ((room - 3) / 2) * STEP
  const lefts = fixed ? [STEP, 6 * STEP] : [STEP, 2 * STEP + table]
  const shop = time < at('small') ? 0 : time < at('wide') ? 1 : 2
  const through = fixed && room < 9
  const ruled = (i: number) => (fixed ? 0 : time < at('fit') ? ramp(time, at('rules') + 1 + i * 1.3) : 1)
  // Two rules pull at the same table. It jumps from one to the other.
  const pulled = fight ? (Math.sin((time - at('fight')) * 3) > 0 ? 6 : 2) : 0

  return (
    <>
      <PlainWall />
      {plan && (
        <g>
          <RoomFromAbove x={FLOOR.x} y={FLOOR.y} width={width} height={FLOOR.height}>
            {fight ? (
              <TableFromAbove x={FLOOR.x + (pulled === 6 ? STEP : 3 * STEP)} y={TABLE.y} width={pulled * STEP} height={TABLE.height} bad>
                <TopPizza x={(pulled * STEP) / 2} y={TABLE.height / 2} r={26} />
              </TableFromAbove>
            ) : lefts.map((left, i) => (
              <TableFromAbove key={i} x={FLOOR.x + left} y={TABLE.y} width={table} height={TABLE.height} bad={i === 1 && through}>
                {[0.27, 0.73].map((part) => <TopPizza key={part} x={table * part} y={TABLE.height / 2} r={Math.min(26, table * 0.17)} />)}
              </TableFromAbove>
            ))}
          </RoomFromAbove>
          {fixed && lefts.map((left, i) => (
            <g key={i} opacity={ramp(time, at('open') + 1.4 + i * 1.2)}>
              <RuleBar from={FLOOR.x} to={FLOOR.x + left} y={i ? 304 : 124} text={i ? '6' : '1'} tone="#fff" />
            </g>
          ))}
          {!fixed && !fight && (
            <g>
              <RuleBar from={FLOOR.x} to={FLOOR.x + STEP} y={212} text="1" opacity={ruled(0)} />
              <RuleBar from={FLOOR.x + width - STEP} to={FLOOR.x + width} y={212} text="1" opacity={ruled(0)} />
              <RuleBar from={FLOOR.x + STEP + table} to={FLOOR.x + 2 * STEP + table} y={212} text="1" opacity={ruled(1)} />
              {lefts.map((left) => <RuleBar key={left} from={FLOOR.x + left} to={FLOOR.x + left + table} y={300} text="=" opacity={ruled(2)} />)}
            </g>
          )}
          {fight && (
            <g>
              <RuleBar from={FLOOR.x} to={FLOOR.x + STEP} y={212} text="1" broken={pulled === 2} />
              <RuleBar from={FLOOR.x + 7 * STEP} to={FLOOR.x + 8 * STEP} y={212} text="1" broken={pulled === 2} />
              <RuleBar from={FLOOR.x + 3 * STEP} to={FLOOR.x + 5 * STEP} y={300} text="2" broken={pulled === 6} />
              <Mark x={FLOOR.x + 8 * STEP + 58} y={212} r={30} ok={false} opacity={ramp(time, at('fight') + 3)} />
            </g>
          )}
          <Mark x={FLOOR.x + 8 * STEP + 7} y={212} r={26} ok={false} opacity={through ? ramp(time, at('small') + 2) * (1 - ramp(time, at('wide'), 0.4)) : 0} />
          {fixed && <text x={FLOOR.x + 12.5 * STEP} y={232} fontSize={56} fontWeight={750} textAnchor="middle" fill="#a8703f" opacity={ramp(time, at('wide') + 2)}>?</text>}
          {fixed && <Plate x={296} y={46} size={25} text={fill(w.shop, { n: shop + 1 })} fill={color.counter} />}
          {fixed && <Plate x={480} y={46} size={25} text={fill(w.steps, { n: ROOMS[shop]! })} fill="#8a5a00" />}
        </g>
      )}

      {time >= at('solve') && time < at('few') && <Turning time={time} />}
      {time >= at('few') && time < at('stacks') && <Trouble time={time} />}
      {time >= at('stacks') && time < at('ugly') && (['row', 'column', 'top'] as const).map((kind, i) => <Stack key={kind} x={250 + i * 250} kind={kind} opacity={ramp(time, at('stacks') + i * 1.4)} />)}
      {time >= at('ugly') && time < at('recap') && <Odd time={time} />}

      {time < at('name') || time >= at('ugly')
        ? <Person x={82} y={362} look={WAITER} time={time} mood={through || fight || (time >= at('ugly') && time < at('recap')) ? -0.6 : 0.7} arms={time < at('small') || (time >= at('rules') && time < at('fight')) ? 'point' : 'down'} />
        : <Caretaker x={82} y={362} time={time} arms={time < at('few') ? 'point' : 'down'} mood={time >= at('few') && time < at('stacks') ? -0.3 : 0.7} />}
      <Plate x={332} y={46} size={32} text="Auto Layout" opacity={show('name', 'solve') + show('recap')} />
      <Plate x={590} y={46} size={27} text="Constraint" fill={color.cheese} ink={color.ink} opacity={show('name', 'solve') * ramp(time, at('name') + 2.4)} />

      <Board>
        {fixed && ROOMS.map((steps, i) => (
          <Mini key={i} x={170 + i * 310} steps={steps} title={`${fill(w.shop, { n: i + 1 })}: ${fill(w.steps, { n: steps })}`} ruled={false}
            opacity={i === 0 ? 1 : ramp(time, at(i === 1 ? 'small' : 'wide') + 1.2)}
            mark={i === 0 ? true : i === 1 ? false : undefined} seen={ramp(time, i === 0 ? at('open') + 3.6 : at(i === 1 ? 'small' : 'wide') + 2.6)} />
        ))}
        <g opacity={show('fit', 'fight')}>
          {ROOMS.map((steps, i) => (
            <Mini key={i} x={170 + i * 310} steps={steps} title={`${fill(w.shop, { n: i + 1 })}: ${fill(w.steps, { n: steps })}`} ruled mark seen={ramp(time, at('fit') + [0.3, 2, 4][i]!)} />
          ))}
        </g>
        <g opacity={show('rules', 'fit') + show('name', 'solve')}>
          {[w.walls, w.gap, w.same].map((text, i) => {
            const named = time >= at('name')
            return (
              <g key={i} transform={`translate(${170 + i * 310} 0)`} opacity={named ? 1 : ramp(time, at('rules') + i * 1.6)}>
                <Node x={0} y={420} width={210} height={46} size={25} text={named ? `Constraint ${i + 1}` : `${w.rule} ${i + 1}`} fill={named ? color.cheese : color.ink} ink={named ? color.ink : '#fff'} />
                <Node x={0} y={482} width={290} height={54} size={24} text={text} fill="#fff" stroke={color.ink} />
              </g>
            )
          })}
        </g>
        <g opacity={show('fight', 'name')}>
          <Node x={230} y={428} width={340} height={56} size={26} text={w.both} fill={color.cheese} opacity={ramp(time, at('fight'))} />
          <Node x={730} y={428} width={340} height={56} size={26} text={w.wide} fill={color.cheese} opacity={ramp(time, at('fight') + 2)} />
          <Node x={230} y={496} width={170} height={48} size={27} text={fill(w.steps, { n: 6 })} opacity={ramp(time, at('fight'))} />
          <Node x={730} y={496} width={170} height={48} size={27} text={fill(w.steps, { n: 2 })} opacity={ramp(time, at('fight') + 2)} />
          <text x={480} y={484} fontSize={64} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('fight') + 3)}>≠</text>
        </g>
        <g opacity={show('solve', 'few')}>
          {[0, 1, 2].map((i) => <Node key={i} x={150} y={406 + i * 48} width={220} height={40} size={23} text={`Constraint ${i + 1}`} fill={color.cheese} />)}
          <Arrow from={[276, 454]} to={[346, 454]} width={5} opacity={ramp(time, at('solve') + 1)} />
          <Node x={430} y={454} width={136} height={92} size={36} text="iOS" fill={color.counter} ink="#fff" opacity={ramp(time, at('solve') + 1)} />
          <Arrow from={[512, 454]} to={[582, 454]} width={5} opacity={ramp(time, at('solve') + 2.2)} />
          <Node x={760} y={454} width={330} height={92} size={27} text={w.places} fill="#fff" stroke={color.leaf} opacity={ramp(time, at('solve') + 2.2)} />
        </g>
        <g opacity={show('few', 'stacks')}>
          {[[w.few, w.guess], [w.fight, w.ignore]].map(([cause, effect], i) => (
            <g key={i} opacity={ramp(time, i ? at('few') + 3.2 : at('few') + 0.4)}>
              <Node x={190} y={420 + i * 68} width={290} height={52} size={26} text={cause!} fill={color.cheese} />
              <Arrow from={[346, 420 + i * 68]} to={[410, 420 + i * 68]} width={5} />
              <Node x={560} y={420 + i * 68} width={280} height={52} size={26} text={effect!} fill="#fff" stroke={color.sauce} />
            </g>
          ))}
          <g opacity={ramp(time, at('few') + 4.6)}>
            <path d="M776 512L806 462L836 512Z" fill={color.cheese} stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
            <path d="M806 480V495M806 503V504" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
            <text x={806} y={446} fontSize={fitSize(w.warn, 25, 200)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.warn}</text>
          </g>
        </g>
        <g opacity={show('stacks', 'ugly')}>
          {[['HStack', w.row], ['VStack', w.column], ['ZStack', w.top]].map(([name, text], i) => (
            <g key={i} opacity={ramp(time, at('stacks') + i * 1.4)}>
              <Node x={250 + i * 250} y={424} width={180} height={52} size={29} text={name!} fill="#4b6cb0" ink="#fff" />
              <text x={250 + i * 250} y={492} fontSize={fitSize(text!, 25, 236)} fontWeight={650} textAnchor="middle" fill={color.ink}>{text}</text>
            </g>
          ))}
        </g>
        <g opacity={show('ugly', 'recap')}>
          {[[w.kept, true], [w.nice, false]].map(([text, ok], i) => (
            <g key={i} opacity={ramp(time, at('ugly') + (i ? 2.6 : 0))}>
              <Mark x={300} y={420 + i * 68} r={24} ok={Boolean(ok)} />
              <text x={346} y={430 + i * 68} fontSize={fitSize(String(text), 29, 400)} fontWeight={650} fill={color.ink}>{text}</text>
            </g>
          ))}
        </g>
        <g opacity={show('recap')}>
          {[[w.where, false], [w.how, true]].map(([text, ok], i) => (
            <g key={i} opacity={ramp(time, at('recap') + i * 1.8)}>
              <Mark x={250} y={420 + i * 68} r={24} ok={Boolean(ok)} />
              <Node x={500} y={420 + i * 68} width={420} height={54} size={28} text={String(text)} fill={ok ? color.cheese : '#fff'} stroke={ok ? color.ink : color.muted} dashed={!ok} />
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('rules'), at('fight'), at('name'), at('solve'), at('few'), at('stacks'), at('ugly'), at('recap')]} />
    </>
  )
}

/** A small plan of one room, for the board. */
function Mini({ x, steps, title, ruled, mark, seen, opacity = 1 }: { x: number; steps: number; title: string; ruled: boolean; mark?: boolean; seen: number; opacity?: number }) {
  if (opacity <= 0) return null
  const s = 14
  const left = -(steps * s) / 2
  const table = ruled ? (steps - 3) / 2 : 4
  return (
    <g transform={`translate(${x} 0)`} opacity={opacity}>
      <text y={406} fontSize={fitSize(title, 23, 280)} fontWeight={650} textAnchor="middle" fill={color.ink}>{title}</text>
      <rect x={left} y={426} width={steps * s} height={86} fill="#e8cfa2" stroke={color.counterDark} strokeWidth={6} />
      {[1, ruled ? 2 + table : 6].map((from, i) => <rect key={i} x={left + from * s} y={450} width={table * s} height={38} rx={5} fill={color.wood} stroke={!ruled && i === 1 && steps < 9 ? color.sauce : color.woodDark} strokeWidth={3} />)}
      {mark === undefined
        ? <text x={left + 12.6 * s} y={482} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.woodDark} opacity={seen}>?</text>
        : <Mark x={steps * s * 0.5 + (mark ? 6 : 24)} y={508} r={19} ok={mark} opacity={seen} />}
    </g>
  )
}

const CARDS = ['#f3b9a8', '#b9dcc4']

/** One part of an app: a pizza and a line of text. */
function Card({ x, y, width, height, order, dashed = false, children }: { x: number; y: number; width: number; height: number; order: number; dashed?: boolean; children?: ReactNode }) {
  const r = Math.min(26, width * 0.3, height * 0.26)
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={width} height={height} rx={8} fill={CARDS[order % 2]} stroke={dashed ? color.sauce : color.ink} strokeWidth={dashed ? 4 : 2.5} strokeDasharray={dashed ? '9 6' : undefined} />
      <TopPizza x={width / 2} y={height * 0.42} r={r} />
      <path d={`M${width * 0.25} ${height - 16}H${width * 0.75}`} stroke={color.ink} strokeWidth={6} strokeLinecap="round" />
      {children}
    </g>
  )
}

/** The phone turns, the rules stay the same, and the two cards find their new places. */
function Turning({ time }: { time: number }) {
  const turn = ramp(time, at('solve') + 2.4, 1.4)
  const width = mix(200, 460, turn)
  const height = mix(282, 220, turn)
  const x = 540 - width / 2
  const y = 176 - height / 2
  const gap = 28
  const card = (width - 3 * gap) / 2
  return (
    <Phone x={x} y={y} width={width} height={height}>
      {[0, 1].map((i) => <Card key={i} x={gap + i * (card + gap)} y={gap} width={card} height={height - 2 * gap} order={i} />)}
      <RuleBar from={2} to={gap} y={height / 2 + 34} />
      <RuleBar from={gap + card} to={2 * gap + card} y={height / 2 + 34} />
      <RuleBar from={width - gap} to={width - 2} y={height / 2 + 34} />
    </Phone>
  )
}

/** Left: nothing holds the card in its place. Right: two rules want different things. */
function Trouble({ time }: { time: number }) {
  const t = time - at('few')
  const second = ramp(time, at('few') + 3)
  const drift = Math.sin(t * 2.2)
  return (
    <g>
      <Phone x={250} y={40} width={230} height={276}>
        <Card x={65 + drift * 52} y={86 + Math.cos(t * 1.7) * 52} width={100} height={104} order={0} />
        <text x={115 + drift * 52} y={80 + Math.cos(t * 1.7) * 52} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text>
      </Phone>
      <Phone x={610} y={40} width={230} height={276} opacity={second}>
        <Card x={28} y={86} width={174} height={104} order={1} />
        <RuleBar from={2} to={28} y={138} />
        <RuleBar from={202} to={228} y={138} />
        <RuleBar from={84} to={146} y={222} text="2" broken opacity={ramp(time, at('few') + 3.6)} />
        <path d="M70 248L160 196" stroke={color.sauce} strokeWidth={7} strokeLinecap="round" opacity={ramp(time, at('few') + 4.8)} />
      </Phone>
    </g>
  )
}

/** Three ways to stack two cards. */
function Stack({ x, kind, opacity }: { x: number; kind: 'row' | 'column' | 'top'; opacity: number }) {
  const place = {
    row: [[12, 80, 78, 116], [100, 80, 78, 116]],
    column: [[42, 26, 106, 104], [42, 142, 106, 104]],
    top: [[22, 54, 114, 122], [58, 104, 114, 122]],
  }[kind] as [number, number, number, number][]
  return (
    <Phone x={x - 95} y={44} width={190} height={272} opacity={opacity}>
      {place.map(([cx, cy, cw, ch], i) => <Card key={i} x={cx} y={cy} width={cw} height={ch} order={i} />)}
    </Phone>
  )
}

/** The same rules on a very small and a very wide screen. */
function Odd({ time }: { time: number }) {
  const cards = (width: number, height: number) => {
    const card = (width - 60) / 2
    return [0, 1].map((i) => <Card key={i} x={20 + i * (card + 20)} y={24} width={card} height={height - 48} order={i} />)
  }
  return (
    <g>
      <Phone x={226} y={96} width={112} height={220} opacity={ramp(time, at('ugly') + 0.3)}>{cards(112, 220)}</Phone>
      <Phone x={410} y={176} width={510} height={140} opacity={ramp(time, at('ugly') + 1)}>{cards(510, 140)}</Phone>
    </g>
  )
}
