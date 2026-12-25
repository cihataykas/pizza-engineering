import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { FlatEarth, mapPlace, Pin, Word } from '../../../shop/GeometryParts'
import { Carton, Home, NET } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { PlainWall } from '../../../shop/Station'
import { Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W; lang: Lang }
const { at } = script
const IP = [203, 0, 113, 7]
const SIX = '2001:db8:0:7a2c:0:0:0:7'
const ALL = 2 ** 32
const ADAS = [[29, 41], [-46, -22], [139, 36], [-74, 41], [77, 25], [18, -33], [2, 47], [134, -25], [-99, 20], [37, 56]] as const
const onMap = (place: readonly [number, number]) => mapPlace(480, 230, 2.55, place)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('parts') || (time >= at('count') && time < at('six')) ? <World {...part} />
        : time < at('sort') ? <Zoom {...part} />
        : time < at('name') ? <Sorting {...part} />
        : time >= at('six') && time < at('move') ? <Beach time={time} />
        : time >= at('move') && time < at('who') ? <Moving {...part} />
        : <OvenStreet {...part} />}
      <Plate x={480} y={40} size={34} text={time >= at('six') && time < at('move') ? 'IPv6' : 'IP address'} opacity={show('name', 'prefix') + show('six', 'move') + show('recap')} />
      <Board>
        {time < at('parts') ? <Label time={time} w={w} />
          : time < at('name') ? <Address {...part} />
          : time < at('count') || time >= at('recap') ? <Four {...part} />
          : time < at('six') ? <Count {...part} />
          : time < at('move') ? <Long {...part} />
          : time < at('who') ? <Changing {...part} />
          : <Who {...part} />}
      </Board>
      <Cut time={time} at={[at('parts'), at('sort'), at('name'), at('count'), at('six'), at('move'), at('who')]} />
    </>
  )
}

function World({ time, w }: Part) {
  const count = time >= at('count')
  const [x, y] = onMap([29, 41])
  return (
    <g>
      <rect width={960} height={368} fill="#bfe0ec" />
      <FlatEarth x={480} y={230} unit={2.55} />
      {count ? Array.from({ length: 90 }, (_, i) => {
        const [px, py] = ADAS[i % 10]!
        const [dx, dy] = onMap([px + ((i * 37) % 22) - 11, py + ((i * 23) % 14) - 7])
        return <circle key={i} cx={dx} cy={dy} r={6} fill={i % 3 ? NET : color.sauce} stroke="#fff" strokeWidth={2} opacity={ramp(time, at('count') + i * 0.045, 0.2)} />
      }) : ADAS.map((place, i) => {
        const [px, py] = onMap(place)
        return <Pin key={i} x={px} y={py} size={0.95} fill={i === 0 && time > at('need') + 3 ? NET : color.sauce} opacity={ramp(time, i === 0 ? 0.4 : 1.8 + i * 0.25, 0.4)} />
      })}
      {!count && (
        <g>
          <Carton x={96} y={322} n="Ada" size={2.1} />
          <Bubble x={96} y={226} shift={40} text={w.which} opacity={ramp(time, 2.4) * (1 - ramp(time, at('need') + 3))} />
          {time > at('need') + 3 && <circle cx={x} cy={y - 28} r={36} fill="none" stroke={NET} strokeWidth={6} opacity={0.5 + 0.5 * Math.sin(time * 6)} />}
        </g>
      )}
    </g>
  )
}

/** Four windows, each one closer: country, city, street, house. */
function Zoom({ time, w }: Part) {
  const names = [w.country, w.city, w.street, w.house]
  return (
    <g>
      <PlainWall tint="#1b5fc4" />
      {names.map((name, i) => {
        const on = ramp(time, at('parts') + 0.5 + i * 1.1)
        const x = 30 + i * 230
        return (
          <g key={i} transform={`translate(${x} ${70 + (1 - on) * 20})`} opacity={on}>
            <rect x={-6} y={-6} width={222} height={222} rx={12} fill={color.ink} />
            <svg width={210} height={210} viewBox={['330 60 210 130', '0 0 210 210', '0 0 210 210', '0 0 210 210'][i]} preserveAspectRatio="xMidYMid slice">
              {i === 0 && <g><rect width={960} height={368} fill="#bfe0ec" /><FlatEarth x={360} y={228} unit={2.8} /><Pin x={441} y={113} size={0.8} /></g>}
              {i === 1 && <g><rect width={210} height={210} fill="#cfe6c4" /><path d="M96-10Q70 60 112 110T100 220H140Q150 150 146 104T138-10Z" fill="#8cc4dc" />{Array.from({ length: 26 }, (_, n) => <rect key={n} x={(n * 53) % 200} y={(n * 71) % 200} width={16} height={14} rx={2} fill={(n * 53) % 200 > 80 && (n * 53) % 200 < 140 ? 'none' : '#c98f63'} />)}<Pin x={172} y={128} size={0.95} /></g>}
              {i === 2 && <g><rect width={210} height={210} fill="#cfe6c4" /><path d="M-10 118H220" stroke="#6b7a77" strokeWidth={34} /><path d="M-10 118H220" stroke="#fff" strokeWidth={3} strokeDasharray="13 12" />{[0, 1, 2, 3].map((n) => <g key={n} transform={`translate(${28 + n * 52} 78)`}><rect x={-18} y={-20} width={36} height={32} fill="#f0d9a8" /><path d="M-23-18L0-40L23-18Z" fill="#7d4e29" /></g>)}<Pin x={132} y={52} size={0.95} /></g>}
              {i === 3 && <g><rect width={210} height={210} fill="#cde8f1" /><rect y={176} width={210} height={40} fill="#94a5a1" /><g transform="translate(0 -148)"><Home x={105} width={136} sign="12" /></g></g>}
            </svg>
            <Word x={105} y={-18} text={name} anchor="middle" size={27} room={214} weight={750} />
          </g>
        )
      })}
    </g>
  )
}

/** Far away, only the first part counts. */
function Sorting({ time, w }: Part) {
  const p = ease(clamp((time - at('sort') - 1.6) / 2.2))
  const bins = [w.japan, w.land, w.brazil]
  return (
    <g>
      <PlainWall />
      <Person x={92} y={362} look={8} time={time} mood={0.6} arms="point" />
      {bins.map((bin, i) => {
        const x = 420 + i * 200
        const lit = i === 1 ? ramp(time, at('sort') + 1.4) : 0
        return (
          <g key={i} transform={`translate(${x} 356)`}>
            <path d="M-78-118H78L68 0H-68Z" fill={lit > 0.5 ? NET : '#7f9bb3'} />
            <path d="M-84-126H84V-108H-84Z" fill={lit > 0.5 ? '#123f86' : '#5f7a91'} />
            <Node x={0} y={-60} width={132} height={48} size={26} text={bin} fill="#fffdf6" />
          </g>
        )
      })}
      <Carton x={mix(210, 620, p)} y={mix(330, 236, p) - Math.sin(p * Math.PI) * 130} size={1.5} n="Ada" opacity={1 - ramp(time, at('sort') + 3.6, 0.3)} />
    </g>
  )
}

function OvenStreet({ time }: Part) {
  const seven = time >= at('prefix') ? ramp(time, at('prefix') + 3.4) : 1
  return (
    <g>
      <Street />
      {[5, 6, 7, 8].map((n, i) => (
        <Home key={n} x={132 + i * 232} sign={time < at('prefix') && n === 7 ? IP.join('.') : time < at('prefix') ? '' : `.${n}`} tone={n === 7 && seven > 0.4 ? '#ffe08a' : ['#f0d9a8', '#dfe4d0', '#f0d9a8', '#f1cdb8'][i]} roof={n === 7 && seven > 0.4 ? NET : '#7d4e29'}>
          <Person x={0} y={26} look={n - 5} time={time} scale={0.5} mood={0.7} />
        </Home>
      ))}
      <Plate x={248} y={52} size={26} text="203.0.113" fill={NET} opacity={during(script, time, 'prefix', 'count')} />
    </g>
  )
}

function Beach({ time }: { time: number }) {
  return (
    <g>
      <rect width={960} height={368} fill="url(#day)" />
      <circle cx={840} cy={64} r={30} fill="#fff3c4" />
      <rect y={176} width={960} height={70} fill="#4b9fd0" />
      <path d={`M0 ${232 + Math.sin(time) * 3}Q120 ${218 + Math.sin(time) * 4} 240 232T480 232T720 232T960 232V368H0Z`} fill="#f1d9a0" />
      {Array.from({ length: 260 }, (_, i) => <circle key={i} cx={(i * 137.5) % 960} cy={250 + ((i * 61.8) % 116)} r={2.2} fill={i % 3 ? '#cfae69' : '#fff6da'} />)}
      <Person x={250} y={350} look={0} time={time} mood={1} arms="point" />
      <Bubble x={270} y={176} shift={60} text="1, 2, 3 …" opacity={ramp(time, at('six') + 1.4)} />
      <g transform="translate(620 344)">
        <path d="M-110 0Q-60-96 0-100T110 0Z" fill="#e3c27a" />
        {Array.from({ length: 90 }, (_, i) => { const a = ((i * 0.618) % 1) * 3.14; const r = 92 * Math.sqrt((i * 0.7549) % 1); return <circle key={i} cx={Math.cos(a) * r} cy={-Math.sin(a) * r * 0.9 - 4} r={2.4} fill={i % 2 ? '#b88f45' : '#fff1cc'} /> })}
      </g>
    </g>
  )
}

function Moving({ time, w }: Part) {
  const p = ease(clamp((time - at('move') - 1.8) / 2.2))
  const x = mix(280, 590, p)
  return (
    <g>
      <Street />
      <Home x={130} sign={w.home} />
      <Home x={830} sign={w.cafe} tone="#f1cdb8" roof={color.counter} />
      <Person x={x} y={362} look={1} time={time} walking={p > 0 && p < 1} mood={0.7} arms="hold" />
      <Phone x={x + 44} y={132} width={96} height={130}>
        <rect width={96} height={130} fill={p > 0.8 ? '#dcefe4' : '#dfe9fb'} />
        <text x={48} y={58} fontSize={42} fontWeight={800} textAnchor="middle" fill={NET}>IP</text>
        <text className="code" x={48} y={96} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>{p > 0.8 ? '…24' : '…7'}</text>
      </Phone>
    </g>
  )
}

function Label({ time, w }: { time: number; w: W }) {
  return (
    <g>
      {[w.country, w.city, w.street, w.house].map((name, i) => {
        const on = ramp(time, at('need') + 1.6 + i * 0.5)
        return <g key={i}><Node x={135 + i * 230} y={456} width={204} height={64} size={26} text={on > 0.5 ? name : '?'} fill={on > 0.5 ? '#dfe9fb' : color.track} stroke={on > 0.5 ? NET : color.muted} dashed={on <= 0.5} /></g>
      })}
    </g>
  )
}

function Address({ time, w }: Part) {
  const sorting = time >= at('sort')
  const last = ramp(time, at('sort') + 4.4)
  return (
    <g>
      {[[w.country, w.land], [w.city, w.town], [w.street, w.road], [w.house, '12']].map(([name, value], i) => {
        const on = sorting ? (i === 0 ? 1 - last : i === 3 ? last : 0) : ramp(time, at('parts') + 0.7 + i * 1.1)
        const x = 135 + i * 230
        return (
          <g key={i} opacity={sorting ? 0.35 + on * 0.65 : Math.max(0.15, on)}>
            <Word x={x} y={416} anchor="middle" text={name!} size={24} room={200} fill={color.inkSoft} />
            <Node x={x} y={464} width={200} height={62} size={28} text={value!} fill={on > 0.5 ? NET : color.track} ink={on > 0.5 ? '#fff' : color.ink} />
            {i < 3 && <path d={`M${x + 109} 455L${x + 119} 464L${x + 109} 473`} fill="none" stroke={color.muted} strokeWidth={5} strokeLinecap="round" />}
          </g>
        )
      })}
    </g>
  )
}

/** Four numbers. In the next line, the first three are the network and the last one the device. */
function Four({ time, w }: Part) {
  const spin = clamp((time - at('name') - 1.6) / 2.4)
  const split = time >= at('prefix') && time < at('count')
  return (
    <g>
      {IP.map((n, i) => {
        const value = time < at('prefix') && spin < 1 ? Math.floor((time * (170 + i * 60) + i * 90) % 256) : n
        const x = 236 + i * 163
        const mine = i === 3
        const lit = split ? ramp(time, at('prefix') + (mine ? 3.6 : 0.8)) : 1
        return (
          <g key={i}>
            <Node x={x} y={430} width={128} height={72} size={42} mono text={String(value)} fill={lit > 0.5 ? (split && mine ? color.sauce : NET) : color.track} ink={lit > 0.5 ? '#fff' : color.ink} />
            {i < 3 && <circle cx={x + 81} cy={460} r={6} fill={color.ink} />}
          </g>
        )
      })}
      {split ? (
        <g>
          <path d="M176 478V486H622V478" fill="none" stroke={NET} strokeWidth={5} opacity={ramp(time, at('prefix') + 1)} />
          <Word x={399} y={518} anchor="middle" text={w.network} size={27} room={420} opacity={ramp(time, at('prefix') + 1)} />
          <path d="M665 478V486H785V478" fill="none" stroke={color.sauce} strokeWidth={5} opacity={ramp(time, at('prefix') + 3.8)} />
          <Word x={725} y={518} anchor="middle" text={w.device} size={27} room={220} opacity={ramp(time, at('prefix') + 3.8)} />
        </g>
      ) : time < at('prefix') && <Word x={480} y={510} anchor="middle" text={w.range} size={27} room={500} fill={color.inkSoft} opacity={ramp(time, at('name') + 3.6)} />}
    </g>
  )
}

function Count({ time, w, lang }: Part) {
  const p = ease(clamp((time - at('count') - 0.4) / 3.2))
  const over = ramp(time, at('count') + 4.4)
  return (
    <g>
      <text x={480} y={430} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink}>{formatNumber(Math.round(ALL * p), lang)} {w.addresses}</text>
      <rect x={60} y={456} width={840} height={52} rx={10} fill={color.track} />
      <rect x={60} y={456} width={840 * p} height={52} rx={10} fill={over > 0.5 ? color.sauce : NET} />
      <Word x={480} y={491} anchor="middle" text={w.left} size={28} room={700} fill="#fff" weight={750} opacity={over} />
    </g>
  )
}

function Long({ time }: Part) {
  const on = ramp(time, at('six') + 1)
  return (
    <g>
      <text x={40} y={424} fontSize={26} fontWeight={700} fill={color.ink}>IPv4</text>
      <Node x={290} y={416} width={280} height={52} size={28} mono text={IP.join('.')} />
      <g opacity={on}>
        <text x={40} y={494} fontSize={26} fontWeight={700} fill={color.ink}>IPv6</text>
        <Node x={535} y={486} width={770} height={60} size={36} mono text={SIX} fill={NET} ink="#fff" />
      </g>
    </g>
  )
}

function Changing({ time, w }: Part) {
  const p = ramp(time, at('move') + 3.8)
  return (
    <g>
      <Word x={230} y={416} anchor="middle" text={w.home} room={300} fill={color.inkSoft} />
      <Word x={730} y={416} anchor="middle" text={w.cafe} room={300} fill={color.inkSoft} />
      <Node x={230} y={464} width={320} height={62} size={32} mono text="203.0.113.7" fill={p > 0.5 ? color.track : NET} ink={p > 0.5 ? color.ink : '#fff'} />
      <Arrow from={[410, 464]} to={[550, 464]} grow={p} />
      <Node x={730} y={464} width={320} height={62} size={32} mono text="198.51.100.24" fill={NET} ink="#fff" opacity={p} />
    </g>
  )
}

function Who({ time, w }: Part) {
  return (
    <g>
      {[[w.net, '203.0.113.0', true], [w.name, w.unknown, false]].map(([name, value, ok], i) => {
        const y = 420 + i * 72
        const on = ramp(time, at('who') + 0.8 + i * 1.6)
        return (
          <g key={i} opacity={on}>
            <Word x={150} y={y + 9} text={name as string} size={28} room={190} weight={700} />
            <Node x={530} y={y} width={360} height={54} size={27} mono={!!ok} text={value as string} fill={ok ? '#dcefe4' : '#fbe3de'} />
            <Mark x={760} y={y} ok={!!ok} />
          </g>
        )
      })}
    </g>
  )
}
