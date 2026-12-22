import { clamp, during, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Coin, Slip } from '../../../shop/Backroom'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y, CUSTOMER_X } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { CAPACITY, spend, tokensAt } from './bucket'
import { script } from './script'

const { at } = script
const words = {
  en: { more: 'One more!\nOne more!', me: 'And me?', wait: 'Wait!', guest: 'Guest', orders: 'Orders', tokens: 'Tokens', sec: 's', people: 'Same address', bowl: 'one bowl', own: 'own bowls', shared: 'shared bowl', slow: 'Too many requests', one: 'One more order', later: 'Try again in 1 second' },
  tr: { more: 'Bir tane daha!\nBir tane daha!', me: 'Peki ya ben?', wait: 'Bekle!', guest: 'Müşteri', orders: 'Sipariş', tokens: 'Jeton', sec: 'sn', people: 'Aynı adres', bowl: 'tek kâse', own: 'ayrı kâseler', shared: 'ortak kâse', slow: 'Çok fazla istek', one: 'Bir sipariş daha', later: '1 saniye sonra yeniden dene' },
} satisfies Record<Lang, Record<string, string>>

const LOUD = 2
const [BOWL, COOK, PILE] = [392, 520, 430] as const
const looks = [1, 5, 3]

/** Seconds of the story. They run slower than the film, so that every order can be seen. */
const storySecond = (time: number) => follow([
  [at('empty') + 0.4, 0], [at('empty') + 5.4, 1.9], [at('refill') + 0.4, 2], [at('fair'), 7.6], [at('name'), 8], [at('recap'), 17],
], time)
const attempts = spend([0.2, 0.5, 0.8, 1.1, 1.4, 1.7, 3, 3.4, 5, 7.2])

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const limited = time >= at('bowl')
  const second = storySecond(time)
  const tokens = tokensAt(second, attempts)
  const latest = attempts.findLast((a) => a.second <= second)
  const since = latest ? second - latest.second : 9
  const active = time >= at('empty') && time < at('fair')
  const refused = active && latest && !latest.ok && since < 0.6
  const flying = active && latest?.ok && since < 0.28 ? since / 0.28 : -1
  const count = Math.round(1 + clamp((time - at('open') - 0.6) / 9) * 99)
  const fed = [ramp(time, at('fair') + 1.4), ramp(time, at('fair') + 2.8)]
  const others = show('others', 'bowl')

  return (
    <>
      <Room
        time={time}
        back={<Cook x={limited ? COOK : 570} time={time} pose={refused ? 'reaching' : limited ? 'making' : 'standing'} look={limited ? (refused ? -1 : 0) : -0.8} mood={limited ? 0.8 : -0.8} />}
        baking={limited && <Pizza x={818} y={252} size={27} order={1} baked={(time * 0.2) % 1} />}
        front={
          <>
            {!limited && <Pile count={count} />}
            {limited && <Pizza x={COOK} y={COUNTER_Y - 12} size={36} order={1} made={(time * 0.35) % 1} />}
            {limited && <Bowl x={BOWL} y={COUNTER_Y - 7} tokens={tokens} drop={ramp(time, at('bowl') + 1, 0.8)} />}
            {CUSTOMER_X.map((x, g) => {
              const happy = g === LOUD ? (limited ? 0.2 : 1) : fed[g]! > 0.5 ? 1 : limited ? 0.2 : -0.6
              const shouting = g === LOUD && (!limited || (active && since < 0.3))
              return (
                <g key={g}>
                  <Person x={x} y={362 + g * 2} look={looks[g]!} time={time} mood={happy} arms={shouting ? 'wave' : g !== LOUD && fed[g]! > 0.5 ? 'hold' : 'down'} />
                  {g !== LOUD && fed[g]! > 0.5 && <Pizza x={x} y={302} size={27} order={g} baked={1} steam={time} />}
                </g>
              )
            })}
            {!limited && [0, 1, 2].map((i) => {
              const t = (time * 1.3 + i / 3) % 1
              return <Slip key={i} x={mix(262, PILE, t)} y={mix(222, 190, t) - Math.sin(t * Math.PI) * 70} text="+1" width={42} turn={t * 60 - 30} opacity={Math.min(1, (1 - t) * 5)} />
            })}
            {flying >= 0 && (
              <>
                <Coin x={mix(BOWL, COOK, flying)} y={214 - Math.sin(flying * Math.PI) * 46} r={12} />
                <Slip x={mix(256, 440, flying)} y={mix(214, 176, flying) - Math.sin(flying * Math.PI) * 30} text="1" width={40} />
              </>
            )}
            {refused && <Slip x={mix(256, 306, Math.sin(clamp(since / 0.4) * Math.PI))} y={200} text="1" width={40} turn={since * 40} opacity={1 - clamp((since - 0.3) / 0.25)} />}
          </>
        }
      />
      <Bubble x={204} y={194} shift={-30} text={w.more} opacity={show('open', 'others')} />
      <Bubble x={128} y={192} shift={-10} text={w.me} opacity={others} />
      {!limited && <Plate x={PILE} y={72} size={34} text={String(count)} fill={color.sauce} />}
      <Bubble x={COOK} y={96} shift={0} text={w.wait} opacity={refused ? 1 : 0} />
      <Plate x={440} y={46} size={34} text="Rate limiting" opacity={show('name', 'who') + show('recap')} />

      <Board>
        {!limited ? <Shares count={count} w={w} />
          : time < at('empty') ? <Bowls time={time} w={w} left={[5, 5, 5]} appear={at('bowl') + 1} />
          : time >= at('fair') && time < at('name') ? <Bowls time={time} w={w} left={[5 - fed[0]!, 5 - fed[1]!, tokens]} appear={0} />
          : time >= at('status') && time < at('who') ? <Status time={time} w={w} />
          : time >= at('who') && time < at('many') ? <SameAddress time={time} w={w} />
          : time >= at('many') && time < at('recap') ? <Servers time={time} w={w} />
          : <Chart second={time >= at('name') ? 8 : second} w={w} />}
      </Board>
      <Cut time={time} at={[at('bowl')]} />
    </>
  )
}

function Bowl({ x, y, tokens, drop }: { x: number; y: number; tokens: number; drop: number }) {
  const whole = Math.floor(tokens)
  const places = [[-18, -14], [2, -12], [20, -15], [-8, -29], [12, -30]] as const
  const falling = tokens < CAPACITY && tokens % 1 > 0.9 ? (tokens % 1 - 0.9) * 10 : 0
  return (
    <g transform={`translate(${x} ${y - (1 - drop) * 40})`} opacity={drop}>
      <ellipse rx={34} ry={5} fill="url(#ground)" />
      {places.slice(0, whole).map(([cx, cy], i) => <Coin key={i} x={cx} y={cy} r={11} />)}
      {falling > 0 && <Coin x={0} y={mix(-96, -20, falling)} r={11} />}
      <path d="M-42-34H42Q40-2 16 0H-16Q-40-2-42-34Z" fill="#dff1f4" opacity={0.55} />
      <path d="M-42-34H42Q40-2 16 0H-16Q-40-2-42-34Z" fill="none" stroke="#8fb4bb" strokeWidth={3} />
      <path d="M-32-26Q-30-12-20-7" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  )
}

function Pile({ count }: { count: number }) {
  const sheets = Math.ceil(count / 5)
  return (
    <g>
      {Array.from({ length: sheets }, (_, i) => (
        <rect key={i} x={PILE - 30 + Math.sin(i * 2.3) * 5} y={COUNTER_Y - 13 - i * 6.6} width={60} height={5.6} rx={1.5} fill={i % 4 ? '#fffdf6' : color.sauce} stroke="#d9cfae" strokeWidth={0.8} />
      ))}
    </g>
  )
}

const guestName = (lang: string, g: number) => (lang === 'Guest' ? `Guest ${g + 1}` : `${g + 1}. ${lang}`)

function Shares({ count, w }: { count: number; w: (typeof words)[Lang] }) {
  return (
    <g>
      {[0, 1, 2].map((g) => {
        const y = 388 + g * 48
        return (
          <g key={g}>
            <RowLabel y={y + 26}>{guestName(w.guest, g)}</RowLabel>
            <rect x={190} y={y} width={650} height={36} rx={6} fill={color.track} />
            {g === LOUD && <rect x={190} y={y} width={count * 6.5} height={36} rx={6} fill={color.sauce} />}
            <text x={862} y={y + 27} fontSize={28} fontWeight={750} fill={color.ink}>{g === LOUD ? count : 0}</text>
          </g>
        )
      })}
    </g>
  )
}

function Bowls({ time, w, left, appear }: { time: number; w: (typeof words)[Lang]; left: number[]; appear: number }) {
  return (
    <g>
      {left.map((tokens, g) => {
        const y = 388 + g * 48
        const shown = appear ? clamp((time - appear - g * 0.7) / 1.2) : 1
        return (
          <g key={g}>
            <RowLabel y={y + 26}>{guestName(w.guest, g)}</RowLabel>
            <Tally x={190} y={y} total={CAPACITY} done={tokens * shown} size={36} gap={12} fill="#e0a326" />
            <text x={460} y={y + 27} fontSize={26} fontWeight={650} fill={color.ink} opacity={shown}>{Math.floor(tokens + 0.01)} {w.tokens.toLowerCase()}</text>
          </g>
        )
      })}
    </g>
  )
}

const CHART = { left: 170, second: 92, zero: 502, token: 14.5 }

/** Orders on top, tokens below, over the same seconds. */
function Chart({ second, w }: { second: number; w: (typeof words)[Lang] }) {
  const x = (s: number) => CHART.left + s * CHART.second
  const steps = Math.ceil(second * 20)
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const s = Math.min(second, i / 20)
    return `${x(s).toFixed(1)} ${(CHART.zero - tokensAt(s, attempts) * CHART.token).toFixed(1)}`
  })
  return (
    <g>
      <RowLabel y={405}>{w.orders}</RowLabel>
      <RowLabel y={474}>{w.tokens}</RowLabel>
      <path d={`M${CHART.left} ${CHART.zero}H${x(8)}`} stroke={color.muted} strokeWidth={3} />
      <g fontSize={20} fill={color.inkSoft} textAnchor="middle">
        {[0, 2, 4, 6, 8].map((s) => <text key={s} x={x(s)} y={526}>{s} {w.sec}</text>)}
        <text x={x(8) + 26} y={CHART.zero - 5 * CHART.token + 8} fontWeight={650}>5</text>
      </g>
      <path d={`M${x(0)} ${CHART.zero - 5 * CHART.token}H${x(8)}`} stroke="#d5e2de" strokeWidth={2} strokeDasharray="6 6" />
      <path d={`M${x(0)} ${CHART.zero}L${points.join('L')}V${CHART.zero}Z`} fill="#e0a326" opacity={0.45} />
      <path d={`M${points.join('L')}`} stroke="#b87a0a" strokeWidth={4} fill="none" strokeLinejoin="round" />
      {attempts.filter((a) => a.second <= second).map((a) => <Mark key={a.second} x={x(a.second)} y={397} ok={a.ok} r={13} />)}
    </g>
  )
}

function Status({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const back = ramp(time, at('status') + 1.2)
  return (
    <g>
      <Node x={160} y={452} width={230} height={60} size={25} text={w.one} fill={color.ink} ink="#fff" />
      <Arrow from={[288, 452]} to={[372, 452]} stroke={color.muted} grow={ramp(time, at('status') + 0.5)} />
      <Paper x={396} y={390} width={520} height={122} opacity={back}>
        <rect width={10} height={122} rx={4} fill={color.sauce} />
        <text className="code" x={34} y={48} fontSize={32} fontWeight={700} fill={color.sauce}>429</text>
        <text x={110} y={47} fontSize={26} fontWeight={650} fill={color.ink}>{w.slow}</text>
        <text x={34} y={94} fontSize={26} fontWeight={600} fill={color.ink} opacity={ramp(time, at('status') + 3.6)}>{w.later}</text>
      </Paper>
    </g>
  )
}

function Head({ x, y, tone }: { x: number; y: number; tone: string }) {
  return <path transform={`translate(${x} ${y})`} d="M0-22a11 11 0 1 1-.1 0ZM-19 24Q-19 2 0 2T19 24Z" fill={tone} />
}

function SameAddress({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const shown = ramp(time, at('who') + 1 + i * 0.4)
        const [x, y] = [62 + (i % 3) * 70, 424 + Math.floor(i / 3) * 64]
        return (
          <g key={i} opacity={shown}>
            <Head x={x} y={y} tone={['#4b6cb0', color.leaf, '#8a5aa8', '#2f8f94', '#cf5f8a', '#d9930d'][i]!} />
          </g>
        )
      })}
      <Arrow from={[258, 452]} to={[330, 452]} stroke={color.muted} />
      <Node x={470} y={452} width={250} height={64} size={28} text="203.0.113.7" mono fill={color.ink} ink="#fff" />
      <text x={470} y={512} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.people}</text>
      <Arrow from={[606, 452]} to={[678, 452]} stroke={color.muted} />
      <Tally x={700} y={434} total={5} done={5 - clamp((time - at('who') - 3.4) / 3) * 5} size={34} gap={8} fill="#e0a326" />
      <text x={801} y={512} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.bowl}</text>
    </g>
  )
}

function Servers({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const shared = ramp(time, at('many') + 4.6, 0.5)
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const y = 402 + i * 49
        return (
          <g key={i}>
            <Node x={112} y={y} width={170} height={40} size={24} text={`server ${i + 1}`} fill={color.counter} ink="#fff" />
            <g opacity={1 - shared * 0.75}>
              <Tally x={222} y={y - 14} total={5} done={5} size={28} gap={6} fill="#e0a326" />
            </g>
          </g>
        )
      })}
      <g opacity={1 - shared * 0.75}>
        <Node x={478} y={451} width={92} height={60} size={34} text="15" fill={color.sauce} ink="#fff" opacity={ramp(time, at('many') + 1.6)} />
        <text x={478} y={510} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('many') + 1.6)}>{w.own}</text>
      </g>
      <g opacity={shared}>
        <path d="M560 386V516" stroke={color.track} strokeWidth={4} />
        <Tally x={596} y={432} total={5} done={5} size={36} gap={8} fill="#e0a326" />
        <text x={702} y={510} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.shared}</text>
        <Mark x={864} y={450} ok r={22} />
      </g>
    </g>
  )
}
