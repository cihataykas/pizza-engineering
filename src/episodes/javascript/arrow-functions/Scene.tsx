import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Spoon } from '../../../shop/Dishes'
import { Drawer } from '../../../shop/Drawers'
import { StepRow } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Gadget } from '../../../shop/Library'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { ADA, BigCard, Compare, Leads, LEO, MIA, MiniOven, NamedCounter, Sticky } from '../../../shop/ScriptParts'
import { PlainWall } from '../../../shop/Station'
import { Blueprint } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const ADAS = 160
const LEOS = 800
const NEW = 590

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const kinds = (time >= at('name') && time < at('good')) || time >= at('recap')
  return (
    <>
      <PlainWall tint={kinds ? '#b9cdf0' : undefined} />
      {time < at('build') ? <Whose {...part} />
        : time < at('name') ? <Build {...part} />
        : kinds ? <Kinds {...part} />
        : time < at('class') ? <Later {...part} />
        : <Many {...part} />}
      <Plate x={480} y={42} size={34} text="class" opacity={show('class', 'recap')} />
      <Board>
        {time < at('card') ? <Question {...part} />
          : time < at('build') ? <Answers {...part} />
          : time < at('fail') ? <StepRow y={420} steps={[w.place, w.isHere, w.oven, w.sign]} now={clamp((time - at('build') - 0.6) / 1.5, 0, 4)} />
          : time < at('name') ? <Lost {...part} />
          : kinds ? <Compare head={['function', 'arrow function']} headShown={ramp(time, at('name') + 0.4)} rows={[
            { name: w.own, cells: [true, false] }, { name: 'new', cells: [true, 'TypeError'] }, { name: 'prototype', cells: [true, false] },
          ]} shown={ramp(time, at('name') + 3) + ramp(time, at('new') + 4) + ramp(time, at('proto') + 2)} />
          : time < at('class') ? (
            <g>
              <Leads y={452} from={w.later} to={w.still} ok opacity={ramp(time, at('good') + 2.4)} size={32} height={74} />
            </g>
          ) : (
            <g>
              <Node x={150} y={452} width={190} height={82} size={34} text="class" fill="#2f5f9e" ink="#fff" />
              {['Ada', 'Leo', 'Mia'].map((name, i) => <g key={name} opacity={ramp(time, at('class') + 1.4 + i)}><Arrow from={[262, 452]} to={[372, 412 + i * 40]} /><Node x={600} y={412 + i * 42} width={430} height={36} size={26} text={`new: ${name}`} fill="#dcefe4" /></g>)}
            </g>
          )}
      </Board>
      <Cut time={time} at={[at('build'), at('name'), at('good'), at('class'), at('recap')]} />
    </>
  )
}

/** Two counters, one pizza, and a note that says “my”. */
function Whose({ time, w }: Part) {
  const sticky = time >= at('note')
  const card = time >= at('card') && !sticky
  const start = sticky ? at('note') : at('card')
  const move = card || sticky ? ease(clamp((time - start - 3.2) / 1.2)) : 0
  const noteX = card || sticky ? mix(ADAS + 104, LEOS - 104, move) : 480
  // With the card, the pizza follows the holder. With the sticky note, it stays with Ada.
  const pizzaX = time < at('card') ? 480 : card ? mix(mix(480, ADAS - 44, ease(clamp((time - start - 0.6) / 1.2))), LEOS + 44, ease(clamp((time - start - 4.4) / 1.2))) : mix(LEOS + 44, ADAS - 44, ease(clamp((time - start - 1.4) / 1.4)))
  const leo = move > 0.9
  const onWay = pizzaX > ADAS - 40 && pizzaX < LEOS + 40
  return (
    <g>
      <Person x={ADAS} y={344} look={ADA} time={time} mood={0.7} arms={(card || sticky) && move < 0.1 ? 'hold' : 'down'} />
      <Person x={LEOS} y={344} look={LEO} time={time} mood={0.7} facing={-1} arms={leo ? 'hold' : 'down'} />
      <NamedCounter x={ADAS} name="Ada" tone="#8a5a00" />
      <NamedCounter x={LEOS} name="Leo" tone="#2f5f9e" />
      <Person x={480} y={362} look={WAITER} time={time} mood={time < at('card') ? -0.1 : 0.7} arms="hold" />
      <Pizza x={pizzaX} y={onWay ? 292 : 246} size={36} order={0} baked={0.9} />
      <Bubble x={480} y={166} text={w.whose} size={27} opacity={ramp(time, 2.6) * (1 - ramp(time, at('card') - 0.4))} />
      {time < at('card') && <Sticky x={640} y={70} width={176} height={84} size={25} text={w.my} turn={3} opacity={ramp(time, 0.6)} />}
      {card && <BigCard x={noteX} y={108 - Math.sin(move * Math.PI) * 40} text={w.mine} size={30} opacity={ramp(time, start + 0.2)} />}
      {sticky && (
        <g>
          <Sticky x={noteX} y={112 - Math.sin(move * Math.PI) * 40} text={w.mine} size={29} opacity={ramp(time, start + 0.2)} />
          {leo && <Arrow from={[noteX - 66, 158]} to={[ADAS + 74, 214]} stroke="#d9930d" width={6} grow={ramp(time, start + 4.6, 1)} />}
        </g>
      )}
    </g>
  )
}

function Question({ time, w }: Part) {
  return (
    <g>
      <Node x={250} y={452} width={330} height={80} size={34} text={w.my} fill="#ffe27a" opacity={ramp(time, 1)} />
      <text x={460} y={465} fontSize={36} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={ramp(time, 1.6)}>= ?</text>
      <Node x={690} y={418} width={370} height={58} size={30} text={w.adas} opacity={ramp(time, 2.4)} />
      <Node x={690} y={488} width={370} height={58} size={30} text={w.leos} opacity={ramp(time, 2.9)} />
    </g>
  )
}

function Answers({ time, w }: Part) {
  const sticky = time >= at('note')
  const start = at(sticky ? 'note' : 'card')
  return (
    <g>
      {[[w.adaHas, w.adas], [w.leoHas, sticky ? w.adas : w.leos]].map(([from, to], i) => (
        <Leads key={i} y={418 + i * 70} x={[310, 710]} from={from!} to={to!} size={29} opacity={ramp(time, start + 1.6 + i * 3.2)}
          icon={sticky ? <Sticky x={0} y={-24} width={52} height={48} text={w.mine} size={20} /> : <BigCard x={0} y={-24} width={62} height={48} text={w.mine} size={20} />} />
      ))}
    </g>
  )
}

/** The empty place on the right becomes a counter, or stays empty. */
function Build({ time, w }: Part) {
  const fail = time >= at('fail')
  const start = at(fail ? 'fail' : 'build')
  const step = fail ? 0 : (time - start - 0.6) / 1.5
  return (
    <g>
      <Person x={ADAS} y={344} look={ADA} time={time} mood={0.6} />
      <NamedCounter x={ADAS} name="Ada" tone="#8a5a00" />
      <Person x={NEW} y={344} look={MIA} time={time} mood={1} opacity={clamp(step - 3.2)} />
      <NamedCounter x={NEW} width={280} name="Mia" tone={color.counter} drawn={clamp((step - 1.4) * 2)} sign={clamp(step - 3)} />
      <MiniOven x={NEW + 88} time={time} size={0.86} opacity={clamp(step - 2.2)} />
      <Person x={872} y={362} look={OWNER} time={time} facing={-1} mood={fail && time > start + 3 ? -0.5 : 0.8} arms="point" />
      {fail ? (
        <g>
          <Sticky x={NEW} y={92} text={w.mine} size={29} opacity={ramp(time, start + 0.4)} />
          <Arrow from={[NEW - 66, 140]} to={[ADAS + 76, 208]} stroke="#d9930d" width={7} grow={ramp(time, start + 1.8, 1)} />
          <Mark x={NEW} y={308} ok={false} r={32} opacity={ramp(time, start + 3.6)} />
        </g>
      ) : (
        <g>
          <BigCard x={NEW} y={54} text={w.mine} size={30} opacity={ramp(time, start + 0.2) * (1 - clamp(step - 3))} />
          <Arrow from={[NEW, 156]} to={[NEW, 240]} stroke="#2f5f9e" width={7} grow={clamp(step - 0.8)} opacity={1 - clamp((step - 2) * 2)} />
        </g>
      )}
    </g>
  )
}

function Lost({ time, w }: Part) {
  const start = at('fail')
  return (
    <g>
      <Leads y={418} from={w.mine} to={w.adas} x={[310, 710]} opacity={ramp(time, start + 1.8)} icon={<Sticky x={0} y={-24} width={52} height={48} />} />
      <Leads y={488} from={w.newOne} to={w.nobody} x={[310, 710]} ok={false} opacity={ramp(time, start + 3.8)} />
    </g>
  )
}

/** The card and the sticky note, with their real names. */
function Kinds({ time, w }: Part) {
  const recap = time >= at('recap')
  const build = time >= at('new') && time < at('proto')
  const proto = time >= at('proto') && !recap
  const named = recap || time >= at('name') + 2 ? 1 : 0
  const go = build ? ramp(time, at('new') + 1.4, 1.2) : 0
  return (
    <g>
      <Plate x={250} y={42} size={31} text="function" opacity={ramp(time, at('name') + 0.4)} />
      <Plate x={710} y={42} size={31} text="arrow function" opacity={recap ? 1 : ramp(time, at('name') + 3)} />
      <BigCard x={250} y={84} width={150} height={96} size={36} text={named ? 'this' : w.mine} />
      <Sticky x={710} y={84} width={130} height={96} size={36} text={named ? 'this' : w.mine} />
      {!build && !proto && (
        <g>
          <Person x={250} y={362} look={recap ? MIA : LEO} time={time} mood={0.8} scale={0.94} arms="hold" />
          <Person x={860} y={362} look={ADA} time={time} mood={0.8} scale={0.94} facing={-1} arms="point" />
          <Arrow from={[782, 134]} to={[836, 190]} stroke="#d9930d" width={7} grow={ramp(time, (recap ? at('recap') : at('name')) + 4, 0.8)} />
          <Arrow from={[250, 180]} to={[250, 198]} stroke="#2f5f9e" width={6} />
          {recap && <Plate x={600} y={262} size={25} text={w.borrowed} fill="#fffdf6" ink={color.ink} opacity={ramp(time, at('recap') + 3)} />}
        </g>
      )}
      {build && (
        <g>
          {[250, 710].map((x, i) => (
            <g key={x}>
              <NamedCounter x={x} width={220} name="Mia" drawn={i ? 0 : ramp(time, at('new') + 3)} />
              {!i && <MiniOven x={x + 50} time={time} size={0.68} opacity={ramp(time, at('new') + 3.6)} />}
              <Node x={x - 150} y={mix(120, 214, go)} width={96} height={48} size={30} text="new" fill={color.leaf} ink="#fff" opacity={ramp(time, at('new') + 0.4)} />
              <Arrow from={[x, 238]} to={[x, 188]} stroke={i ? color.muted : '#2f5f9e'} width={6} opacity={ramp(time, at('new') + 2.4)} />
            </g>
          ))}
          <Mark x={710} y={212} ok={false} r={24} opacity={ramp(time, at('new') + 4.4)} />
          <Plate x={710} y={318} size={27} text="TypeError" fill={color.sauce} opacity={ramp(time, at('new') + 5)} />
        </g>
      )}
      {proto && (
        <g>
          <Drawer x={140} y={226} width={220} height={74} open={ramp(time, at('proto') + 2, 1)} tone={color.wood}>
            <g transform="translate(0 -40)"><Spoon x={-56} y={0} fill={color.sauce} turn={-14} /><Spoon x={0} y={0} fill={color.leaf} /><Spoon x={56} y={0} fill="#d9930d" turn={14} /></g>
          </Drawer>
          <Plate x={250} y={322} size={25} text="prototype" opacity={ramp(time, at('proto') + 1)} />
          <rect x={600} y={226} width={220} height={74} rx={6} fill="none" stroke={color.ink} strokeWidth={4} strokeDasharray="12 10" opacity={ramp(time, at('proto') + 0.6)} />
          <Mark x={710} y={263} ok={false} r={24} opacity={ramp(time, at('proto') + 1.6)} />
        </g>
      )}
    </g>
  )
}

/** The note hangs on an alarm clock. When it rings, “my” still means Ada. */
function Later({ time, w }: Part) {
  const ring = time > at('good') + 4 && time < at('good') + 6.4
  const go = ease(clamp((time - at('good') - 5) / 1.2))
  return (
    <g>
      <Person x={ADAS + 30} y={344} look={ADA} time={time} mood={go > 0.9 ? 1 : 0.5} />
      <NamedCounter x={ADAS + 30} name="Ada" tone="#8a5a00" />
      <Person x={870} y={362} look={LEO} time={time} mood={0.4} facing={-1} />
      <rect x={500} y={262} width={190} height={14} rx={4} fill={color.wood} /><path d="M520 276V362M670 276V362" stroke={color.woodDark} strokeWidth={12} />
      <g transform={`translate(${ring ? Math.sin(time * 50) * 3 : 0} 0)`}><Gadget kind="clock" x={560} y={262} time={time} size={1.25} /></g>
      <Sticky x={700} y={150} text="this" size={30} width={92} height={80} turn={4} />
      {ring && <path d="M492 190Q478 214 492 238M628 190Q642 214 628 238" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" fill="none" />}
      {go > 0 && <Pizza x={mix(600, ADAS - 14, go)} y={246 - Math.sin(go * Math.PI) * 60} size={34} order={0} baked={0.9} />}
      <Bubble x={870} y={168} shift={-20} text="this" size={25} opacity={ramp(time, at('good') + 2) * (1 - ramp(time, at('good') + 4))} />
      <Plate x={560} y={60} size={27} text={w.later} opacity={ramp(time, at('good') + 1)} />
    </g>
  )
}

function Many({ time }: Part) {
  return (
    <g>
      <Blueprint x={150} y={176} width={210} height={150} drawn={ramp(time, at('class') + 0.4, 1.2)} label="class" />
      {['Ada', 'Leo', 'Mia'].map((name, i) => {
        const x = 380 + i * 215
        const drawn = ramp(time, at('class') + 1.6 + i)
        return (
          <g key={name}>
            <Person x={x} y={344} look={[ADA, LEO, MIA][i]!} time={time} mood={0.9} opacity={drawn} />
            <NamedCounter x={x} width={184} name={name} drawn={drawn} />
            <MiniOven x={x + 58} time={time} size={0.6} opacity={drawn} />
          </g>
        )
      })}
    </g>
  )
}
