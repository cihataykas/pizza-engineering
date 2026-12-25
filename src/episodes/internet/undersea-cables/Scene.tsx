import { formatNumber, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { textWidth } from '../../../shop/measure'
import { MapHouse } from '../../../shop/AlgorithmParts'
import { Board, RowLabel } from '../../../shop/Board'
import { FlatEarth, mapPlace, Pin, Word } from '../../../shop/GeometryParts'
import { along, Carton, NET, PaperSlip, type Spot } from '../../../shop/InternetParts'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W; lang: Lang }
const { at } = script
const GLOW = '#ffe45c'
const FAR = 8000
/** The cable: from one beach over the sea floor to the other beach. */
const CABLE: Spot[] = [[140, 158], [196, 196], [282, 316], [480, 334], [678, 316], [764, 196], [820, 158]]
const line = (points: readonly Spot[]) => `M${points.map((p) => p.join(' ')).join('L')}`
const BITS = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1]

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const close = time >= at('inside') && time < at('boost')
  return (
    <>
      {close ? <Inside {...part} /> : time >= at('other') && time < at('recap') ? <Atlantic time={time} /> : <Sea {...part} />}
      <Plate x={480} y={42} size={32} text="optical fiber" opacity={show('name', 'boost')} />
      <Plate x={480} y={42} size={32} text="repeater" opacity={show('boost', 'cold')} />
      <Board>
        {time < at('sky') || time >= at('recap') ? <Distance {...part} />
          : time < at('ship') ? <Share {...part} />
          : time < at('inside') ? <Laid {...part} />
          : time < at('name') ? <Thick {...part} />
          : time < at('boost') ? <Bits {...part} />
          : time < at('cold') ? <Strength {...part} />
          : time < at('cut') ? <Compare {...part} />
          : time < at('other') ? <Year {...part} />
          : <Ways {...part} />}
      </Board>
      <Cut time={time} at={[at('inside'), at('boost'), at('other'), at('recap')]} />
    </>
  )
}

/** The sea from the side, with a beach on the left and one on the right. */
function Sea({ time, w }: Part) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const laying = time >= at('ship') && time < at('inside')
  const laid = laying ? clamp((time - at('ship') - 0.5) / 5.2) : 1
  const cable = time < at('sea') ? 0 : time < at('ship') ? ramp(time, at('sea') + 1.6, 1.2) : 1
  const cut = time >= at('cut') && time < at('other') ? ramp(time, at('cut') + 2.4, 0.3) : 0
  const lit = time >= at('sea') && !laying && cut < 0.5
  const path = laying ? laidPath(laid) : line(CABLE)
  const shipX = laying ? mix(200, 744, laid) : time >= at('cold') && time < at('cut') ? mix(230, 330, clamp((time - at('cold')) / 7)) : 520
  return (
    <g>
      <rect width={960} height={368} fill="url(#day)" />
      <rect y={158} width={960} height={210} fill="#2f86b8" />
      <rect y={236} width={960} height={132} fill="#1d5f8c" opacity={0.7} />
      <path d={`M0 158Q60 ${152 + Math.sin(time * 1.6) * 3} 120 158T240 158T360 158T480 158T600 158T720 158T840 158T960 158`} stroke="#d5eef7" strokeWidth={4} fill="none" />
      <path d="M0 368V146H150Q190 176 210 214T300 336Q480 354 660 336Q730 268 750 214T810 146H960V368Z" fill="#c9a970" />
      <path d="M0 146H150Q172 158 184 174H0ZM960 146H810Q788 158 776 174H960Z" fill="#7cb87f" />
      {[340, 420, 560, 628].map((x, i) => <path key={x} d={`M${x} ${345 - (i % 2) * 2}q-8-16 0-30m0 30q10-12 5-26`} stroke="#2f7d5b" strokeWidth={4} fill="none" strokeLinecap="round" />)}
      {[[390, 250], [566, 226], [470, 284]].map(([x, y], i) => <Fish key={x} x={x! + Math.sin(time * 0.5 + i * 2) * 40} y={y!} flip={Math.cos(time * 0.5 + i * 2) < 0} />)}

      {cable > 0 && (
        <g opacity={cable}>
          <path d={path} stroke={color.ink} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d={path} stroke="#f0953f" strokeWidth={4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          {lit && Array.from({ length: 6 }, (_, i) => {
            const [x, y] = along(CABLE, (time * 0.42 + i / 6) % 1)
            return <g key={i}><circle cx={x} cy={y} r={13} fill={GLOW} opacity={0.35} /><circle cx={x} cy={y} r={6} fill={GLOW} /></g>
          })}
          {time >= at('boost') && !laying && [0.27, 0.42, 0.58, 0.73].map((p) => {
            const [x, y] = along(CABLE, p)
            return <g key={p}><rect x={x - 24} y={y - 11} width={48} height={22} rx={11} fill="#dfe7e4" stroke={color.ink} strokeWidth={4} /><circle cx={x} cy={y} r={5} fill={color.leaf} /></g>
          })}
        </g>
      )}

      <MapHouse x={76} y={122} size={1.35} />
      <Towers />
      <Plate x={Math.max(80, 26 + textWidth(w.here, 24) / 2)} y={36} size={24} text={w.here} />
      <Plate x={Math.min(876, 936 - textWidth(w.there, 22) / 2)} y={24} size={22} text={w.there} />
      <Bubble x={800} y={116} shift={-12} text="?" size={30} opacity={ramp(time, 2) * show('open', 'sky')} />
      {show('sky', 'sea') > 0 && (
        <g opacity={show('sky', 'sea')}>
          <path d="M110 92L470 52M510 52L828 100" stroke={color.ink} strokeWidth={4} strokeDasharray="12 11" opacity={ramp(time, at('sky') + 1)} />
          <Satellite x={490} y={50} />
          <text x={490} y={128} fontSize={42} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('sky') + 2.4)}>?</text>
        </g>
      )}
      {(laying || (time >= at('cold') && time < at('cut'))) && <CableShip x={shipX} time={time} cargo={!laying} />}
      {time >= at('cut') && time < at('other') && (
        <g>
          <CableShip x={470} time={time} cargo />
          <Anchor x={438} y={mix(170, 330, ease(clamp((time - at('cut') - 0.8) / 1.6)))} />
          <g opacity={cut}>
            <path d="M424 318L452 346M452 318L424 346" stroke="#fff" strokeWidth={15} strokeLinecap="round" />
            <path d="M424 318L452 346M452 318L424 346" stroke={color.sauce} strokeWidth={8} strokeLinecap="round" />
          </g>
        </g>
      )}
    </g>
  )
}

/** While the ship is working, the cable hangs down from it to the sea floor. */
function laidPath(p: number) {
  const x = mix(200, 744, p)
  const floor = (at: number) => at < 282 ? mix(196, 316, clamp((at - 196) / 86)) : at > 678 ? mix(316, 196, clamp((at - 678) / 86)) : 334 - Math.abs(at - 480) * 0.09
  const touch = Math.max(196, x - 90)
  const done = CABLE.filter(([cx]) => cx < touch)
  return `${line([...done, [touch, floor(touch)]])}Q${x - 14} ${floor(touch) - 20} ${x - 40} 150`
}

function CableShip({ x, time, cargo = false }: { x: number; time: number; cargo?: boolean }) {
  return (
    <g transform={`translate(${x} ${156 + Math.sin(time * 1.6) * 2})`}>
      <path d="M-84-22H92L70 10H-68Z" fill={color.sauce} /><path d="M-80-14H86L82-6H-76Z" fill="#fff" />
      <rect x={18} y={-60} width={46} height={38} fill="#fffaf0" /><rect x={26} y={-52} width={12} height={12} fill="#6fb2cf" /><rect x={44} y={-52} width={12} height={12} fill="#6fb2cf" />
      <rect x={34} y={-76} width={14} height={16} fill={color.ink} />
      {cargo
        ? <Carton x={-32} y={-22} size={0.95} />
        : <g transform="translate(-34 -34)"><circle r={24} fill="#5f7479" stroke={color.ink} strokeWidth={4} /><circle r={15} fill="none" stroke="#f0953f" strokeWidth={6} /><path d={`M0 0L${Math.cos(time * 3) * 22} ${Math.sin(time * 3) * 22}`} stroke={color.ink} strokeWidth={4} /></g>}
    </g>
  )
}

function Anchor({ x, y }: { x: number; y: number }) {
  return (
    <g stroke={color.ink} strokeWidth={7} fill="none" strokeLinecap="round">
      <path d={`M${x} ${y - 46}V152`} strokeWidth={3} strokeDasharray="7 5" />
      <circle cx={x} cy={y - 40} r={6} /><path d={`M${x} ${y - 34}V${y}M${x - 12} ${y - 24}H${x + 12}M${x - 22} ${y - 16}Q${x - 18} ${y} ${x} ${y}T${x + 22} ${y - 16}`} />
    </g>
  )
}

function Satellite({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <rect x={-74} y={-13} width={46} height={26} fill={NET} stroke={color.ink} strokeWidth={3} /><rect x={28} y={-13} width={46} height={26} fill={NET} stroke={color.ink} strokeWidth={3} />
      <path d="M-28 0H28" stroke={color.ink} strokeWidth={5} /><rect x={-17} y={-19} width={34} height={38} rx={4} fill="#dfe7e4" stroke={color.ink} strokeWidth={3} />
      <path d="M-14 26Q0 38 14 26" stroke={color.ink} strokeWidth={5} fill="none" />
    </g>
  )
}

function Towers() {
  return (
    <g transform="translate(884 147)">
      {[[-54, 42, 24], [-28, 72, 24], [-2, 94, 26], [26, 60, 22], [50, 78, 24]].map(([x, h, width], i) => (
        <g key={x}><rect x={x} y={-h!} width={width} height={h} fill={i % 2 ? '#5f7a91' : '#7f9bb3'} />{Array.from({ length: Math.floor(h! / 15) }, (_, n) => <path key={n} d={`M${x! + 5} ${-h! + 9 + n * 15}H${x! + width! - 5}`} stroke="#ffe9b0" strokeWidth={5} strokeDasharray="5 4" />)}</g>
      ))}
    </g>
  )
}

function Fish({ x, y, flip }: { x: number; y: number; flip: boolean }) {
  return <path transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} d="M14 0Q2-11-12 0L-22-8V8L-12 0Q2 11 14 0Z" fill="#f2b04a" opacity={0.85} />
}

/** Very close: the shell around the cable is open, and we see the glass. */
function Inside({ time, w }: Part) {
  const open = ramp(time, at('inside') + 2.6, 1)
  const travel = time >= at('name')
  const layers = [[300, 78, '#22332f'], [390, 62, '#c98f43'], [470, 46, '#8fa3a8'], [546, 30, '#dfe7e4']] as const
  return (
    <g>
      <rect width={960} height={368} fill="#1d5f8c" /><path d="M0 312Q240 296 480 312T960 306V368H0Z" fill="#c9a970" />
      {layers.map(([end, r, tone], i) => (
        <g key={end} transform={`translate(${(1 - open) * (layers.length - i) * 20} 0)`}>
          <rect x={-40} y={184 - r} width={end + 40} height={r * 2} fill={tone} />
          <ellipse cx={end} cy={184} rx={r * 0.34} ry={r} fill={tone} stroke="#0d231e" strokeOpacity={0.45} strokeWidth={3} />
        </g>
      ))}
      <g opacity={open}>
        {[-18, -6, 6, 18].map((dy, i) => (
          <g key={dy}>
            <path d={`M546 ${184 + dy * 0.8}Q680 ${184 + dy * 2} 1000 ${184 + dy * 4.4}`} stroke="#bfeaf7" strokeWidth={7} fill="none" />
            {travel && [0, 1, 2].map((n) => {
              const p = (time * 0.75 + n / 3 + i * 0.13) % 1
              const u = 1 - p
              return <circle key={n} cx={u * u * 546 + 2 * u * p * 680 + p * p * 1000} cy={184 + dy * (u * u * 0.8 + 2 * u * p * 2 + p * p * 4.4)} r={9} fill={GLOW} stroke="#fff" strokeWidth={2} />
            })}
          </g>
        ))}
      </g>
      {travel && <PaperSlip x={132} y={132} head="Pizza" rows={[w.menu]} width={132} scale={0.95} />}
      <Plate x={186} y={300} size={25} text={w.hose} opacity={travel ? 0 : ramp(time, at('inside') + 1.4)} />
      <Plate x={776} y={300} size={25} text={w.hair} fill={NET} opacity={travel ? 0 : ramp(time, at('inside') + 5)} />
    </g>
  )
}

const place = (spot: Spot) => mapPlace(698, 468, 6.6, spot)
const CITY = { here: place([29, 41]), there: place([-74, 41]), north: place([-5, 50.5]), south: place([-9, 38.7]) }
const NORTH: Spot[] = [CITY.there, [330, 128], [500, 104], CITY.north, [770, 172], CITY.here]
const SOUTH: Spot[] = [CITY.there, [340, 244], [500, 256], CITY.south, [712, 236], [800, 252], CITY.here]

function Atlantic({ time }: { time: number }) {
  const p = (time * 0.3) % 1
  return (
    <g>
      <rect width={960} height={368} fill="#bfe0ec" /><FlatEarth x={698} y={468} unit={6.6} />
      {[NORTH, SOUTH].map((points, i) => <path key={i} d={line(points)} stroke={i ? NET : color.muted} strokeWidth={7} strokeDasharray={i ? undefined : '16 12'} fill="none" strokeLinejoin="round" />)}
      <CableShip x={524} time={time} />
      <Mark x={408} y={118} ok={false} r={22} />
      {[0, 0.25, 0.5, 0.75].map((d) => { const [x, y] = along(SOUTH, 1 - ((p + d) % 1)); return <circle key={d} cx={x} cy={y} r={9} fill={GLOW} stroke={color.ink} strokeWidth={3} /> })}
      <Plate x={330} y={104} size={24} text="A" fill={color.muted} ink={color.ink} /><Plate x={420} y={274} size={24} text="B" fill={NET} />
      <Pin x={CITY.here[0]} y={CITY.here[1]} /><Pin x={CITY.there[0]} y={CITY.there[1]} />
    </g>
  )
}

function Distance({ time, w, lang }: Part) {
  const end = time >= at('recap')
  return (
    <g>
      <Node x={150} y={456} width={220} height={64} size={30} text={w.here} fill={NET} ink="#fff" /><Node x={810} y={456} width={220} height={64} size={30} text={w.there} fill={NET} ink="#fff" />
      <path d="M270 456H690" stroke={end ? '#f0953f' : color.muted} strokeWidth={end ? 10 : 5} strokeDasharray={end ? undefined : '14 12'} />
      {end && [0, 1, 2, 3].map((i) => <circle key={i} cx={270 + ((time * 0.6 + i / 4) % 1) * 420} cy={456} r={10} fill={GLOW} stroke={color.ink} strokeWidth={3} />)}
      <Word x={480} y={428} anchor="middle" text={`${formatNumber(FAR, lang)} km`} size={32} weight={750} room={380} />
    </g>
  )
}

function Share({ time, w }: Part) {
  const known = ramp(time, at('sea') + 3, 1.2)
  return (
    <g>
      {[w.satellite, w.cable].map((name, i) => {
        const y = 420 + i * 72
        return (
          <g key={name}>
            <Word x={36} y={y + 10} text={name} size={28} room={170} />
            <rect x={220} y={y - 23} width={690} height={46} rx={8} fill={color.track} />
            <rect x={220} y={y - 23} width={Math.max(0.01, known * (i ? 680 : 10))} height={46} rx={5} fill={i ? '#f0953f' : NET} />
            {known < 0.1 && <text x={565} y={y + 12} fontSize={32} fontWeight={800} textAnchor="middle" fill={color.inkSoft}>?</text>}
          </g>
        )
      })}
    </g>
  )
}

function Laid({ time, w, lang }: Part) {
  const p = clamp((time - at('ship') - 0.5) / 5.2)
  return (
    <g>
      <Word x={480} y={424} anchor="middle" text={`${formatNumber(Math.round(p * 80) * 100, lang)} km ${w.laid}`} size={34} weight={750} room={840} />
      <rect x={60} y={452} width={840} height={46} rx={9} fill={color.track} /><rect x={60} y={452} width={840 * p} height={46} rx={9} fill="#f0953f" />
    </g>
  )
}

function Thick({ time, w }: Part) {
  const on = ramp(time, at('inside') + 5)
  return (
    <g>
      <circle cx={200} cy={454} r={62} fill="#22332f" /><circle cx={200} cy={454} r={47} fill="#c98f43" /><circle cx={200} cy={454} r={32} fill="#8fa3a8" /><circle cx={200} cy={454} r={17} fill="#dfe7e4" />
      <Word x={286} y={464} text={`= ${w.hose}`} size={30} room={240} />
      <g opacity={on}><circle cx={600} cy={454} r={3} fill={NET} /><circle cx={600} cy={454} r={26} fill="none" stroke={NET} strokeWidth={5} /><Word x={644} y={464} text={`= ${w.hair}`} size={30} room={290} /></g>
    </g>
  )
}

function Bits({ time, w }: Part) {
  const now = Math.floor((time - at('name')) * 2.2)
  return (
    <g>
      {BITS.map((bit, i) => {
        const on = i <= now
        return <g key={i}><rect x={62 + i * 85} y={394} width={72} height={64} rx={10} fill={!on ? color.track : bit ? GLOW : '#22332f'} stroke={on && bit ? '#c79a00' : 'none'} strokeWidth={4} /><text x={98 + i * 85} y={439} fontSize={38} fontWeight={800} textAnchor="middle" fill={on && !bit ? '#fff' : color.ink} opacity={on ? 1 : 0}>{bit}</text></g>
      })}
      <Word x={300} y={506} anchor="middle" text={w.on} size={28} room={400} /><Word x={660} y={506} anchor="middle" text={w.off} size={28} room={400} />
    </g>
  )
}

/** The light fades, and every repeater lifts it up again. */
function Strength({ time, w }: Part) {
  const p = clamp((time - at('boost') - 1) / 5)
  const step = 176
  return (
    <g>
      <RowLabel y={438}>{w.strength}</RowLabel>
      <clipPath id="cable-light"><rect x={150} y={380} width={step * 4.3 * p} height={130} /></clipPath>
      <path d="M150 486H920" stroke={color.muted} strokeWidth={3} />
      <g clipPath="url(#cable-light)">
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${150 + i * step} 484V394Q${210 + i * step} 446 ${150 + (i + 1) * step} 462V484Z`} fill={GLOW} stroke="#c79a00" strokeWidth={4} strokeLinejoin="round" />)}
      </g>
      {[1, 2, 3, 4].map((i) => <rect key={i} x={132 + i * step} y={476} width={36} height={20} rx={10} fill="#dfe7e4" stroke={color.ink} strokeWidth={4} />)}
      <Word x={150 + step * 2} y={526} anchor="middle" text={w.every} size={25} room={400} />
    </g>
  )
}

function Compare({ time, w }: Part) {
  const grow = ease(clamp((time - at('cold') - 0.6) / 2.4))
  const light = ramp(time, at('cold') + 4, 0.2)
  return (
    <g>
      {[[w.ship, w.week, 450 * grow, '#d9930d', grow], [w.light, w.short, 4, NET, light]].map(([name, text, width, tone, on], i) => (
        <g key={i}>
          <Word x={28} y={430 + i * 70} text={name as string} size={27} room={196} />
          <rect x={236} y={398 + i * 70} width={450} height={44} rx={7} fill={color.track} /><rect x={236} y={398 + i * 70} width={width as number} height={44} rx={i ? 0 : 7} fill={tone as string} opacity={i ? light : 1} />
          <Word x={706} y={430 + i * 70} text={text as string} size={27} room={236} opacity={on as number} />
        </g>
      ))}
    </g>
  )
}

/** More than a hundred small crosses, one for each time. */
function Year({ time, w }: Part) {
  const count = Math.floor(clamp((time - at('cut') - 2.4) / 3) * 108)
  return (
    <g stroke={color.sauce} strokeWidth={5} strokeLinecap="round">
      {Array.from({ length: count }, (_, i) => { const [x, y] = [48 + (i % 27) * 26, 398 + Math.floor(i / 27) * 32]; return <path key={i} d={`M${x - 6} ${y - 6}l12 12m0-12l-12 12`} /> })}
      <g stroke="none"><text x={850} y={450} fontSize={50} fontWeight={800} textAnchor="middle" fill={color.ink}>{count > 100 ? '100+' : count}</text><Word x={850} y={490} anchor="middle" text={w.year} size={25} room={190} /></g>
    </g>
  )
}

function Ways({ time, w }: Part) {
  return (
    <g>
      {[w.first, w.second].map((name, i) => {
        const y = 420 + i * 72
        return (
          <g key={name}>
            <Word x={40} y={y + 10} text={name} size={29} room={170} weight={700} />
            <path d={i ? `M230 ${y}H830` : `M230 ${y}H500M560 ${y}H830`} stroke={i ? '#f0953f' : color.muted} strokeWidth={12} />
            {i === 1 && [0, 1, 2, 3, 4].map((n) => <circle key={n} cx={830 - ((time * 0.5 + n / 5) % 1) * 600} cy={y} r={11} fill={GLOW} stroke={color.ink} strokeWidth={3} />)}
            <Mark x={890} y={y} ok={i === 1} r={22} />
          </g>
        )
      })}
    </g>
  )
}
