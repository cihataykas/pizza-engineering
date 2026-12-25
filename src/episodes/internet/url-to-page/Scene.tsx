import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { BrowserWindow, Carton, NET, OpenLock, PaperSlip, StepRow } from '../../../shop/InternetParts'
import { Bubble, Cut, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { SmallShop, Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
const { at } = script
const URL = 'pizza.example'
/** Milliseconds since Enter: the same numbers as in the example below the player. */
const DONE = ['21 ms', '48 ms', '79 ms', '141 ms', '156 ms']

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const go = (from: string, delay: number, seconds: number) => ease(clamp((time - at(from) - delay) / seconds))
  const typed = time < at('find') ? URL.slice(0, Math.floor(clamp((time - 0.8) / 2.2) * URL.length)) : URL
  const slow = time >= at('find') && time < at('name')
  // How far the page is: 1 text, 2 colors, 3 pictures.
  const built = time < at('find') ? (time > 4.3 ? 3 : 0)
    : time < at('build') ? 0
    : time < at('name') ? go('build', 1.2, 1) + go('build', 3.2, 1) + go('build', 4.6, 1) : 3
  const step = time < at('find') ? clamp((time - 3.6) / 0.6) * 5
    : go('find', 0.8, 4.6) + go('knock', 0.6, 4.6) + go('lock', 0.6, 4.6) + go('ask', 0.8, 4.4) + go('boxes', 0.5, 4.5) * 0.6 + go('build', 0.8, 4.4) * 0.4

  return (
    <>
      <Street />
      <SmallShop x={850} name="Pizza" />
      <Kiosk lit={show('find', 'knock')} time={time} />
      <Person x={210} y={362} look={5} time={time} scale={0.66} mood={built > 1 ? 1 : 0.2} arms={time < 3.4 ? 'point' : 'down'} />
      <BrowserWindow x={24} y={14} width={400} height={238} url={time >= at('build') ? `https://${URL}/menu` : typed} caret={time < 3.4} busy={slow ? step / 5 : 0}>
        <Page built={built} w={w} />
      </BrowserWindow>

      {show('find', 'knock') > 0 && (
        <g>
          <Letter x={mix(440, 556, go('find', 0.8, 1.6))} y={300} text="?" opacity={ramp(time, at('find') + 0.6, 0.3) * (1 - ramp(time, at('find') + 2.6, 0.3))} />
          <Bubble x={596} y={142} shift={-20} text="203.0.113.7" opacity={ramp(time, at('find') + 2.8) * show('find', 'knock')} />
        </g>
      )}
      <Bubble x={250} y={262} shift={130} text={w.there} opacity={ramp(time, at('knock') + 0.6) * show('knock', 'lock')} />
      <Bubble x={846} y={112} shift={-60} text={w.yes} opacity={ramp(time, at('knock') + 3) * show('knock', 'lock')} />
      {time >= at('knock') + 3.4 && time < at('name') && (
        <path d={`M432 330H${mix(432, 760, go('knock', 3.4, 1.2))}`} stroke={NET} strokeWidth={6} strokeDasharray="14 10" opacity={0.9} />
      )}
      {time >= at('lock') && time < at('name') && <OpenLock x={690} y={330} size={1.3} open={1 - go('lock', 2.4, 0.5)} opacity={ramp(time, at('lock') + 0.5)} />}
      {show('ask', 'boxes') > 0 && <PaperSlip x={mix(480, 770, go('ask', 1, 3))} y={262} head="HTTP" rows={['/menu']} width={112} scale={0.8} opacity={show('ask', 'boxes')} />}
      {show('boxes', 'build') > 0 && [1, 2, 3, 4, 5].map((n) => {
        const p = clamp((time - at('boxes') - 0.6 - n * 0.55) / 2.6)
        return p > 0 && p < 1 ? <Carton key={n} x={mix(770, 446, p)} y={356} n={n} size={0.9} /> : null
      })}
      <Plate x={640} y={44} size={34} text="URL" opacity={show('name', 'fast') + show('recap')} />
      <Plate x={660} y={40} size={23} text={w.slow} fill={NET} opacity={show('find', 'knock')} />

      <Board>
        {show('name', 'fast') > 0 ? <Parts time={time} w={w} />
          : show('fast', 'second') > 0 ? <Compare time={time} w={w} />
          : time >= at('second') && time < at('recap') ? <StepRow y={394} steps={['DNS', 'TCP', 'TLS', 'HTTP', w.page]} now={go('second', 0.4, 0.3) + go('second', 2, 1.6) * 3 + go('second', 3.6, 0.3)} notes={[w.known, '', '', '', w.known]} />
          : <StepRow y={394} steps={['DNS', 'TCP', 'TLS', 'HTTP', w.page]} now={time >= at('recap') ? 5 : step} notes={DONE} />}
      </Board>
      <Cut time={time} at={[at('find')]} />
    </>
  )
}

/** The page in the browser: text first, then colors, then pictures. */
function Page({ built, w }: { built: number; w: W }) {
  const text = clamp(built)
  const paint = clamp(built - 1)
  const pictures = clamp(built - 2)
  return (
    <g>
      <rect width={388} height={190} fill="#fff6e0" opacity={paint} />
      <rect width={388} height={44} fill={color.sauce} opacity={paint} />
      <g opacity={text}>
        <text x={18} y={32} fontSize={26} fontWeight={750} fill={paint > 0.5 ? '#fff' : color.ink}>{w.menu}</text>
        {['Napoli', 'Verdura', 'Funghi'].map((name, i) => (
          <text key={name} x={18 + i * 126} y={84} fontSize={23} fontWeight={650} fill={color.ink}>{name}</text>
        ))}
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={pictures} transform={`translate(${66 + i * 126} 136)`}>
          <Pizza x={0} y={0} size={48} order={i} baked={0.9} />
        </g>
      ))}
    </g>
  )
}

/** The information desk from the DNS episode, a bit smaller. */
function Kiosk({ lit, time }: { lit: number; time: number }) {
  return (
    <g transform="translate(600 324)">
      <rect x={-58} y={-172} width={116} height={172} rx={4} fill="#2f6f94" />
      <rect x={-48} y={-124} width={96} height={76} fill={lit > 0.3 ? '#ffe9b0' : '#cfe0e2'} />
      <svg x={-48} y={-124} width={96} height={76} viewBox="-48 -124 96 76"><Person x={0} y={18} look={WAITER} time={time} scale={0.72} mood={0.8} /></svg>
      <rect x={-64} y={-54} width={128} height={12} rx={4} fill="url(#marble)" />
      <text y={-138} fontSize={28} fontWeight={750} textAnchor="middle" fill="#fff">DNS</text>
    </g>
  )
}

function Letter({ x, y, text, opacity }: { x: number; y: number; text: string; opacity: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-22} y={-26} width={44} height={52} rx={4} fill="#fffdf6" stroke={color.muted} strokeWidth={2} />
      <text y={11} fontSize={32} fontWeight={750} textAnchor="middle" fill={NET}>{text}</text>
    </g>
  )
}

/** A URL has three parts. */
function Parts({ time, w }: { time: number; w: W }) {
  const parts = [
    { text: 'https://', note: w.how, x: 92, width: 204, tone: color.leaf },
    { text: URL, note: w.shop, x: 304, width: 326, tone: NET },
    { text: '/menu', note: w.which, x: 638, width: 156, tone: color.sauce },
  ]
  return (
    <g>
      {parts.map((part, i) => {
        const on = ramp(time, at('name') + 1.4 + i * 1.2)
        return (
          <g key={part.text} transform={`translate(${part.x + 40} 0)`}>
            <rect x={-6} y={392} width={part.width} height={62} rx={8} fill={part.tone} opacity={0.14 + on * 0.86} />
            <text className="code" x={part.width / 2 - 6} y={435} fontSize={38} fontWeight={700} textAnchor="middle" fill={on > 0.5 ? '#fff' : color.ink}>{part.text}</text>
            <Word x={part.width / 2 - 6} y={496} text={part.note} anchor="middle" size={27} room={part.width + 10} opacity={on} />
          </g>
        )
      })}
    </g>
  )
}

function Compare({ time, w }: { time: number; w: W }) {
  const grow = ease(clamp((time - at('fast') - 0.6) / 2.6))
  return (
    <g>
      <RowLabel y={424}>{w.delivery}</RowLabel>
      <rect x={170} y={396} width={560} height={40} rx={7} fill={color.track} />
      <rect x={170} y={396} width={560 * grow} height={40} rx={7} fill="#d9930d" />
      <Word x={748} y={425} text={w.half} room={200} opacity={grow} />
      <RowLabel y={490}>{w.web}</RowLabel>
      <rect x={170} y={462} width={560} height={40} rx={7} fill={color.track} />
      <rect x={170} y={462} width={4} height={40} fill={NET} opacity={ramp(time, at('fast') + 3.4, 0.2)} />
      <Word x={748} y={491} text={w.short} room={200} opacity={ramp(time, at('fast') + 3.6)} />
    </g>
  )
}
