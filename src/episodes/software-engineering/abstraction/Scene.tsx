import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Flames, Smoke } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { cook: 'the cook', oven: 'the oven', gas: 'gas', air: 'air', flame: 'flame', watch: 'watch', wires: 'wires', coils: 'coils', fan: 'fan', forgot: 'Oh no,\nthe air!', easy: 'So easy!', same: 'Same knob!', wait: 'Still cold?', top: 'Only the top,\nplease!', save: 'Save', app: 'app', appDo: 'save this photo', system: 'system', systemDo: 'find a free place', disk: 'disk', diskDo: 'write it down', electric: 'electric', hotTop: 'top', hotBottom: 'bottom' },
  tr: { cook: 'aşçı', oven: 'fırın', gas: 'gaz', air: 'hava', flame: 'ateş', watch: 'bekle', wires: 'kablo', coils: 'tel', fan: 'fan', forgot: 'Eyvah,\nhava!', easy: 'Çok kolay!', same: 'Düğme aynı!', wait: 'Hâlâ soğuk mu?', top: 'Yalnızca üstü\nlütfen!', save: 'Kaydet', app: 'uygulama', appDo: 'bu fotoğrafı kaydet', system: 'sistem', systemDo: 'boş bir yer bul', disk: 'disk', diskDo: 'oraya yaz', electric: 'elektrik', hotTop: 'üst', hotBottom: 'alt' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const COOK = 190
const PANEL = { x: 330, y: 74, width: 226, height: 264 }
const GLASS = { x: 588, y: 96, width: 296, height: 188 }
const SWAP = at('swap') + 3.2
const GOAL = 250

/** The heat inside, which is not always what the knob says. */
const degreesAt = (time: number) => Math.round(follow([
  [at('open') + 4.2, 20], [at('open') + 7.6, 190], [at('hard') + 0.5, 210], [at('hard') + 3, 420], [at('knob') - 0.1, 420],
  [at('knob'), 20], [at('turn') + 1.6, 20], [at('turn') + 4, GOAL], [SWAP - 1, GOAL], [SWAP, 60], [SWAP + 2, GOAL],
  [at('leak') - 0.1, GOAL], [at('leak'), 20], [at('leak') + 7.6, 160], [at('much') - 0.1, 160], [at('much'), GOAL],
], time))
const knobAt = (time: number) => follow([
  [at('turn') + 0.8, 0], [at('turn') + 1.6, GOAL], [at('leak') - 0.1, GOAL], [at('leak'), 0], [at('leak') + 0.8, GOAL],
], time, ease)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const phone = time >= at('save') && time < at('leak')
  const degrees = degreesAt(time)
  const heat = clamp((degrees - 20) / 230)
  const burnt = time < at('knob') ? ramp(time, at('hard') + 1.4, 2) : 0
  const baked = time < at('knob') ? ramp(time, at('open') + 5, 3.5) + burnt : time < at('save') ? ramp(time, at('turn') + 3, 4) : time < at('much') ? 0.1 : 1
  const waiting = time >= at('leak') && time < at('much')
  const mood = burnt > 0.3 ? -1 : waiting && time > at('leak') + 3 ? -0.5 : time >= at('much') && time < at('recap') ? -0.4 : time < at('hard') ? -0.2 : 1

  return (
    <>
      <PlainWall tint="#d9c48f" />
      {phone ? <Saving time={time} w={w} /> : (
        <Machine time={time} degrees={degrees} heat={heat} baked={baked} smoke={burnt} />
      )}
      <Person x={COOK} y={364} look={OWNER} time={time} mood={mood}
        arms={phone ? 'hold' : (time > at('open') + 0.8 && time < at('hard')) || (time > at('turn') + 0.3 && time < at('turn') + 2.4) || (waiting && time < at('leak') + 1.4) ? 'point' : 'down'} />

      <Bubble x={COOK} y={146} shift={-20} text={w.forgot} opacity={ramp(time, at('hard') + 1.8) * show('hard', 'knob')} />
      <Bubble x={COOK} y={146} shift={-20} text={w.easy} opacity={ramp(time, at('turn') + 3) * show('turn', 'swap')} />
      <Bubble x={COOK} y={146} shift={-20} text={w.same} opacity={ramp(time, SWAP + 1.4) * show('swap', 'name')} />
      <Bubble x={COOK} y={146} shift={-20} text={w.wait} opacity={ramp(time, at('leak') + 3.4) * show('leak', 'much')} />
      <Bubble x={COOK} y={146} shift={-24} text={w.top} opacity={ramp(time, at('much') + 2.6) * show('much', 'recap')} />
      <Plate x={608} y={36} size={34} text="Abstraction" opacity={show('name', 'save') + show('recap')} />

      <Board>
        {phone ? <Layers time={time} w={w} />
          : waiting ? <Race time={time} w={w} />
          : time >= at('much') && time < at('recap') ? <TopOnly time={time} w={w} />
          : <Work time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('knob'), at('save'), at('leak'), at('much'), at('recap')]} />
    </>
  )
}

function Machine({ time, degrees, heat, baked, smoke }: { time: number; degrees: number; heat: number; baked: number; smoke: number }) {
  const closed = ramp(time, at('knob') + 1.2, 1.4)
  // During the swap we look through the panel.
  const see = ramp(time, at('swap') + 1, 0.6) * (1 - ramp(time, at('name') - 0.8, 0.6))
  const electric = time >= SWAP
  const { x, y, width, height } = PANEL
  return (
    <g>
      <ellipse cx={608} cy={362} rx={310} ry={9} fill="url(#ground)" />
      <rect x={306} y={56} width={602} height={304} rx={14} fill="#a9b8b9" />
      <rect x={312} y={62} width={590} height={292} rx={10} fill="#d3dedd" />
      <Glass time={time} heat={heat} baked={baked} electric={electric} />
      <rect x={GLASS.x} y={300} width={GLASS.width} height={12} rx={6} fill="#7f9093" />
      <rect x={GLASS.x + 88} y={320} width={120} height={32} rx={6} fill={color.ink} />
      <text className="code" x={GLASS.x + 148} y={345} fontSize={25} fontWeight={700} textAnchor="middle" fill={degrees > 300 ? '#ff8f70' : '#a8f0c6'}>{degrees}°</text>
      <rect x={x} y={y} width={width} height={height} rx={6} fill="#22312e" />
      {electric ? <Electric time={time} /> : <Gas time={time} />}
      {closed > 0 && (
        <g transform={`translate(0 ${(1 - closed) * -40})`} opacity={closed}>
          <g opacity={1 - see * 0.82}>
            <rect x={x} y={y} width={width} height={height} rx={6} fill="#eef4f2" />
            <rect x={x + 6} y={y + 6} width={width - 12} height={height - 12} rx={5} fill="none" stroke="#c3d0d0" strokeWidth={3} />
            {[[14, 14], [width - 14, 14], [14, height - 14], [width - 14, height - 14]].map(([dx, dy]) => <circle key={`${dx}${dy}`} cx={x + dx!} cy={y + dy!} r={4} fill="#9db0b0" />)}
          </g>
          <Knob value={knobAt(time)} />
        </g>
      )}
      {smoke > 0 && <Smoke time={time} amount={smoke} x={736} y={150} />}
    </g>
  )
}

function Glass({ time, heat, baked, electric }: { time: number; heat: number; baked: number; electric: boolean }) {
  const { x, y, width, height } = GLASS
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={10} fill={color.soot} />
      <ellipse cx={x + width / 2} cy={y + height / 2} rx={width / 2} ry={height / 2} fill="url(#ember)" opacity={heat * (0.8 + Math.sin(time * 6) * 0.06)} />
      {!electric && <g transform={`translate(${x + width / 2 - 818} ${y + height - 272})`}><Flames time={time} heat={heat} /></g>}
      {electric && [y + 24, y + height - 16].map((cy) => (
        <path key={cy} d={`M${x + 20} ${cy}${'q8-12 16 0t16 0'.repeat(8)}`} stroke={heat > 0.4 ? '#ff7a3c' : '#8a4b3a'} strokeWidth={6} fill="none" strokeLinecap="round" />
      ))}
      <path d={`M${x + 16} ${y + height - 34}H${x + width - 16}`} stroke="#87979a" strokeWidth={5} />
      <Pizza x={x + width / 2} y={y + height - 50} order={0} size={84} baked={baked} />
      <path d={`M${x + 20} ${y + 8}H${x + 78}L${x + 34} ${y + height - 8}H${x + 8}V${y + 40}Z`} fill="#fff" opacity={0.12} />
    </g>
  )
}

function Knob({ value }: { value: number }) {
  const [cx, cy] = [PANEL.x + PANEL.width / 2, PANEL.y + 120]
  const turn = -130 + (value / 300) * 260
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={66} fill="#fff" stroke="#c3d0d0" strokeWidth={3} />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d="M0-60V-50" stroke={i * 50 <= value + 1 && value > 0 ? color.sauce : color.muted} strokeWidth={5} strokeLinecap="round" transform={`rotate(${-130 + (i * 260) / 6})`} />
      ))}
      <circle r={40} cy={3} fill="#0d231e" opacity={0.25} />
      <circle r={40} fill={color.ink} />
      <path d="M0-12V-32" stroke={color.cheese} strokeWidth={8} strokeLinecap="round" transform={`rotate(${turn})`} />
      <rect x={-48} y={80} width={96} height={42} rx={8} fill={color.ink} />
      <text y={111} fontSize={29} fontWeight={750} textAnchor="middle" fill="#fff">{Math.round(value)}°</text>
    </g>
  )
}

/** Turns a valve once, at its own moment. */
const valve = (time: number, i: number) => ramp(time, at('open') + 1 + i * 1.6, 1.2)

function Gas({ time }: { time: number }) {
  const { x, y } = PANEL
  const lit = time >= at('knob') ? 1 : valve(time, 2)
  const pipe = { fill: 'none', strokeWidth: 16, strokeLinejoin: 'round' } as const
  const forgot = time < at('knob') ? ramp(time, at('hard') + 1.8) : 0
  return (
    <g>
      <path d={`M${x + 60} ${y + 264}V${y + 70}H${x + 226}`} {...pipe} stroke="#d9a62e" />
      <path d={`M${x + 160} ${y + 264}V${y + 134}H${x + 226}`} {...pipe} stroke="#5b93b8" />
      {[[60, 190, color.sauce], [160, 200, '#4b6cb0']].map(([dx, dy, tone], i) => (
        <g key={i} transform={`translate(${x + Number(dx)} ${y + Number(dy)}) rotate(${valve(time, i) * 180})`}>
          <circle r={30} fill="none" stroke={tone as string} strokeWidth={9} />
          <path d="M-28 0H28M0-28V28" stroke={tone as string} strokeWidth={7} />
          <circle r={8} fill="#fff" />
        </g>
      ))}
      {[[60, 190], [160, 200]].map(([dx, dy], i) => <text key={i} x={x + dx! + 34} y={y + dy! - 24} fontSize={25} fontWeight={750} fill="#fff">{i + 1}</text>)}
      <g transform={`translate(${x + 116} ${y + 100})`}>
        <rect x={-24} y={-8} width={48} height={12} rx={3} fill="#87979a" />
        {lit > 0.1 && <path d={`M-13-8Q-18-30 ${Math.sin(time * 8) * 3} ${-20 - lit * 28}Q18-30 13-8Z`} fill={color.fire} />}
        {lit > 0.1 && <path d={`M-6-8Q-8-20 0 ${-14 - lit * 12}Q8-20 6-8Z`} fill="#ffe08a" />}
        <text x={26} y={-24} fontSize={25} fontWeight={750} fill="#fff">3</text>
      </g>
      <Mark x={x + 160} y={y + 200} ok={false} r={26} opacity={forgot} />
    </g>
  )
}

function Electric({ time }: { time: number }) {
  const { x, y } = PANEL
  return (
    <g>
      <path d={`M${x + 40} ${y + 264}V${y + 60}H${x + 226}`} stroke={color.leaf} strokeWidth={6} fill="none" />
      <path d={`M${x + 60} ${y + 264}V${y + 80}H${x + 226}`} stroke={color.sauce} strokeWidth={6} fill="none" />
      <path d={`M${x + 98} ${y + 122}${'q8-18 16 0t16 0'.repeat(3)}`} stroke="#ff7a3c" strokeWidth={8} fill="none" strokeLinecap="round" />
      <g transform={`translate(${x + 146} ${y + 200}) rotate(${(time * 260) % 360})`}>
        <circle r={38} fill="none" stroke="#87979a" strokeWidth={5} />
        {[0, 120, 240].map((a) => <path key={a} d="M0 0Q-14-20 0-33Q14-20 0 0Z" fill="#cfdcd8" transform={`rotate(${a})`} />)}
      </g>
      <path d={`M${x + 22} ${y + 14}L${x + 8} ${y + 38}H${x + 22}L${x + 14} ${y + 58}L${x + 38} ${y + 30}H${x + 24}L${x + 32} ${y + 14}Z`} fill={color.cheese} />
    </g>
  )
}

const ROW = [424, 492] as const

/** Who has to do what. The steps move from the cook to the oven. */
function Work({ time, w }: { time: number; w: Words }) {
  const down = ramp(time, at('knob') + 1.8, 1.2)
  const wish = ramp(time, at('turn') + 1.4)
  const fresh = time >= SWAP
  const steps = fresh ? [w.wires, w.coils, w.fan, w.watch] : [w.gas, w.air, w.flame, w.watch]
  const forgot = time < at('knob') ? ramp(time, at('hard') + 1.8) : 0
  return (
    <g>
      <path d="M24 458H936" stroke={color.muted} strokeWidth={3} strokeDasharray="8 7" />
      <RowLabel y={ROW[0] + 9}>{w.cook}</RowLabel>
      <RowLabel y={ROW[1] + 9}>{w.oven}</RowLabel>
      <Node x={266} y={ROW[0]} width={150} height={48} size={28} text={`${GOAL}°`} fill={color.cheese} opacity={wish} />
      {steps.map((step, i) => {
        const on = time < at('knob') ? ramp(time, at('open') + 1 + i * 1.6) : 1
        const pop = fresh ? ramp(time, SWAP + i * 0.25, 0.4) : 1 - ramp(time, SWAP - 0.4, 0.4)
        return (
          <g key={step}>
            <Node x={266 + i * 178} y={mix(ROW[0], ROW[1], down)} width={150} height={48} size={26} text={step}
              fill={down > 0.5 ? '#d9e4e0' : on > 0.5 ? color.cheese : color.track} ink={down > 0.5 ? color.inkSoft : color.ink} opacity={pop} />
            {i === 1 && <Mark x={266 + i * 178 + 70} y={ROW[0] - 20} ok={false} r={15} opacity={forgot} />}
          </g>
        )
      })}
    </g>
  )
}

/** One tap on a phone. */
function Saving({ time, w }: { time: number; w: Words }) {
  const press = ramp(time, at('save') + 2.4, 0.2) * (1 - ramp(time, at('save') + 2.9, 0.3))
  const saved = ramp(time, at('save') + 3.6)
  return (
    <g>
      <Phone x={520} y={22} width={186} height={326}>
        <rect x={16} y={36} width={154} height={168} rx={8} fill="#cfe4de" />
        <Pizza x={93} y={132} order={0} size={62} baked={1} />
        <g transform={`translate(93 252) scale(${1 - press * 0.08})`}>
          <rect x={-66} y={-26} width={132} height={52} rx={12} fill={press > 0.3 ? color.counterDark : color.counter} />
          <text y={9} fontSize={26} fontWeight={700} textAnchor="middle" fill="#fff">{w.save}</text>
        </g>
      </Phone>
      <Mark x={690} y={58} ok r={26} opacity={saved} />
      <circle cx={613} cy={276} r={20 + press * 20} fill="none" stroke={color.cheese} strokeWidth={5} opacity={press} />
    </g>
  )
}

function Layers({ time, w }: { time: number; w: Words }) {
  const many = time >= at('layers')
  const rows = [[w.app, w.appDo], [w.system, w.systemDo], [w.disk, w.diskDo]] as const
  return (
    <g>
      {rows.map(([name, job], i) => {
        const on = i === 0 ? ramp(time, at('save') + 2.4) : many ? ramp(time, at('layers') + 1 + i * 1.4) : 0
        const y = 398 + i * 53
        const hidden = !many && i > 0
        return (
          <g key={name}>
            <Node x={130} y={y} width={190} height={42} size={24} text={hidden ? '' : name} fill={[color.counter, '#4b6cb0', '#5d7076'][i]} ink="#fff" opacity={hidden ? 0.18 : 1} />
            {hidden ? <rect x={240} y={y - 21} width={680} height={42} rx={7} fill="#e3eae7" /> : <rect x={240} y={y - 21} width={680} height={42} rx={7} fill={color.track} />}
            {!hidden && <text x={262} y={y + 9} fontSize={25} fontWeight={650} fill={color.ink} opacity={on}>{job}</text>}
            {hidden && <text x={580} y={y + 9} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.muted}>?</text>}
            {many && i > 0 && <Arrow from={[860, y - 40]} to={[860, y - 8]} stroke={color.sauce} opacity={on} />}
          </g>
        )
      })}
    </g>
  )
}

/** Gas reaches the goal first. The knob does not tell you that. */
function Race({ time, w }: { time: number; w: Words }) {
  const start = at('leak') + 0.8
  return (
    <g>
      {[w.gas, w.electric].map((name, i) => {
        const full = clamp((time - start) / (i ? 11.5 : 3.4))
        const y = 402 + i * 62
        return (
          <g key={name}>
            <RowLabel y={y + 31}>{name}</RowLabel>
            <rect x={170} y={y} width={640} height={44} rx={7} fill={color.track} />
            <rect x={170} y={y} width={640 * full} height={44} rx={7} fill={i ? '#4b6cb0' : color.fire} />
            <Mark x={906} y={y + 22} ok opacity={full >= 1 ? 1 : 0} />
          </g>
        )
      })}
      <path d="M810 390V520" stroke={color.ink} strokeWidth={4} />
      <text x={826} y={530} fontSize={25} fontWeight={700} fill={color.ink}>{GOAL}°</text>
    </g>
  )
}

function TopOnly({ time, w }: { time: number; w: Words }) {
  const start = at('much')
  return (
    <g>
      <circle cx={170} cy={454} r={42} fill={color.ink} />
      <path d="M170 440V420" stroke={color.cheese} strokeWidth={8} strokeLinecap="round" transform={`rotate(${-130 + (GOAL / 300) * 260} 170 454)`} />
      {[w.hotTop, w.hotBottom].map((name, i) => {
        const y = 422 + i * 66
        const on = ramp(time, start + 0.8)
        return (
          <g key={name}>
            <Arrow from={[226, 454]} to={[376, y]} grow={on} />
            <Node x={470} y={y} width={160} height={50} size={26} text={name} fill={on > 0.5 ? color.fire : color.track} />
            <text x={596} y={y + 10} fontSize={27} fontWeight={700} fill={color.ink} opacity={on}>{GOAL}°</text>
            <Mark x={720} y={y} ok={i === 0} opacity={ramp(time, start + 3.4)} />
          </g>
        )
      })}
    </g>
  )
}
