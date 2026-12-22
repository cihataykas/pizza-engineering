import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { SmallShop, Street, Stripes, Taxi } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { where: 'Pizza Napoli?', to: 'What address?', answer: '12 Oven Street', note: '12 Oven St.', gone: 'Nobody here!', name: 'Name', book: 'Book', address: 'Address', noteTitle: 'Note', street: '12 Oven Street', old: 'old note', fresh: 'new address', left: 'seconds left' },
  tr: { where: 'Pizza Napoli?', to: 'Adres nedir?', answer: 'Fırın Sokak 12', note: 'Fırın Sk. 12', gone: 'Burası boş!', name: 'Ad', book: 'Defter', address: 'Adres', noteTitle: 'Kâğıt', street: 'Fırın Sokak 12', old: 'eski kâğıt', fresh: 'yeni adres', left: 'saniye kaldı' },
} satisfies Record<Lang, Record<string, string>>

const DESK = 112
const GUEST = 262
const STOP = 420
const SHOP = 846
const NEW_SHOP = 520

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const moved = time >= at('move')
  // Three taxi rides: with the fresh note, with the kept note, and with the old one.
  const ride = time < at('again')
    ? ease(clamp((time - at('go') - 2) / 3))
    : time < at('name') ? ease(clamp((time - at('again') - 2.6) / 3))
    : moved ? ease(clamp((time - at('move') - 1.8) / 3.2)) * (1 - ramp(time, at('ttl') - 0.5, 0.4)) : 0
  const taxiX = time < at('go') ? mix(1080, STOP, ease(clamp((time - at('need')) / 1.8))) : mix(STOP, moved ? 626 : SHOP - 118, ride)
  const riding = ride > 0 && ride < 1
  const arrived = ride >= 1
  const noted = time > at('go') + 0.6
  const ask = show('ask', 'go')
  const guestX = arrived ? (moved ? 730 : SHOP - 210) : GUEST

  return (
    <>
      <Street />
      {moved && <SmallShop x={NEW_SHOP} name="Napoli" opacity={ramp(time, at('move') + 0.6, 0.8)} />}
      <SmallShop x={SHOP} name="Napoli" closed={time > at('move') + 0.6} />
      <Desk lit={ask > 0 || time >= at('name')}>
        <Person x={0} y={24} look={WAITER} time={time} scale={0.82} mood={1} arms="down" />
      </Desk>
      {(time >= at('need') || moved) && <Taxi x={taxiX} time={time} moving={(taxiX > STOP && time < at('ask')) || riding}>
          {riding && <Person x={2} y={6} look={0} time={time} scale={0.52} mood={0.5} />}
        </Taxi>}
      {!riding && <Person x={guestX} y={360} look={0} time={time} scale={0.9} arms={noted ? 'hold' : 'down'} mood={arrived ? (moved ? -1 : 1) : 0} />}
      {!riding && noted && !(arrived && !moved) && (
        <g transform={`translate(${guestX} 296)`}>
          <rect x={-66} y={-18} width={132} height={36} rx={4} fill="#fffdf6" stroke={color.muted} strokeWidth={2} />
          <text y={7} fontSize={20} fontWeight={650} textAnchor="middle" fill={color.ink}>{time > at('ttl') + 5 ? w.fresh : w.note}</text>
        </g>
      )}
      {arrived && !moved && <Pizza x={guestX} y={298} size={28} order={0} baked={0.9} />}
      <Bubble x={GUEST} y={200} shift={10} text={w.where} opacity={show('open', 'need') + ramp(time, at('ask') + 0.4) * (1 - ramp(time, at('ask') + 2.8))} />
      <Bubble x={STOP} y={252} shift={60} text={w.to} opacity={ramp(time, at('need') + 2) * show('need', 'ask')} />
      <Bubble x={DESK} y={124} shift={44} text={w.answer} opacity={ramp(time, at('ask') + 3.2) * ask} />
      <Bubble x={730} y={200} shift={-32} text={w.gone} opacity={moved && arrived ? 1 : 0} />
      <Plate x={480} y={44} size={36} text="DNS" opacity={show('name', 'chain') + show('recap')} />

      <Board>
        {show('chain', 'move') > 0 ? <Chain time={time} />
          : time >= at('move') && time < at('many') ? <Old time={time} w={w} />
          : show('many', 'recap') > 0 ? <Many time={time} />
          : <Lookup time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('again'), at('name')]} />
    </>
  )
}

/** The information desk. Children stand inside it. */
function Desk({ lit, children }: { lit: boolean; children: React.ReactNode }) {
  return (
    <g transform={`translate(${DESK} 324)`}>
      <rect x={-78} y={-196} width={156} height={196} fill="#2f6f94" />
      <rect x={-64} y={-168} width={128} height={118} fill={lit ? '#ffe9b0' : '#cfe0e2'} />
      <svg x={-64} y={-168} width={128} height={118} viewBox="-64 -168 128 118">{children}</svg>
      <rect x={-86} y={-56} width={172} height={14} rx={4} fill="url(#marble)" />
      <circle cy={-20} r={16} fill="#fff" />
      <text y={-11} fontSize={26} fontWeight={750} textAnchor="middle" fill="#2f6f94">i</text>
      <Stripes x={-82} y={-192} width={164} count={7} tone="#4d93ba" />
    </g>
  )
}

function Lookup({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const net = time >= at('name')
  const known = net || time > at('ask') + 3.2
  const kept = time >= at('again') && !net
  return (
    <g>
      {[w.name, net ? 'DNS' : kept ? w.noteTitle : w.book, w.address].map((title, i) => (
        <text key={i} x={160 + i * 320} y={410} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{title}</text>
      ))}
      <Node x={160} y={462} width={252} height={62} size={26} text={net ? 'napoli.example' : 'Pizza Napoli'} />
      <Arrow from={[298, 462]} to={[384, 462]} opacity={known ? 1 : 0.25} />
      <g transform="translate(480 462)" opacity={known ? 1 : 0.35}>
        {kept ? (
          <path d="M-34-26H34V26H-34Z" fill="#fffdf6" stroke={color.muted} strokeWidth={3} />
        ) : (
          <path d="M0-20Q-26-34-60-26V24Q-26 16 0 30Q26 16 60 24V-26Q26-34 0-20Z" fill={net ? '#2f6f94' : '#fffdf6'} stroke={color.ink} strokeWidth={3} />
        )}
        <path d={kept ? 'M-22-8H22M-22 8H12' : 'M0-20V30M-46-10Q-28-14-14-6M-46 6Q-28 2-14 10M46-10Q28-14 14-6M46 6Q28 2 14 10'} stroke={net && !kept ? '#fff' : color.inkSoft} strokeWidth={3} fill="none" />
      </g>
      <Arrow from={[574, 462]} to={[660, 462]} opacity={known ? 1 : 0.25} />
      <Node x={800} y={462} width={252} height={62} size={26} mono={net} text={known ? (net ? (time > at('move') ? '203.0.113.80' : '203.0.113.7') : w.street) : '?'} fill={known ? color.leaf : color.track} ink={known ? '#fff' : color.ink} />
    </g>
  )
}

/** The question goes from server to server, each one knows who to ask next. */
function Chain({ time }: { time: number }) {
  const start = at('chain') + 0.6
  const servers = ['root', '.example', 'napoli.example']
  return (
    <g>
      <Node x={110} y={456} width={150} height={64} size={26} text="DNS" fill="#2f6f94" ink="#fff" />
      {servers.map((name, i) => {
        const y = 404 + i * 52
        const asked = ramp(time, start + i * 2, 0.7)
        const answered = ramp(time, start + i * 2 + 1, 0.5)
        const last = i === 2
        return (
          <g key={name}>
            <Arrow from={[196, 456 + (i - 1) * 12]} to={[326, y]} grow={asked} />
            <Node x={450} y={y} width={228} height={42} size={24} text={name} fill={asked > 0.8 ? color.counter : color.track} ink={asked > 0.8 ? '#fff' : color.ink} />
            <g opacity={answered}>
              <Arrow from={[576, y]} to={[634, y]} stroke={last ? color.leaf : color.muted} />
              <text className={last ? 'code' : undefined} x={652} y={y + 9} fontSize={25} fontWeight={650} fill={last ? color.leaf : color.inkSoft}>{last ? '203.0.113.7' : `→ ${servers[i + 1]}`}</text>
              <Mark x={918} y={y} ok opacity={last ? answered : 0} />
            </g>
          </g>
        )
      })}
    </g>
  )
}

/** The kept answer runs out, and only then the new address is seen. */
function Old({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const left = time < at('ttl') ? 300 : Math.round(300 * (1 - clamp((time - at('ttl') - 1) / 4)))
  const fresh = left === 0
  return (
    <g>
      <Node x={180} y={418} width={280} height={54} size={25} mono text={fresh ? '203.0.113.80' : '203.0.113.7'} fill={fresh ? color.leaf : '#fbe3de'} stroke={fresh ? 'none' : color.sauce} ink={fresh ? '#fff' : color.ink} />
      <text x={344} y={427} fontSize={26} fontWeight={650} fill={color.ink}>{fresh ? w.fresh : w.old}</text>
      <Mark x={540} y={418} ok={fresh} />
      <text x={40} y={492} fontSize={26} fontWeight={700} fill={color.ink}>TTL</text>
      <rect x={110} y={470} width={540} height={30} rx={6} fill={color.track} />
      <rect x={110} y={470} width={540 * (left / 300)} height={30} rx={6} fill="#d9930d" />
      <text x={672} y={494} fontSize={26} fontWeight={650} fill={color.ink}>{left} {w.left}</text>
    </g>
  )
}

function Many({ time }: { time: number }) {
  return (
    <g>
      <Node x={190} y={456} width={270} height={64} size={27} text="napoli.example" fill="#2f6f94" ink="#fff" />
      {['203.0.113.7', '203.0.113.8', '203.0.113.9'].map((ip, i) => (
        <g key={ip}>
          <Arrow from={[340, 456 + (i - 1) * 12]} to={[508, 404 + i * 52]} grow={ramp(time, at('many') + 2 + i * 0.7)} />
          <Node x={660} y={404 + i * 52} width={270} height={42} size={24} mono text={ip} opacity={ramp(time, at('many') + 2.5 + i * 0.7)} />
        </g>
      ))}
    </g>
  )
}
