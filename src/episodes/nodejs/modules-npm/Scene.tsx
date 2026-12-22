import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Coin, Till } from '../../../shop/Backroom'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { LongShelf, Parcel } from '../../../shop/NodeParts'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { NamedJar } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { Stripes } from '../../../shop/Street'
import { Padlock } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TOP = COUNTER_Y - 6
const GREEN = '#6f9a3a'
const CREAM = '#ecd28a'
const VERSION = { pesto: '2.4.1', oil: '1.8.0', nuts: '3.1.2' }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  if (time < at('jars')) return <><ByHand time={time} w={w} /><Cut time={time} at={[at('jars')]} /></>
  if (time >= at('trust') && time < at('recap')) return <><Trust time={time} w={w} /><Cut time={time} at={[at('trust'), at('recap')]} /></>

  const later = time >= at('module')
  const come = later ? 1 : ramp(time, at('parcel') + 0.5, 1.4)
  const open = later ? 1 : ramp(time, at('parcel') + 2.3, 0.6)
  const out = (i: number) => later ? 1 : ramp(time, at('parcel') + 3 + i * 0.9, 0.9)
  const jars = [[w.tomato, color.sauce], [w.mayo, CREAM], [w.garlic, '#c9b8d8']] as const
  const noted = later ? 1 : ramp(time, at('list') + 0.6)
  const glow = show('module', 'package')

  return (
    <>
      <PlainWall />
      <LongShelf x={36} y={188} width={330} />
      {jars.map(([text, tone], i) => {
        const land = later ? 1 : ramp(time, at('jars') + 0.8 + i * 1.3, 0.6)
        return <NamedJar key={text} x={96 + i * 105} y={188 - (1 - land) * 50} text={text} tone={tone} width={90} opacity={land} glow={i === 0 ? glow : 0} />
      })}
      <Table x={484} width={450} />
      {([[w.oil, VERSION.oil, 562], [w.nuts, VERSION.nuts, 856]] as const).map(([text, sub, x], i) => (
        <Parcel key={text} x={mix(708, x, out(i))} y={TOP - Math.sin(out(i) * Math.PI) * 80} text={text} sub={sub} width={112} height={88} opacity={out(i) > 0 ? ramp(out(i), 0, 0.3) : 0} />
      ))}
      <Parcel x={mix(1060, 708, come)} y={TOP} text={w.pesto} sub={VERSION.pesto} width={138} height={98} open={open} opacity={come > 0 ? 1 : 0} />
      <Person x={418} y={364} look={OWNER} time={time} mood={0.9} arms={noted > 0.1 ? 'hold' : 'down'} />
      {noted > 0 && <Note x={418} y={270} width={62} height={56} tone={color.counter} opacity={noted}><path d="M-20 24H20M-20 35H20M-20 46H8" stroke={color.inkSoft} strokeWidth={4} strokeLinecap="round" /></Note>}

      <Plate x={200} y={44} size={30} text="Module" opacity={show('module', 'package') + show('recap')} />
      <Plate x={650} y={44} size={30} text="Package" opacity={show('package', 'range') + show('recap')} />
      <Plate x={800} y={44} size={30} text="npm" fill={color.sauce} opacity={show('package', 'range') + show('recap')} />
      <Plate x={708} y={44} size={30} text="Lock file" opacity={show('range', 'trust')} />

      <Board>
        <g opacity={show('jars', 'parcel')}>
          <RowLabel y={464}>{w.shop}</RowLabel>
          {jars.map(([text, tone], i) => (
            <g key={text} opacity={ramp(time, at('jars') + 1.2 + i * 1.3)}>
              <Arrow from={[190 + i * 250, 455]} to={[222 + i * 250, 455]} opacity={i ? 0 : 1} />
              <rect x={236 + i * 236} y={420} width={210} height={70} rx={9} fill={color.track} />
              <rect x={236 + i * 236} y={420} width={16} height={70} rx={6} fill={tone} />
              <text x={349 + i * 236} y={464} fontSize={fitSize(text, 27, 176)} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
            </g>
          ))}
        </g>
        <Tree time={time} w={w} opacity={show('parcel', 'list') + show('package', 'range')} later={later} out={out} />
        <g opacity={show('list', 'module')}>
          {[w.list, w.again].map((name, row) => (
            <g key={row} opacity={ramp(time, at('list') + 0.4 + row * 2.6)}>
              <RowLabel y={430 + row * 66}>{name}</RowLabel>
              {([[w.pesto, VERSION.pesto], [w.oil, VERSION.oil], [w.nuts, VERSION.nuts]] as const).map(([text, version], i) => (
                <g key={i} opacity={ramp(time, at('list') + 0.8 + row * 2.6 + i * 0.4)}>
                  <rect x={190 + i * 226} y={396 + row * 66} width={212} height={50} rx={8} fill={row ? '#e2f3e8' : '#fff6d6'} stroke={row ? color.leaf : '#d9930d'} strokeWidth={2.5} />
                  <text x={204 + i * 226} y={430 + row * 66} fontSize={fitSize(text, 24, 100)} fontWeight={700} fill={color.ink}>{text}</text>
                  <text className="code" x={390 + i * 226} y={430 + row * 66} fontSize={24} fontWeight={700} textAnchor="end" fill={color.ink}>{version}</text>
                </g>
              ))}
              {row === 1 && <Mark x={898} y={487} r={22} ok opacity={ramp(time, at('list') + 4.8)} />}
            </g>
          ))}
        </g>
        <g opacity={glow}>
          <rect x={150} y={384} width={420} height={142} rx={12} fill={color.track} stroke={color.ink} strokeWidth={4} />
          <text className="code" x={360} y={414} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>tomato.js</text>
          <Node x={256} y={466} width={176} height={54} size={25} text={w.recipe} fill="#fff" stroke={color.muted} dashed />
          <Padlock x={198} y={476} size={0.5} />
          <text x={256} y={516} fontSize={fitSize(w.stays, 21, 190)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.stays}</text>
          <Node x={468} y={466} width={160} height={54} size={25} text={w.sauce} fill={color.sauce} ink="#fff" />
          <Arrow from={[566, 466]} to={[700, 466]} stroke={color.sauce} width={6} opacity={ramp(time, at('module') + 2.6)} />
          <text x={722} y={474} fontSize={fitSize(w.shared, 28, 200)} fontWeight={700} fill={color.sauce} opacity={ramp(time, at('module') + 2.6)}>{w.shared}</text>
        </g>
        <Range time={time} w={w} opacity={show('range', 'trust')} />
        <g opacity={show('recap')}>
          <NamedJar x={150} y={502} text={w.tomato} tone={color.sauce} width={96} />
          <text x={222} y={474} fontSize={fitSize(w.ours, 27, 120)} fontWeight={700} fill={color.ink}>{w.ours}</text>
          <text x={374} y={478} fontSize={44} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('recap') + 1.4)}>+</text>
          <g opacity={ramp(time, at('recap') + 1.4)}>
            <Parcel x={490} y={502} text={w.pesto} width={118} height={86} />
            <text x={562} y={474} fontSize={fitSize(w.chosen, 27, 110)} fontWeight={700} fill={color.ink}>{w.chosen}</text>
          </g>
          <g opacity={ramp(time, at('recap') + 3)}>
            <Arrow from={[684, 464]} to={[728, 464]} />
            <Node x={828} y={464} width={180} height={72} size={27} text={w.shop} fill={color.counter} ink="#fff" />
          </g>
        </g>
      </Board>
      <Cut time={time} at={[at('jars'), at('trust'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

/** The owner makes three sauces. The day goes by. */
function ByHand({ time, w }: { time: number; w: Words }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const day = clamp(time / (at('slow') + 2))
  const sauces = [
    { text: w.tomato, tone: color.sauce, full: clamp((time - 1) / 5) },
    { text: w.pesto, tone: GREEN, full: clamp((time - 5) / 16) * 0.8 },
    { text: w.mayo, tone: CREAM, full: 0 },
  ]
  const at2 = time < 6 ? 0 : 1
  const stall = ramp(time, at('market') + 0.4, 1)
  return (
    <>
      <PlainWall />
      <rect x={42} y={36} width={176} height={132} rx={6} fill={color.woodDark} />
      <rect x={52} y={46} width={156} height={112} fill="url(#day)" />
      <rect x={52} y={46} width={156} height={112} fill="url(#night)" opacity={ramp(day, 0.55, 0.4)} />
      <circle cx={mix(76, 184, day)} cy={76 + Math.pow(day * 2 - 1, 2) * 24 + ramp(day, 0.8, 0.2) * 40} r={13} fill="#ffd66b" opacity={1 - ramp(day, 0.86, 0.1)} />
      <path d="M170 66a16 16 0 1 0 14 24a13 13 0 0 1-14-24Z" fill="#ffeec2" opacity={ramp(day, 0.9, 0.1)} />
      <path d="M130 46V158M52 102H208" stroke={color.woodDark} strokeWidth={5} />
      <Person x={mix(330, 470, ramp(time, 5.6, 0.8))} y={300} look={OWNER} time={time} mood={time > at('slow') + 1 && !stall ? -0.7 : time > at('market') + 2 ? 0.6 : 0.4} arms="hold" />
      <Bench x={250} width={440} />
      {sauces.map(({ text, tone, full }, i) => <SauceBowl key={text} x={330 + i * 140} y={TOP} tone={tone} full={full} stir={at2 === i && time < at('market') ? time : undefined} />)}
      {stall > 0 && (
        <g transform={`translate(${(1 - stall) * 260} 0)`}>
          <path d="M748 96V340M928 96V340" stroke={color.woodDark} strokeWidth={9} />
          <rect x={738} y={246} width={200} height={116} rx={4} fill={color.wood} />
          <rect x={738} y={246} width={200} height={116} rx={4} fill="url(#planks)" />
          <rect x={730} y={240} width={216} height={14} rx={4} fill="#c78f5a" />
          <NamedJar x={790} y={240} text={w.pesto} tone={GREEN} width={80} />
          <NamedJar x={884} y={240} text={w.pesto} tone={GREEN} width={80} />
          <Stripes x={734} y={84} width={208} count={7} tone={color.leaf} />
          <Plate x={838} y={54} size={26} text={w.market} />
        </g>
      )}
      <Board>
        {sauces.map(({ text, tone, full }, i) => (
          <g key={text}>
            <RowLabel y={414 + i * 48}>{text}</RowLabel>
            <Track x={190} y={388 + i * 48} width={430} height={36} />
            {full > 0 && <rect x={190} y={388 + i * 48} width={430 * full} height={36} rx={6} fill={tone} />}
            <Mark x={650} y={406 + i * 48} r={16} ok opacity={full >= 1 ? ramp(time, 6, 0.3) : 0} />
          </g>
        ))}
        <g opacity={show('open', 'market')}>
          <text x={808} y={414} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.pizzas}</text>
          <Node x={808} y={474} width={110} height={76} size={46} text="0" fill={color.track} />
          <Mark x={892} y={474} r={21} ok={false} opacity={ramp(time, at('slow') + 3)} />
        </g>
        <g opacity={show('market', 'jars')}>
          <NamedJar x={800} y={500} text={w.pesto} tone={GREEN} width={100} opacity={ramp(time, at('market') + 1.4)} />
          <Mark x={884} y={458} r={22} ok opacity={ramp(time, at('market') + 2.4)} />
        </g>
      </Board>
    </>
  )
}

function SauceBowl({ x, y, tone, full, stir }: { x: number; y: number; tone: string; full: number; stir?: number }) {
  const swing = stir === undefined ? 0 : Math.sin(stir * 6) * 10
  return (
    <g transform={`translate(${x} ${y})`}>
      {stir !== undefined && <path d={`M${swing} -22L${swing * 0.4 + 34} -58`} stroke={color.woodDark} strokeWidth={8} strokeLinecap="round" />}
      <ellipse cy={-34} rx={46} ry={10} fill="#c9d7d2" />
      {full > 0.04 && <ellipse cy={-33 + (1 - full) * 5} rx={40 * (0.4 + full * 0.6)} ry={7 * (0.5 + full * 0.5)} fill={tone} />}
      <path d="M-46-34Q0-14 46-34Q42 0 18 0H-18Q-42 0-46-34Z" fill="#8fa3a8" />
      <path d="M-36-22Q-30-6-16-5" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.4} fill="none" />
    </g>
  )
}

/** One order, three parcels. */
function Tree({ time, w, opacity, later, out }: { time: number; w: Words; opacity: number; later: boolean; out: (i: number) => number }) {
  if (opacity <= 0) return null
  const first = later ? ramp(time, at('package') + 0.4) : ramp(time, at('parcel') + 1.4)
  const next = (i: number) => later ? ramp(time, at('package') + 2.6 + i * 0.8) : out(i)
  return (
    <g opacity={opacity}>
      <Node x={136} y={456} width={196} height={60} size={26} text={w.shop} fill={color.counter} ink="#fff" />
      <Arrow from={[242, 456]} to={[290, 456]} opacity={first} />
      <Node x={384} y={456} width={170} height={60} size={27} text={w.pesto} fill={color.cheese} opacity={first} />
      {[w.oil, w.nuts].map((text, i) => (
        <g key={text}>
          <Arrow from={[476, 446 + i * 20]} to={[536, 416 + i * 80]} opacity={next(i)} />
          <Node x={622} y={416 + i * 80} width={160} height={56} size={27} text={text} fill="#fff6d6" stroke="#d9930d" dashed opacity={next(i)} />
        </g>
      ))}
      {later
        ? <g opacity={next(1)}><path d="M714 400H728V512H714" stroke={color.ink} strokeWidth={4} fill="none" strokeLinejoin="round" /><text x={744} y={464} fontSize={fitSize('dependencies', 26, 196)} fontWeight={750} fill={color.ink}>dependencies</text></g>
        : [[w.ordered, '1'], [w.came, `${1 + [0, 1].filter((i) => out(i) > 0.9).length}`]].map(([name, value], i) => (
          <g key={i} opacity={i ? first : 1}>
            <text x={850} y={424 + i * 74} fontSize={fitSize(name!, 25, 110)} fontWeight={650} textAnchor="end" fill={color.ink}>{name}</text>
            <text x={896} y={430 + i * 74} fontSize={44} fontWeight={750} textAnchor="middle" fill={i ? '#b87405' : color.counter}>{value}</text>
          </g>
        ))}
    </g>
  )
}

/** Versions on a line: a range is fine, the lock file points at one. */
function Range({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const range = ramp(time, at('range') + 0.8, 1)
  const pin = ramp(time, at('range') + 3.6, 0.6)
  return (
    <g opacity={opacity}>
      <rect x={258} y={446} width={446 * range} height={40} rx={20} fill={color.cheese} />
      <path d="M60 466H900" stroke={color.ink} strokeWidth={4} strokeLinecap="round" />
      <text x={481} y={430} fontSize={fitSize(w.any, 25, 400)} fontWeight={700} textAnchor="middle" fill="#8a5a00" opacity={range * (1 - pin)}>{w.any}</text>
      {['1.9.0', '2.0.0', '2.4.1', '2.6.0', '3.0.0'].map((version, i) => {
        const x = [110, 290, 480, 670, 850][i]!
        const locked = i === 2 ? pin : 0
        return (
          <g key={version}>
            <circle cx={x} cy={466} r={11 + locked * 6} fill={locked > 0.5 ? color.leaf : i > 0 && i < 4 && range > 0.8 ? '#d9930d' : '#fff'} stroke={color.ink} strokeWidth={4} />
            <text className="code" x={x} y={514} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{version}</text>
          </g>
        )
      })}
      <g opacity={pin} transform={`translate(0 ${(1 - pin) * -14})`}>
        <Node x={480} y={402} width={200} height={40} size={25} text={w.lock} fill={color.leaf} ink="#fff" />
        <Arrow from={[480, 424]} to={[480, 444]} stroke={color.leaf} width={5} />
      </g>
    </g>
  )
}

/** A jar only stands there. A package has hands. */
function Trust({ time, w }: { time: number; w: Words }) {
  const since = time - at('trust')
  const reach = ramp(since, 2.6, 0.9)
  const cells = [w.files, w.network, w.keys]
  return (
    <>
      <PlainWall />
      <rect x={476} width={8} height={346} fill={color.woodDark} opacity={0.5} />
      <Bench x={44} width={390} />
      <NamedJar x={150} y={TOP} text={w.pesto} tone={GREEN} width={96} />
      <Till x={326} y={TOP} value="170" />
      <Mark x={240} y={110} r={26} ok opacity={ramp(since, 1)} />
      <Bench x={526} width={390} />
      <Till x={808} y={TOP} value={reach > 0.9 ? '0' : '170'} />
      <Parcel x={624} y={TOP} text={w.pesto} width={130} height={96} open={reach} />
      <g opacity={ramp(reach, 0, 0.2)}>
        <path d={`M660 158Q${mix(670, 740, reach)} ${mix(150, 120, reach)} ${mix(680, 786, reach)} ${mix(170, 196, reach)}`} stroke="#8a5a36" strokeWidth={15} strokeLinecap="round" fill="none" />
        <circle cx={mix(680, 786, reach)} cy={mix(170, 196, reach)} r={11} fill="#c98d64" />
        {[0, 1, 2].map((i) => {
          const fly = (since * 0.7 + i / 3) % 1
          return reach > 0.9 && <Coin key={i} x={mix(780, 630, fly)} y={186 - Math.sin(fly * Math.PI) * 86 - fly * 24} r={11} />
        })}
      </g>
      <Mark x={880} y={110} r={26} ok={false} opacity={ramp(since, 3.6)} />
      <Board>
        {cells.map((name, i) => (
          <g key={name}>
            <g transform={`translate(${330 + i * 210} 398)`}>
              <text y={8} fontSize={fitSize(name, 25, 186)} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
            </g>
            {[0, 1].map((row) => (
              <g key={row}>
                <rect x={236 + i * 210} y={420 + row * 56} width={190} height={48} rx={7} fill={row ? '#fff2c4' : color.track} />
                <Mark x={331 + i * 210} y={444 + row * 56} r={18} ok opacity={ramp(since, 0.6 + row * 3 + i * 0.4)} />
              </g>
            ))}
          </g>
        ))}
        <text x={28} y={453} fontSize={fitSize(w.own, 25, 200)} fontWeight={700} fill={color.ink}>{w.own}</text>
        <text x={28} y={509} fontSize={fitSize(w.pack, 25, 200)} fontWeight={700} fill="#8a5a00">{w.pack}</text>
      </Board>
    </>
  )
}
