import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Desk, Ledger, RecipeSheet, StepCard, TeamCook } from '../../../shop/DotnetParts'
import { GiftBox } from '../../../shop/Drawers'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { PlainWall, Station } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const tones = [color.leaf, '#d9930d', '#4b6cb0'] as const
const CLERK = 6

type Words = (typeof words)['en']
interface PartProps { time: number; w: Words }

const names = (w: Words) => [w.pizza, w.price, w.address]
const rows = (w: Words) => [['Napoli', '95', w.a], ['Funghi', '80', w.b]]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const part = time < at('others') ? 'one' : time < at('card') ? 'shops' : time < at('with') ? 'office' : time < at('name') ? 'shops' : time < at('history') ? 'office' : time < at('danger') ? 'book' : time < at('recap') ? 'danger' : 'shops'
  return (
    <>
      {part !== 'shops' && <PlainWall />}
      {part === 'one' && <OneShop time={time} w={w} />}
      {part === 'shops' && <Shops time={time} w={w} />}
      {part === 'office' && <Office time={time} w={w} />}
      {part === 'book' && <Book time={time} w={w} />}
      {part === 'danger' && <Danger time={time} w={w} />}
      <Plate x={792} y={48} size={31} text="Migration" opacity={show('name', 'history')} />
      <Plate x={480} y={38} size={30} text="Migrations" opacity={show('fresh', 'danger')} />
      <Plate x={548} y={38} size={24} text="Migrations" opacity={show('recap')} />
      <Board>
        <Need time={time} w={w} opacity={show('open', 'card')} />
        <Columns time={time} w={w} opacity={show('card', 'with') + show('name', 'history') + show('fresh', 'danger')} />
        <Grid time={time} w={w} opacity={show('with', 'name') + show('history', 'fresh') + show('recap')} />
        <Backup time={time} w={w} opacity={show('danger', 'recap')} />
      </Board>
      <Cut time={time} at={[at('others'), at('card'), at('with'), at('name'), at('history'), at('fresh'), at('danger'), at('recap')]} />
    </>
  )
}

/** First part: a home delivery without an address. */
function OneShop({ time, w }: PartProps) {
  const drawn = ramp(time, at('hand') + 0.8, 1.8)
  const happy = drawn > 0.9
  return (
    <g>
      <Ledger x={mix(330, 270, drawn)} y={84} stand title={w.orders} rowHeight={40} size={26} rows={rows(w)} columns={[{ name: w.pizza, width: 130 }, { name: w.price, width: 110 }, { name: w.address, width: 150, opacity: drawn, dashed: true }]} />
      <Person x={mix(150, 190, drawn)} y={360} look={OWNER} time={time} mood={happy ? 0.9 : 0} arms={time > at('hand') && !happy ? 'point' : 'down'} />
      <Person x={806} y={360} look={WAITER} time={time} mood={happy ? 0.9 : -0.3} facing={-1} arms="hold" />
      <GiftBox x={806} y={318} size={62} />
      <Bubble x={806} y={178} shift={0} text={w.where} size={27} opacity={ramp(time, 2) * (1 - ramp(time, at('hand') + 2.4))} />
      <Mark x={806} y={136} ok r={26} opacity={ramp(time, at('hand') + 3)} />
    </g>
  )
}

/** How many cards every shop has run. The last one may be in the middle of running. */
function state(time: number): readonly number[] {
  if (time < at('run')) return [2, 2, 1]
  if (time >= at('recap')) return [3, 3, 3]
  const t = time - at('run')
  return [2 + ramp(t, 2.4, 0.8), 2 + ramp(t, 3, 0.8), 1 + ramp(t, 2.4, 0.8) + ramp(t, 4, 0.8)]
}

/** Three shops, three notebooks. */
function Shops({ time, w }: PartProps) {
  const before = time < at('card')
  const done = state(time)
  const last = time >= at('recap')
  const run = time >= at('run')
  return (
    <g>
      {[0, 1, 2].map((s) => {
        const hand = s === 0 ? (before ? 1 : 1 - ramp(time, at('with') + 0.4, 0.8)) : 0
        const level = before ? 2 : done[s]!
        const grown = (c: number) => (c === 2 && hand > 0 && !run && !last ? hand : clamp(level - c))
        const come = last || run ? 1 : before ? 0 : ramp(time, at('with') + 1.4 + s * 1.1, 0.9)
        const missing = before && s > 0 ? ramp(time, at('others') + 2 + s * 0.8) : 0
        return (
          <Station key={s} x={s * 320} width={320} name={last ? `${s + 1}` : fill(w.shop, { n: s + 1 })} tint={['#dff0ea', '#fbeccb', '#dfe7f6'][s]}>
            <Ledger x={22} y={70} rowHeight={25} size={20.5} rows={rows(w)} columns={names(w).map((name, c) => ({ name, width: [88, 74, 112][c]!, opacity: before && c < (s === 2 ? 1 : 2) ? 1 : before && c < 2 ? 0 : grown(c), dashed: c === 2 && hand > 0 && !run && !last }))} />
            <TeamCook x={66} y={364} n={(s + 1) as 1 | 2 | 3} time={time} mood={before ? (s ? (missing > 0.5 ? -0.7 : 0.2) : 0.8) : last || level >= 3 ? 0.9 : 0.3} pose={!before && !run && !last ? 'hold' : 'down'} />
            <Table x={122} width={184} />
            {missing > 0 && <g opacity={missing}><rect x={s === 2 ? 122 : 196} y={64} width={104} height={86} rx={6} fill="none" stroke={color.sauce} strokeWidth={4} strokeDasharray="9 7" /><text x={s === 2 ? 174 : 248} y={122} fontSize={42} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text></g>}
            {come > 0 && (
              <g transform={`translate(${(1 - come) * 330} 0)`}>
                {[1, 2, 3].map((n) => {
                  const ok = level >= n - 0.02
                  const now = run && !last && !ok && level > n - 1
                  return (
                    <g key={n}>
                      <StepCard x={154 + (n - 1) * 60} y={226} n={n} tone={tones[n - 1]!} glow={now ? 1 : 0} opacity={ok || now ? 1 : 0.75} />
                      <Mark x={174 + (n - 1) * 60} y={198} ok r={14} opacity={ok ? 1 : 0} />
                    </g>
                  )
                })}
                {!run && !last && <RecipeSheet x={66} y={266} kind="plan" size={0.62} />}
              </g>
            )}
          </Station>
        )
      })}
      {[320, 640].map((x) => <rect key={x} x={x - 5} width={10} height={362} fill={color.counterDark} />)}
    </g>
  )
}

/** Where the cards are written. First the owner does it, later EF Core. */
function Office({ time, w }: PartProps) {
  const named = time >= at('name')
  const t = time - at(named ? 'name' : 'card')
  const start = named ? 4.4 : 2.6
  const written = ramp(t, start, 0.8)
  const up = ramp(t, start + 1.4, 1)
  const changed = named ? ramp(t, 2.6, 0.6) : 0
  return (
    <g>
      <rect x={680} y={84} width={224} height={218} rx={8} fill={color.woodDark} />
      <rect x={690} y={94} width={204} height={198} rx={4} fill="#d9b98a" />
      <StepCard x={792} y={128} n={1} text={`+ ${w.pizza}`} tone={tones[0]} />
      <StepCard x={792} y={192} n={2} text={`+ ${w.price}`} tone={tones[1]} />
      {named && (
        <g>
          <Person x={92} y={360} look={OWNER} time={time} mood={0.8} arms={t > 1.4 && t < 3.4 ? 'point' : 'down'} />
          <Note3 x={228} y={112} w={w} changed={changed} />
          <Plate x={228} y={72} size={26} text={w.class} fill={color.counter} />
          <Plate x={424} y={90} size={29} text="EF Core" />
          <Arrow from={[318, 184]} to={[374, 184]} width={6} opacity={ramp(t, 3.4)} />
        </g>
      )}
      <Person x={424} y={318} look={named ? CLERK : OWNER} time={time} mood={0.8} arms="down" />
      <Desk x={370} width={270} sign={named ? 'EF Core' : undefined} />
      {(written > 0 || t > start - 1.6) && <StepCard x={mix(536, 792, up)} y={mix(228, 256, up) - Math.sin(up * Math.PI) * 70} n={3} text={written > 0.5 ? `+ ${w.address}` : ' '} tone={tones[2]} glow={up > 0 && up < 1 ? 1 : 0} />}
    </g>
  )
}

/** The class as a list of what an order has. */
function Note3({ x, y, w, changed }: { x: number; y: number; w: Words; changed: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-46 160L-60 248M46 160L60 248" stroke={color.woodDark} strokeWidth={11} strokeLinecap="round" />
      <rect x={-80} width={160} height={166} rx={7} fill={color.woodDark} />
      <rect x={-71} y={9} width={142} height={148} rx={4} fill="#fffdf6" />
      {names(w).map((name, i) => {
        const seen = i < 2 ? 1 : changed
        return (
          <g key={name} opacity={seen}>
            {i === 2 && <rect x={-64} y={106} width={128} height={42} rx={6} fill="#ffe59a" />}
            <text x={-52} y={46 + i * 46} fontSize={fitSize(name, 25, 108)} fontWeight={700} fill={color.ink}>{name}</text>
          </g>
        )
      })}
    </g>
  )
}

/** One database: the orders, and the small table of cards that have run. */
function Book({ time, w }: PartProps) {
  const fresh = time >= at('fresh')
  const t = time - at(fresh ? 'fresh' : 'history')
  const level = fresh ? ramp(t, 2, 0.8) + ramp(t, 3.4, 0.8) + ramp(t, 4.8, 0.8) : 2 + ramp(t, 2, 0.8)
  const done = [1, 2, 3].filter((n) => level >= n - 0.05)
  const back = fresh ? 0 : ramp(t, 4, 0.6)
  const refused = fresh ? 0 : ramp(t, 4.7, 0.3)
  return (
    <g>
      <g>
        <rect x={326} y={76} width={390} height={138} rx={8} fill={color.woodDark} opacity={0.25} />
        {level <= 0.05 && <text x={521} y={158} fontSize={fitSize(w.fresh, 36, 300)} fontWeight={800} textAnchor="middle" fill={color.ink}>{w.fresh}</text>}
        {level > 0.05 && <Ledger x={334} y={84} rowHeight={40} size={25} rows={fresh ? [[], []] : rows(w)} columns={names(w).map((name, c) => ({ name, width: [124, 104, 146][c]!, opacity: clamp(level - c) }))} />}
      </g>
      <path d="M420 214L396 356M622 214L646 356" stroke={color.woodDark} strokeWidth={13} strokeLinecap="round" />
      <rect x={326} y={214} width={390} height={13} rx={4} fill={color.woodDark} />
      <Ledger x={776} y={84} title={w.ran} rowHeight={38} size={25} tone="#4b6cb0" stand columns={[{ name: w.cards, width: 132 }]} rows={[1, 2, 3].map((n) => [done.includes(n) ? `${n}` : ''])} />
      {[1, 2, 3].map((n) => <Mark key={n} x={884} y={84 + 32 + 38 * (n + 0.5)} ok r={14} opacity={done.includes(n) ? 1 : 0} />)}
      <TeamCook x={92} n={1} time={time} mood={0.8} pose="point" />
      {fresh
        ? [1, 2, 3].map((n) => {
          const go = ramp(t, 0.8 + n * 1.4 - 1, 0.9)
          const gone = clamp(level - n + 1)
          return <StepCard key={n} x={mix(210, 280, go)} y={130 + (n - 1) * 66} n={n} tone={tones[n - 1]!} opacity={1 - gone} glow={go > 0 ? 1 : 0} />
        })
        : (
          <g>
            <StepCard x={mix(206, 288, ramp(t, 0.8, 0.9))} y={mix(250, 150, ramp(t, 0.8, 0.9))} n={3} tone={tones[2]} opacity={1 - clamp(level - 2)} />
            {back > 0 && <StepCard x={mix(206, 270, back)} y={250} n={3} tone={tones[2]} />}
            {refused > 0 && <g opacity={refused}><Mark x={300} y={222} ok={false} r={20} /><Plate x={232} y={320} size={24} text={w.again} fill={color.sauce} /></g>}
          </g>
        )}
    </g>
  )
}

/** A column is taken away, and the addresses go with it. */
function Danger({ time, w }: PartProps) {
  const t = time - at('danger')
  const torn = ramp(t, 2.4, 1.2)
  return (
    <g>
      <Ledger x={250} y={84} stand title={w.orders} rowHeight={40} size={26} rows={rows(w)} columns={[{ name: w.pizza, width: 130 }, { name: w.price, width: 110 }]} />
      <g transform={`translate(${490 + torn * 74} ${84 + torn * 88}) rotate(${torn * 17})`} opacity={1 - ramp(t, 4.4, 1) * 0.55}>
        <Ledger x={0} y={0} title=" " rowHeight={40} size={25} rows={rows(w).map((row) => [row[2]!])} columns={[{ name: w.address, width: 146 }]} />
      </g>
      <StepCard x={792} y={96} n={4} text={`– ${w.address}`} tone={color.sauce} glow={t > 1 && t < 3 ? 1 : 0} />
      <Person x={136} y={360} look={OWNER} time={time} mood={torn > 0.5 ? -0.9 : 0.2} arms={t > 0.6 && torn < 0.5 ? 'point' : 'down'} />
      <Plate x={792} y={190} size={27} text={`${w.address}: ${w.lost}`} fill={color.sauce} opacity={ramp(t, 3.4)} />
    </g>
  )
}

/** Which shop can deliver? */
function Need({ time, w, opacity }: PartProps & { opacity: number }) {
  const others = time >= at('others')
  const drawn = ramp(time, at('hand') + 2.4)
  return (
    <g opacity={opacity}>
      {[0, 1, 2].map((s) => {
        const seen = s === 0 ? 1 : ramp(time, at('others') + 2 + s * 0.8)
        const ok = s === 0 && (others || drawn > 0.5)
        return (
          <g key={s} transform={`translate(${32 + s * 304} 392)`}>
            <rect width={288} height={132} rx={10} fill={ok ? '#e2f3e8' : color.track} opacity={s === 0 || others ? 1 : 0.45} />
            <text x={20} y={42} fontSize={fitSize(fill(w.shop, { n: s + 1 }), 27, 170)} fontWeight={700} fill={color.ink} opacity={s === 0 || others ? 1 : 0.35}>{fill(w.shop, { n: s + 1 })}</text>
            <g opacity={seen}>
              <Node x={100} y={92} width={160} height={46} size={26} text={w.address} fill="#fff" stroke={ok ? color.leaf : color.sauce} dashed={!ok} ink={ok ? color.ink : color.sauce} />
              <Arrow from={[190, 92]} to={[214, 92]} width={5} />
              <path d="M226 98L248 76L270 98M232 94V114H264V94" fill="none" stroke={color.ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
              <Mark x={264} y={34} ok={ok} r={18} />
            </g>
          </g>
        )
      })}
    </g>
  )
}

/** Card by card, the notebook grows by one column. */
function Columns({ time, w, opacity }: PartProps & { opacity: number }) {
  const fresh = time >= at('fresh')
  const t = time - at(fresh ? 'fresh' : time >= at('name') ? 'name' : 'card')
  const seen = (n: number) => (fresh ? ramp(t, 0.6 + n * 1.4) : n < 3 ? 1 : ramp(t, time >= at('name') ? 5 : 3.2))
  return (
    <g opacity={opacity}>
      {[1, 2, 3].map((n) => (
        <g key={n}>
          <StepCard x={76 + (n - 1) * 306} y={456} n={n} tone={tones[n - 1]!} opacity={0.25 + seen(n) * 0.75} size={1.15} />
          <Arrow from={[116 + (n - 1) * 306, 456]} to={[144 + (n - 1) * 306, 456]} width={5} opacity={0.2 + seen(n) * 0.8} />
          {names(w).slice(0, n).map((name, c) => (
            <g key={name} transform={`translate(${156 + (n - 1) * 306 + c * 52} 410)`} opacity={c === n - 1 ? seen(n) : 0.2 + seen(n) * 0.8}>
              <rect width={49} height={92} rx={4} fill={c === n - 1 ? '#fff' : color.track} stroke={tones[c]} strokeWidth={c === n - 1 ? 4 : 2} />
              <rect width={49} height={24} rx={4} fill={tones[c]} />
              <path d="M10 44H39M10 60H39M10 76H32" stroke={color.inkSoft} strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
          <text x={156 + (n - 1) * 306} y={400} fontSize={fitSize(`+ ${names(w)[n - 1]}`, 24, 150)} fontWeight={700} fill={color.ink} opacity={0.3 + seen(n) * 0.7}>{`+ ${names(w)[n - 1]}`}</text>
        </g>
      ))}
    </g>
  )
}

/** Shops and cards. A tick means that this card has run there. */
function Grid({ time, w, opacity }: PartProps & { opacity: number }) {
  const done = time >= at('name') ? [3, 3, 3] : state(time)
  const again = time >= at('history') && time < at('fresh') ? ramp(time, at('history') + 4.7, 0.3) : 0
  return (
    <g opacity={opacity}>
      {[1, 2, 3].map((n) => <text key={n} x={330 + (n - 1) * 200} y={399} fontSize={24} fontWeight={750} textAnchor="middle" fill={tones[n - 1]}>{fill(w.card, { n })}</text>)}
      {[0, 1, 2].map((s) => (
        <g key={s}>
          <text x={40} y={437 + s * 41} fontSize={fitSize(fill(w.shop, { n: s + 1 }), 25, 180)} fontWeight={700} fill={color.ink}>{fill(w.shop, { n: s + 1 })}</text>
          {[1, 2, 3].map((n) => {
            const ok = done[s]! >= n - 0.05
            return (
              <g key={n}>
                <rect x={238 + (n - 1) * 200} y={410 + s * 41} width={184} height={36} rx={7} fill={ok ? '#e2f3e8' : '#fff'} stroke={ok ? color.leaf : color.muted} strokeWidth={2.5} strokeDasharray={ok ? undefined : '7 6'} />
                <Mark x={330 + (n - 1) * 200} y={428 + s * 41} ok r={14} opacity={ok ? 1 : 0} />
              </g>
            )
          })}
        </g>
      ))}
      {again > 0 && <g opacity={again}><Node x={884} y={428} width={70} height={36} size={25} text="2×" fill="#fbe3df" stroke={color.sauce} ink={color.sauce} /><Mark x={884} y={472} ok={false} r={17} /></g>}
    </g>
  )
}

/** The notebook without the column, and the copy that still has it. */
function Backup({ time, w, opacity }: PartProps & { opacity: number }) {
  const t = time - at('danger')
  const gone = ramp(t, 3, 0.8)
  const copy = ramp(t, 4.8, 0.8)
  return (
    <g opacity={opacity}>
      {[w.now, w.backup].map((name, i) => {
        const missing = i === 0 ? gone : 0
        return (
          <g key={name} transform={`translate(${i * 464} 0)`} opacity={i ? copy : 1}>
            <text x={40} y={462} fontSize={fitSize(name, 28, 110)} fontWeight={750} fill={color.ink}>{name}</text>
            {names(w).map((column, c) => (
              <g key={column} transform={`translate(${160 + c * 90} 396)`}>
                <rect width={84} height={122} rx={5} fill={c === 2 && missing > 0.5 ? '#fff' : color.track} stroke={c === 2 ? (missing > 0.5 ? color.sauce : tones[2]) : 'none'} strokeWidth={3} strokeDasharray={c === 2 && missing > 0.5 ? '8 6' : undefined} />
                {!(c === 2 && missing > 0.5) && <><text x={42} y={30} fontSize={fitSize(column, 22, 70)} fontWeight={700} textAnchor="middle" fill={color.ink}>{column}</text><path d="M14 56H70M14 78H70M14 100H54" stroke={tones[c]} strokeWidth={6} strokeLinecap="round" /></>}
                {c === 2 && missing > 0.5 && <Mark x={42} y={61} ok={false} r={22} />}
              </g>
            ))}
            {i === 1 && <Mark x={450} y={457} ok r={20} opacity={copy} />}
          </g>
        )
      })}
    </g>
  )
}
