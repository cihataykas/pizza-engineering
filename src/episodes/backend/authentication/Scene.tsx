import { clamp, during, ease, follow, ramp, type Keyframe, type Lang } from '../../../engine/timeline'
import { Safe } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: {
    ask: 'Badge?', none: 'Err…', again: 'Badge again,\nplease', stranger: 'Stranger', waiter: 'Waiter', chef: 'Chef', kitchen: 'Kitchen', recipe: 'Recipe',
    who: 'Who are you?', may: 'May you?', answer: 'Answer', r0: 'Stranger: enter', r1: 'Waiter: open safe', r2: 'Chef: open safe',
    request: 'Request', hidden: 'hidden button', still: 'server checks', secret: 'Secret\nsauce',
  },
  tr: {
    ask: 'Kartın?', none: 'Şey…', again: 'Kartını yine\ngöreyim', stranger: 'Yabancı', waiter: 'Garson', chef: 'Şef', kitchen: 'Mutfak', recipe: 'Tarif',
    who: 'Kimsin?', may: 'İznin var mı?', answer: 'Cevap', r0: 'Yabancı: giriş', r1: 'Garson: kasa', r2: 'Şef: kasa',
    request: 'İstek', hidden: 'gizli düğme', still: 'server bakar', secret: 'Gizli\nsos',
  },
} satisfies Record<Lang, Record<string, string>>

const [HALL, GUARD, DOOR, SAFE] = [160, 268, 346, 806] as const
const NEAR_SAFE = SAFE - 104

const strangerPath: Keyframe[] = [
  [at('open') + 0.6, -50], [at('open') + 5.4, NEAR_SAFE], [at('badge'), NEAR_SAFE],
  [at('badge') + 0.01, -50], [at('badge') + 2, HALL], [at('badge') + 4.8, HALL], [at('badge') + 6.8, -60],
]
const waiterPath: Keyframe[] = [
  [at('enter') + 0.3, -60], [at('enter') + 1.8, HALL], [at('enter') + 3.8, HALL], [at('enter') + 6.2, 560],
  [at('safe') + 0.4, 560], [at('safe') + 1.6, NEAR_SAFE], [at('who'), NEAR_SAFE],
  [at('who') + 0.01, -60], [at('who') + 1.6, HALL], [at('who') + 4.4, HALL], [at('who') + 6.6, 560],
  [at('may') + 0.4, 560], [at('may') + 1.8, NEAR_SAFE], [at('token'), NEAR_SAFE],
  [at('token') + 0.01, HALL], [at('token') + 1.4, HALL], [at('token') + 3, 460], [at('token') + 3.4, 460], [at('token') + 4.8, HALL], [at('hide') - 0.5, HALL],
  [at('hide'), HALL], [at('hide') + 0.01, NEAR_SAFE],
]
const chefPath: Keyframe[] = [[at('safe') + 4, 1020], [at('safe') + 5.4, 912], [at('who'), 912], [at('who') + 0.01, 1020]]

const walk = (path: Keyframe[], time: number) => {
  const x = follow(path, time)
  const step = x - follow(path, time - 0.05)
  return { x, walking: Math.abs(step) > 0.4 && Math.abs(step) < 60, facing: step < -0.4 && step > -60 ? -1 : 1 }
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const guarded = time >= at('badge')
  const stranger = walk(strangerPath, time)
  const waiter = walk(waiterPath, time)
  const chef = walk(chefPath, time)
  const near = (x: number) => clamp((120 - Math.abs(x - DOOR)) / 50)
  const lift = guarded ? ease(near(waiter.x)) : 1
  const safeOpen = !guarded ? ramp(time, at('recipe') + 0.6) : ramp(time, at('safe') + 5.6) * (time < at('who') ? 1 : 0)
  const refused = ramp(time, at('safe') + 2.2, 0.3) * (1 - ramp(time, at('safe') + 4.6, 0.3))
    + ramp(time, at('may') + 2.6, 0.3) * show('may', 'token') + ramp(time, at('hide') + 4.2, 0.3) * show('hide', 'recap')
  const picture = show('hide', 'recap')
  const aside = ramp(time, at('hide') + 2.6, 1)
  const waiting = Math.abs(waiter.x - HALL) < 1

  return (
    <>
      <PlainWall />
      <rect width={DOOR - 14} height={340} fill="#c79f6a" opacity={0.25} />
      <Cook x={540} time={time} pose={safeOpen > 0.5 && !guarded ? 'standing' : 'making'} mood={!guarded && time > at('recipe') ? -1 : 1} look={safeOpen > 0.5 ? 1 : 0} />
      <Bench x={420} width={228} />
      <Pizza x={540} y={250} size={38} order={1} made={0.95} />
      <Safe x={SAFE} y={352} open={safeOpen}>
        <Recipe text={w.secret} hidden={!guarded && time > at('recipe') + 1.8} />
      </Safe>
      {picture > 0 && <Painting x={SAFE} y={278} aside={aside} opacity={picture} />}
      <Doorway lift={lift} />
      {guarded && <Guard time={time} asking={waiting || Math.abs(stranger.x - HALL) < 1} />}

      <Person x={stranger.x} y={364} look={4} time={time} walking={stranger.walking} facing={stranger.facing}
        mood={guarded && time > at('badge') + 3.4 ? -0.8 : 0.6} arms={!guarded && time > at('recipe') + 1.8 ? 'hold' : 'down'} />
      {!guarded && time > at('recipe') + 1.8 && <Paper x={stranger.x - 30} y={268} width={60} height={52}><path d="M10 14H50M10 26H50M10 38H36" stroke={color.sauce} strokeWidth={4} /></Paper>}
      {guarded && (
        <>
          <Person x={waiter.x} y={366} look={WAITER} time={time} walking={waiter.walking} facing={waiter.facing} mood={refused > 0.5 ? -0.4 : 0.8}
            arms={waiting ? 'hold' : waiter.x > 690 ? 'point' : 'down'} />
          {waiter.x > -40 && <Badge x={waiting ? waiter.x + 4 : waiter.x + 13} y={waiting ? 286 : 262} big={waiting} />}
          <Person x={chef.x} y={366} look={OWNER} time={time} walking={chef.walking} facing={-1} mood={1} arms={safeOpen > 0.2 ? 'point' : 'down'} />
        </>
      )}
      <Bubble x={GUARD} y={176} shift={-20} text={time > at('token') + 4.6 && time < at('hide') ? w.again : w.ask}
        opacity={Math.max(ramp(time, at('badge') + 2, 0.3) * show('badge', 'enter'), waiting ? Math.max(ramp(time, at('enter') + 1.9, 0.3) * show('enter', 'safe'), ramp(time, at('who') + 1.7, 0.3) * show('who', 'may'), show('token', 'hide')) : 0)} />
      <Bubble x={HALL} y={192} shift={-50} text={w.none} opacity={ramp(time, at('badge') + 3.2, 0.3) * (1 - ramp(time, at('badge') + 4.7, 0.2))} />
      <Mark x={NEAR_SAFE - 4} y={160} ok={false} r={22} opacity={clamp(refused)} />
      <Mark x={SAFE} y={186} ok r={22} opacity={guarded && time < at('who') ? ramp(time, at('safe') + 6, 0.3) : 0} />
      <Plate x={176} y={48} size={30} text="Authentication" opacity={show('who', 'token') + show('recap')} />
      <Plate x={756} y={48} size={30} text="Authorization" opacity={show('may', 'token') + show('recap')} />

      <Board>
        {!guarded ? <OpenWay time={time} w={w} />
          : time >= at('token') && time < at('hide') ? <Tokens time={time} w={w} />
          : time >= at('hide') && time < at('recap') ? <Hidden time={time} w={w} />
          : <Checks time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('badge'), at('who'), at('hide')]} />
    </>
  )
}

/** The wall between hall and kitchen, cut open so that we see the door from the side. */
function Doorway({ lift }: { lift: number }) {
  return (
    <g>
      <rect x={DOOR - 9} y={126 - lift * 180} width={18} height={222} fill={color.woodDark} />
      <rect x={DOOR - 5} y={140 - lift * 180} width={4} height={194} fill="#fff" opacity={0.18} />
      <rect x={DOOR - 16} y={-2} width={32} height={134} fill={color.counterDark} />
      <rect x={DOOR - 20} y={126} width={40} height={9} rx={3} fill="url(#marble)" />
      <rect x={DOOR - 20} y={344} width={40} height={STAGE.shop - 344} fill="#dfe9e6" />
    </g>
  )
}

function Guard({ time, asking }: { time: number; asking: boolean }) {
  return (
    <g>
      <Person x={GUARD} y={354} look={5} time={time} scale={0.96} facing={-1} mood={0.3} arms={asking ? 'point' : 'down'} />
      <g transform={`translate(${GUARD} ${188 + Math.sin(time * 2.2 + 10)})`}>
        <path d="M-25 6V-6Q-25-20 0-20T25-6V6Z" fill="#23404f" />
        <path d="M-36 9Q-20 0 25 3V9Z" fill="#14272f" />
        <circle cx={-2} cy={-7} r={5} fill={color.cheese} />
      </g>
    </g>
  )
}

function Badge({ x, y, big }: { x: number; y: number; big: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${big ? 1.5 : 0.7})`}>
      <rect x={-13} y={-8} width={26} height={30} rx={3} fill="#fff" stroke={color.leaf} strokeWidth={3} />
      <circle cy={2} r={5} fill={color.leaf} />
      <path d="M-8 15H8" stroke={color.leaf} strokeWidth={4} />
    </g>
  )
}

function Recipe({ text, hidden }: { text: string; hidden: boolean }) {
  if (hidden) return null
  return (
    <Paper x={-34} y={-112} width={68} height={78}>
      {text.split('\n').map((line, i) => (
        <text key={line} x={34} y={32 + i * 24} fontSize={20} fontWeight={700} textAnchor="middle" fill={color.sauce}>{line}</text>
      ))}
    </Paper>
  )
}

/** Hangs in front of the safe, and swings aside. */
function Painting({ x, y, aside, opacity }: { x: number; y: number; aside: number; opacity: number }) {
  return (
    <g transform={`translate(${x + 8} ${y - 92}) rotate(${-aside * 62}) translate(0 92)`} opacity={opacity}>
      <path d="M0-92L-40-74M0-92L40-74" stroke={color.inkSoft} strokeWidth={3} />
      <rect x={-72} y={-76} width={144} height={152} rx={4} fill={color.woodDark} />
      <rect x={-62} y={-66} width={124} height={132} fill="#fbe9c2" />
      <path d="M-62 30Q-20-10 10 20T62 10V66H-62Z" fill="#7fb58a" />
      <circle cx={34} cy={-38} r={14} fill="#f2a53a" />
      <Pizza x={0} y={30} size={42} order={0} baked={0.9} />
    </g>
  )
}

function OpenWay({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const steps = [w.stranger, w.kitchen, w.recipe]
  const reached = [ramp(time, at('open') + 0.5), ramp(time, at('open') + 3), ramp(time, at('recipe') + 1.4)]
  return (
    <g>
      {steps.map((text, i) => (
        <g key={text}>
          <Node x={150 + i * 330} y={452} width={210} height={66} size={28} text={text} fill={reached[i]! > 0.5 ? (i ? color.sauce : color.ink) : color.track} ink={reached[i]! > 0.5 ? '#fff' : color.ink} />
          {i > 0 && <Arrow from={[266 + (i - 1) * 330, 452]} to={[364 + (i - 1) * 330, 452]} grow={reached[i]!} stroke={color.sauce} />}
        </g>
      ))}
    </g>
  )
}

function Checks({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const past = time >= at('who')
  const rows = [
    { name: w.r0, who: false, may: undefined, answer: '401', first: at('badge') + 3.4, second: at('badge') + 4.2 },
    { name: w.r1, who: true, may: false, answer: '403', first: at('enter') + 2.8, second: at('safe') + 2.4 },
    { name: w.r2, who: true, may: true, answer: '200', first: at('safe') + 5, second: at('safe') + 6 },
  ]
  const pick = (from: string, to: string) => during(script, time, from, to)
  return (
    <g>
      <rect x={330} y={378} width={200} height={154} rx={8} fill={color.cheese} opacity={pick('who', 'may') * 0.55} />
      <rect x={546} y={378} width={200} height={154} rx={8} fill={color.cheese} opacity={pick('may', 'codes') * 0.55} />
      <rect x={762} y={378} width={170} height={154} rx={8} fill={color.cheese} opacity={pick('codes', 'token') * 0.55} />
      <g fontSize={22} fontWeight={700} fill={color.inkSoft} textAnchor="middle">
        <text x={430} y={402}>1. {w.who}</text>
        <text x={646} y={402}>2. {w.may}</text>
        <text x={847} y={402}>{w.answer}</text>
      </g>
      {rows.map((row, i) => {
        const y = 430 + i * 42
        const one = past ? 1 : ramp(time, row.first, 0.3)
        const two = past ? 1 : ramp(time, row.second, 0.3)
        const good = row.who && row.may
        return (
          <g key={row.name} opacity={past ? 1 : ramp(time, row.first - 1.4)}>
            <RowLabel y={y + 9}>{row.name}</RowLabel>
            <Mark x={430} y={y} ok={row.who} opacity={one} />
            {row.may !== undefined ? <Mark x={646} y={y} ok={row.may} opacity={two} /> : <path d={`M632 ${y}H660`} stroke={color.muted} strokeWidth={4} opacity={two} />}
            <Node x={847} y={y} width={84} height={34} size={23} text={row.answer} fill={good ? color.leaf : color.sauce} ink="#fff" opacity={two} />
          </g>
        )
      })}
    </g>
  )
}

/** Three requests in a row. Nothing is remembered between them. */
function Tokens({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const start = at('token') + 0.6 + i * 2
        const travel = ease(clamp((time - start) / 1.1))
        const y = 402 + i * 50
        const ok = i < 2
        return (
          <g key={i} opacity={ramp(time, start - 0.4)}>
            <RowLabel y={y + 9}>{`${w.request} ${i + 1}`}</RowLabel>
            <path d={`M190 ${y}H700`} stroke={color.track} strokeWidth={8} strokeLinecap="round" />
            <Node x={260 + travel * 330} y={y} width={150} height={36} text={ok ? 'token' : '—'} fill={ok ? color.leaf : '#fff'} ink={ok ? '#fff' : color.ink} stroke={ok ? 'none' : color.sauce} dashed={!ok} />
            <Mark x={742} y={y} ok={ok} opacity={ramp(time, start + 1.1, 0.3)} />
            <Node x={836} y={y} width={84} height={36} size={23} text={ok ? '200' : '401'} fill={ok ? color.leaf : color.sauce} ink="#fff" opacity={ramp(time, start + 1.3, 0.3)} />
          </g>
        )
      })}
    </g>
  )
}

function Hidden({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const sent = ramp(time, at('hide') + 2.4, 1)
  return (
    <g>
      <Node x={158} y={452} width={230} height={62} size={25} text={w.hidden} dashed stroke={color.muted} fill="#fff" ink={color.inkSoft} />
      <Arrow from={[288, 452]} to={[430, 452]} grow={sent} stroke={color.sauce} />
      <Node x={556} y={452} width={230} height={62} size={25} text={w.still} fill={color.counter} ink="#fff" />
      <Arrow from={[684, 452]} to={[772, 452]} grow={ramp(time, at('hide') + 3.6, 0.6)} />
      <Node x={846} y={452} width={110} height={62} size={30} text="403" fill={color.sauce} ink="#fff" opacity={ramp(time, at('hide') + 4.2, 0.3)} />
    </g>
  )
}
