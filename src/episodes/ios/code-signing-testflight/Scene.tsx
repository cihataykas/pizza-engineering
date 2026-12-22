import type { ReactNode } from 'react'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Caretaker, HouseDoor, Seal, Stamp, StreetWall } from '../../../shop/IosParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { TopPizza } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import { PizzaBox } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type Words = (typeof words)['en']
const { at } = script
const TABLE = 258

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const between = (from: string, to?: string) => time >= at(from) && (to === undefined || time < at(to))
  return (
    <>
      {between('open', 'seal') && <Swapped time={time} w={w} />}
      {between('seal', 'broken') && <Stamping time={time} w={w} />}
      {(between('broken', 'taste') || between('name', 'cert') || between('recap')) && <AtTheDoor time={time} w={w} />}
      {between('cert', 'testflight') && <Certificate time={time} w={w} />}
      {(between('taste', 'name') || between('testflight', 'review')) && <Tasting time={time} w={w} phones={between('testflight')} />}
      {between('review', 'taste2') && <Review time={time} w={w} />}
      {between('taste2', 'recap') && <Burnt time={time} w={w} />}
      <Plate x={250} y={48} size={30} text="Code signing" opacity={show('name', 'cert') + show('recap')} />
      <Plate x={480} y={40} size={30} text="Certificate" fill="#8a5a00" opacity={show('cert', 'testflight')} />
      <Plate x={480} y={40} size={30} text="TestFlight" fill="#4b6cb0" opacity={show('testflight', 'review')} />
      <Plate x={250} y={48} size={30} text="Review" fill={color.counter} opacity={show('review', 'taste2')} />

      <Board>
        <g opacity={show('open', 'swap')}>
          <Node x={190} y={454} width={250} height={70} size={30} text={w.name} fill="#e3b777" />
          <text x={480} y={464} fontSize={fitSize(w.wrote, 30, 240)} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('open') + 2.4)}>{w.wrote}</text>
          {w.answers.map((text, i) => <Node key={text} x={770} y={420 + i * 68} width={280} height={52} size={27} text={text} fill="#fff" stroke={color.ink} dashed opacity={ramp(time, at('open') + 3.2 + i * 1)} />)}
        </g>
        <g opacity={show('swap', 'same')}>
          {[w.before, w.after].map((text, i) => (
            <g key={text} opacity={i ? ramp(time, at('swap') + 3.4) : 1}>
              <text x={230 + i * 380} y={464} fontSize={fitSize(text, 28, 210)} fontWeight={650} textAnchor="end" fill={color.ink}>{text}</text>
              <TopPizza x={300 + i * 380} y={454} r={40} baked={i ? 2 : 1} plate="#e3b777" />
              {i === 1 && <Arrow from={[364, 454]} to={[408, 454]} width={5} />}
            </g>
          ))}
          <Mark x={776} y={454} r={27} ok={false} opacity={ramp(time, at('swap') + 4)} />
        </g>
        <g opacity={show('same', 'seal')}>
          {[w.outside, w.inside].map((text, row) => (
            <g key={text} opacity={row ? ramp(time, at('same') + 2.6) : 1}>
              <text x={120} y={430 + row * 72} fontSize={28} fontWeight={650} fill={color.ink}>{text}</text>
              {[0, 1].map((i) => row
                ? <TopPizza key={i} x={400 + i * 260} y={492} r={27} baked={i ? 2 : 1} plate="#e3b777" />
                : <Node key={i} x={400 + i * 260} y={420} width={170} height={48} size={24} text={w.name} fill="#e3b777" />)}
              <text x={530} y={434 + row * 72} fontSize={44} fontWeight={750} textAnchor="middle" fill={row ? color.sauce : color.leaf}>{row ? '≠' : '='}</text>
            </g>
          ))}
        </g>
        <g opacity={show('seal', 'broken')}>
          {[w.stamp, w.others].map((text, i) => (
            <g key={text} transform={`translate(${i * 450} 0)`} opacity={i ? ramp(time, at('seal') + 3.2) : 1}>
              <Node x={170} y={454} width={230} height={66} size={28} text={text} fill={i ? color.track : color.cheese} />
              <Arrow from={[296, 454]} to={[346, 454]} width={5} opacity={ramp(time, at('seal') + 2)} />
              {i ? <Mark x={394} y={454} r={29} ok={false} /> : <Seal x={402} y={454} r={36} opacity={ramp(time, at('seal') + 2)} />}
            </g>
          ))}
        </g>
        <g opacity={show('broken', 'taste')}>
          {[w.whole, w.broken].map((text, i) => {
            const seen = ramp(time, at('broken') + (i ? 1.6 : 0.2))
            return (
              <g key={text} transform={`translate(0 ${i * 70})`} opacity={seen}>
                <Seal x={120} y={420} r={25} broken={i} />
                <text x={176} y={430} fontSize={fitSize(text, 28, 250)} fontWeight={650} fill={color.ink}>{text}</text>
                <Arrow from={[440, 420]} to={[520, 420]} width={5} />
                <Mark x={562} y={420} r={24} ok={i === 0} />
                <text x={604} y={430} fontSize={fitSize(i ? w.out : w.enter, 28, 320)} fontWeight={650} fill={color.ink}>{i ? w.out : w.enter}</text>
              </g>
            )
          })}
        </g>
        <Steps opacity={show('taste', 'name')} time={time} start={at('taste')} gap={1.7} steps={[<TopPizza key="a" x={0} y={454} r={33} />, <Faces key="b" />, <Node key="c" x={0} y={454} width={220} height={66} size={27} text={w.fix} fill={color.cheese} />]} />
        <Steps opacity={show('name', 'cert')} time={time} start={at('name')} gap={1.9} steps={[
          <g key="a"><Node x={-42} y={454} width={170} height={66} size={28} text={w.app} fill="#e3b777" /><Seal x={78} y={454} r={29} /></g>,
          <Node key="b" x={0} y={454} width={236} height={66} size={27} text={w.check} fill={color.counter} ink="#fff" />,
          <g key="c"><Node x={0} y={454} width={230} height={66} size={27} text={w.runs} fill="#fff" stroke={color.leaf} /><Mark x={112} y={424} r={20} ok /></g>,
        ]} />
        <g opacity={show('cert', 'testflight')}>
          <Node x={220} y={454} width={320} height={72} size={29} text={w.apple} fill="#fff" stroke={color.ink} opacity={ramp(time, at('cert') + 2.6)} />
          <Arrow from={[394, 454]} to={[482, 454]} width={5} opacity={ramp(time, at('cert') + 2.6)} />
          <Node x={710} y={454} width={430} height={72} size={30} text="Certificate" fill={color.cheese} />
          <Seal x={880} y={454} r={27} />
        </g>
        <Steps opacity={show('testflight', 'review')} time={time} start={at('testflight') + 0.3} gap={1.7} steps={[
          <Node key="a" x={0} y={454} width={200} height={66} size={28} text="TestFlight" fill="#4b6cb0" ink="#fff" />,
          <g key="b"><Faces /><text y={518} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.testers}</text></g>,
          <Node key="c" x={0} y={454} width={220} height={66} size={27} text={w.fix} fill={color.cheese} />,
        ]} />
        <Steps opacity={show('review', 'taste2')} time={time} start={at('review') + 0.2} gap={1.9} steps={[
          <Node key="a" x={0} y={454} width={220} height={66} size={28} text="TestFlight" fill="#fff" stroke="#4b6cb0" />,
          <Node key="b" x={0} y={454} width={220} height={66} size={28} text={w.reviewer} fill={color.counter} ink="#fff" />,
          <g key="c"><Node x={0} y={454} width={220} height={66} size={28} text="App Store" fill={color.cheese} /><Mark x={108} y={424} r={20} ok /></g>,
        ]} />
        <g opacity={show('taste2', 'recap')}>
          {[w.signed, w.perfect].map((text, i) => (
            <g key={text} opacity={ramp(time, at('taste2') + (i ? 3.4 : 0.4))}>
              {i === 0 ? <Seal x={270} y={420} r={26} /> : <TopPizza x={270} y={490} r={25} baked={2} plate="#e3b777" />}
              <text x={330} y={430 + i * 70} fontSize={29} fontWeight={650} fill={color.ink}>{text}</text>
              <Mark x={640} y={420 + i * 70} r={24} ok={i === 0} />
            </g>
          ))}
        </g>
        <g opacity={show('recap')}>
          {[[w.who, w.name], [w.changed, w.nobody]].map(([question, answer], i) => (
            <g key={question} opacity={ramp(time, at('recap') + i * 2.2)}>
              <text x={190} y={430 + i * 70} fontSize={29} fontWeight={650} fill={color.ink}>{question}</text>
              <Node x={590} y={420 + i * 70} width={270} height={54} size={28} text={answer!} fill={color.cheese} />
              <Mark x={760} y={420 + i * 70} r={24} ok />
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={['seal', 'broken', 'taste', 'name', 'cert', 'testflight', 'review', 'taste2', 'recap'].map((id) => at(id))} />
    </>
  )
}

/** Three things with arrows between them. They appear one after the other. */
function Steps({ time, start, gap, steps, opacity }: { time: number; start: number; gap: number; steps: ReactNode[]; opacity: number }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      {steps.map((step, i) => (
        <g key={i} transform={`translate(${170 + i * 310} 0)`} opacity={ramp(time, start + i * gap)}>
          {i > 0 && <Arrow from={[-184, 454]} to={[-134, 454]} width={5} />}
          {step}
        </g>
      ))}
    </g>
  )
}

/** Three people, for the board. */
function Faces() {
  return (
    <g>
      {[-62, 0, 62].map((x, i) => (
        <g key={x} transform={`translate(${x} 454)`}>
          <circle r={27} fill={['#c98d64', '#f3cba9', '#8f5e3f'][i]} stroke={color.ink} strokeWidth={3} />
          <path d={i === 1 ? 'M-10 13Q0 5 10 13' : 'M-10 7Q0 17 10 7'} stroke={color.ink} strokeWidth={4} strokeLinecap="round" fill="none" />
          <path d="M-9-5h0M9-5h0" stroke={color.ink} strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
    </g>
  )
}

/** A closed or open box, perhaps with a seal. A big box has our name on its front. */
function NamedBox({ x, y, w, width = 190, open = 0, empty = false, baked = 1, seal, broken = 0, opacity = 1 }: {
  x: number; y: number; w: Words; width?: number; open?: number; empty?: boolean; baked?: number; seal?: number; broken?: number; opacity?: number
}) {
  if (opacity <= 0) return null
  const front = width * 0.17
  const size = fitSize(w.name, front * 0.7, width * (seal === undefined ? 0.8 : 0.56))
  return (
    <g opacity={opacity}>
      <PizzaBox x={x} y={y} width={width} open={open}>
        {!empty && <g transform="scale(1 0.42)"><TopPizza x={0} y={0} r={width * 0.25} baked={baked} plate="#f3e3c0" /></g>}
      </PizzaBox>
      {width > 180 && <text x={seal === undefined ? x : x - width * 0.16} y={y - front / 2 + size * 0.34} fontSize={size} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.name}</text>}
      {seal !== undefined && <Seal x={x + width * 0.34} y={y - front * 0.95} r={width * 0.105} broken={broken} opacity={seal} />}
    </g>
  )
}

/** A box on a table. Somebody opens it and puts in another pizza. */
function Swapped({ time, w }: { time: number; w: Words }) {
  const swap = time >= at('swap') && time < at('same')
  const same = time >= at('same')
  const t = time - at('swap')
  const open = swap ? clamp((t - 0.6) / 0.7) * (1 - clamp((t - 4) / 0.6)) : 0
  const lift = clamp((t - 1.4) / 0.8)
  const drop = clamp((t - 2.4) / 0.8)
  const box = mix(480, 350, same ? ramp(time, at('same')) : 0)
  const thief = ramp(time, at('swap') - 0.4, 0.8) * (1 - ramp(time, at('same') - 0.4, 0.6))
  return (
    <g>
      <PlainWall tint="#fbe3c2" />
      <Person x={232} y={330} look={4} time={time} mood={0.4} arms={open > 0.1 ? 'point' : 'down'} opacity={thief} />
      <Bench x={184} width={566} />
      <NamedBox x={box} y={TABLE} w={w} width={210} open={open} empty={swap && lift > 0 && drop < 1} baked={drop === 1 ? 2 : 1} />
      {same && <NamedBox x={610} y={TABLE} w={w} width={210} opacity={ramp(time, at('same') + 0.6)} />}
      {swap && lift > 0 && lift < 1 && <TopPizza x={480 + lift * 170} y={212 - Math.sin(lift * 3.1) * 80} r={34} />}
      {swap && lift === 1 && <g opacity={1 - ramp(t, 4, 0.6)}><TopPizza x={650} y={212} r={34} /></g>}
      {swap && t > 1.8 && drop < 1 && <TopPizza x={328 + drop * 152} y={212 - Math.sin(drop * 3.1) * 80} r={34} baked={2} />}
      <Person x={130} y={362} look={0} time={time} mood={same ? -0.4 : 0.8} arms={same ? 'down' : 'wave'} opacity={swap ? 1 - ramp(time, at('swap') - 0.3, 0.5) + ramp(time, at('same') - 0.3, 0.5) : 1} />
      {!swap && !same && <Pen time={time} />}
      <Bubble x={130} y={170} size={34} text="?" opacity={same ? ramp(time, at('same') + 2) : 0} />
      <text x={480} y={150} fontSize={70} fontWeight={750} textAnchor="middle" fill={color.woodDark} opacity={same ? ramp(time, at('same') + 2.4) : 0}>?</text>
    </g>
  )
}

/** A pen over the box: anybody can write a name. */
function Pen({ time }: { time: number }) {
  const seen = ramp(time, at('open') + 2.6)
  const x = 410 + (clamp((time - at('open') - 3) / 2.4)) * 140
  return (
    <g transform={`translate(${x} ${TABLE - 20 + Math.sin(time * 14) * 3}) rotate(28)`} opacity={seen}>
      <path d="M0 0L-7-16V-86H7V-16Z" fill="#4b6cb0" stroke={color.ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M0 0L-7-16H7Z" fill={color.dough} stroke={color.ink} strokeWidth={3} strokeLinejoin="round" />
    </g>
  )
}

/** The owner presses the stamp on the box. */
function Stamping({ time, w }: { time: number; w: Words }) {
  const t = time - at('seal')
  // The stamp leaves the counter, goes down on the box and comes back.
  const way = clamp((t - 0.3) / 0.9) - clamp((t - 2.2) / 0.9)
  const down = clamp((t - 1.2) / 0.3) - clamp((t - 1.9) / 0.3)
  return (
    <g>
      <PlainWall />
      <Person x={300} y={330} look={OWNER} time={time} mood={0.9} arms="point" />
      <Bench x={210} width={540} />
      <NamedBox x={510} y={TABLE} w={w} width={260} seal={t > 1.5 ? 1 : 0} />
      <Stamp x={mix(706, 598, way)} y={mix(TABLE, 170, way) + down * 46} />
      {[0, 1].map((i) => <NamedBox key={i} x={862} y={352 - i * 78} w={w} width={150} seal={1} opacity={ramp(t, 3.2 + i * 0.8)} />)}
    </g>
  )
}

/** The caretaker looks at the seal before a box may enter the building. */
function AtTheDoor({ time, w }: { time: number; w: Words }) {
  const broken = time < at('taste')
  const start = broken ? at('broken') : time >= at('recap') ? at('recap') : at('name')
  const t = time - start
  const arrive = clamp((t + 0.4) / 1.2)
  const pass = broken ? 0 : ramp(t, 3.8, 1.8)
  const back = broken ? ramp(t, 5, 1.4) : 0
  const x = mix(60, 560, arrive) + pass * 162 - back * 260
  return (
    <g>
      <StreetWall>
        <HouseDoor x={722} open={pass > 0 ? 1 : ramp(t, broken ? 99 : 3.2)} />
      </StreetWall>
      <Person x={x} y={362} look={broken ? 4 : WAITER} time={time} facing={back > 0 ? -1 : 1} walking={arrive < 1 || (pass > 0 && pass < 1) || (back > 0 && back < 1)} mood={broken && t > 2.6 ? -0.7 : 0.7} arms="hold" opacity={1 - ramp(pass, 0.75, 0.25)} />
      <NamedBox x={x + 4} y={324} w={w} width={128} seal={1} broken={broken ? 1 : 0} opacity={1 - ramp(pass, 0.75, 0.25)} />
      <Caretaker x={886} y={362} time={time} facing={-1} arms={t > 1.4 && t < 3.6 ? 'point' : 'down'} mood={broken ? -0.5 : 0.8} />
      <Bubble x={886} y={160} size={25} shift={-10} text={w.no} opacity={broken ? ramp(t, 2) : 0} />
      <Mark x={886} y={140} r={26} ok opacity={broken ? 0 : ramp(t, 2.4)} />
    </g>
  )
}

/** The paper that says whose stamp it is. */
function Certificate({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      <PlainWall />
      <rect x={264} y={82} width={432} height={226} rx={6} fill="#0d231e" opacity={0.2} />
      <rect x={258} y={76} width={432} height={226} rx={6} fill="#a8741a" />
      <rect x={270} y={88} width={408} height={202} rx={3} fill="#fffdf6" />
      <rect x={280} y={98} width={388} height={182} rx={2} fill="none" stroke="#e0c37a" strokeWidth={3} />
      {[[w.owner, w.name], [w.from, w.apple]].map(([label, text], i) => (
        <g key={label} opacity={ramp(time, at('cert') + (i ? 2.6 : 0.6))}>
          <text x={304} y={136 + i * 78} fontSize={23} fontWeight={600} fill={color.inkSoft}>{label}</text>
          <text x={304} y={172 + i * 78} fontSize={fitSize(text!, 34, 230)} fontWeight={750} fill={color.ink}>{text}</text>
        </g>
      ))}
      <Seal x={604} y={189} r={46} opacity={ramp(time, at('cert') + 1.2)} />
      <Person x={150} y={362} look={OWNER} time={time} mood={0.9} arms="point" />
      <Stamp x={812} y={COUNTER} />
      <rect x={752} y={COUNTER} width={120} height={14} rx={4} fill={color.wood} />
      <path d={`M772 ${COUNTER + 14}V350M852 ${COUNTER + 14}V350`} stroke={color.woodDark} strokeWidth={11} />
    </g>
  )
}
const COUNTER = 258

/** A few people try the new pizza, or the new app. */
function Tasting({ time, w, phones }: { time: number; w: Words; phones: boolean }) {
  const start = phones ? at('testflight') : at('taste')
  const t = time - start
  return (
    <g>
      <PlainWall tint={phones ? '#dfe6f5' : '#fbe3c2'} />
      {[0, 1, 2].map((i) => {
        const x = 200 + i * 230
        return (
          <g key={i}>
            <Person x={x} y={362} look={i} time={time + i} mood={i === 1 && t > 2.6 ? -0.5 : 0.8} arms="hold" />
            {phones
              ? (
                <g opacity={ramp(t, 0.3 + i * 0.5)}>
                  <rect x={x - 19} y={262} width={38} height={62} rx={7} fill={color.ink} />
                  <rect x={x - 14} y={268} width={28} height={50} rx={3} fill={i === 1 && t > 2.6 ? '#ffd9cf' : '#fffdf6'} />
                  {i === 1 && t > 2.6 ? <path d={`M${x - 7} 286l14 14M${x + 7} 286l-14 14`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" /> : <TopPizza x={x} y={292} r={9} />}
                </g>
              )
              : <g opacity={ramp(t, 0.3 + i * 0.5)}><Pizza x={x} y={302} size={34} order={i} baked={0.9} /></g>}
          </g>
        )
      })}
      <Person x={860} y={362} look={OWNER} time={time} facing={-1} mood={0.7} arms={t > 3 ? 'hold' : 'down'} />
      {t > 3 && (
        <g opacity={ramp(t, 3)}>
          <rect x={832} y={262} width={56} height={62} rx={4} fill="#fffdf6" stroke={color.ink} strokeWidth={3} />
          <path d="M842 278H878M842 292H878M842 306H864" stroke={color.sauce} strokeWidth={4.5} strokeLinecap="round" />
        </g>
      )}
      <Bubble x={430} y={178} size={25} text={phones ? w.report : w.salty} opacity={ramp(t, 2.6)} />
      <Bubble x={200} y={178} size={25} text={w.good} opacity={phones ? 0 : ramp(t, 1.4)} />
    </g>
  )
}

/** Somebody at a desk looks through the app before it goes into the shop. */
function Review({ time, w }: { time: number; w: Words }) {
  const t = time - at('review')
  const checks = [0, 1, 2]
  return (
    <g>
      <PlainWall tint="#e3e9e6" />
      <Person x={250} y={330} look={1} time={time} mood={0.6} arms="down" />
      <Bench x={130} width={330} />
      <NamedBox x={376} y={TABLE} w={w} width={140} seal={1} />
      <Phone x={560} y={42} width={330} height={272}>
        <text x={165} y={48} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.ink}>App Store</text>
        <path d="M22 66H308" stroke="#d5e2de" strokeWidth={3} />
        {checks.map((i) => (
          <g key={i} transform={`translate(0 ${84 + i * 58})`}>
            <rect x={24} width={48} height={48} rx={10} fill={['#4b6cb0', '#8a5aa8', color.sauce][i]} opacity={i === 2 ? ramp(t, 4.4) : 1} />
            {i === 0 && <path d="M34 32L44 18L52 28L60 14" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            {i === 1 && <circle cx={48} cy={24} r={12} fill="none" stroke="#fff" strokeWidth={5} />}
            {i === 2 && <g opacity={ramp(t, 4.4)}><TopPizza x={48} y={24} r={13} /></g>}
            {i < 2 ? <path d="M92 16H230M92 34H180" stroke="#cbd9d5" strokeWidth={9} strokeLinecap="round" /> : (
              <g opacity={ramp(t, 4.4)}><text x={90} y={33} fontSize={fitSize(w.name, 27, 170)} fontWeight={700} fill={color.ink}>{w.name}</text><Mark x={286} y={24} r={17} ok /></g>
            )}
          </g>
        ))}
      </Phone>
      <Mark x={376} y={176} r={28} ok opacity={ramp(t, 2.6)} />
    </g>
  )
}

/** The seal is right, and the pizza is still burnt. */
function Burnt({ time, w }: { time: number; w: Words }) {
  const t = time - at('taste2')
  const open = clamp((t - 1.6) / 0.9)
  return (
    <g>
      <PlainWall tint="#fbe3c2" />
      <Person x={250} y={330} look={0} time={time} mood={open > 0.6 ? -0.8 : 0.8} arms={open > 0 && open < 1 ? 'point' : 'down'} />
      <Bench x={150} width={660} />
      <NamedBox x={480} y={TABLE} w={w} width={230} open={open} baked={2} seal={1} broken={open > 0 ? 1 : 0} />
      <Mark x={690} y={TABLE - 40} r={28} ok={false} opacity={ramp(t, 3.4)} />
    </g>
  )
}
