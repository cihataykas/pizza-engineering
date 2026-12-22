import { during, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { Arrow, Bubble, Cut, Mark, Node, Plate, textWidth } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Jar } from '../../../shop/Props'
import { PAVEMENT, Storefront } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { olives: 'Olives', window: 'Window', menu: 'Menu', till: 'Till', gone: 'Sold out', order: 'Olives,\nplease!', none: 'Sorry…', jars: 'Jars', isZero: 'olives === 0' },
  tr: { olives: 'Zeytin', window: 'Vitrin', menu: 'Menü', till: 'Kasa', gone: 'Bitti', order: 'Zeytinli\nlütfen!', none: 'Kalmadı…', jars: 'Kavanoz', isZero: 'olives === 0' },
} satisfies Record<Lang, Record<string, string>>

const SIGN_X = [440, 630, 820] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const after = (id: string, wait = 0) => time >= at(id) + wait
  const byHand = !after('notebook')

  const count = byHand
    ? after('use-all', 2.5) ? 0 : after('use-all', 1) ? 1 : after('use-one', 1) ? 2 : 3
    : after('sold-out', 1.5) ? 0 : after('follow', 5) ? 1 : after('follow', 2.5) ? 2 : 3
  const windowSign = after('use-all', 3.5) ? 0 : after('use-one', 3) ? 2 : 3
  const signs = byHand ? [windowSign, 3, 3] : [count, count, count]
  const sad = show('sad-guest', 'notebook')
  const lost = show('forget', 'recap')
  const names = [w.window, w.menu, w.till]

  return (
    <>
      <Storefront>
        {SIGN_X.map((x, i) => (
          <Sign key={x} x={x} title={w.olives} value={signs[i]!} gone={byHand ? '0' : w.gone} />
        ))}
        {[0, 1, 2].map((i) => (
          <Jar key={i} x={582 + i * 48} y={300} full={i < count ? 1 : 0} />
        ))}
      </Storefront>
      <Person x={112} y={PAVEMENT} look={4} time={time} mood={sad > 0.5 ? -1 : 0} arms={sad > 0.5 ? 'point' : 'down'} />
      <Person x={250} y={PAVEMENT} look={OWNER} time={time} mood={sad > 0.5 ? -1 : 1}
        arms={byHand && after('use-one', 2) && !after('use-one', 5) ? 'point' : 'down'} />
      <Bubble x={112} y={180} shift={10} text={w.order} opacity={show('sad-guest', 'notebook')} />
      <Bubble x={258} y={150} shift={14} text={w.none} opacity={ramp(time, at('sad-guest') + 2.4) * sad} />
      <Plate x={630} y={56} size={36} text="State" opacity={show('name', 'rule') + show('recap')} />

      <Board>
        {byHand ? (
          <g>
            <RowLabel y={440}>{w.jars}</RowLabel>
            <Node x={210} y={432} text={String(count)} size={32} width={70} fill={color.counter} ink="#fff" />
            {names.map((name, i) => {
              const x = 390 + i * 190
              return (
                <g key={name}>
                  <Node x={x} y={432} text={String(signs[i])} size={32} width={70} stroke={signs[i] === count ? color.leaf : color.sauce} />
                  <text x={x} y={496} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
                  <Mark x={x + 58} y={432} ok={signs[i] === count} opacity={ramp(time, at('use-one') + 1)} />
                </g>
              )
            })}
          </g>
        ) : (
          <g>
            {names.map((name, i) => {
              const x = SIGN_X[i]!
              return (
                <g key={name}>
                  <Arrow from={[x, 402]} to={[x, 424]} opacity={ramp(time, at('notebook') + 1.5 + i * 0.4)} stroke={color.counter} />
                  <Node x={x} y={462} width={120} height={62} text={count === 0 ? w.gone : String(count)} size={count === 0 ? 24 : 32} opacity={ramp(time, at('notebook') + 1.5 + i * 0.4)} />
                  <text x={x} y={518} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
                </g>
              )
            })}
            <path d={`M322 400H${322 + 498 * ramp(time, at('notebook') + 1.2, 1.4)}`} stroke={color.counter} strokeWidth={4} />
            <Notebook value={lost > 0.5 ? '?' : String(count)} active={show('rule', 'derived')} />
            <Node x={535} y={400} text={w.isZero} mono size={21} fill={color.cheese} opacity={show('derived', 'code')} />
          </g>
        )}
      </Board>
      <CodeCard source={code} title="React" opacity={show('code', 'forget')} />
      <Cut time={time} at={[at('notebook')]} />
    </>
  )
}

function Notebook({ value, active }: { value: string; active: number }) {
  return (
    <g transform="translate(40 388)">
      <rect x={4} y={6} width={280} height={134} rx={8} fill="#0d231e" opacity={0.15} />
      <rect width={280} height={134} rx={8} fill={color.counter} stroke={active > 0 ? color.cheese : 'none'} strokeWidth={6 * active} />
      <rect x={18} y={10} width={252} height={114} rx={4} fill="#fffdf6" />
      <path d="M34 44H254M34 74H254M34 104H254" stroke="#dbe5e2" strokeWidth={2} />
      <text className="code" x={40} y={82} fontSize={32} fontWeight={600} fill={color.ink}>
        olives = {value}
      </text>
    </g>
  )
}

/** A small board hanging in the window. */
function Sign({ x, title, value, gone }: { x: number; title: string; value: number; gone: string }) {
  const text = value === 0 ? gone : String(value)
  const size = Math.min(46, 120 / textWidth(text, 1))
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-48 96V122M48 96V122" stroke={color.inkSoft} strokeWidth={3} />
      <rect x={-71} y={123} width={148} height={102} rx={8} fill="#0d231e" opacity={0.15} />
      <rect x={-74} y={118} width={148} height={102} rx={8} fill={color.ink} />
      <rect x={-68} y={124} width={136} height={90} rx={5} fill="none" stroke={color.wood} strokeWidth={3} />
      <text y={150} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.cheese}>{title}</text>
      <text y={196} fontSize={size} fontWeight={750} textAnchor="middle" fill={value === 0 ? '#ff9b85' : '#fff'}>{text}</text>
    </g>
  )
}
