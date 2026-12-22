import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Camera, MapSheet, RoundSign } from '../../../shop/AndroidParts'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Photo } from '../../../shop/Lessons'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import { SmallShop, Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const SHOPS = [{ x: 494, name: 'Lumi' }, { x: 676, name: 'Klik' }, { x: 858, name: 'Atlas' }]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const inside = time < at('street')
  return (
    <>
      {inside ? <Inside time={time} w={w} /> : <Outside time={time} w={w} />}
      <Board><Below time={time} w={w} /></Board>
      <Cut time={time} at={[at('street'), at('explicit'), at('implicit'), at('nobody'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

function Inside({ time, w }: { time: number; w: Words }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const buying = time >= at('buy')
  return (
    <>
      <Room
        time={time}
        back={<Person x={560} y={318} look={WAITER} time={time} mood={-0.4} facing={-1} />}
        front={
          <>
            <Person x={buying ? mix(200, 226, ramp(time, at('buy'))) : 200} y={360} look={5} time={time} mood={0.3} />
            {buying && <Person x={mix(-50, 96, ramp(time, at('buy') + 2.4, 1))} y={362} look={6} time={time} mood={0.6} walking={time < at('buy') + 3.4} />}
            <Pizza x={400} y={COUNTER_Y - 12} size={46} order={0} baked={0.9} steam={time} />
            {buying && (
              <g opacity={ramp(time, at('buy') + 0.6)}>
                <Camera x={650} y={COUNTER_Y - 6} size={0.95} />
                <text x={650} y={196} fontSize={44} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text>
              </g>
            )}
          </>
        }
      />
      <Bubble x={204} y={176} shift={34} text={w.photo} opacity={during(script, time, 'open', 'buy') * ramp(time, at('open') + 0.8)} />
      <Bubble x={98} y={176} shift={8} text={w.map} opacity={show('buy', 'street') * ramp(time, at('buy') + 3.4)} />
    </>
  )
}

function Outside({ time, w }: { time: number; w: Words }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const empty = time >= at('nobody') && time < at('recap')
  const named = time >= at('explicit') && time < at('implicit')
  const asked = time >= at('implicit') && time < at('nobody')
  // The note goes from the shop to the owner, and later to the chosen shop.
  const given = ramp(time, at('note') + 1.6, 1.2)
  const start = named ? at('explicit') + 1.8 : at('back') + 0.2
  const sent = ramp(time, start, 1.3)
  const flash = clamp(1 - Math.abs(time - at('back') - 2.2) / 0.35)
  const home = ramp(time, at('back') + 2.8, 1.3)
  const noteIn = time >= at('note') && (time < at('back') + 2.8 || time >= at('name'))
  const looking = time >= at('choose') && time < at('back') + 2 ? 1 : asked ? ramp(time, at('implicit') + 1.8) : time >= at('recap') ? ramp(time, at('recap') + 0.8) : 0
  const goal = SHOPS[0]!
  const nx = sent > 0 && (named || (time >= at('back') && time < at('name'))) ? mix(348, goal.x - 40, sent) : mix(150, 348, time >= at('name') ? 1 : given)
  const ny = 214 - (sent > 0 && sent < 1 ? Math.sin(sent * Math.PI) * 40 : 0) - Math.sin(given * Math.PI) * 30
  const chosen = time >= at('choose') + 3 && time < at('name') ? 1 : asked ? ramp(time, at('implicit') + 4.2) : named ? ramp(time, at('explicit') + 1.4) : time >= at('recap') ? ramp(time, at('recap') + 2.4) : 0

  return (
    <>
      <Street />
      <SmallShop x={98} name="Pizza" />
      <RoundSign x={98} y={74}><Pizza x={0} y={2} size={25} order={0} baked={0.9} /></RoundSign>
      {SHOPS.map(({ x, name }, i) => (
        <g key={name}>
          <SmallShop x={x} name={name} closed={empty} />
          <RoundSign x={x} y={74} glow={empty ? 0 : time < at('note') ? Math.max(0, Math.sin((time - at('street')) * 2.4 - i)) * 0.8 : i === 0 ? chosen : 0}>
            {i < 2 ? <Camera x={0} y={16} size={0.68} flash={i === 0 ? flash : 0} /> : <MapSheet x={0} y={18} size={0.78} />}
          </RoundSign>
          <Mark x={x + 44} y={48} r={17} ok={i < 2} opacity={looking * ramp(time, (time >= at('recap') ? at('recap') + 0.8 : asked ? at('implicit') + 1.8 : at('choose') + 0.3) + i * 0.4)} />
          <Mark x={x + 44} y={48} r={17} ok={false} opacity={empty ? ramp(time, at('nobody') + 2 + i * 0.4) : 0} />
        </g>
      ))}
      <Person x={232} y={362} look={5} time={time} mood={empty ? -0.7 : home > 0.9 ? 1 : 0.4} arms={home > 0.95 && time < at('name') ? 'hold' : 'down'} />
      <Person x={346} y={362} look={OWNER} time={time} mood={empty ? -0.4 : 0.8} arms={given > 0.95 && sent < 0.05 ? 'hold' : time > at('street') + 1 && time < at('note') ? 'point' : 'down'} />
      {flash > 0 && <rect x={goal.x - 68} y={232} width={74} height={62} fill="#fff" opacity={flash} />}
      {noteIn && !empty && (
        <Note x={nx} y={ny + 50} width={142} height={named ? 84 : 62} tone="#4b6cb0" size={20} lines={named ? [`→ ${goal.name}`, w.take] : [w.take]}
          opacity={(time < at('name') ? ramp(time, at('note') + 0.3) : 1) * (time >= at('back') && time < at('name') ? 1 - ramp(time, at('back') + 1.5, 0.3) : 1)} />
      )}
      {home > 0 && time < at('name') && (
        <Photo x={mix(goal.x, 232, home)} y={mix(250, 296, home) - Math.sin(home * Math.PI) * 60} width={78} height={70}><Pizza x={0} y={0} size={30} order={0} baked={0.9} /></Photo>
      )}
      <Bubble x={236} y={178} size={21} shift={6} text={w.which} opacity={during(script, time, 'choose', 'back') * ramp(time, at('choose') + 1)} />
      <Plate x={300} y={44} size={34} text="Intent" opacity={show('name', 'explicit') + show('recap')} />
      <Plate x={300} y={44} size={30} text="Explicit intent" opacity={show('explicit', 'implicit')} />
      <Plate x={300} y={44} size={30} text="Implicit intent" opacity={show('implicit', 'nobody')} />
    </>
  )
}

function Below({ time, w }: { time: number; w: Words }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const picked = ramp(time, at('choose') + 2.8)
  return (
    <g>
      <g opacity={time < at('note') ? 1 : 0}>
        <RowLabel y={466}>{w.can}</RowLabel>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${280 + i * 240} 456)`} opacity={i === 2 ? ramp(time, at('buy') + 3) : i ? ramp(time, at('open') + 1.4) : 1}>
            <rect x={-92} y={-48} width={184} height={96} rx={10} fill={color.track} />
            <g transform="translate(-34 0)">{i === 0 ? <Pizza x={0} y={2} size={38} order={0} baked={0.9} /> : i === 1 ? <Camera x={0} y={26} /> : <MapSheet x={0} y={24} />}</g>
            <Mark x={52} y={0} r={23} ok={i === 0} />
          </g>
        ))}
        {time >= at('street') && [0, 1].map((i) => <Arrow key={i} from={[i ? 790 : 520, i ? 404 : 412]} to={[i ? 850 : 505, 382]} opacity={ramp(time, at('street') + 1 + i)} stroke={color.leaf} width={6} />)}
      </g>
      <g opacity={show('note', 'choose')}>
        {[[w.need, color.track, color.ink], [w.take, '#4b6cb0', '#fff'], ['?', '#fff', color.ink]].map(([text, fill, ink], i) => (
          <g key={i} opacity={ramp(time, at('note') + 0.3 + i * 1.1)}>
            <Node x={176 + i * 304} y={454} width={230} height={70} size={28} text={text!} fill={fill} ink={ink} stroke={i === 2 ? color.ink : 'none'} dashed={i === 2} />
            {i > 0 && <Arrow from={[-14 + i * 304, 454]} to={[46 + i * 304, 454]} />}
          </g>
        ))}
      </g>
      <Chooser time={time} w={w} picked={picked} opacity={show('choose', 'back')} />
      <g opacity={show('back', 'name')}>
        <Node x={170} y={454} width={220} height={66} size={28} text={w.take} fill="#4b6cb0" ink="#fff" />
        <Arrow from={[296, 454]} to={[366, 454]} />
        <Node x={472} y={454} width={180} height={66} size={30} text="Lumi" fill={color.cheese} />
        <Arrow from={[576, 454]} to={[646, 454]} opacity={ramp(time, at('back') + 2.6)} />
        <Node x={772} y={454} width={220} height={66} size={28} text={w.back} fill={color.leaf} ink="#fff" opacity={ramp(time, at('back') + 2.8)} />
      </g>
      <g opacity={show('name', 'explicit')}>
        {[[w.what, w.take], [w.thing, w.pizza], [w.how, w.yours]].map(([label, text], i) => (
          <g key={i} opacity={ramp(time, at('name') + 0.3 + i * 1.1)}>
            <text x={176 + i * 304} y={412} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>{label}</text>
            <Node x={176 + i * 304} y={464} width={264} height={66} size={28} text={text!} fill={i === 2 ? '#fff' : '#4b6cb0'} ink={i === 2 ? color.inkSoft : '#fff'} stroke={i === 2 ? color.muted : 'none'} dashed={i === 2} />
          </g>
        ))}
      </g>
      <g opacity={show('explicit', 'implicit')}>
        <rect x={70} y={382} width={820} height={148} rx={12} fill={color.track} />
        <text x={96} y={416} fontSize={25} fontWeight={700} fill={color.ink}>{w.app}</text>
        <Node x={250} y={470} width={260} height={66} size={27} text={w.order} fill="#fff" stroke={color.counter} />
        <Arrow from={[396, 470]} to={[560, 470]} grow={ramp(time, at('explicit') + 2)} stroke="#4b6cb0" width={6} />
        <Node x={mix(420, 536, ramp(time, at('explicit') + 2, 1))} y={440} width={84} height={38} size={23} text="Intent" fill="#4b6cb0" ink="#fff" opacity={ramp(time, at('explicit') + 1.6)} />
        <Node x={706} y={470} width={260} height={66} size={27} text={w.pay} fill={ramp(time, at('explicit') + 3) > 0.5 ? color.counter : '#fff'} ink={ramp(time, at('explicit') + 3) > 0.5 ? '#fff' : color.ink} stroke={color.counter} />
      </g>
      <g opacity={show('implicit', 'nobody')}>
        <Node x={140} y={454} width={200} height={66} size={26} text={w.nameless} fill="#fff" stroke={color.ink} dashed />
        <Arrow from={[252, 454]} to={[312, 454]} opacity={ramp(time, at('implicit') + 0.8)} />
        <Node x={412} y={454} width={176} height={66} size={29} text="Android" fill={color.ink} ink="#fff" opacity={ramp(time, at('implicit') + 0.8)} />
        {[0, 1].map((i) => (
          <g key={i} opacity={ramp(time, at('implicit') + 2 + i * 0.5)}>
            <Arrow from={[512, 446 + i * 16]} to={[606, 422 + i * 64]} />
            <Node x={706} y={420 + i * 68} width={180} height={54} size={28} text={SHOPS[i]!.name} fill={i === 0 && time > at('implicit') + 4.2 ? color.cheese : color.track} stroke={i === 0 && time > at('implicit') + 4.2 ? color.ink : 'none'} />
          </g>
        ))}
        <Mark x={832} y={420} r={22} ok opacity={ramp(time, at('implicit') + 4.2)} />
      </g>
      <g opacity={show('nobody', 'recap')}>
        <Node x={160} y={454} width={230} height={66} size={27} text={w.take} fill="#4b6cb0" ink="#fff" />
        <Arrow from={[286, 454]} to={[346, 454]} opacity={ramp(time, at('nobody') + 1.6)} />
        <Node x={476} y={454} width={240} height={66} size={27} text={w.none} fill="#fbe3df" ink={color.sauce} stroke={color.sauce} opacity={ramp(time, at('nobody') + 1.8)} />
        <Arrow from={[608, 454]} to={[668, 454]} opacity={ramp(time, at('nobody') + 4)} />
        <Node x={804} y={454} width={250} height={66} size={27} text={w.tell} fill={color.leaf} ink="#fff" opacity={ramp(time, at('nobody') + 4)} />
      </g>
      <g opacity={show('recap')}>
        {[[w.need, '#4b6cb0'], ['Android', color.ink], [w.found, color.leaf]].map(([text, fill], i) => (
          <g key={i} opacity={ramp(time, at('recap') + 0.1 + i * 0.8)}>
            <Node x={176 + i * 304} y={454} width={230} height={70} size={29} text={text!} fill={fill} ink="#fff" />
            {i > 0 && <Arrow from={[-14 + i * 304, 454]} to={[46 + i * 304, 454]} />}
          </g>
        ))}
      </g>
    </g>
  )
}

/** The sheet at the bottom of a phone that asks which app should do it. */
function Chooser({ time, w, picked, opacity }: { time: number; w: Words; picked: number; opacity: number }) {
  if (opacity <= 0) return null
  const hand = ramp(time, at('choose') + 1.6, 1.1)
  return (
    <g opacity={opacity}>
      <rect x={210} y={380} width={540} height={152} rx={16} fill="#fff" stroke={color.ink} strokeWidth={4} />
      <text x={480} y={416} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.take}</text>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${360 + i * 240} 474)`}>
          <rect x={-108} y={-40} width={216} height={82} rx={12} fill={i === 0 && picked > 0.5 ? color.cheese : color.track} stroke={i === 0 && picked > 0.5 ? color.ink : 'none'} strokeWidth={4} />
          <Camera x={-56} y={24} size={0.9} />
          <text x={34} y={11} fontSize={30} fontWeight={700} textAnchor="middle" fill={color.ink}>{SHOPS[i]!.name}</text>
        </g>
      ))}
      <path transform={`translate(${mix(700, 440, hand)} ${mix(530, 490, hand)}) scale(1.5)`} d="M0 0L18 17L9 18L14 28L8 30L4 20L-3 26Z" fill={color.ink} stroke="#fff" strokeWidth={2} />
    </g>
  )
}
