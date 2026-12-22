import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { COUNTER_Y, Smoke } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Bench, Crate, OvenAt, Station, SteelOven } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { ours: 'Our shop', theirs: 'Second shop', excuse: 'But it works\nin my kitchen!', recipe: 'recipe', flour: 'flour', oven: 'oven', pan: 'pan', kernel: 'the computer’s kernel', app: 'app' },
  tr: { ours: 'Bizim dükkân', theirs: 'İkinci dükkân', excuse: 'Ama benim\nmutfağımda oluyor!', recipe: 'tarif', flour: 'un', oven: 'fırın', pan: 'tava', kernel: 'bilgisayarın kernel’i', app: 'uygulama' },
} satisfies Record<Lang, Record<string, string>>

const BOX = '#2f6f94'
const HALF = 474
const SECOND = 486

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const after = (id: string, wait = 0) => time >= at(id) + wait
  const boxed = after('box')
  const sent = ease(ramp(time, at('send') + 1, 2))
  const trip = ease(ramp(time, at('ship') + 0.6, 2.2))
  const opened = after('ship', 3.2)
  const burnt = after('burnt', 0.6) && !boxed
  const pizzaHome = clamp((time - at('open') - 1.4) / 2.6)
  const bake = burnt ? 2 : clamp((time - at('send') - 4) / 4) * 1.6
  const packed = clamp((time - at('box') - 1) / 4.8) * 4

  return (
    <>
      <rect width={960} height={368} fill={color.ink} />
      <Station x={0} width={HALF} name={w.ours}>
        <OvenAt x={362} time={time}>
          {pizzaHome < 1 && <Pizza x={818} y={252} size={30} order={0} baked={pizzaHome} />}
        </OvenAt>
        <Cook x={92} time={time} pose="standing" mood={after('burnt') && !boxed ? 0 : 1} look={after('burnt') && !boxed ? 1 : 0} />
        <Bench x={16} width={246} />
        {pizzaHome >= 1 && !(boxed && trip < 1 && !opened) && <Pizza x={200} y={COUNTER_Y - 12} size={42} order={0} baked={1} steam={time} />}
      </Station>
      <Station x={SECOND} width={HALF} name={w.theirs} tint={opened ? undefined : '#c9bfe6'}>
        {opened ? (
          <OvenAt x={362} time={time} />
        ) : (
          <SteelOven x={362} time={time} degrees={500}>
            {after('send', 3.6) && !boxed && <Pizza x={0} y={0} size={42} order={0} baked={bake} />}
          </SteelOven>
        )}
        <Cook x={92} time={time} seed={2} pose="standing" skin="#8a5a3c" scarf="#e0a326" mood={burnt ? -1 : opened ? 1 : 0.3} />
        <Bench x={16} width={246} tone={opened ? undefined : '#6a5a94'} />
        {burnt && <Smoke time={time} amount={0.9} x={362} y={180} />}
        {opened && <Pizza x={200} y={COUNTER_Y - 12} size={42} order={0} baked={1} steam={time} />}
      </Station>
      {opened && <Frame x={SECOND} />}
      {(after('name') || after('many')) && <Frame x={0} />}

      {!boxed && after('send', 0.8) && sent < 1 && <Recipe x={mix(200, 700, sent)} y={210 - Math.sin(sent * Math.PI) * 90} />}
      {!boxed && sent >= 1 && <Recipe x={686} y={210} />}
      {boxed && !opened && (
        <Crate x={mix(200, 690, trip)} y={COUNTER_Y - 6 - Math.sin(trip * Math.PI) * 110} opacity={ramp(time, at('box') + 0.4)} />
      )}
      <Bubble x={140} y={166} shift={106} text={w.excuse} opacity={show('excuse', 'box')} />
      <Mark x={912} y={128} ok={false} r={22} opacity={burnt ? 1 : 0} />
      <Mark x={912} y={128} ok r={22} opacity={opened && !after('name') ? 1 : 0} />
      <Plate x={480} y={112} size={36} text="Container" opacity={show('name', 'image') + show('recap')} />

      <Board>
        {!boxed ? <Differences time={time} w={w} />
          : time < at('many') ? <Packing w={w} packed={packed} />
          : time >= at('shared') && time < at('recap') ? <Shared w={w} time={time} />
          : <Copies time={time} />}
      </Board>
      <CodeCard source={code} title="Dockerfile" opacity={show('code', 'shared')} />
      <Cut time={time} at={[at('box'), at('ship') + 3.2]} />
    </>
  )
}

/** The walls of the open box around a kitchen. */
function Frame({ x }: { x: number }) {
  return <rect x={x + 7} y={7} width={HALF - 14} height={354} rx={8} fill="none" stroke={BOX} strokeWidth={14} />
}

function Recipe({ x, y }: { x: number; y: number }) {
  return (
    <Paper x={x - 24} y={y - 30} width={48} height={60} turn={-6}>
      <path d="M9 14H39M9 25H39M9 36H39M9 47H26" stroke={color.inkSoft} strokeWidth={3} />
    </Paper>
  )
}

/** Same recipe, but nothing around it is the same. */
function Differences({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const rows = [
    { name: w.recipe, ours: 'Napoli', theirs: 'Napoli', from: at('send') + 3 },
    { name: w.flour, ours: '00', theirs: '405', from: at('burnt') + 1.6 },
    { name: w.oven, ours: '400°', theirs: '500°', from: at('burnt') + 0.8 },
  ]
  return (
    <g>
      {rows.map((row, i) => {
        const y = 408 + i * 50
        const same = row.ours === row.theirs
        const known = ramp(time, row.from)
        return (
          <g key={row.name}>
            <RowLabel y={y + 9}>{row.name}</RowLabel>
            <Node x={270} y={y} width={190} height={42} size={24} text={row.ours} />
            <Node x={690} y={y} width={190} height={42} size={24} text={row.theirs} opacity={known} fill={same ? color.track : '#fbe3df'} stroke={same ? 'none' : color.sauce} />
            <text x={480} y={y + 12} fontSize={34} fontWeight={750} textAnchor="middle" fill={same ? color.leaf : color.sauce} opacity={known}>{same ? '=' : '≠'}</text>
          </g>
        )
      })}
    </g>
  )
}

function Packing({ w, packed }: { w: (typeof words)[Lang]; packed: number }) {
  return (
    <g>
      <rect x={458} y={388} width={478} height={132} rx={10} fill="#e3eef4" stroke={BOX} strokeWidth={5} />
      {[w.recipe, w.flour, w.pan, w.oven].map((name, i) => {
        const go = ease(clamp(packed - i))
        const column = i % 2
        const row = Math.floor(i / 2)
        return (
          <Node key={name} x={mix(110 + column * 170, 580 + column * 234, go)} y={mix(424 + row * 62, 424 + row * 60, go)} width={mix(150, 204, go)} height={46} size={25}
            text={name} fill={go > 0.5 ? BOX : color.track} ink={go > 0.5 ? '#fff' : color.ink} />
        )
      })}
    </g>
  )
}

/** One image on the left, as many running copies as you like on the right. */
function Copies({ time }: { time: number }) {
  const labels = during(script, time, 'image')
  return (
    <g>
      <Crate x={150} y={496} width={176} height={84} />
      <Plate x={150} y={398} size={23} text="image" opacity={labels} fill={color.cheese} ink={color.ink} />
      {[0, 1, 2, 3].map((i) => {
        const on = ramp(time, at('many') + 1 + i * 0.7)
        const x = 420 + i * 146
        return (
          <g key={i} opacity={on}>
            <rect x={x - 60} y={412} width={120} height={84} rx={6} fill="#fff4d8" stroke={BOX} strokeWidth={7} />
            <Pizza x={x} y={456} size={33} order={0} baked={1} steam={time + i} />
          </g>
        )
      })}
      <Arrow from={[256, 454]} to={[336, 454]} grow={ramp(time, at('many') + 0.5)} stroke={BOX} />
      <Plate x={640} y={398} size={23} text="container" opacity={labels} fill={color.cheese} ink={color.ink} />
    </g>
  )
}

function Shared({ w, time }: { w: (typeof words)[Lang]; time: number }) {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <Node key={i} x={210 + i * 270} y={420} width={240} height={56} size={25} text={`${w.app} ${i + 1}`} fill={BOX} ink="#fff" opacity={ramp(time, at('shared') + 0.4 + i * 0.4)} />
      ))}
      <Node x={480} y={490} width={780} height={52} size={26} text={w.kernel} fill={color.ink} ink="#fff" opacity={ramp(time, at('shared') + 2.4)} />
    </g>
  )
}
