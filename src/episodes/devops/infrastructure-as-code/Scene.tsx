import { clamp, during, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Oven } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Stripes, Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { oven: 'Oven', tables: 'Tables', lamps: 'Lamps', plan: 'Plan', shop: 'Shop', hm: 'Hmm…', list: 'What will change?', sure: 'really?' },
  tr: { oven: 'Fırın', tables: 'Masa', lamps: 'Lamba', plan: 'Plan', shop: 'Dükkân', hm: 'Hımm…', list: 'Ne değişecek?', sure: 'emin misin?' },
} satisfies Record<Lang, Record<string, string>>

interface Parts { oven: number; tables: number; lamps: number }

/** How much of each shop stands. A half number is a part on its way down. */
export function shops(time: number): [Parts, Parts] {
  const build = (start: number, plan: Parts): Parts => {
    const step = (time - start) / 0.75
    return { oven: clamp(step), tables: clamp(step - 1, 0, plan.tables), lamps: clamp(step - 1 - plan.tables, 0, plan.lamps) }
  }
  if (time < at('plan')) {
    return [build(at('open') + 0.6, { oven: 1, tables: 3, lamps: 2 }), build(at('second') + 0.8, { oven: 1, tables: 2, lamps: 1 })]
  }
  const both = build(at('build') + 0.6, { oven: 1, tables: 3, lamps: 2 })
  const extra = ramp(time, at('change') + 4)
  const taken = ramp(time, at('drift') + 1.4, 1.2) * (1 - ramp(time, at('care'), 0.3))
  return [{ ...both, tables: both.tables + extra }, { ...both, tables: both.tables + extra - taken }]
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const [first, second] = shops(time)
  const planned = time >= at('plan')
  const planTables = time >= at('change') + 2 ? 4 : 3
  const thief = show('drift', 'care')

  return (
    <>
      <Street />
      {planned && <Plan time={time} w={w} tables={planTables} />}
      <Person x={254} y={330} look={OWNER} time={time} scale={0.86} mood={show('which', 'plan') > 0.5 ? -0.6 : 0.8} arms={planned ? 'down' : 'point'} />
      <MiniShop x={312} time={time} parts={first} name={`${w.shop} 1`} />
      <MiniShop x={640} time={time} parts={second} name={`${w.shop} 2`} />
      {thief > 0 && <Person x={mix(880, 1010, ramp(time, at('drift') + 1.4, 3))} y={344} look={3} time={time} scale={0.8} arms="hold" walking={time > at('drift') + 1.4} opacity={thief} />}
      {thief > 0 && time > at('drift') + 1.4 && <Table x={mix(880, 1010, ramp(time, at('drift') + 1.4, 3))} y={310} />}
      <Bubble x={250} y={186} shift={-40} text={w.hm} opacity={show('which', 'plan')} />
      <Plate x={470} y={36} size={29} text="Infrastructure as code" opacity={show('name', 'drift') + show('recap')} />

      <Board>
        {show('care', 'recap') > 0 ? (
          <g>
            <text x={40} y={462} fontSize={27} fontWeight={700} fill={color.ink}>{w.list}</text>
            <Node x={490} y={418} width={260} height={50} mono size={26} text="+ 1 server" fill="#dcefe4" stroke={color.leaf} opacity={ramp(time, at('care') + 1.6)} />
            <Node x={490} y={486} width={260} height={50} mono size={26} text="- 1 database" fill="#fbe3de" stroke={color.sauce} opacity={ramp(time, at('care') + 3)} />
            <Mark x={652} y={418} ok opacity={ramp(time, at('care') + 2)} />
            <text x={644} y={496} fontSize={30} fontWeight={750} fill={color.sauce} opacity={ramp(time, at('care') + 3.6)}>← {w.sure}</text>
          </g>
        ) : (
          <Compare w={w} planned={planned && time > at('plan') + 5} tables={planTables} shops={[first, second]} />
        )}
      </Board>
      <Cut time={time} at={[at('plan')]} />
    </>
  )
}

function Table({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-15 0L-18 34M15 0L18 34" stroke={color.woodDark} strokeWidth={5} strokeLinecap="round" />
      <rect x={-23} y={-6} width={46} height={9} rx={3} fill={color.wood} />
      <Pizza x={0} y={-10} size={15} order={1} baked={0.9} />
    </g>
  )
}

/** A shop with its front wall taken away, so that everything in it can be counted. */
function MiniShop({ x, time, parts, name }: { x: number; time: number; parts: Parts; name: string }) {
  const drop = (amount: number) => ({ transform: `translate(0 ${(1 - amount) * -40})`, opacity: amount })
  const each = (total: number) => Array.from({ length: Math.ceil(total) }, (_, i) => clamp(total - i))
  return (
    <g transform={`translate(${x} 0)`}>
      <rect y={92} width={300} height={232} fill="#fff4d8" />
      <rect y={92} width={300} height={232} fill="url(#tiles)" opacity={0.6} />
      <rect y={312} width={300} height={14} fill={color.wood} />
      <rect x={0} y={92} width={8} height={234} fill={color.counterDark} />
      <rect x={292} y={92} width={8} height={234} fill={color.counterDark} />
      {parts.oven > 0 && (
        <g {...drop(parts.oven)}>
          <g transform="translate(62 314) scale(0.44) translate(-818 -368)">
            <Oven time={time} />
          </g>
        </g>
      )}
      {each(parts.lamps).map((amount, i) => (
        <g key={i} {...drop(amount)}>
          <g transform={`translate(${158 + i * 84} 92)`}>
            <path d="M0 0V26" stroke={color.ink} strokeWidth={3} />
            <ellipse cy={62} rx={44} ry={40} fill="url(#lamp)" />
            <path d="M-20 44Q-18 25 0 25T20 44Z" fill={color.counter} />
            <ellipse cy={44} rx={20} ry={4} fill="#ffe9b0" />
          </g>
        </g>
      ))}
      {each(parts.tables).map((amount, i) => (
        <g key={i} {...drop(amount)}>
          <Table x={[150, 206, 262, 178][i]!} y={i === 3 ? 222 : 278} />
          {i === 3 && <path d="M146 257H210" stroke={color.woodDark} strokeWidth={5} />}
        </g>
      ))}
      <Stripes x={0} y={72} width={300} count={11} />
      <Plate x={150} y={346} size={23} text={name} />
    </g>
  )
}

function Plan({ time, w, tables }: { time: number; w: (typeof words)[Lang]; tables: number }) {
  const rows = [[w.oven, 1], [w.tables, tables], [w.lamps, 2]] as const
  const hot = during(script, time, 'change', 'name')
  return (
    <Paper x={20} y={36} width={186} height={196} opacity={ramp(time, at('plan') + 0.4)}>
      <rect width={186} height={44} rx={4} fill="#2f6f94" />
      <text x={16} y={31} fontSize={26} fontWeight={750} fill="#fff">{w.plan}</text>
      {rows.map(([name, count], i) => {
        const y = 82 + i * 44
        return (
          <g key={name} opacity={ramp(time, at('plan') + 1.6 + i * 1.2)}>
            {i === 1 && hot > 0 && <rect x={8} y={y - 28} width={170} height={39} rx={6} fill={color.cheese} opacity={hot} />}
            <text x={16} y={y} fontSize={24} fontWeight={600} fill={color.ink}>{name}</text>
            <text x={166} y={y} fontSize={28} fontWeight={750} textAnchor="end" fill={color.ink}>{count}</text>
          </g>
        )
      })}
    </Paper>
  )
}

function Compare({ w, planned, tables, shops: pair }: { w: (typeof words)[Lang]; planned: boolean; tables: number; shops: [Parts, Parts] }) {
  const columns = [w.oven, w.tables, w.lamps]
  const want = [1, tables, 2]
  return (
    <g>
      {columns.map((name, c) => <text key={name} x={330 + c * 230} y={402} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{name}</text>)}
      {pair.map((shop, r) => {
        const y = 440 + r * 56
        return (
          <g key={r}>
            <text x={40} y={y + 9} fontSize={26} fontWeight={700} fill={color.ink}>{w.shop} {r + 1}</text>
            {[shop.oven, shop.tables, shop.lamps].map((amount, c) => {
              const count = Math.round(amount)
              return (
                <g key={c}>
                  <Node x={330 + c * 230} y={y} width={84} height={44} size={29} text={String(count)} />
                  <Mark x={396 + c * 230} y={y} ok={count === want[c]} opacity={planned ? 1 : 0} />
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}
