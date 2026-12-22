import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Note, Tag } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const PLACES = [186, 404, 622, 840] as const
const placeX = (place: number) => PLACES[0] + place * 218
/** The first three wait from the start. The fourth comes in at the front. */
const GUESTS = [
  { name: 'Ada', look: 2, tone: color.sauce, number: 21 },
  { name: 'Efe', look: 5, tone: color.leaf, number: 22 },
  { name: 'Mia', look: 3, tone: '#d9930d', number: 23 },
  { name: 'Leo', look: 0, tone: '#4b6cb0', number: 24 },
] as const
const CODES = ['x7', 'k2', 'q9', 'b4', 'z1', 'm8', 'w3', 'h6', 'r5']

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const named = time >= at('tag')
  const byPlace = time >= at('index') && time < at('random')
  const byLuck = time >= at('random') && time < at('good')
  const byNumber = time >= at('good') && time < at('scope')
  const joined = named ? ramp(time, at('again') + 0.6, 1.8) : ramp(time, at('jump') + 0.8, 1.8)
  const moving = joined > 0 && joined < 1
  const guestX = (i: number) => (i === 3 ? mix(-60, PLACES[0], joined) : placeX(i + joined))
  // Without names the notes stay in their places. With names each one goes with its guest.
  const stays = !named || byPlace
  const noteX = (i: number) => (stays ? (i === 3 ? PLACES[3] : placeX(i)) : i === 3 ? PLACES[0] : placeX(i + joined))
  const noteShown = (i: number) => (i < 3 ? 1 : stays ? 0 : ramp(time, at('again') + 2.6))
  const wrong = (!named && time >= at('wrong')) || byPlace
  const roll = Math.floor(Math.max(0, time - at('random')) / 1.1)
  const blink = byLuck ? clamp(((time - at('random')) % 1.1) / 0.35) : 1
  const label = (i: number) => {
    if (byPlace) return `${i + 1}`
    if (byLuck) return CODES[(i * 2 + roll * 5) % CODES.length]!
    if (byNumber) return `${GUESTS[i]!.number}`
    return GUESTS[i]!.name
  }
  const tagged = ramp(time, at('tag') + 1)
  const wishes = [...w.wishes, w.small]

  return (
    <>
      <PlainWall />
      <rect x={82} y={24} width={862} height={11} rx={4} fill={color.woodDark} />
      <rect x={82} y={24} width={862} height={4} rx={2} fill={color.wood} />
      {GUESTS.map((guest, i) => (
        <Note key={guest.name} x={noteX(i)} y={32} width={158} height={named ? 98 : 74} tone={guest.tone} opacity={noteShown(i) * blink}>
          <text y={named ? 40 : 52} fontSize={fitSize(wishes[i]!, 24, 144)} fontWeight={650} textAnchor="middle" fill={color.ink}>{wishes[i]}</text>
          <Tag x={0} y={72} width={70} text={label(i)} opacity={tagged} />
        </Note>
      ))}
      {GUESTS.map((guest, i) => (
        <g key={guest.name}>
          <Person x={guestX(i)} y={358} look={guest.look} time={time} walking={moving} mood={wrong && i < 3 ? -0.8 : named ? 1 : 0.2} />
          {/* The badge on the chest. */}
          <Tag x={guestX(i)} y={283} width={58} text={byNumber ? label(i) : guest.name} opacity={tagged} fill="#fff" ink={color.ink} />
        </g>
      ))}
      <Bubble x={842} y={188} shift={-104} text={w.wrong} opacity={show('wrong', 'tag')} />
      <Plate x={513} y={164} size={34} text="Key" opacity={show('name', 'index') + show('recap')} />

      <Board>
        <g opacity={1 - ramp(time, at('scope') - 0.4)}>
          <Places time={time} w={w} wrong={wrong} joined={joined} named={named} label={label} blink={blink} byPlace={byPlace} byLuck={byLuck} />
        </g>
        <g opacity={show('scope', 'recap')}>
          {[['Ada', 'Efe', 'Mia'], ['Ada', 'Leo', 'Ada']].map((list, i) => (
            <g key={i} opacity={ramp(time, at('scope') + 0.4 + i * 1.8)}>
              <RowLabel x={52} y={430 + i * 66}>{w.list} {i + 1}</RowLabel>
              {list.map((name, j) => <Node key={j} x={290 + j * 180} y={422 + i * 66} width={150} height={50} size={26} text={name} fill={i && j !== 1 ? '#fbe3df' : '#e2f3e8'} stroke={i && j !== 1 ? color.sauce : color.leaf} />)}
              <Mark x={800} y={422 + i * 66} r={22} ok={i === 0} />
            </g>
          ))}
        </g>
        <g opacity={show('recap')}>
          <Places time={time} w={w} wrong={false} joined={1} named label={label} blink={1} byPlace={false} byLuck={false} />
        </g>
      </Board>
      <Cut time={time} at={[at('tag')]} />
    </>
  )
}

/** Which note hangs at which place, and is it the right one? */
function Places({ time, w, wrong, joined, named, label, blink, byPlace, byLuck }: {
  time: number; w: (typeof words)['en']; wrong: boolean; joined: number; named: boolean; label: (i: number) => string; blink: number; byPlace: boolean; byLuck: boolean
}) {
  const order = joined > 0.5 ? [3, 0, 1, 2] : [0, 1, 2]
  const known = time >= at('place')
  return (
    <g>
      <RowLabel x={24} y={422}>{w.place}</RowLabel>
      {PLACES.map((x, i) => (
        <g key={x} opacity={i < order.length ? 1 : 0.35}>
          <circle cx={x} cy={413} r={21} fill={known && !named ? color.cheese : color.track} stroke={known && !named ? color.ink : 'none'} strokeWidth={2.5} />
          <text x={x} y={422} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>{i + 1}</text>
        </g>
      ))}
      {named && <RowLabel x={24} y={490}>Key</RowLabel>}
      {order.map((guest, i) => {
        const shown = named ? label(byPlace ? i : guest) : undefined
        const ok = byLuck ? false : !wrong
        return (
          <g key={i}>
            {shown && <Node x={PLACES[i]!} y={481} width={100} height={48} size={26} text={shown} fill={ok ? '#e2f3e8' : '#fbe3df'} stroke={ok ? color.leaf : color.sauce} opacity={blink} />}
            {(named || time >= at('wrong')) && <Mark x={PLACES[i]! + (named ? 74 : 0)} y={481} r={named ? 17 : 24} ok={ok} opacity={ramp(time, named ? at('again') + 3 + i * 0.2 : at('wrong') + 0.6 + i * 0.4, 0.4)} />}
          </g>
        )
      })}
    </g>
  )
}
