import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { Carton, NET, OpenLock, PaperSlip, StepRow } from '../../../shop/InternetParts'
import { Arrow, Bubble, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { SmallShop, Street } from '../../../shop/Street'
import { Key } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const LEO = 104
const SHOP = 704
/** The new key, which only the two of them know. */
const BLUE = '#3f7be0'
const YEARS = [['SSL', '1995', false], ['TLS 1.0', '1999', false], ['TLS 1.2', '2008', true], ['TLS 1.3', '2018', true]] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const known = time >= at('both') && !(time >= at('mix') && time < at('mix') + 4.2)
  const curious = time < at('padlock')
  return (
    <>
      <Street />
      <SmallShop x={866} name="Pizza" />
      {[340, 500].map((x, i) => <Person key={x} x={x} y={336} look={[3, 6][i]!} time={time} scale={0.84} mood={curious ? 0.8 : -0.3} arms={curious ? 'point' : 'down'} facing={i ? -1 : 1} />)}
      <Person x={LEO} y={362} look={2} time={time} mood={known ? 1 : 0.3} arms="hold" />
      <Person x={SHOP} y={362} look={OWNER} time={time} mood={0.8} arms="hold" facing={-1} />
      {known && <g><Key x={LEO + 40} y={196} tone={BLUE} turn={-20} size={0.95} /><Key x={SHOP - 40} y={196} tone={BLUE} turn={20} size={0.95} /></g>}
      <Bubble x={420} y={146} text={w.reads} opacity={ramp(time, 3) * show('open', 'box')} />
      <Travel time={time} w={w} />
      <Plate x={420} y={50} size={38} text={time >= at('recap') ? 'SSL / TLS' : 'TLS'} opacity={show('name', 'ssl') + show('recap')} />
      <Plate x={420} y={50} size={34} text="SSL → TLS" opacity={show('ssl', 'why')} />
      <Board>
        {time < at('box') ? <Open time={time} w={w} />
          : time < at('padlock') ? <SameWay {...part} />
          : time < at('inside') ? <Who {...part} />
          : time < at('both') ? <StepRow y={426} steps={[w.put, w.lock, w.take]} now={clamp((time - at('inside') - 0.6) / 5.6) * 3} />
          : time < at('name') ? <Same {...part} />
          : time < at('ssl') || time >= at('recap') ? <Names {...part} />
          : time < at('why') ? <History {...part} />
          : time < at('mix') ? <Speed {...part} />
          : time < at('seen') ? <Mixing {...part} />
          : <Seen {...part} />}
      </Board>
    </>
  )
}

/** What is on the road at the moment. */
function Travel({ time, w }: Part) {
  const go = (from: string, delay: number, seconds: number) => ease(clamp((time - at(from) - delay) / seconds))
  const road = (p: number) => mix(LEO + 84, SHOP - 84, p)
  if (time < at('box')) return <PaperSlip x={road(clamp((time - 0.8) / 6))} y={226} head="Pizza" rows={[`${w.card}: 1234`]} width={176} scale={0.94} />
  if (time < at('padlock')) {
    const p = go('box', 0.6, 2.2)
    const k = go('box', 3.8, 2.6)
    return <g><Carton x={road(p)} y={360} size={1.3} locked />{k > 0 && <g><circle cx={road(k)} cy={262} r={38} fill={color.sauce} opacity={0.2} /><Key x={road(k)} y={242} size={1.05} /></g>}</g>
  }
  if (time < at('inside')) return <OpenLock x={mix(SHOP - 84, LEO + 84, go('padlock', 0.6, 2.6))} y={330} size={1.9} open={1} />
  if (time < at('both')) {
    const drop = go('inside', 0.5, 1.2)
    const p = go('inside', 3.4, 2.4)
    return (
      <g>
        {drop < 1 && <Key x={LEO + 88} y={mix(180, 290, drop)} tone={BLUE} opacity={1 - ramp(drop, 0.85, 0.15)} />}
        <Carton x={road(p)} y={360} size={1.45} />
        <OpenLock x={road(p)} y={344} size={1.1} open={1 - go('inside', 2.2, 0.6) + (p >= 1 ? go('inside', 6, 0.6) : 0)} />
      </g>
    )
  }
  if (time >= at('mix') && time < at('seen')) {
    const p = go('mix', 1, 2.6)
    return p < 1 ? <g><Drop x={road(p)} y={300} tone="#f08c2e" /><Drop x={road(1 - p)} y={236} tone="#3aa08f" /></g> : null
  }
  const seen = time >= at('seen') && time < at('recap')
  const swing = (time * 0.26) % 2
  const p = swing > 1 ? 2 - swing : swing
  return <g><Carton x={road(p)} y={360} size={1.35} locked />{seen && <Node x={road(p)} y={270} height={38} size={23} text="pizza.example" fill="#fffdf6" stroke={color.ink} />}</g>
}

function Drop({ x, y, tone, r = 24 }: { x: number; y: number; tone: string; r?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${r / 24})`}><path d="M0-36Q24-6 24 6A24 24 0 0 1-24 6Q-24-6 0-36Z" fill={tone} stroke={color.ink} strokeWidth={3} /><path d="M-13 8Q-12 18-3 20" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} /></g>
}

function Open({ time, w }: Part) {
  return (
    <g>
      <Node x={330} y={454} width={500} height={76} size={40} text={`${w.card}: 1234 5678`} fill="#fbe3de" stroke={color.sauce} />
      {[0, 1, 2].map((i) => { const x = 680 + i * 100; return <g key={i} opacity={ramp(time, 2 + i * 0.8)}><path d={`M${x - 38} 454Q${x} 420 ${x + 38} 454Q${x} 488 ${x - 38} 454Z`} fill="#fff" stroke={color.ink} strokeWidth={5} /><circle cx={x} cy={454} r={12} fill={color.sauce} /></g> })}
    </g>
  )
}

function SameWay({ time, w }: Part) {
  return (
    <g>
      {[w.box, w.key].map((name, i) => {
        const y = 418 + i * 74
        const on = ramp(time, at('box') + 0.8 + i * 3.2, 1.4)
        return (
          <g key={name}>
            <Word x={40} y={y + 10} text={name} size={29} room={150} weight={700} />
            <Arrow from={[220, y]} to={[650, y]} grow={on} stroke={i ? color.sauce : color.leaf} width={6} />
            {i ? <Key x={300} y={y - 18} size={0.75} opacity={on} /> : <Carton x={300} y={y + 24} locked opacity={on} />}
            <Mark x={710} y={y} ok={!i} r={21} opacity={on} />
            {i === 1 && <Word x={748} y={y + 10} text={w.same} size={26} room={190} opacity={on} />}
          </g>
        )
      })}
    </g>
  )
}

function Who({ time, w }: Part) {
  return (
    <g>
      {[[w.close, w.all, 0], [w.open, w.shop, 1]].map(([what, who, i]) => {
        const x = 250 + (i as number) * 460
        return (
          <g key={i} opacity={ramp(time, at('padlock') + 3 + (i as number) * 2)}>
            <OpenLock x={x - 150} y={476} size={1.6} open={i as number} />
            <Word x={x - 88} y={446} text={what as string} size={32} room={270} weight={750} /><Word x={x - 88} y={490} text={who as string} size={28} room={270} fill={i ? NET : color.leaf} weight={700} />
          </g>
        )
      })}
    </g>
  )
}

function Same({ time, w }: Part) {
  return (
    <g>
      {['Leo', w.street, 'Pizza'].map((name, i) => {
        const x = 172 + i * 308
        const has = i !== 1
        return (
          <g key={name} opacity={ramp(time, at('both') + 0.4 + (has ? 0 : 2.4))}>
            <rect x={x - 130} y={388} width={260} height={134} rx={12} fill={has ? '#dfe9fb' : color.track} />
            <Word x={x} y={424} anchor="middle" text={name} size={27} room={240} weight={700} />
            {has ? <Key x={x - 28} y={472} tone={BLUE} turn={-90} size={1.25} /> : <Mark x={x} y={474} ok={false} r={24} />}
          </g>
        )
      })}
    </g>
  )
}

function Names({ time }: Part) {
  const all = time >= at('recap')
  return (
    <g>
      <g opacity={all ? 1 : ramp(time, at('name') + 1.6)}><OpenLock x={90} y={430} size={1} open={1} /><Arrow from={[138, 416]} to={[208, 416]} stroke={color.muted} /><Node x={400} y={416} width={350} height={52} size={29} text="public key" fill="#fbe3b0" /></g>
      <StepRow x={30} y={468} width={900} height={48} steps={['TLS handshake', 'HTTP', 'HTTP', 'HTTP']} now={all ? 4 : clamp((time - at('name') - 3.8) / 2.4) * 4} />
      <g opacity={all ? 1 : ramp(time, at('name') + 4.6)}><Key x={680} y={404} tone={BLUE} size={0.85} turn={-90} /><Carton x={820} y={440} locked size={1.05} /></g>
    </g>
  )
}

function History({ time, w }: Part) {
  return (
    <g>
      <path d="M60 458H900" stroke={color.muted} strokeWidth={5} />
      {YEARS.map(([name, year, ok], i) => {
        const x = 150 + i * 220
        const on = ramp(time, at('ssl') + 0.4 + i * 0.8)
        return (
          <g key={name} opacity={on}>
            <Node x={x} y={412} width={180} height={52} size={29} text={name} fill={ok ? NET : '#fbe3de'} ink={ok ? '#fff' : color.ink} stroke={ok ? 'none' : color.sauce} />
            <circle cx={x} cy={458} r={10} fill={ok ? NET : color.sauce} />
            <text x={x} y={498} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{year}</text>
            <Mark x={x + 88} y={388} ok={ok} r={15} />
          </g>
        )
      })}
      <Word x={260} y={529} anchor="middle" text={w.old} size={24} room={260} fill={color.sauce} opacity={ramp(time, at('ssl') + 3)} />
    </g>
  )
}

function Speed({ time, w }: Part) {
  const t = time - at('why')
  return (
    <g>
      {[[w.padlock, 7, w.slow, color.sauce], [w.shared, 1.4, w.fast, color.leaf]].map(([name, seconds, text, tone], i) => {
        const y = 420 + i * 72
        const p = clamp((t - 1) / (seconds as number))
        return (
          <g key={i}>
            <Word x={32} y={y + 10} text={name as string} size={27} room={196} weight={700} />
            <rect x={240} y={y - 22} width={500} height={44} rx={8} fill={color.track} /><rect x={240} y={y - 22} width={500 * p} height={44} rx={8} fill={i ? BLUE : '#d9930d'} />
            <Word x={764} y={y + 10} text={text as string} size={29} room={130} fill={tone as string} weight={750} opacity={ramp(t, i ? 2.4 : 3.6)} />
            {i === 1 && <Mark x={916} y={y} ok opacity={p >= 1 ? 1 : 0} />}
          </g>
        )
      })}
    </g>
  )
}

/** Mixing colors: each side adds its own secret to what the other one has sent. The result is the same. */
function Mixing({ time, w }: Part) {
  const own = ramp(time, at('mix') + 0.4)
  const got = ramp(time, at('mix') + 3.2)
  const done = ramp(time, at('mix') + 4.4)
  return (
    <g>
      {[['Leo', '#e0443a', '#3aa08f'], ['Pizza', '#2f6fd6', '#f08c2e']].map(([name, mine, theirs], i) => {
        const x = 30 + i * 470
        return (
          <g key={name} transform={`translate(${x} 0)`}>
            <text y={456} fontSize={28} fontWeight={750} fill={color.ink}>{name}</text>
            <g opacity={own}><Drop x={122} y={450} tone={mine!} /><Word x={122} y={514} anchor="middle" text={w.secret} size={23} room={134} /></g>
            <text x={190} y={460} fontSize={36} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={got}>+</text>
            <g opacity={got}><Drop x={258} y={450} tone={theirs!} /><Word x={258} y={514} anchor="middle" text={w.sent} size={23} room={132} /></g>
            <text x={328} y={460} fontSize={36} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={done}>=</text>
            <g opacity={done}><Drop x={396} y={450} tone="#7a5236" r={28} /><Word x={396} y={514} anchor="middle" text={w.result} size={24} room={124} weight={750} /></g>
          </g>
        )
      })}
    </g>
  )
}

function Seen({ time, w }: Part) {
  return (
    <g>
      {[[w.address, 'pizza.example', w.seen, false], [w.inside, '• • • • • •', w.hidden, true]].map(([name, value, text, ok], i) => (
        <g key={i} opacity={ramp(time, at('seen') + (ok ? 0.4 : 2.4))}>
          <Word x={40} y={430 + i * 72} text={name as string} size={29} room={150} weight={700} />
          <Node x={410} y={420 + i * 72} width={380} height={54} size={29} text={value as string} fill={ok ? '#dcefe4' : '#fbe3b0'} />
          <Word x={640} y={430 + i * 72} text={text as string} size={29} room={200} /><Mark x={890} y={420 + i * 72} ok={!!ok} r={20} />
        </g>
      ))}
    </g>
  )
}
