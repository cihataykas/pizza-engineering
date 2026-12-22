import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Handset, Telephone } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y, STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, minutes } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { ready: 'Is it\nready?', no: 'No.', yes: 'Ready!', call: 'Call me!', here: 'It is ready!', asks: 'Ada asks', calls: 'They call', real: 'Kitchen', fake: 'Stranger', stamp: 'signature', none: 'no signature', answer: 'answer', work: 'slow work', again: 'no answer', id: 'order 12', news: 'call', message: 'Order 12 is ready', shop: 'Pizza shop', refuse: 'No', done: 'handled', seen: 'seen before' },
  tr: { ready: 'Hazır\nmı?', no: 'Hayır.', yes: 'Hazır!', call: 'Siz arayın!', here: 'Pizzan hazır!', asks: 'Ada arar', calls: 'Onlar arar', real: 'Mutfak', fake: 'Yabancı', stamp: 'imza', none: 'imza yok', answer: 'cevap', work: 'uzun iş', again: 'cevap yok', id: 'sipariş 12', news: 'arama', message: 'Sipariş 12 hazır', shop: 'Pizzacı', refuse: 'Hayır', done: 'işlendi', seen: 'zaten geldi' },
} satisfies Record<Lang, Record<string, string>>

const [HOME, ADA, HOME_PHONE, COOK, SHOP_PHONE] = [372, 226, 98, 560, 452] as const
/** The pizza is done after nine minutes. */
const READY = 9

const minuteAt = (time: number) => time < at('leave')
  ? follow([[at('ask') + 0.3, 0.5], [at('waste') + 2.4, READY], [at('waste') + 4, READY + 0.4]], time)
  : follow([[at('wait') + 0.3, 0], [at('ring') + 0.3, READY], [at('ring') + 3, READY + 1]], time)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const polling = time < at('leave')
  const minute = minuteAt(time)
  const ready = minute >= READY
  const calling = polling && time > at('ask') + 0.3
  const phase = calling ? (minute + 0.5) % 1 : 0
  const inCall = calling && minute < READY + 0.35
  const ringing = (time > at('ring') + 0.4 && time < at('ring') + 1.8) || (time > at('sign') + 0.4 && time < at('sign') + 1.6)
    || (time > at('quick') + 0.4 && time < at('quick') + 1.8) || (time > at('twice') + 0.4 && time < at('twice') + 1.4) || (time > at('twice') + 3.4 && time < at('twice') + 4.4)
  const talking = (time > at('leave') + 0.6 && time < at('leave') + 4.6) || (time > at('ring') + 1.8 && time < at('name'))
  const adaHolds = inCall || talking
  const cookHolds = inCall || talking || ringing
  const live = inCall || talking || ringing
  const pulse = inCall ? (phase < 0.5 ? ease(phase * 2) : 1 - ease(phase * 2 - 1)) : talking && time < at('ring') ? (time * 0.8) % 1 : 1 - ((time * 1.1) % 1)
  const reading = !adaHolds && !ringing && time > at('wait')
  const taken = ready && (!polling || minute > READY + 0.3)

  return (
    <>
      <Home time={time} />
      <g transform={`translate(${HOME} 0)`}><PlainWall width={STAGE.width - HOME} /></g>
      <rect x={HOME - 11} width={22} height={STAGE.shop} fill={color.counterDark} />
      <Cook x={COOK} time={time} pose={!polling && !ready && time > at('wait') ? 'making' : 'standing'} mood={polling ? 0.6 - clamp(minute / READY) * 1.4 : 0.9} look={cookHolds ? -0.6 : 0.4} />
      {cookHolds && <g transform={`translate(${COOK - 30} 168) rotate(-84)`}><Handset /></g>}
      <Bench x={410} width={280} />
      <OvenAt x={832} scale={0.82} time={time}>
        {minute > 0.2 && !taken && <Pizza x={818} y={252} size={34} order={0} baked={clamp(minute / READY)} />}
      </OvenAt>
      {taken && time < at('sign') && <Pizza x={632} y={COUNTER_Y - 12} size={42} order={0} baked={1} steam={time} />}
      <Telephone x={SHOP_PHONE} y={COUNTER_Y - 7} time={time} lifted={cookHolds} />

      <Wire pulse={pulse} live={live} back={inCall ? phase >= 0.5 : !(talking && time < at('ring'))} />
      <Telephone x={HOME_PHONE} y={264} time={time} ring={ringing ? 1 : 0} lifted={adaHolds} tone="#3f6fa8" />
      <Person x={ADA} y={360} look={6} time={time} facing={adaHolds || ringing ? -1 : 1} mood={polling ? (ready ? 0.8 : -0.5 * clamp(minute / 4)) : 0.9} arms={reading ? 'hold' : 'down'} />
      {adaHolds && <g transform={`translate(${ADA - 28} 218) rotate(-84)`}><Handset tone="#27507e" /></g>}
      {reading && <Book x={ADA} y={294} />}

      <Bubble x={ADA} y={186} shift={14} text={w.ready} opacity={inCall && phase < 0.5 ? 1 : 0} />
      <Bubble x={COOK} y={94} shift={ready ? 10 : 0} text={ready ? w.yes : w.no} opacity={inCall && phase >= 0.5 && minute > 0.9 ? 1 : 0} />
      <Bubble x={ADA} y={186} shift={14} text={w.call} opacity={ramp(time, at('leave') + 0.9, 0.3) * show('leave', 'wait')} />
      <Bubble x={COOK} y={94} shift={20} text={w.here} opacity={ramp(time, at('ring') + 1.9, 0.3) * show('ring', 'name')} />
      <Plate x={520} y={44} size={34} text="Webhook" opacity={show('name', 'sign') + show('recap')} />

      <Board>
        {time < at('name') || time >= at('recap') ? <Calls minute={minute} polling={polling} w={w} unit={minutes[lang]} rung={time > at('ring') + 0.4} left={ramp(time, at('leave') + 1.4)} />
          : time < at('sign') ? <Request time={time} w={w} />
          : time < at('quick') ? <Signature time={time} w={w} />
          : time < at('twice') ? <Quick time={time} w={w} />
          : <Twice time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('leave')]} />
    </>
  )
}

/** Ada's living room in the evening. */
function Home({ time }: { time: number }) {
  return (
    <g>
      <rect width={HOME} height={STAGE.shop} fill="#f3d9b4" />
      <g stroke="#e8c593" strokeWidth={12}>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${24 + i * 48} 0V340`} />)}</g>
      <rect x={268} y={52} width={76} height={92} rx={4} fill={color.woodDark} />
      <rect x={275} y={59} width={62} height={78} fill="url(#night)" />
      <circle cx={320} cy={80} r={8} fill="#ffeec2" />
      <path d="M306 59V137M275 98H337" stroke={color.woodDark} strokeWidth={4} />
      <rect y={340} width={HOME} height={28} fill={color.wood} />
      <rect y={346} width={HOME} height={22} fill="url(#planks)" />
      <ellipse cx={30} cy={170} rx={150} ry={120} fill="url(#lamp)" opacity={0.85 + Math.sin(time * 2) * 0.03} />
      <path d="M30 352V176" stroke={color.woodDark} strokeWidth={6} />
      <path d="M2 178L14 130H46L58 178Z" fill="#e0603f" />
      <ellipse cx={30} cy={354} rx={20} ry={5} fill={color.woodDark} />
      <rect x={58} y={262} width={84} height={10} rx={3} fill={color.woodDark} />
      <path d="M68 272V354M132 272V354" stroke={color.woodDark} strokeWidth={7} />
    </g>
  )
}

const wire = (t: number) => ({ x: mix(HOME_PHONE + 36, SHOP_PHONE - 34, t), y: 30 + Math.sin(t * Math.PI) * 16 })

/** The telephone line under the ceiling. */
function Wire({ pulse, live, back }: { pulse: number; live: boolean; back: boolean }) {
  const p = wire(pulse)
  return (
    <g>
      <path d={`M${HOME_PHONE + 20} 250Q${HOME_PHONE + 40} 200 ${HOME_PHONE + 36} 30Q290 58 ${SHOP_PHONE - 34} 30Q${SHOP_PHONE - 38} 200 ${SHOP_PHONE - 16} 246`}
        fill="none" stroke={live ? color.leaf : color.ink} strokeWidth={live ? 5 : 3} opacity={live ? 1 : 0.55} />
      {live && (
        <g transform={`translate(${p.x} ${p.y})`}>
          <circle r={15} fill={back ? color.leaf : '#3f6fa8'} />
          <path d={back ? 'M4-7L-5 0L4 7' : 'M-4-7L5 0L-4 7'} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  )
}

function Book({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-20Q-16-28-36-22V12Q-16 6 0 14Q16 6 36 12V-22Q16-28 0-20Z" fill={color.sauce} />
      <path d="M0-23Q-14-30-31-25V6Q-14 1 0 9Q14 1 31 6V-25Q14-30 0-23Z" fill="#fffdf6" />
      <path d="M0-23V9M-25-17Q-14-20-6-15M-25-8Q-14-11-6-6M25-17Q14-20 6-15M25-8Q14-11 6-6" stroke={color.muted} strokeWidth={2.5} fill="none" />
    </g>
  )
}

const minuteX = (m: number) => 200 + m * 70

function Calls({ minute, polling, w, unit, rung, left }: { minute: number; polling: boolean; w: (typeof words)[Lang]; unit: string; rung: boolean; left: number }) {
  const shown = polling ? minute : READY + 1
  return (
    <g>
      <path d={`M${minuteX(0)} 504H${minuteX(10)}`} stroke={color.muted} strokeWidth={3} />
      <g fontSize={21} fill={color.inkSoft} textAnchor="middle">
        {[0, 3, 6, 9].map((m) => <text key={m} x={minuteX(m)} y={529}>{m}</text>)}
        <text x={42} y={529}>{unit}</text>
      </g>
      <g opacity={polling ? 1 : 0.4}>
        <RowLabel y={418}>{w.asks}</RowLabel>
        {Array.from({ length: READY }, (_, i) => i + 1).map((m) => (
          <Mark key={m} x={minuteX(m)} y={409} ok={m === READY} opacity={shown >= m ? 1 : 0} />
        ))}
      </g>
      {!polling && (
        <g opacity={left}>
          <RowLabel y={474}>{w.calls}</RowLabel>
          <rect x={minuteX(0)} y={460} width={Math.max(0, minuteX(Math.min(minute, READY)) - minuteX(0) - 24)} height={10} rx={5} fill={color.track} />
          <Mark x={minuteX(READY)} y={465} ok opacity={rung ? 1 : 0} />
        </g>
      )}
      {polling && <path d={`M${minuteX(Math.min(minute, 10))} 384V504`} stroke={color.ink} strokeWidth={3} />}
    </g>
  )
}

function Request({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const go = ease(clamp((time - at('name') - 1.4) / 1.8))
  const reply = ramp(time, at('name') + 4)
  return (
    <g>
      <Node x={118} y={452} width={180} height={66} size={28} text="Ada" fill="#3f6fa8" ink="#fff" />
      <Node x={846} y={452} width={180} height={66} size={26} text={w.shop} fill={color.counter} ink="#fff" />
      <path d="M216 430H748M216 484H748" stroke={color.track} strokeWidth={8} strokeLinecap="round" />
      <Node x={mix(610, 410, go)} y={424} width={380} height={44} size={25} text={w.message} fill={color.cheese} opacity={ramp(time, at('name') + 1)} />
      <Node x={mix(280, 540, reply)} y={490} width={110} height={42} size={24} text="OK" fill={color.leaf} ink="#fff" opacity={reply} />
    </g>
  )
}

/** One call carries the right stamp, the other one does not. */
function Signature({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  return (
    <g>
      {[true, false].map((real, i) => {
        const y = 418 + i * 68
        const go = ease(clamp((time - at('sign') - 0.8 - i * 1.8) / 1.4))
        const judged = ramp(time, at('sign') + 2.4 + i * 1.8, 0.3)
        return (
          <g key={i}>
            <RowLabel y={y + 9}>{real ? w.real : w.fake}</RowLabel>
            <path d={`M180 ${y}H740`} stroke={color.track} strokeWidth={8} strokeLinecap="round" />
            <g transform={`translate(${mix(280, 590, go)} ${y})`} opacity={ramp(time, at('sign') + 0.4 + i * 1.8)}>
              <rect x={-120} y={-27} width={240} height={54} rx={7} fill="#fffdf6" stroke={color.ink} strokeWidth={3} />
              {real ? <circle cx={-88} r={17} fill={color.sauce} /> : <circle cx={-88} r={16} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="5 4" />}
              {real && <path d="M-88-10L-85-3H-78L-84 2L-82 9L-88 5L-94 9L-92 2L-98-3H-91Z" fill="#fff" />}
              <text x={22} y={8} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{real ? w.stamp : w.none}</text>
            </g>
            <Mark x={776} y={y} ok={real} opacity={judged} />
            <Node x={862} y={y} width={90} height={42} size={25} text={real ? 'OK' : w.refuse} fill={real ? color.leaf : color.sauce} ink="#fff" opacity={judged} />
          </g>
        )
      })}
    </g>
  )
}

function Quick({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('quick')
  const work = clamp((t - 2) / 2.6)
  return (
    <g>
      <Node x={84} y={418} width={110} height={46} size={24} text={w.news} fill={color.cheese} opacity={ramp(t, 0.6)} />
      <Node x={220} y={418} width={140} height={46} size={24} text={`OK, ${w.answer}`} fill={color.leaf} ink="#fff" opacity={ramp(t, 1.2)} />
      <rect x={302} y={395} width={560} height={46} rx={7} fill={color.track} />
      <rect x={302} y={395} width={560 * work} height={46} rx={7} fill={color.counter} />
      <text x={322} y={427} fontSize={24} fontWeight={650} fill={work > 0.25 ? '#fff' : color.ink}>{w.work}</text>
      <Mark x={906} y={418} ok opacity={ramp(t, 4.6)} />
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={ramp(t, 4.4 + i * 0.9)}>
          <Node x={84 + i * 262} y={488} width={110} height={46} size={24} text={w.news} fill={color.cheese} />
          <text x={152 + i * 262} y={496} fontSize={22} fontWeight={650} fill={color.sauce}>{w.again}</text>
        </g>
      ))}
      <Mark x={906} y={488} ok={false} opacity={ramp(t, 6.4)} />
    </g>
  )
}

function Twice({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  return (
    <g>
      {[0, 1].map((i) => {
        const start = at('twice') + 0.8 + i * 3
        const y = 418 + i * 68
        return (
          <g key={i} opacity={ramp(time, start)}>
            <Node x={mix(60, 150, ramp(time, start))} y={y} width={210} height={50} size={25} text={w.id} fill={color.cheese} />
            <Arrow from={[270, y]} to={[360, y]} stroke={color.muted} grow={ramp(time, start + 0.6)} />
            <Node x={490} y={y} width={230} height={50} size={25} text={i ? w.seen : w.done} fill={i ? '#fff' : color.leaf} stroke={i ? color.muted : 'none'} dashed={i > 0} ink={i ? color.ink : '#fff'} opacity={ramp(time, start + 1.2)} />
            <Node x={690} y={y} width={90} height={42} size={25} text="OK" fill={color.leaf} ink="#fff" opacity={ramp(time, start + 1.6)} />
          </g>
        )
      })}
      <g opacity={ramp(time, at('twice') + 2.4)}>
        <Paper x={790} y={392} width={130} height={118}>
          <rect width={130} height={9} rx={4} fill={color.counter} />
          <text x={65} y={56} fontSize={34} fontWeight={750} textAnchor="middle" fill={color.ink}>12</text>
          <path d="M50 82L61 94L82 70" stroke={color.leaf} strokeWidth={7} fill="none" strokeLinecap="round" />
        </Paper>
      </g>
    </g>
  )
}
