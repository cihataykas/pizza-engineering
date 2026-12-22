import { during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import { Bread, PizzaBox } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const SPOTS = [84, 196, 308]
const TOP = 256
const ON_TABLE = 680

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const early = time < at('mark')
  const real = time >= at('name')

  // First part: the third box travels to the table and turns out to be empty.
  const go = ramp(time, at('carry') + 1.2, 2.6)
  // Second part: one box with a mark holds a pizza, the next one does not.
  const second = time >= at('plan') && !real
  const trip = early ? go : second ? ramp(time, at('plan') + 0.1, 1.1) : ramp(time, at('look') + 0.1, 1.3)
  const carried = early ? time >= at('carry') + 0.8 : !real && time >= at('look')
  const walker = early ? mix(412, 526, go) : real ? 526 : carried ? mix(412, 526, trip) : 420
  const lid = early
    ? ramp(time, at('trouble') + 0.8, 0.9)
    : second ? ramp(time, at('plan') + 1.4, 0.7)
      : real ? (time >= at('force') ? ramp(time, at('force') + 1.8, 0.4) : time >= at('safe') ? ramp(time, at('safe') + 1, 0.8) * (1 - ramp(time, at('force') - 0.5, 0.4)) : time < at('type') ? ramp(time, at('name') + 1.2, 0.8) * (1 - ramp(time, at('type') - 0.5, 0.4)) : 0)
        : ramp(time, at('look') + 1.8, 0.8)
  const forced = time >= at('force') && time < at('recap')
  const full = early || second || forced ? false : real ? time < at('name') + 3.6 || time >= at('safe') : true
  const fed = second && time >= at('plan') + 2.6
  const crash = forced ? ramp(time, at('force') + 3.4, 0.4) : 0
  const sad = early && time >= at('trouble') + 1.4
  const marks = real ? 1 : ramp(time, at('mark') + 2.4, 0.5)
  const sign = early ? undefined : forced ? '!' : '?'
  const boxX = carried && trip < 1 ? walker + 6 : ON_TABLE
  const boxY = carried && trip < 0.98 ? 312 : TOP

  return (
    <>
      <PlainWall tint={early ? undefined : '#ffe9c2'} />
      {!real && (
        <g>
          <rect x={24} y={128} width={344} height={12} rx={4} fill={color.woodDark} />
          <path d="M56 140V156M336 140V156" stroke={color.woodDark} strokeWidth={8} strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => <PizzaBox key={i} x={76 + i * 80} y={129} width={70} />)}
        </g>
      )}
      <Bench x={30} width={332} />
      {SPOTS.map((x, i) => {
        const gone = (i === 2 && carried) || (real && i > 0)
        const grown = early ? ramp(time, at('open') + 0.4 + i * 1.1, 0.5) : 1
        if (gone || grown <= 0) return null
        return <PizzaBox key={x} x={x} y={TOP - (1 - grown) * 60} width={100} opacity={grown} sign={!early && i > 0 && marks > 0.5 ? '?' : undefined} tone={color.sauce} />
      })}
      <Person x={walker} y={362} look={WAITER} time={time} mood={sad ? -0.4 : 0.8} walking={carried && trip > 0.02 && trip < 0.98} arms={carried && trip < 0.98 ? 'hold' : !early && !carried && marks > 0 ? 'point' : 'down'} facing={!early && !carried && !real ? -1 : 1} />
      <Person x={856} y={360} look={3} time={time} mood={sad ? -0.9 : fed || (real && !forced && full) ? 1 : forced && lid > 0.5 ? -0.6 : 0.2} facing={-1} arms={(sad || (!early && !real && lid > 0.8 && full)) ? 'point' : 'down'} />
      <Table x={588} width={196} />
      {(carried || real) && (
        <PizzaBox x={boxX} y={boxY} width={boxY === TOP ? 116 : 100} open={lid} sign={sign} tone={forced ? color.ink : color.sauce}>
          {full ? <Pizza x={0} y={-4} size={42} order={0} baked={0.9} steam={time} /> : <path d="M-20 2h3M6-4h3M24 4h3M-34-3h3" stroke="#a87b45" strokeWidth={3} strokeLinecap="round" />}
        </PizzaBox>
      )}
      {fed && <Bread x={mix(546, 648, ramp(time, at('plan') + 2.6, 0.7))} y={TOP - 1 - Math.sin(ramp(time, at('plan') + 2.6, 0.7) * Math.PI) * 30} size={0.95} />}
      {real && (
        <Phone x={196} y={46} width={124} height={194} fill={crash > 0.5 ? '#1c2422' : '#fffdf6'}>
          {crash > 0.5
            ? <><path d="M-6 60L46 96L30 122L92 150L130 210" stroke="#7d908a" strokeWidth={3} fill="none" /><Mark x={62} y={72} r={26} ok={false} /><text x={62} y={134} fontSize={24} fontWeight={750} textAnchor="middle" fill="#fff">{w.crash}</text></>
            : <><rect width={124} height={34} fill={color.sauce} /><Pizza x={62} y={78} size={40} order={0} baked={0.9} /><path d="M18 116H106M18 136H88M18 156H98" stroke="#d5e2de" strokeWidth={8} strokeLinecap="round" /></>}
        </Phone>
      )}
      <Bubble x={858} y={172} shift={-4} text={w.empty} opacity={early ? ramp(time, at('trouble') + 1.6) * show('trouble', 'mark') : 0} />
      <Bubble x={858} y={172} shift={-4} text={w.yum} opacity={fed ? ramp(time, at('plan') + 3.2, 0.4) * show('plan', 'name') : 0} />
      <Plate x={680} y={62} size={34} text="Optional" opacity={show('name', 'type') + show('recap')} />
      <Plate x={680} y={62} size={34} text="Pizza?" fill={color.sauce} opacity={show('type', 'safe')} />
      <Plate x={680} y={62} size={34} text="if let" opacity={show('safe', 'force')} />

      <Board>
        {early && <Xray time={time} w={w} />}
        <Way time={time} w={w} opacity={during(script, time, 'mark', 'name')} />
        <g opacity={show('name', 'type') + show('recap')}>
          <PizzaBox x={200} y={500} width={150} sign="?" tone={color.sauce} />
          <Arrow from={[300, 448]} to={[392, 424]} opacity={ramp(time, at('name') + 1.6)} />
          <Arrow from={[300, 468]} to={[392, 494]} opacity={ramp(time, at('name') + 3.4)} />
          <g opacity={ramp(time, at('name') + 1.6)}>
            <Node x={530} y={418} width={250} height={56} size={28} text={w.value} fill={color.leaf} ink="#fff" />
            <Pizza x={724} y={418} size={44} order={0} baked={0.9} />
          </g>
          <g opacity={ramp(time, at('name') + 3.4)}>
            <Node x={530} y={496} width={250} height={56} size={30} text="nil" dashed stroke={color.sauce} fill="#fff" ink={color.sauce} />
            <ellipse cx={724} cy={496} rx={44} ry={18} fill="none" stroke={color.sauce} strokeWidth={3} strokeDasharray="7 6" />
          </g>
        </g>
        <g opacity={show('type', 'safe')}>
          {['Pizza', 'Pizza?'].map((name, i) => (
            <g key={name} opacity={ramp(time, at('type') + (i ? 0.4 : 2.6))}>
              <Node x={150} y={490 - i * 72} width={190} height={56} size={29} text={name} fill={i ? color.sauce : color.leaf} ink="#fff" />
              <Arrow from={[258, 490 - i * 72]} to={[312, 490 - i * 72]} />
              <Pizza x={376} y={490 - i * 72} size={40} order={0} baked={0.9} />
              {i === 1 && <ellipse cx={478} cy={418} rx={40} ry={17} fill="none" stroke={color.sauce} strokeWidth={3} strokeDasharray="7 6" />}
              <Node x={740} y={490 - i * 72} width={340} height={56} size={27} text={i ? w.maybe : w.always} />
            </g>
          ))}
        </g>
        <Way time={time} w={w} named opacity={show('safe', 'force')} />
        <g opacity={show('force', 'recap')}>
          <PizzaBox x={170} y={500} width={150} sign="!" open={0} />
          <Arrow from={[272, 456]} to={[354, 456]} opacity={ramp(time, at('force') + 1.8)} />
          <Node x={450} y={456} width={160} height={68} size={34} text="nil" dashed stroke={color.sauce} fill="#fff" ink={color.sauce} opacity={ramp(time, at('force') + 1.8)} />
          <Arrow from={[546, 456]} to={[628, 456]} opacity={ramp(time, at('force') + 3.4)} />
          <Node x={748} y={456} width={210} height={68} size={32} text={w.crash} fill={color.ink} ink="#fff" opacity={ramp(time, at('force') + 3.4)} />
          <Mark x={894} y={456} r={24} ok={false} opacity={ramp(time, at('force') + 3.6)} />
        </g>
      </Board>
      <Cut time={time} at={[at('mark'), at('name'), at('recap')]} />
    </>
  )
}

/** Three boxes from the outside, and what is really in them. */
function Xray({ time, w }: { time: number; w: Words }) {
  const shown = ramp(time, at('carry') + 0.4, 0.8)
  return (
    <g>
      <RowLabel x={36} y={424}>{w.outside}</RowLabel>
      <RowLabel x={36} y={502}>{w.inside}</RowLabel>
      {SPOTS.map((_, i) => {
        const x = 270 + i * 230
        return (
          <g key={i}>
            <PizzaBox x={x} y={444} width={112} opacity={ramp(time, at('open') + 0.4 + i * 1.1, 0.5)} />
            <g opacity={1 - shown}><Node x={x} y={494} width={150} height={56} size={34} text="?" /></g>
            <g opacity={shown}>
              {i < 2
                ? <Pizza x={x} y={494} size={52} order={0} baked={0.9} />
                : <Node x={x} y={494} width={150} height={56} size={27} text={w.nothing} dashed stroke={color.sauce} fill="#fff" ink={color.sauce} />}
            </g>
            <Mark x={x + 102} y={494} r={19} ok={i < 2} opacity={shown} />
          </g>
        )
      })}
    </g>
  )
}

/** Look first. Then there is a way for both answers. */
function Way({ time, w, named = false, opacity }: { time: number; w: Words; named?: boolean; opacity: number }) {
  if (opacity <= 0) return null
  const start = named ? at('safe') + 0.6 : at('mark') + 2.4
  const yes = named ? at('safe') + 2.2 : at('look') + 2.4
  const no = named ? at('safe') + 4 : at('plan') + 1.6
  const dim = !named && time >= at('plan') + 1.4
  return (
    <g opacity={opacity}>
      <PizzaBox x={104} y={496} width={128} sign="?" tone={color.sauce} />
      <Arrow from={[186, 456]} to={[230, 456]} opacity={ramp(time, start)} />
      <Node x={336} y={456} width={196} height={62} size={27} text={named ? 'if let' : w.look} fill={color.cheese} opacity={ramp(time, start)} />
      <g opacity={ramp(time, yes) * (dim ? 0.45 : 1)}>
        <Arrow from={[444, 444]} to={[498, 422]} />
        <Pizza x={556} y={418} size={42} order={0} baked={0.9} />
        <Arrow from={[616, 418]} to={[664, 418]} />
        <Node x={790} y={418} width={230} height={54} size={27} text={w.serve} fill={color.leaf} ink="#fff" />
      </g>
      <g opacity={ramp(time, no)}>
        <Arrow from={[444, 468]} to={[498, 490]} />
        <ellipse cx={556} cy={494} rx={42} ry={17} fill="none" stroke={color.sauce} strokeWidth={3} strokeDasharray="7 6" />
        <Arrow from={[616, 494]} to={[664, 494]} />
        <Node x={790} y={494} width={230} height={54} size={27} text={named ? w.spare : w.bread} fill="#c9803a" ink="#fff" />
      </g>
    </g>
  )
}
