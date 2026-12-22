import { during, ease, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { GLASS, menu, MenuCard, PAVEMENT, Storefront } from '../../../shop/Storefront'
import { BehindGlass } from '../../../shop/Window'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { look: 'Look at\nthis one!', where: 'Where\nis it?', found: 'There\nit is!', welcome: 'Welcome!', home: 'first page', menu: 'menu', pizza: 'one pizza', none: 'no such page', missing: 'This page does not exist', seen: 'Visited', browser: 'Browser', server: 'Server', price: 'mushrooms and cheese' },
  tr: { look: 'Buna\nbak!', where: 'Hani,\nnerede?', found: 'İşte\nburada!', welcome: 'Hoş geldin!', home: 'ilk sayfa', menu: 'menü', pizza: 'tek pizza', none: 'öyle sayfa yok', missing: 'Böyle bir sayfa yok', seen: 'Gezilen', browser: 'Tarayıcı', server: 'Server', price: 'mantarlı ve peynirli' },
} satisfies Record<Lang, Record<string, string>>

/** Every address the window shows, in order. */
const visits: [number, string][] = [
  [0, '/'], [at('open') + 2, '/menu'], [at('tell') + 0.6, '/pizza/funghi'], [at('lost') + 1.4, '/'],
  [at('signs') - 0.1, '/'], [at('go') + 1.2, '/menu'], [at('go') + 4.4, '/pizza/funghi'], [at('back') + 2.4, '/menu'],
  [at('share') + 2, '/pizza/funghi'],
  [at('param') + 3.2, '/pizza/napoli'], [at('param') + 5.2, '/pizza/orto'],
  [at('missing') + 1.4, '/burger'], [at('server') + 0.2, '/pizza/funghi'],
]

const visitAt = (time: number) => visits.findLastIndex(([start]) => start <= time)
export const routeOf = (address: string) => (address === '/' ? 0 : address === '/menu' ? 1 : address.startsWith('/pizza/') ? 2 : 3)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const visit = visitAt(time)
  const [since, address] = visits[visit]!
  const before = visits[visit - 1]?.[1]
  const slide = before === undefined || before === address ? 1 : ease(ramp(time, since, 0.6))
  const goesBack = time >= at('back') && time < at('share')
  const signs = time >= at('signs')
  const side = goesBack ? -1 : 1
  const friendHere = time >= at('lost') && time < at('signs') || time >= at('share') && time < at('param')

  return (
    <>
      <Storefront>
        <BehindGlass>
          {slide < 1 && before !== undefined && <g transform={`translate(${-side * slide * GLASS.width} 0)`}><Page address={before} w={w} /></g>}
          <g transform={`translate(${side * (1 - slide) * GLASS.width} 0)`}><Page address={address} w={w} /></g>
        </BehindGlass>
      </Storefront>
      <AddressBar address={signs ? `pizza.shop${address === '/' ? '' : address}` : 'pizza.shop'} back={goesBack ? 1 - Math.abs(ramp(time, at('back') + 1.8, 0.4) - ramp(time, at('back') + 2.4, 0.4) - 1) : 0} />
      <Person x={76} y={PAVEMENT} look={1} time={time} mood={signs || time < at('lost') ? 0.8 : -0.4} arms={show('tell', 'lost') > 0.5 ? 'point' : 'down'} />
      <Person x={226} y={PAVEMENT} look={2} time={time} mood={signs ? 1 : -0.7} opacity={friendHere ? ramp(time, signs ? at('share') : at('lost'), 0.5) : 0} />
      <Bubble x={76} y={180} text={w.look} opacity={show('tell', 'lost')} />
      <Bubble x={226} y={180} shift={-20} text={w.where} opacity={ramp(time, at('lost') + 2.4) * show('lost', 'signs')} />
      <Bubble x={226} y={180} shift={-20} text={w.found} opacity={ramp(time, at('share') + 2.8) * show('share', 'name')} />
      <Plate x={146} y={60} size={34} text="Routing" opacity={show('name', 'param') + show('recap')} />

      <Board>
        {!signs ? <OneAddress time={time} w={w} page={address} />
          : time >= at('server') && time < at('recap') ? <Direct time={time} w={w} />
          : <Routes time={time} w={w} address={address} visit={visit} />}
      </Board>
      <Cut time={time} at={[at('signs')]} />
    </>
  )
}

/** The address, written over the window like in a browser. */
function AddressBar({ address, back }: { address: string; back: number }) {
  return (
    <g>
      <rect x={400} y={36} width={460} height={42} rx={21} fill={color.paper} stroke={color.ink} strokeWidth={3} />
      <circle cx={424} cy={57} r={14} fill={back > 0.1 ? color.cheese : color.track} />
      <path d="M429 50L421 57L429 64" stroke={color.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text className="code" x={452} y={65} fontSize={24} fontWeight={650} fill={color.ink}>{address}</text>
    </g>
  )
}

function Page({ address, w }: { address: string; w: (typeof words)[Lang] }) {
  const middle = GLASS.x + GLASS.width / 2
  const route = routeOf(address)
  if (route === 0) {
    return (
      <g>
        <Pizza x={middle} y={170} size={84} order={0} baked={0.9} />
        <text x={middle} y={262} fontSize={36} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.welcome}</text>
      </g>
    )
  }
  if (route === 1) return menu.map((item, i) => <MenuCard key={item.name} x={354 + i * 112} y={124} item={item} />)
  const pizza = menu.find((item) => item.name.toLowerCase() === address.slice('/pizza/'.length))
  if (!pizza) {
    return (
      <g textAnchor="middle" fill={color.ink} fontWeight={700}>
        <text x={middle} y={196} fontSize={74}>404</text>
        <text x={middle} y={246} fontSize={28}>{w.missing}</text>
      </g>
    )
  }
  return (
    <g>
      <Pizza x={490} y={204} size={112} order={pizza.order} baked={0.9} />
      <text x={640} y={192} fontSize={46} fontWeight={750} fill={color.ink}>{pizza.name}</text>
      <rect x={640} y={216} width={96} height={46} rx={6} fill={color.counter} />
      <text x={688} y={249} fontSize={29} fontWeight={700} textAnchor="middle" fill="#fff">{pizza.price}</text>
    </g>
  )
}

/** Three pages, but the outside world can only name the first. */
function OneAddress({ time, w, page }: { time: number; w: (typeof words)[Lang]; page: string }) {
  const pages = [['/', w.home], ['/menu', w.menu], ['/pizza/funghi', 'Funghi']] as const
  const lost = time >= at('lost')
  return (
    <g>
      <Node x={150} y={454} width={214} height={60} text="pizza.shop" mono size={27} fill={color.ink} ink="#fff" />
      {pages.map(([path, label], i) => {
        const y = 404 + i * 50
        const here = page === path
        return (
          <g key={path}>
            {i === 0 && <Arrow from={[268, 446]} to={[426, 410]} stroke={color.counter} />}
            {i > 0 && lost && <path d={`M268 ${450 + i * 6}L426 ${y}`} stroke={color.muted} strokeWidth={3} strokeDasharray="7 7" />}
            <Node x={540} y={y} width={210} height={42} text={label} size={24} fill={here ? color.counter : color.track} ink={here ? '#fff' : color.ink} />
            <Mark x={680} y={y} ok={i === 0} opacity={lost ? ramp(time, at('lost') + 2.4) : 0} />
          </g>
        )
      })}
    </g>
  )
}

/** The list of routes, and the trail of pages behind the back button. */
function Routes({ time, w, address, visit }: { time: number; w: (typeof words)[Lang]; address: string; visit: number }) {
  const active = routeOf(address)
  const rows = [['/', w.home], ['/menu', w.menu], ['/pizza/:name', w.pizza], ['*', w.none]] as const
  const trail = visits.slice(visits.findIndex(([start]) => start >= at('signs') - 0.2), visit + 1).map(([, path]) => path)
  const steps = time > at('back') + 2.4 && time < at('share') + 2 ? trail.slice(0, 2) : trail
  const showTrail = time < at('share') + 2
  return (
    <g>
      {rows.map(([path, label], i) => {
        const y = 390 + i * 37
        const on = i === active
        const p = ramp(time, at('signs') + 0.8 + i * 0.7, 0.5)
        return (
          <g key={path} opacity={p}>
            <rect x={28} y={y - 14} width={500} height={33} rx={6} fill={on ? color.counter : color.track} />
            <text className="code" x={62} y={y + 10} fontSize={22} fontWeight={650} fill={on ? '#fff' : color.ink}>{path}</text>
            <text x={318} y={y + 10} fontSize={22} fontWeight={650} fill={on ? '#fff' : color.ink}>{label}</text>
            {on && <path d={`M40 ${y - 5}L51 ${y + 2.5}L40 ${y + 10}Z`} fill={color.cheese} />}
          </g>
        )
      })}
      {showTrail ? (
        <g>
          <RowLabel x={568} y={402}>{w.seen}</RowLabel>
          {steps.slice(0, 3).map((path, i) => (
            <Node key={i} x={752} y={424 + i * 42} width={366 - i * 0} height={35} text={path} mono size={22}
              fill={i === Math.min(steps.length, 3) - 1 ? color.cheese : color.track} />
          ))}
        </g>
      ) : (
        <g>
          <Arrow from={[544, 454]} to={[600, 454]} stroke={color.muted} />
          <Node x={776} y={454} width={330} height={58} text={address} mono size={25} fill={active === 3 ? '#fff' : color.cheese} stroke={active === 3 ? color.sauce : 'none'} dashed={active === 3} />
          <Mark x={776} y={506} ok={active !== 3} />
        </g>
      )}
    </g>
  )
}

/** Opening an address directly asks the server first. */
function Direct({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const asks = ramp(time, at('server') + 1.8, 1.2)
  const answers = ramp(time, at('server') + 4.6, 1.2)
  return (
    <g>
      <Node x={130} y={454} width={196} height={84} text={w.browser} size={27} fill={color.counter} ink="#fff" />
      <Node x={830} y={454} width={196} height={84} text={w.server} size={27} fill={color.ink} ink="#fff" />
      <Arrow from={[244, 434]} to={[716, 434]} grow={asks} stroke={color.ink} />
      <Arrow from={[716, 482]} to={[244, 482]} grow={answers} stroke={color.leaf} />
      <text className="code" x={480} y={418} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={asks}>/pizza/funghi</text>
      <text className="code" x={480} y={516} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.leaf} opacity={answers}>index.html</text>
    </g>
  )
}
