import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { BrowserWindow, Courier, Home, PaperSlip } from '../../../shop/InternetParts'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Compare, Leads, MIA, MiniOven } from '../../../shop/ScriptParts'
import { Bench, PlainWall } from '../../../shop/Station'
import { SmallShop, Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const CARD = '#8a5aa8'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('trap') ? <Usual {...part} />
        : time < at('believe') ? <Trap {...part} />
        : time < at('word') ? <Believe time={time} />
        : time < at('name') || time >= at('recap') ? <Forms {...part} />
        : time < at('samesite') ? <Sites {...part} />
        : time < at('links') ? <Sites {...part} />
        : time < at('xss') ? <LinkPage time={time} />
        : <Both {...part} />}
      <Plate x={480} y={34} size={29} text="CSRF: cross-site request forgery" opacity={show('name', 'samesite')} />
      <Plate x={480} y={34} size={30} text="SameSite" opacity={show('samesite', 'links')} />
      <Board>
        {time < at('trap') ? (
          <g><g opacity={ramp(time, 1)}><GuestCard x={220} y={452} size={1.5} /></g><Arrow from={[330, 452]} to={[410, 452]} opacity={ramp(time, 3.4)} /><Node x={640} y={452} width={420} height={82} size={33} text={w.along} fill="#dcefe4" opacity={ramp(time, 3.6)} /></g>
        ) : time < at('order') ? <Node x={480} y={452} width={440} height={86} size={38} text={w.win} fill="#fff3cf" opacity={ramp(time, at('trap') + 1.6)} />
          : time < at('believe') ? (
            <g>
              <Node x={230} y={452} width={340} height={82} size={33} text={w.win} fill="#fff3cf" />
              <text x={450} y={468} fontSize={46} fontWeight={800} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('order') + 2)}>=</text>
              <Node x={690} y={452} width={400} height={82} size={31} text={`${w.order} ${w.to}`} fill="#fbe3de" stroke={color.sauce} opacity={ramp(time, at('order') + 2.4)} />
            </g>
          ) : time < at('word') ? <Leads y={452} from={w.real} to={w.pay} x={[250, 700]} width={[360, 380]} height={80} size={33} ok={false} opacity={ramp(time, at('believe') + 0.6)} />
          : time < at('name') || time >= at('recap') ? <Checks {...part} />
          : time < at('samesite') ? (
            <g>{[w.other, w.browser, w.shop].map((text, i) => <g key={i} opacity={ramp(time, at('name') + 1.4 + i * 1.2)}><Node x={160 + i * 320} y={440} width={264} height={74} size={29} text={text} fill={['#fbe3de', '#fff3cf', '#dcefe4'][i]} />{i < 2 && <Arrow from={[300 + i * 320, 440]} to={[340 + i * 320, 440]} />}{i === 1 && <GuestCard x={480} y={500} size={0.62} />}</g>)}
              <Word x={800} y={514} anchor="middle" text="CSRF token" size={28} room={260} weight={750} fill={color.sauce} opacity={ramp(time, at('name') + 5)} /><Mark x={704} y={504} ok={false} r={14} opacity={ramp(time, at('name') + 5)} /></g>
          ) : time < at('links') ? (
            <g>
              <Leads y={418} from={w.ours} to={w.along} x={[270, 690]} ok opacity={ramp(time, at('samesite') + 2)} size={31} />
              <Leads y={488} from={w.other} to={w.home} x={[270, 690]} ok opacity={ramp(time, at('samesite') + 5.4)} size={31} />
            </g>
          ) : time < at('xss') ? (
            <g>
              <Leads y={418} from={w.link} to={w.show} x={[270, 690]} ok opacity={ramp(time, at('links') + 3.6)} size={31} />
              <Leads y={488} from={w.link} to={w.buy} x={[270, 690]} ok={false} opacity={ramp(time, at('links') + 6)} size={31} />
            </g>
          ) : <Compare head={['CSRF', 'XSS']} headShown={ramp(time, at('xss') + 0.4)} tones={['#e9ddf1', '#f7d5cd']} rows={[{ name: w.where, cells: [w.outside, w.inside] }, { name: w.reads, cells: [w.cannot, w.can] }]} shown={ramp(time, at('xss') + 1.6) + ramp(time, at('xss') + 6)} />}
      </Board>
      <Cut time={time} at={[at('trap'), at('believe'), at('word'), at('name'), at('links'), at('xss'), at('recap')]} />
    </>
  )
}

/** Mia’s guest card. `x`, `y` are its middle. */
function GuestCard({ x, y, size = 1, turn = 0, opacity = 1 }: { x: number; y: number; size?: number; turn?: number; opacity?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} opacity={opacity}>
      <rect x={-46} y={-26} width={96} height={58} rx={7} fill="#0d231e" opacity={0.2} /><rect x={-48} y={-29} width={96} height={58} rx={7} fill={CARD} stroke="#fff" strokeWidth={3} />
      <path d="M-28-15L-24-6L-14-5L-21 2L-19 12L-28 7L-37 12L-35 2L-42-5L-32-6Z" fill={color.cheese} /><text x={16} y={9} fontSize={27} fontWeight={800} textAnchor="middle" fill="#fff">Mia</text>
    </g>
  )
}

/** The messenger, with the card held up. */
function Messenger({ x, y = 360, time, moving, card = 1 }: { x: number; y?: number; time: number; moving: boolean; card?: number }) {
  return <g><Courier x={x} y={y} time={time} moving={moving} size={1.05} />{card > 0 && <g opacity={card}><path d={`M${x + 14} ${y - 70}V${y - 110}`} stroke={color.ink} strokeWidth={5} /><GuestCard x={x + 14} y={y - 132} size={0.95} /></g>}</g>
}

function Usual({ time, w }: Part) {
  const go = ease(clamp((time - 1.4) / 4.6))
  return (
    <g>
      <Street />
      <Home x={110} sign="Mia" /><SmallShop x={846} name="Pizza" />
      <Person x={226} y={352} look={MIA} time={time} mood={0.9} arms="wave" scale={0.9} />
      <Messenger x={mix(330, 680, go)} time={time} moving={go > 0 && go < 1} />
      <Plate x={480} y={60} size={28} text={w.card} fill={CARD} opacity={ramp(time, 2.4)} />
    </g>
  )
}

const Balloon = ({ x, y, tone, time }: { x: number; y: number; tone: string; time: number }) => (
  <g transform={`translate(${x + Math.sin(time * 1.3 + x) * 5} ${y})`}><path d="M0 34Q8 60 0 92" stroke={color.ink} strokeWidth={3} fill="none" /><ellipse rx={27} ry={33} fill={tone} /><path d="M-6 38L0 31L6 38Z" fill={tone} /><ellipse cx={-9} cy={-12} rx={6} ry={9} fill="#fff" opacity={0.5} /></g>
)

/** A stand in a strange street. Behind the button hangs an order. */
function Trap({ time, w }: Part) {
  const pressed = time >= at('trap') + 4
  const open = ease(clamp((time - at('order') - 1) / 1))
  const go = ease(clamp((time - at('order') - 5) / 4))
  return (
    <g>
      <rect width={960} height={324} fill="#8f83b8" /><rect y={324} width={960} height={44} fill="#5d5478" />
      {[70, 190, 700, 850].map((x, i) => <rect key={x} x={x - 50} y={120 + (i % 2) * 40} width={104} height={204 - (i % 2) * 40} fill="#776ba3" />)}
      <rect x={330} y={84} width={330} height={246} rx={10} fill={color.woodDark} /><rect x={342} y={96} width={306} height={222} rx={6} fill="#3a2e55" />
      {open > 0 && <g opacity={open}><PaperSlip x={518} y={118} width={236} head={w.order} rows={[w.to, 'Pizza']} tone={color.sauce} size={29} scale={0.98} /></g>}
      <g transform={`translate(342 0) scale(${1 - open * 0.84} 1) translate(-342 0)`}>
        <rect x={342} y={96} width={306} height={222} rx={6} fill="#f7c948" /><path d="M342 96H648L608 136H382Z" fill="#fff" opacity={0.35} />
        <g transform={`translate(495 ${pressed ? 214 : 208})`}><rect x={-128} y={-40 + (pressed ? 0 : 8)} width={256} height={84} rx={18} fill="#8f2a1d" /><rect x={-128} y={-42} width={256} height={78} rx={18} fill={color.sauce} /><Word x={0} y={8} anchor="middle" text={w.win} size={32} room={232} weight={800} fill="#fff" /></g>
      </g>
      <Balloon x={356} y={66} tone={color.sauce} time={time} /><Balloon x={300} y={96} tone="#4b6cb0" time={time} /><Balloon x={682} y={78} tone={color.leaf} time={time} />
      <Person x={736} y={354} look={MIA} time={time} facing={-1} mood={0.9} arms={pressed && open < 0.1 ? 'point' : 'down'} />
      {time > at('order') + 4.4 && <Messenger x={mix(560, 880, go)} time={time} moving={go < 1} card={ramp(time, at('order') + 5.4)} />}
    </g>
  )
}

function Believe({ time }: { time: number }) {
  const start = at('believe')
  return (
    <g>
      <PlainWall />
      <Cook x={210} time={time} pose="making" mood={0.7} />
      <Bench x={40} width={620} /><MiniOven x={100} time={time} size={1.05} />
      {Array.from({ length: 20 }, (_, i) => <g key={i} opacity={ramp(time, start + 0.2 + i * 0.13, 0.2)}><Pizza x={330 + (i % 4) * 82} y={246 - Math.floor(i / 4) * 26} size={33} order={(i % 3) as 0 | 1 | 2} baked={0.9} /></g>)}
      <Plate x={496} y={62} size={36} text="50 ×" fill={color.sauce} opacity={ramp(time, start + 2.4)} />
      <Person x={810} y={362} look={MIA} time={time} facing={-1} mood={-0.9} arms="hold" />
      <GuestCard x={740} y={70} size={1.1} opacity={ramp(time, start + 0.4)} /><Mark x={800} y={42} ok r={18} opacity={ramp(time, start + 0.8)} />
    </g>
  )
}

/** Our order form. With the word, or without it. */
function Form({ x, y = 40, w, secret, shown = 1 }: { x: number; y?: number; w: W; secret: boolean; shown?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={shown}>
      <rect x={-125} y={6} width={260} height={214} rx={8} fill="#0d231e" opacity={0.2} /><rect x={-130} width={260} height={214} rx={8} fill="#fffdf6" /><rect x={-130} width={260} height={44} rx={8} fill={secret ? color.counter : color.sauce} />
      <Word x={0} y={31} anchor="middle" text={w.form} size={28} room={240} weight={750} fill="#fff" />
      <GuestCard x={-66} y={88} size={0.86} /><Mark x={-10} y={66} ok r={13} />
      <rect x={-108} y={134} width={216} height={58} rx={8} fill={secret ? color.cheese : 'none'} stroke={secret ? 'none' : color.sauce} strokeWidth={4} strokeDasharray="10 8" /><Word x={0} y={173} anchor="middle" text={secret ? w.word : w.none} size={28} room={200} weight={750} fill={secret ? color.ink : color.sauce} />
    </g>
  )
}

function Forms({ time, w }: Part) {
  const recap = time >= at('recap')
  const other = recap ? ramp(time, at('recap') + 1) : ramp(time, at('check') + 0.4)
  return (
    <g>
      <PlainWall tint={recap ? '#b9cdf0' : undefined} />
      <Person x={480} y={362} look={OWNER} time={time} mood={0.8} arms="point" facing={other > 0.5 ? 1 : -1} />
      <Form x={210} w={w} secret shown={recap ? 1 : ramp(time, at('word') + 0.6)} /><Form x={750} w={w} secret={false} shown={other} />
      <Mark x={338} y={48} ok r={28} opacity={recap ? ramp(time, at('recap') + 4) : ramp(time, at('word') + 4)} /><Mark x={878} y={48} ok={false} r={28} opacity={recap ? ramp(time, at('recap') + 2) : ramp(time, at('check') + 2.4)} />
    </g>
  )
}

function Checks({ time, w }: Part) {
  const recap = time >= at('recap')
  const start = recap ? at('recap') + 1 : at('word') + 1.4
  if (!recap && time < at('check')) return <Leads y={452} from={w.ours} to={w.secret} x={[250, 700]} width={[340, 380]} height={80} size={34} ok opacity={ramp(time, start)} />
  return (
    <g>
      <Leads y={418} from={`${w.card} + ${w.secret}`} to={w.ours} x={[270, 720]} width={[430, 330]} ok opacity={recap ? ramp(time, start + 2.6) : 1} size={29} />
      <Leads y={488} from={w.card} to={w.other} x={[270, 720]} width={[430, 330]} ok={false} opacity={recap ? ramp(time, start) : ramp(time, at('check') + 1.4)} size={29} />
    </g>
  )
}

/** Our page and the other site, and the browser that carries the card. */
function Sites({ time, w }: Part) {
  const same = time >= at('samesite')
  const start = at(same ? 'samesite' : 'name')
  const go = ease(clamp((time - start - (same ? 5.4 : 2.6)) / 2))
  const mine = same ? ease(clamp((time - start - 2) / 1.6)) : 0
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {same && <g><BrowserWindow x={50} y={66} width={320} height={122} url="pizza.shop" lock><rect x={75} y={14} width={160} height={42} rx={9} fill={color.leaf} /><Word x={155} y={43} anchor="middle" text={w.form} size={25} room={144} fill="#fff" weight={750} /></BrowserWindow></g>}
      <BrowserWindow x={50} y={same ? 212 : 110} width={320} height={same ? 130 : 180} url="balloons.example"><rect x={40} y={same ? 14 : 34} width={228} height={same ? 46 : 60} rx={10} fill={color.sauce} /><Word x={154} y={same ? 46 : 74} anchor="middle" text={w.win} size={27} room={212} fill="#fff" weight={750} /></BrowserWindow>
      <SmallShop x={846} name="Pizza" />
      {same ? (
        <g>
          <Arrow from={[392, 126]} to={[730, 176]} stroke={color.leaf} width={7} grow={mine} /><GuestCard x={mix(430, 670, mine)} y={mix(104, 140, mine)} size={0.82} opacity={mine > 0 ? 1 : 0} />
          <Arrow from={[392, 280]} to={[730, 262]} stroke={color.sauce} width={7} grow={go} /><GuestCard x={452} y={322} size={0.82} opacity={ramp(time, start + 5)} />
          <g opacity={ramp(time, start + 6.6)}><rect x={600} y={246} width={54} height={46} rx={6} fill="#fffdf6" stroke={color.sauce} strokeWidth={4} /><text x={627} y={281} fontSize={34} fontWeight={800} textAnchor="middle" fill={color.sauce}>?</text></g>
        </g>
      ) : (
        <g>
          <path d="M392 214C500 120 620 120 734 208" stroke={color.sauce} strokeWidth={7} strokeDasharray="14 11" fill="none" opacity={ramp(time, start + 2)} /><path d="M712 204L736 210L732 186" stroke={color.sauce} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={ramp(time, start + 3)} />
          <g transform={`translate(${mix(410, 690, go)} ${206 - Math.sin(go * Math.PI) * 66})`} opacity={ramp(time, start + 2.4)}><rect x={-54} y={-34} width={108} height={68} rx={7} fill="#fffdf6" stroke={color.sauce} strokeWidth={4} /><Pizza x={-20} y={2} size={24} order={0} baked={0.9} /><text x={28} y={11} fontSize={26} fontWeight={800} textAnchor="middle" fill={color.ink}>50</text></g>
          <GuestCard x={mix(410, 690, go)} y={270 - Math.sin(go * Math.PI) * 66} size={0.84} opacity={ramp(time, start + 2.8)} />
          <Person x={560} y={362} look={MIA} time={time} mood={-0.3} scale={0.78} />
        </g>
      )}
    </g>
  )
}

function LinkPage({ time }: { time: number }) {
  const start = at('links')
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {['/menu', '/buy?n=50'].map((path, i) => (
        <g key={path} opacity={ramp(time, start + 0.6 + i * 3)}>
          <BrowserWindow x={50 + i * 460} y={44} width={400} height={280} url={`pizza.shop${path}`}>
            {i ? <g>{Array.from({ length: 12 }, (_, k) => <Pizza key={k} x={66 + (k % 4) * 86} y={54 + Math.floor(k / 4) * 62} size={34} order={0} baked={0.9} />)}</g> : <g>{[0, 1, 2].map((k) => <g key={k}><Pizza x={60} y={44 + k * 70} size={34} order={k as 0 | 1 | 2} baked={0.9} /><rect x={118} y={30 + k * 70} width={[220, 170, 200][k]} height={16} rx={8} fill="#c9d7d2" /></g>)}</g>}
          </BrowserWindow>
          <Mark x={438 + i * 460} y={52} ok={!i} r={28} opacity={ramp(time, start + 3.6 + i * 2.4)} />
        </g>
      ))}
    </g>
  )
}

/** CSRF works from outside. XSS sits in our own page. */
function Both({ time, w }: Part) {
  const start = at('xss')
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <BrowserWindow x={350} y={50} width={440} height={290} url="pizza.shop" lock>
        <rect x={34} y={34} width={210} height={62} rx={9} fill={color.cheese} /><Word x={139} y={75} anchor="middle" text={w.word} size={28} room={196} weight={750} />
        <g opacity={ramp(time, start + 4.4)}><rect x={196} y={138} width={186} height={76} rx={10} fill="#f3b9ae" stroke={color.sauce} strokeWidth={5} /><text x={289} y={188} fontSize={36} fontWeight={800} textAnchor="middle" fill={color.sauce}>XSS</text><path d="M250 132Q236 112 214 104M216 118L210 102L228 100" stroke={color.sauce} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
      </BrowserWindow>
      <g opacity={ramp(time, start + 0.8)}><rect x={60} y={150} width={186} height={76} rx={10} fill="#e9ddf1" stroke={CARD} strokeWidth={5} /><text x={153} y={200} fontSize={36} fontWeight={800} textAnchor="middle" fill={CARD}>CSRF</text><Arrow from={[258, 188]} to={[334, 188]} stroke={CARD} width={7} /><GuestCard x={292} y={132} size={0.74} /></g>
    </g>
  )
}
