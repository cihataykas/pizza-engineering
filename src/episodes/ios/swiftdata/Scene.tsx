import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Drawer } from '../../../shop/Drawers'
import { OrderCard } from '../../../shop/IosParts'
import { COUNTER_Y, STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { TopPizza } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type Words = (typeof words)['en']
const { at } = script
const CABINET = { x: 500, y: 142, width: 170 }
/** A card goes into the drawer three times. */
const NEW = [{ number: 3, start: at('card') + 2.6 }, { number: 4, start: at('board') + 1.4 }, { number: 5, start: at('query') + 1.2 }]
const DROP = 2.2
/** The open orders on the wall: from when to when. */
const OPEN = [
  { number: 2, from: 0, to: at('query') + 5 },
  { number: 3, from: at('card') + 2.6 + DROP, to: 999 },
  { number: 4, from: at('board') + 1.4 + DROP, to: 999 },
  { number: 5, from: at('query') + 1.2 + DROP, to: 999 },
]
const NOTES = [[318, -9], [372, 7], [430, -5], [486, 11], [540, -8], [594, 6]] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const first = time < at('card')
  return (
    <>
      {first ? <Loose time={time} w={w} /> : <Cabinet time={time} w={w} />}
      <Plate x={500} y={38} size={31} text="SwiftData" opacity={show('name', 'here') + show('recap')} />
      <Plate x={340} y={106} size={25} text="Model" fill={color.cheese} ink={color.ink} opacity={show('name', 'query') * ramp(time, at('name') + 2)} />
      <Plate x={500} y={90} size={25} text="Query" fill={color.cheese} ink={color.ink} opacity={show('query', 'migration')} />
      <Plate x={500} y={90} size={25} text="Migration" fill={color.cheese} ink={color.ink} opacity={show('migration', 'here') * ramp(time, at('migration') + 2.6)} />

      <Board>
        {first && (
          <g>
            {[w.today, w.next].map((text, i) => {
              const count = i ? 0 : Math.round(clamp((time - at('open') + 0.6) / 3) * 6)
              const seen = i ? ramp(time, at('gone') + 4.4) : 1
              return (
                <g key={i} transform={`translate(${190 + i * 290} 0)`} opacity={time < at('ask') ? seen : 1}>
                  <text y={410} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.ink}>{text}</text>
                  <Node x={0} y={464} width={230} height={66} size={32} text={fill(w.orders, { n: count })} fill={i ? '#fff' : color.cheese} stroke={i ? color.sauce : 'none'} dashed={i === 1} />
                </g>
              )
            })}
            <g opacity={show('ask', 'card')}>
              <text x={770} y={410} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.unknown}</text>
              <Node x={770} y={464} width={230} height={66} size={44} text="?" fill="#fff" stroke={color.sauce} dashed opacity={ramp(time, at('ask') + 1.6)} />
            </g>
          </g>
        )}
        <Form time={time} w={w} opacity={show('card', 'board')} />
        <Live time={time} w={w} opacity={show('board', 'link') + show('query', 'migration')} />
        <g opacity={show('link', 'name')}>
          <Node x={230} y={454} width={190} height={64} size={30} text={w.guest} fill={color.cheese} />
          {[2, 4].map((n, i) => (
            <g key={n} opacity={ramp(time, at('link') + 1 + i * 1.2)}>
              <Arrow from={[334, 454]} to={[508, 418 + i * 74]} width={5} />
              <OrderCard x={590} y={446 + i * 76} number={n} />
              <text x={672} y={427 + i * 76} fontSize={fitSize(fill(w.order, { n }), 26, 200)} fontWeight={650} fill={color.ink}>{fill(w.order, { n })}</text>
            </g>
          ))}
        </g>
        <g opacity={show('name', 'query')}>
          <Node x={170} y={454} width={200} height={78} size={33} text="Model" fill={color.cheese} opacity={ramp(time, at('name') + 0.1)} />
          <Arrow from={[284, 454]} to={[372, 454]} width={5} grow={ramp(time, at('name') + 3, 0.8)} />
          <g opacity={ramp(time, at('name') + 3.6)}>
            <SmallPhone x={440} y={454} />
            <text x={516} y={464} fontSize={fitSize(w.saved, 30, 410)} fontWeight={650} fill={color.ink}>{w.saved}</text>
          </g>
        </g>
        <g opacity={show('migration', 'here')}>
          {[0, 1].map((i) => {
            const now = ramp(time, at('migration') + 2.8 + i * 1.1)
            return (
              <g key={i} transform={`translate(${250 + i * 460} 0)`}>
                <OrderCard x={-110} y={490} number={i + 1} done={i === 0} />
                <Arrow from={[-40, 462]} to={[8, 462]} width={5} grow={now} />
                <OrderCard x={104} y={490} number={i + 1} done={i === 0} table={`${i ? 7 : 4}`} opacity={now} />
              </g>
            )
          })}
          <text x={140} y={410} fontSize={fitSize(w.old, 25, 170)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.old}</text>
          <text x={354} y={410} fontSize={fitSize(w.fresh, 25, 190)} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('migration') + 2.8)}>{w.fresh}</text>
        </g>
        <g opacity={show('here', 'recap')}>
          <text x={190} y={410} fontSize={fitSize(w.ours, 26, 300)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.ours}</text>
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${130 + i * 60} 474)`}><circle cy={-22} r={13} fill={color.counter} /><path d="M-22 22Q-22-6 0-6T22 22Z" fill={color.counter} /></g>)}
          <path d="M366 392V520" stroke="#cbd9d5" strokeWidth={3} />
          <g opacity={ramp(time, at('here') + 2.4)}>
            <text x={520} y={410} fontSize={fitSize(w.phone, 26, 260)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.phone}</text>
            <SmallPhone x={520} y={472} />
          </g>
          <g opacity={ramp(time, at('here') + 5)}>
            <path d="M584 472H672" stroke={color.inkSoft} strokeWidth={5} strokeDasharray="10 9" strokeLinecap="round" />
            <Node x={786} y={472} width={200} height={58} size={29} text="iCloud" fill="#fff" stroke={color.inkSoft} dashed />
            <text x={786} y={410} fontSize={fitSize(w.optional, 25, 290)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.optional}</text>
          </g>
        </g>
        <g opacity={show('recap')}>
          {[w.describe, w.keep, w.show].map((text, i) => (
            <g key={i} transform={`translate(${190 + i * 290} 0)`} opacity={ramp(time, at('recap') + i * 1.4)}>
              {i > 0 && <Arrow from={[-196, 432]} to={[-94, 432]} width={5} />}
              {i === 0 && <OrderCard x={0} y={460} number={1} />}
              {i === 1 && <SmallPhone x={0} y={432} />}
              {i === 2 && <g><rect x={-62} y={396} width={124} height={72} rx={7} fill={color.ink} />{[0, 1, 2].map((k) => <path key={k} d={`M-46 ${412 + k * 20}H46`} stroke={color.cheese} strokeWidth={8} strokeLinecap="round" />)}</g>}
              <text y={512} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('card'), at('here'), at('recap')]} />
    </>
  )
}

/** The loose notes, the cloth in the evening, and the guest of the next day. */
function Loose({ time, w }: { time: number; w: Words }) {
  const wipe = ramp(time, at('gone') + 1, 2.4)
  const night = ramp(time, at('gone') + 0.2, 1) * (1 - ramp(time, at('gone') + 4, 1))
  const cloth = mix(270, 640, wipe)
  const wiping = wipe > 0 && wipe < 1
  const asks = time >= at('ask')
  return (
    <g>
      <PlainWall />
      <path d="M150 0V52" stroke={color.ink} strokeWidth={4} />
      <g transform="translate(150 86)">
        <circle r={36} fill="#fffdf6" stroke={color.wood} strokeWidth={7} />
        <path d="M0 0V-22M0 0L14 8" stroke={color.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${ramp(time, at('gone'), 4.4) * 360})`} />
      </g>
      <Person x={wiping || wipe === 0 ? mix(230, 560, wipe) : 560} y={330} look={WAITER} time={time} facing={1} arms={wiping ? 'point' : 'down'} mood={asks ? -0.7 : 0.7} />
      <Bench x={180} width={520} />
      {NOTES.map(([x, turn], i) => (
        <OrderCard key={x} x={x} y={COUNTER_Y - 4} number={i + 1} size={0.86} turn={turn} opacity={ramp(time, at('open') - 0.6 + i * 0.5, 0.3) * (1 - ramp(cloth, x - 30, 40))} />
      ))}
      {wipe > 0 && wipe < 1 && <path d={`M${cloth - 34} ${COUNTER_Y - 4}Q${cloth - 30} ${COUNTER_Y - 34} ${cloth} ${COUNTER_Y - 30}T${cloth + 34} ${COUNTER_Y - 4}Z`} fill="#7fb7a3" stroke="#4f8d78" strokeWidth={3} />}
      <rect width={STAGE.width} height={STAGE.shop} fill="#132347" opacity={night * 0.62} />
      <Person x={mix(1010, 800, ramp(time, at('ask') - 0.4, 1))} y={362} look={2} time={time} facing={-1} walking={time > at('ask') - 0.4 && time < at('ask') + 0.6} mood={0.5} />
      <Bubble x={800} y={160} size={24} text={w.yesterday} opacity={asks ? ramp(time, at('ask') + 0.8) : 0} />
      <Bubble x={560} y={128} size={24} shift={-20} text={w.which} opacity={asks ? ramp(time, at('ask') + 2.6) : 0} />
    </g>
  )
}

/** The cabinet, the model card on the left and the board of open orders on the right. */
function Cabinet({ time, w }: { time: number; w: Words }) {
  const here = time >= at('here') && time < at('recap')
  const task = NEW.findLast((item) => time >= item.start - 1.2)
  const step = task ? time - task.start : 99
  const open = clamp(step / 0.6) * (1 - clamp((step - 2.8) / 0.6))
  const fall = clamp((step - 0.8) / 1.2)
  const boxes = time < at('board') ? clamp((time - at('card') - 0.4) / 2) * 3 : 3 + ramp(time, at('migration') + 1)
  const guest = during(script, time, 'link', 'name')
  const drawers = [0, 1, 2]
  const tied = ramp(time, at('link') + 1.4, 1.2)
  const rows = OPEN.map((item) => ({ ...item, there: ramp(time, item.from, item.from ? 0.7 : 0.01) * (1 - ramp(time, item.to, 0.7)) }))
  const top = (i: number) => 98 + rows.slice(0, i).reduce((sum, row) => sum + row.there, 0) * 42

  return (
    <g>
      <PlainWall />
      {!here && (
        <g>
          <rect x={33} y={34} width={164} height={(boxes > 3 ? 178 : 146)} rx={7} fill="#0d231e" opacity={0.18} />
          <rect x={30} y={30} width={164} height={(boxes > 3 ? 178 : 146)} rx={7} fill="#fffdf6" stroke={color.wood} strokeWidth={6} />
          <text x={112} y={60} fontSize={fitSize(w.card, 25, 140)} fontWeight={750} textAnchor="middle" fill={color.sauce}>{w.card}</text>
          {w.boxes.map((text, i) => (
            <g key={text} opacity={clamp(boxes - i)}>
              <rect x={44} y={74 + i * 32} width={22} height={22} rx={3} fill={i === 3 ? '#dbe5f7' : color.cream} stroke={i === 3 ? '#4b6cb0' : color.ink} strokeWidth={3} />
              <text x={78} y={93 + i * 32} fontSize={fitSize(text, 23, 108)} fontWeight={650} fill={color.ink}>{text}</text>
            </g>
          ))}
        </g>
      )}

      {/* The cabinet. */}
      <ellipse cx={CABINET.x} cy={352} rx={108} ry={8} fill="url(#ground)" />
      <rect x={CABINET.x - 97} y={CABINET.y - 14} width={194} height={222} rx={6} fill={color.woodDark} />
      <rect x={CABINET.x - 104} y={CABINET.y - 20} width={208} height={14} rx={4} fill={color.wood} />
      {[...drawers].reverse().map((i) => (
        <Drawer key={i} x={CABINET.x - CABINET.width / 2} y={CABINET.y + i * 66} width={CABINET.width} height={60} open={i === 0 ? open : 0}>
          {i === 0 && (
            <g>
              {[-22, -11].map((dy) => <rect key={dy} x={-62} y={dy - 14} width={124} height={50} rx={5} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2.5} />)}
              {task && step > 0.6 && <OrderCard x={0} y={mix(-44, 28, fall)} number={task.number} />}
            </g>
          )}
        </Drawer>
      ))}

      {here ? (
        <g>
          {[[160, 2, 1], [290, 8, 1], [668, 7, -1]].map(([x, look, facing], i) => (
            <Person key={x} x={x!} y={362} look={look === 2 ? WAITER : look!} time={time + i} facing={facing} mood={0.8} arms="point" opacity={ramp(time, at('here') + i * 0.5 - 0.3)} />
          ))}
          <g opacity={ramp(time, at('here') + 2.4)}>
            <Phone x={764} y={62} width={150} height={272}>
              <text x={75} y={44} fontSize={fitSize(w.data, 24, 120)} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.data}</text>
              {[0, 1, 2].map((i) => <OrderCard key={i} x={75} y={122 + i * 62} number={i + 3} size={0.9} />)}
            </Phone>
          </g>
        </g>
      ) : (
        <g>
          <rect x={655} y={38} width={280} height={236} rx={8} fill="#0d231e" opacity={0.18} />
          <rect x={650} y={32} width={280} height={236} rx={8} fill={color.ink} stroke={color.wood} strokeWidth={7} />
          <text x={790} y={70} fontSize={fitSize(w.open, 26, 250)} fontWeight={750} textAnchor="middle" fill={color.cheese}>{w.open}</text>
          {rows.map((row, i) => row.there > 0 && (
            <g key={row.number} transform={`translate(664 ${top(i) - 12})`} opacity={row.there}>
              <rect width={252} height={37} rx={6} fill={row.from && time - row.from < 2.4 ? color.cheese : '#fffdf6'} />
              <text x={20} y={27} fontSize={25} fontWeight={750} textAnchor="middle" fill={color.ink}>{row.number}</text>
              <TopPizza x={58} y={18.5} r={13} />
              <text x={84} y={27} fontSize={fitSize(w.pizzas[row.number - 1]!, 24, 158)} fontWeight={650} fill={color.ink}>{w.pizzas[row.number - 1]}</text>
            </g>
          ))}
          <Person x={336} y={362} look={WAITER} time={time} facing={1} mood={0.8} arms={step > -1.2 && step < 0.6 ? 'hold' : open > 0 ? 'point' : 'down'} />
          {task && step > -1.2 && step < 0.6 && <OrderCard x={336} y={300} number={task.number} size={0.8} />}
          {guest > 0 && (
            <g opacity={guest}>
              {[0, 2].map((i) => (
                <path key={i} d={`M352 86Q520 ${128 + i * 8} 664 ${top(i) + 6}`} fill="none" stroke={color.sauce} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={`${clamp(tied * 2 - i / 2)} 2`} />
              ))}
              <rect x={226} y={54} width={126} height={64} rx={7} fill={color.cheese} stroke={color.ink} strokeWidth={3.5} />
              <circle cx={256} cy={78} r={9} fill={color.ink} /><path d="M239 106Q239 90 256 90T273 106Z" fill={color.ink} />
              <text x={312} y={95} fontSize={25} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.guest}</text>
              <circle cx={352} cy={86} r={7} fill={color.sauce} />
            </g>
          )}
          <Person x={112} y={362} look={0} time={time} mood={0.9} arms="wave" opacity={guest} />
        </g>
      )}
    </g>
  )
}

/** A phone with a drawer inside, for the board. */
function SmallPhone({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-34} y={-46} width={68} height={92} rx={12} fill={color.ink} />
      <rect x={-27} y={-37} width={54} height={74} rx={6} fill="#fffdf6" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(0 ${-23 + i * 23})`}>
          <rect x={-20} y={-9} width={40} height={18} rx={3} fill={color.wood} />
          <path d="M-7 0H7" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
    </g>
  )
}

/** The boxes of the card get their content, one after the other. */
function Form({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  return (
    <g opacity={opacity}>
      {w.boxes.slice(0, 3).map((text, i) => {
        const seen = ramp(time, at('card') + 0.4 + i * 0.7)
        const filled = ramp(time, at('card') + 3 + i * 0.6)
        return (
          <g key={text} transform={`translate(${170 + i * 210} 0)`} opacity={Math.max(0.12, seen)}>
            <text y={412} fontSize={fitSize(text, 27, 190)} fontWeight={650} textAnchor="middle" fill={color.ink}>{text}</text>
            <rect x={-92} y={428} width={184} height={82} rx={9} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
            <g opacity={filled}>
              {i === 0 && <text y={486} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink}>3</text>}
              {i === 1 && <TopPizza x={0} y={469} r={32} />}
              {i === 2 && <Mark x={0} y={469} r={25} ok />}
            </g>
          </g>
        )
      })}
      <g opacity={ramp(time, at('card') + 5)}>
        <Arrow from={[704, 469]} to={[768, 469]} width={5} />
        <OrderCard x={858} y={500} number={3} size={1.12} />
      </g>
    </g>
  )
}

/** Everything in the cabinet on the left, only the open orders on the right. */
function Live({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const query = time >= at('query')
  const all = [1, 2, 3, 4, 5]
  const added = (n: number) => (n === 4 ? NEW[1]!.start + 1.6 : n === 5 ? NEW[2]!.start + 1.6 : 0)
  const closed = (n: number) => (n === 1 ? 0 : OPEN[n - 2]!.to)
  return (
    <g opacity={opacity}>
      {[query ? w.data : w.cabinet, query ? w.screen : w.board].map((title, row) => (
        <g key={row}>
          <text x={30} y={420 + row * 72} fontSize={fitSize(title, 26, 190)} fontWeight={650} fill={color.ink}>{title}</text>
          <rect x={232} y={378 + row * 74} width={698} height={68} rx={8} fill={color.track} />
          {all.map((n, i) => {
            const there = ramp(time, added(n) + (row ? 0.7 : 0), added(n) ? 0.5 : 0.01) * (row ? 1 - ramp(time, closed(n), closed(n) ? 0.6 : 0.01) : 1)
            return <OrderCard key={n} x={304 + i * 138} y={440 + row * 74} number={n} done={time > closed(n) - 0.3} opacity={there} />
          })}
        </g>
      ))}
    </g>
  )
}
