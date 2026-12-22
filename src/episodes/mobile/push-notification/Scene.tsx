import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Pizza } from '../../../shop/Pizza'
import { Park, Truck } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { ready: 'Ready?', not: 'Not yet!', yes: 'Yes!', asks: 'Walks', truck: 'Truck', messenger: 'Messenger', guest: 'Guest', message: 'Pizza is ready', server: 'Our server', service: 'Apple / Google', phone: 'Phone', late: 'late', off: 'turned off', lost: 'lost', truth: 'Is it true?', ok: 'Yes, ready' },
  tr: { ready: 'Hazır mı?', not: 'Daha değil!', yes: 'Hazır!', asks: 'Yürüyüş', truck: 'Kamyon', messenger: 'Haberci', guest: 'Müşteri', message: 'Pizzan hazır', server: 'Sunucumuz', service: 'Apple / Google', phone: 'Telefon', late: 'geç', off: 'kapalı', lost: 'kayıp', truth: 'Doğru mu?', ok: 'Evet, hazır' },
} satisfies Record<Lang, Record<string, string>>

const [TRUCK, DOOR, TREE] = [186, 392, 846]
/** Four walks to the truck. The pizza is ready only for the last one. */
const WALKS = 4
const TRIP = 2.7
const FIRST = at('ask') + 0.2
const RING = at('ring') + 1.2

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const push = time >= at('address')
  const named = time >= at('name')

  // The old way: walk, ask, walk back.
  const trip = (time - FIRST) / TRIP
  const walk = clamp(trip, 0, WALKS)
  const inTrip = walk % 1
  const near = trip <= 0 || trip >= WALKS ? 0 : ease(clamp(inTrip / 0.36)) - ease(clamp((inTrip - 0.62) / 0.36))
  const asking = trip > 0 && trip < WALKS && inTrip > 0.34 && inTrip < 0.64
  const lucky = Math.floor(trip) === WALKS - 1
  const fedByWalk = trip > WALKS - 0.45
  const start = ease(clamp((time - 1.4) / 2.6))

  // The new way: leave an address once, then wait.
  const settle = ease(clamp((time - at('address') - 2.6) / 2.4))
  const ride = clamp((time - RING) / 2.4)
  const rung = time >= RING + 2.4
  const guestX = push ? mix(DOOR, TREE, settle) : trip <= 0 ? mix(DOOR, TREE, start) : mix(TREE, DOOR, near)
  const moving = push ? settle > 0 && settle < 1 : trip <= 0 ? start > 0 && start < 1 : near > 0.01 && near < 0.99
  const fed = push ? rung : fedByWalk
  const banner = named ? ramp(time, at('name') + 1.6) * (1 - show('maybe', 'truth')) : 0

  return (
    <>
      <Park>
        <BigTree />
        <Truck x={TRUCK} time={time} scale={0.86} pose={fed ? 'standing' : 'making'}>
          {!fed && <Pizza x={66} y={-10} size={26} order={0} made={clamp(push ? (time - at('address')) / 6 : walk / 3)} baked={push ? clamp((time - at('address') - 5) / 3) : clamp(walk - 2)} />}
        </Truck>
        {named && <PhoneCloseUp time={time} w={w} banner={banner} opacity={ramp(time, at('name') + 0.4)} />}
        {push && !named && ride > 0 && ride < 1.01 && (
          <Rider x={mix(360, TREE - 118, ease(ride))} time={time} rolling={ride < 1} />
        )}
        <Person x={guestX} y={360} look={1} time={time} scale={0.94} walking={moving} facing={asking || (push && settle === 0) ? -1 : moving && (push || near < 0.5) ? 1 : -1}
          mood={fed ? 1 : !push && walk > 1.5 ? -0.7 : 0.3} arms={fed ? 'hold' : push && settle === 0 ? 'point' : 'down'} />
        {fed && <Pizza x={guestX} y={300} size={28} order={0} baked={1} />}
        {push && settle < 0.4 && <Address x={mix(DOOR - 62, 236, ease(clamp((time - at('address') - 1) / 1)))} y={mix(262, 226, ease(clamp((time - at('address') - 1) / 1)))} opacity={1 - ramp(settle, 0.1, 0.2)} />}
        <Bubble x={DOOR} y={188} shift={30} text={w.ready} opacity={asking ? 1 : 0} />
        <Bubble x={134} y={110} shift={16} text={lucky ? w.yes : w.not} opacity={asking && inTrip > 0.44 ? 1 : 0} />
        {rung && !named && <Bell x={TREE - 62} y={146} time={time} />}
        <Plate x={250} y={44} size={30} text="Push notification" opacity={show('name', 'service') + show('recap')} />
      </Park>

      <Board>
        {!push ? (
          <g>
            <RowLabel y={462}>{w.asks}</RowLabel>
            {Array.from({ length: WALKS }, (_, i) => {
              const x = 250 + i * 176
              const done = ramp(time, FIRST + (i + 0.5) * TRIP, 0.3)
              return (
                <g key={i}>
                  <Node x={x} y={452} width={156} height={70} text={String(i + 1)} size={31} stroke={trip > i && trip < i + 1 ? color.ink : 'none'} />
                  <Mark x={x + 50} y={452} ok={i === WALKS - 1} opacity={done} />
                </g>
              )
            })}
          </g>
        ) : time >= at('maybe') && time < at('truth') ? <Maybe time={time} w={w} /> : <Route time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('address')]} />
    </>
  )
}

function BigTree() {
  return (
    <g transform={`translate(${TREE + 56} 330)`}>
      <path d="M-11 0L-7-150H9L13 0Z" fill={color.woodDark} />
      <circle cx={-58} cy={-196} r={54} fill="#5fa86f" />
      <circle cx={44} cy={-206} r={58} fill="#4e9861" />
      <circle cx={-6} cy={-256} r={58} fill="#6fb77e" />
    </g>
  )
}

function Address({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-34} y={-22} width={68} height={44} rx={5} fill="#fffdf6" stroke={color.ink} strokeWidth={2.5} />
      <path d="M-20 12Q-32-2-20-12Q-8-2-20 12Z" fill={color.sauce} />
      <path d="M-4-8H24M-4 6H16" stroke={color.inkSoft} strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}

function Bell({ x, y, time }: { x: number; y: number; time: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${Math.sin(time * 16) * 13} 0 -26)`}>
      <path d="M-26 14Q-20 4-20-10Q-20-32 0-34Q20-32 20-10Q20 4 26 14Z" fill="#ffc93c" stroke="#a87408" strokeWidth={3} />
      <circle cy={20} r={7} fill="#a87408" />
      <path d="M-38-24Q-46-8-38 8M38-24Q46-8 38 8" stroke={color.ink} strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** The messenger on a scooter. */
function Rider({ x, time, rolling }: { x: number; time: number; rolling: boolean }) {
  const hop = rolling ? Math.sin(time * 14) * 1.5 : 0
  return (
    <g transform={`translate(${x} ${hop})`}>
      <Person x={-6} y={338} look={WAITER} time={time} scale={0.84} mood={1} arms="hold" />
      <rect x={-62} y={236} width={38} height={42} rx={4} fill={color.sauce} />
      <Pizza x={-43} y={230} size={16} order={0} baked={1} />
      <path d="M-62 284H-8L6 322H34L46 262H58" fill="none" stroke={color.counter} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-62 286H-10L6 326H-58Z" fill={color.counter} />
      {[-44, 48].map((wx) => (
        <g key={wx} transform={`translate(${wx} 340) rotate(${rolling ? x * 3 : 0})`}>
          <circle r={18} fill="#22312d" />
          <circle r={9} fill="#dfe9e6" />
          <path d="M-9 0H9" stroke={color.inkSoft} strokeWidth={3} />
        </g>
      ))}
    </g>
  )
}

/** The same bell, on a phone. */
function PhoneCloseUp({ time, w, banner, opacity }: { time: number; w: (typeof words)[Lang]; banner: number; opacity: number }) {
  const opened = ramp(time, at('truth') + 2)
  const checked = time >= at('truth') + 4.6
  const shake = banner > 0 && time < at('name') + 3 ? Math.sin(time * 40) * 2 : 0
  return (
    <g transform={`translate(${shake} 0)`}>
      <Phone x={486} y={40} width={210} height={300} fill="#24456b" opacity={opacity}>
        <circle cx={40} cy={260} r={90} fill="#2f5a86" />
        <circle cx={190} cy={300} r={100} fill="#3a6a98" />
        <text x={105} y={148} fontSize={44} fontWeight={700} textAnchor="middle" fill="#fff">12:30</text>
        <g transform={`translate(0 ${(1 - banner) * -90})`}>
          <rect x={10} y={14} width={190} height={66} rx={12} fill="#fff" />
          <Pizza x={36} y={46} size={18} order={0} baked={0.9} />
          <text x={62} y={42} fontSize={20} fontWeight={750} fill={color.ink}>Pizza</text>
          <text x={62} y={67} fontSize={20} fontWeight={500} fill={color.ink} textLength={w.message.length > 12 ? 130 : undefined}>{w.message}</text>
        </g>
        {opened > 0 && (
          <g opacity={opened}>
            <rect width={210} height={300} fill="#fffdf6" />
            <rect width={210} height={46} fill={color.counter} />
            <text x={105} y={32} fontSize={23} fontWeight={700} textAnchor="middle" fill="#fff">Pizza</text>
            <Pizza x={105} y={128} size={62} order={0} baked={0.9} />
            <text x={105} y={214} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{checked ? w.ok : w.truth}</text>
            <Mark x={105} y={254} ok r={20} opacity={checked ? 1 : 0} />
          </g>
        )}
      </Phone>
    </g>
  )
}

/** Server, messenger service, phone. */
function Route({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const named = time >= at('name')
  const back = during(script, time, 'truth', 'recap')
  const token = during(script, time, 'token', 'maybe')
  const live = named ? ((time - at('name')) * 0.32) % 1 : clamp((time - RING) / 2.4)
  const x = live < 0.5 ? mix(226, 370, live * 2) : mix(590, 716, live * 2 - 1)
  return (
    <g>
      <Node x={126} y={438} width={196} height={66} text={named ? w.server : w.truck} size={25} fill={color.counter} ink="#fff" />
      <Node x={480} y={438} width={214} height={66} text={time >= at('service') + 1 ? w.service : w.messenger} size={25} fill={color.ink} ink="#fff" />
      <Node x={826} y={438} width={196} height={66} text={named ? w.phone : w.guest} size={26} />
      <Arrow from={[230, 438]} to={[364, 438]} />
      <Arrow from={[594, 438]} to={[720, 438]} />
      {back < 0.5 && live > 0 && live < 1 && <circle cx={x} cy={438} r={11} fill={color.sauce} />}
      <Node x={826} y={500} text="token: 7f3a…" mono size={22} fill={color.cheese} opacity={token} />
      <g opacity={token}>
        <path d={`M740 500H${mix(740, 126, ramp(time, at('token') + 1.6, 1.4))}`} stroke={color.ink} strokeWidth={4} strokeDasharray="9 8" />
        <Arrow from={[126, 500]} to={[126, 480]} opacity={ramp(time, at('token') + 2.9)} />
      </g>
      <g opacity={back}>
        <path d={`M826 480V506H${mix(826, 126, ramp(time, at('truth') + 2.6, 1.2))}`} stroke={color.leaf} strokeWidth={5} fill="none" />
        <Arrow from={[126, 506]} to={[126, 480]} stroke={color.leaf} opacity={ramp(time, at('truth') + 3.7)} />
        <Node x={480} y={506} text={w.truth} size={23} fill={color.leaf} ink="#fff" opacity={ramp(time, at('truth') + 3)} />
      </g>
    </g>
  )
}

function Maybe({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('maybe')
  return (
    <g>
      {([w.late, w.off, w.lost] as const).map((name, i) => {
        const y = 400 + i * 48
        const p = clamp((t - 1 - i * 1.2) / (i === 0 ? 3.6 : 1.4))
        const stop = i === 0 ? 1 : i === 1 ? 0.94 : 0.55
        const over = p >= 1
        return (
          <g key={name}>
            <text x={28} y={y + 8} fontSize={24} fontWeight={650} fill={color.ink}>{name}</text>
            <path d={`M206 ${y}H760`} stroke={color.track} strokeWidth={14} strokeLinecap="round" />
            {i === 1 && <path d={`M744 ${y - 18}V${y + 18}`} stroke={color.ink} strokeWidth={8} strokeLinecap="round" />}
            <circle cx={mix(206, 754, Math.min(p * 1.02, 1) * stop)} cy={y} r={13} fill={color.sauce} opacity={i === 2 && over ? 0.25 : 1} />
            <Node x={856} y={y} width={136} height={38} text={w.phone} size={22} />
            <Mark x={i === 2 ? 206 + 548 * 0.55 : 780} y={y} ok={i === 0} r={14} opacity={over ? 1 : 0} />
          </g>
        )
      })}
    </g>
  )
}
