import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y, STAGE } from '../../../shop/Kitchen'
import { Arrow, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza, Slice } from '../../../shop/Pizza'
import { Bench, OvenAt, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { naples: 'Naples', wait: 'on the way', copy: 'copy', photo: 'pizza photo', mine: 'my order', same: 'the same for all', own: 'only for you', stale: 'wrong', clear: 'cleared' },
  tr: { naples: 'Napoli', wait: 'yolda', copy: 'kopya', photo: 'pizza resmi', mine: 'siparişim', same: 'herkese aynı', own: 'sadece sana', stale: 'yanlış', clear: 'silindi' },
} satisfies Record<Lang, Record<string, string>>

const CITIES = [
  { name: 'Tokyo', x: 402, far: 250, sky: '#f3b8a0', look: 1 },
  { name: 'São Paulo', x: 626, far: 210, sky: '#a8dcc0', look: 3 },
  { name: 'Sydney', x: 850, far: 290, sky: '#a5d3ee', look: 5 },
] as const
const NEAR = 10

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const cabinets = ramp(time, at('case') + 0.8)
  const next = time >= at('next')
  // Slow flights: once without cabinets, once to fill them. Each city by its own distance.
  const flight = (city: (typeof CITIES)[number]) => {
    const start = time < at('case') ? at('far') + 0.6 : at('first') + 0.8
    return clamp((time - start) / (city.far / 58))
  }
  const flying = (time >= at('far') && time < at('case')) || (time >= at('first') && time < at('next'))
  const own = show('own', 'purge')
  const bad = time >= at('purge') + 1 && time < at('purge') + 5.4
  const empty = time >= at('purge') + 5.4 && time < at('recap')

  return (
    <>
      <clipPath id="cdn-kitchen"><rect width={286} height={STAGE.shop} /></clipPath>
      <g clipPath="url(#cdn-kitchen)">
        <PlainWall width={286} />
        <OvenAt x={222} time={time} scale={0.56} />
        <Cook x={76} time={time} pose={flying || time < at('far') ? 'making' : 'standing'} />
        <Bench x={10} width={138} />
        <Pizza x={76} y={COUNTER_Y - 12} size={38} order={0} made={1} baked={0.8} />
      </g>
      {CITIES.map((city, i) => {
        const progress = flight(city)
        const filled = time >= at('next') || (time >= at('first') && progress >= 1)
        const turn = next ? Math.floor((time - at('next')) / 1.9 + i * 0.3) : 0
        const into = next ? ((time - at('next')) / 1.9 + i * 0.3) % 1 : 1
        const has = next ? into > 0.35 : progress >= 1 && flying
        return (
          <g key={city.name}>
            <City x={city.x} sky={city.sky} index={i} />
            {cabinets > 0 && <Cabinet x={city.x + 46} opacity={cabinets} slices={empty ? 0 : filled ? 2 : 0} bad={bad} />}
            <Person x={city.x - 46} y={362} look={(city.look + turn) % 7} time={time} scale={0.82}
              mood={has ? 1 : time > at('far') + 2 && !next ? -0.7 : 0} arms={has ? 'hold' : 'down'} opacity={next && time < at('name') ? ramp(into, 0, 0.12) * (1 - ramp(into, 0.9, 0.1)) : 1} />
            {has && own < 0.5 && !bad && !empty && <Slice x={city.x - 46} y={314} size={22} />}
            <Plate x={city.x} y={38} size={23} text={city.name} fill={color.counter} />
          </g>
        )
      })}
      <path d="M287 0V368M514 0V368M738 0V368" stroke={color.ink} strokeWidth={6} />
      <Plate x={82} y={38} size={23} text={w.naples} fill={color.sauce} />
      {flying && CITIES.map((city) => {
        const p = flight(city)
        if (p <= 0 || p >= 1) return null
        const x = mix(120, city.x + (time < at('case') ? -40 : 40), ease(p))
        return <Slice key={city.name} x={x} y={mix(236, 306, p) - Math.sin(p * Math.PI) * 130} size={26} />
      })}
      {own > 0 && <Box x={mix(120, CITIES[1].x - 46, ease(clamp((time - at('own') - 1.6) / 3.6)))} y={300 - Math.sin(clamp((time - at('own') - 1.6) / 3.6) * Math.PI) * 130} opacity={own} />}
      <Plate x={626} y={96} size={36} text="CDN" opacity={show('name', 'what') + show('recap')} />

      <Board>
        {show('what', 'own') > 0 || own > 0 ? (
          <Kinds time={time} w={w} own={own} />
        ) : (
          CITIES.map((city, i) => {
            const y = 382 + i * 50
            const near = next
            const total = near ? NEAR : city.far
            const amount = near ? 1 : time < at('far') || (time >= at('case') && time < at('first')) ? 0 : flight(city)
            const width = bad || empty ? 0 : Math.max(near ? 14 : 0, total * 1.7 * amount)
            return (
              <g key={city.name}>
                <RowLabel y={y + 28}>{city.name}</RowLabel>
                <rect x={190} y={y} width={510} height={38} rx={6} fill={color.track} />
                <rect x={190} y={y} width={width} height={38} rx={6} fill={near ? color.leaf : '#d9930d'} />
                {amount > 0 && amount < 1 && <text x={716} y={y + 28} fontSize={24} fontWeight={600} fill={color.inkSoft}>{w.wait}…</text>}
                {amount >= 1 && !bad && !empty && <text x={716} y={y + 28} fontSize={27} fontWeight={700} fill={color.ink}>{total} ms</text>}
                {(bad || empty) && <text x={716} y={y + 28} fontSize={25} fontWeight={700} fill={bad ? color.sauce : color.leaf}>{bad ? w.stale : w.clear}</text>}
                {(bad || empty) && <Mark x={900} y={y + 19} ok={empty} />}
              </g>
            )
          })
        )}
      </Board>
    </>
  )
}

function City({ x, sky, index }: { x: number; sky: string; index: number }) {
  const left = x - 112
  return (
    <g>
      <rect x={left} width={224} height={STAGE.shop} fill={sky} />
      <rect x={left} width={224} height={STAGE.shop} fill="url(#glass)" />
      <g fill="#0d231e" opacity={0.2}>
        <path d={`M${left} 300V220h28v-34h34v60h30v-40h36v52h28v-30h34v-24h34v96Z`} />
      </g>
      {index === 0 && <path d={`M${x + 40} 90L${x + 66} 300H${x + 52}L${x + 40} 236L${x + 28} 300H${x + 14}ZM${x + 26} 214h28v9h-28ZM${x + 31} 164h18v8h-18Z`} fill="#d2452f" />}
      {index === 1 && <path d={`M${left} 300Q${x - 40} 128 ${x + 10} 220Q${x + 60} 130 ${x + 112} 300Z`} fill="#3f8f63" />}
      {index === 2 && <path d={`M${x - 20} 262Q${x + 4} 170 ${x + 40} 168Q${x + 26} 214 ${x + 30} 262ZM${x + 20} 262Q${x + 36} 192 ${x + 76} 188Q${x + 62} 226 ${x + 66} 262ZM${x - 54} 262Q${x - 40} 212 ${x - 8} 208Q${x - 18} 236 ${x - 14} 262ZM${x - 64} 262H${x + 86}V276H${x - 64}Z`} fill="#fffaf0" />}
      <rect x={left} y={300} width={224} height={68} fill="#b9c5c2" />
      <path d={`M${left} 300h224`} stroke="#94a5a1" strokeWidth={3} />
    </g>
  )
}

function Cabinet({ x, opacity, slices, bad }: { x: number; opacity: number; slices: number; bad: boolean }) {
  return (
    <g transform={`translate(${x} ${352 - (1 - opacity) * 30})`} opacity={opacity}>
      <ellipse rx={56} ry={6} fill="url(#ground)" />
      <rect x={-50} y={-118} width={100} height={116} rx={6} fill={color.counter} />
      <rect x={-42} y={-108} width={84} height={64} rx={3} fill="#fff4d8" />
      <ellipse cy={-80} rx={42} ry={30} fill="url(#lamp)" />
      {Array.from({ length: slices }, (_, i) => <Slice key={i} x={-20 + i * 40} y={-74} size={18} old={bad ? 1 : 0} />)}
      <path d="M-26-108L-42-60V-84L-34-108Z" fill="#fff" opacity={0.6} />
      <rect x={-34} y={-34} width={68} height={22} rx={3} fill={color.counterDark} />
    </g>
  )
}

/** A closed box with one person's own order in it. */
function Box({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d="M-30-12H30L36 12H-36Z" fill="#e3c08d" />
      <path d="M-36 12H36V22H-36Z" fill="#c79d62" />
      <circle r={9} fill={color.sauce} />
      <path d="M-4 0L-1 3L5-4" stroke="#fff" strokeWidth={2.6} fill="none" />
    </g>
  )
}

/** What a cabinet may keep, and what it may not. */
function Kinds({ time, w, own }: { time: number; w: (typeof words)[Lang]; own: number }) {
  const row = (y: number, text: string, why: string, ok: boolean, opacity: number) => (
    <g opacity={opacity}>
      <Node x={150} y={y} width={220} height={50} size={26} text={text} fill={ok ? color.leaf : color.ink} ink="#fff" />
      <Arrow from={[274, y]} to={[352, y]} stroke={color.muted} />
      <text x={372} y={y + 9} fontSize={26} fontWeight={650} fill={color.ink}>{why}</text>
      <Node x={780} y={y} width={150} height={46} size={24} text={w.copy} fill={ok ? '#dcefe4' : '#fbe3de'} stroke={ok ? color.leaf : color.sauce} />
      <Mark x={888} y={y} ok={ok} />
    </g>
  )
  return (
    <g>
      {row(418, w.photo, w.same, true, own > 0 ? 1 : ramp(time, at('what') + 0.6))}
      {row(490, w.mine, w.own, false, ramp(time, at('own') + 0.8) * own)}
    </g>
  )
}
