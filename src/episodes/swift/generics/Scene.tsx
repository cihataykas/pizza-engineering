import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import { Blueprint, Bread, Cake, LabelBox, Soap } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
type Kind = 'pizza' | 'bread' | 'cake' | 'soap'
const KINDS = ['pizza', 'bread', 'cake'] as const
const TOP = 256
const X = [212, 412, 612]
const TONES = ['#e2b071', '#d59a86', '#b9c48a']
const NEW_LID = '#5fa38c'

function Item({ kind, x, y, size = 1 }: { kind: Kind; x: number; y: number; size?: number }) {
  if (kind === 'pizza') return <Pizza x={x} y={y - 18 * size} size={42 * size} order={0} baked={0.9} />
  if (kind === 'bread') return <Bread x={x} y={y} size={size} />
  if (kind === 'cake') return <Cake x={x} y={y} size={size} />
  return <Soap x={x} y={y} size={size} />
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const names = [w.pizza, w.bread, w.cake]
  const three = time < at('any')
  const any = time >= at('any') && time < at('plan')
  const drawing = time >= at('plan') && time < at('name')
  const named = time >= at('name') && time < at('array')
  const array = time >= at('array') && time < at('limit')
  const limit = time >= at('limit') && time < at('size')
  const size = time >= at('size') && time < at('recap')
  const recap = time >= at('recap')

  const lids = (i: number) => ramp(time, at('again') + 0.8 + i * 1.3, 0.8)
  const dropped = [0, 1, 2, 3].map((i) => ramp(time, at('any') + 0.2 + i * 0.7, 0.6))
  const reveal = ramp(time, at('any') + 4, 0.7)
  const label = time >= at('fill') + 1 ? w.pizza : undefined
  const boxed = ramp(time, at('fill') + 1.4, 0.4)
  const pizzaIn = ramp(time, at('fill') + 2.2, 0.7)
  const soap = time - at('fill') - 3.4
  const soapX = mix(300, 100, clamp(soap / 0.6)) + (soap > 0.6 ? clamp((soap - 0.6) / 0.5) * 150 : 0)

  return (
    <>
      <PlainWall tint={three || any ? '#f6dfd0' : '#dfe9fb'} />
      <rect x={36} y={0} width={10} height={346} fill={color.wood} opacity={0.5} />
      <rect x={914} y={0} width={10} height={346} fill={color.wood} opacity={0.5} />

      {three && (
        <g>
          <Person x={812} y={362} look={WAITER} time={time} mood={time >= at('again') + 2 ? -0.4 : 0.7} facing={-1} arms={time >= at('again') ? 'point' : 'down'} />
          <Bench x={100} width={626} />
          {KINDS.map((kind, i) => {
            const born = ramp(time, at('open') + 0.3 + i * 0.9, 0.5)
            const go = ramp(time, at('open') + 1.2 + i * 0.9, 0.7)
            const lid = time >= at('again') ? lids(i) : 0
            return (
              <LabelBox key={kind} x={X[i]!} y={TOP} label={names[i]} tone={TONES[i]} opacity={born} lid={lid} lidTone={NEW_LID}>
                {lid < 0.3 && go > 0 && <g transform={`translate(0 ${-52 - (1 - go) * 90})`} opacity={go}><Item kind={kind} x={0} y={0} /></g>}
              </LabelBox>
            )
          })}
        </g>
      )}

      {any && (
        <g>
          <Person x={862} y={362} look={4} time={time} mood={reveal > 0.5 ? -0.9 : 0.4} facing={-1} arms={reveal > 0.2 ? 'point' : 'down'} />
          <Bench x={150} width={600} />
          <LabelBox x={420} y={TOP} width={210} height={100} label={w.any} tone="#c9b89a">
            {(['pizza', 'bread', 'soap', 'cake'] as const).map((kind, i) => dropped[i]! > 0 && dropped[i]! < 1 && (
              <g key={kind} transform={`translate(${[-50, 0, 40, 60][i]} ${mix(-240, -60, dropped[i]!)})`}><Item kind={kind} x={0} y={0} /></g>
            ))}
          </LabelBox>
          {reveal > 0 && <Item kind="soap" x={mix(460, 690, reveal)} y={TOP - Math.sin(reveal * Math.PI) * 130 - 80 * (1 - reveal)} size={1.1} />}
          <Bubble x={862} y={174} shift={-20} text={w.soap} opacity={ramp(time, at('any') + 4.6, 0.4) * show('any', 'plan')} />
        </g>
      )}

      {drawing && (
        <g>
          <Person x={128} y={362} look={WAITER} time={time} mood={0.8} arms="point" />
          <Blueprint x={334} y={30} width={250} height={150} drawn={ramp(time, at('plan') + 0.6, 2)} label={label} />
          <Bench x={230} width={640} />
          <LabelBox x={560} y={TOP} label={boxed > 0.5 ? w.pizza : undefined} tone={boxed > 0.5 ? TONES[0] : '#c9d3dc'} opacity={ramp(time, at('plan') + 2.8, 0.7)} glow={pizzaIn >= 1 ? ramp(time, at('fill') + 2.8, 0.2) - ramp(time, at('fill') + 3.2, 0.3) : 0}>
            {boxed >= 1 && <g transform={`translate(0 ${mix(-170, -52, pizzaIn)})`} opacity={clamp(pizzaIn * 4)}><Item kind="pizza" x={0} y={0} /></g>}
          </LabelBox>
          {soap > -1 && <Item kind="soap" x={560 + soapX + 6} y={TOP - (soap > 0 && soap < 0.6 ? Math.sin((soap / 0.6) * Math.PI) * 40 : 0)} size={1} />}
          <Mark x={672} y={148} r={24} ok={false} opacity={ramp(time, at('fill') + 4, 0.3)} />
          <Mark x={560} y={122} r={24} ok opacity={ramp(time, at('fill') + 2.9, 0.3)} />
        </g>
      )}

      {(named || recap) && (
        <g>
          <Blueprint x={176} y={92} width={226} height={150} drawn={1} />
          <Bench x={330} width={560} />
          {KINDS.map((kind, i) => {
            const go = recap ? 1 : ramp(time, at('name') + 1.6 + i * 1.1, 0.8)
            return go > 0 && (
              <LabelBox key={kind} x={mix(176, 430 + i * 180, go)} y={mix(230, TOP, go)} label={go > 0.6 ? names[i] : undefined} tone={go > 0.6 ? TONES[i] : '#5b8bc9'} opacity={clamp(go * 3)}>
                {go >= 1 && <g transform="translate(0 -52)"><Item kind={kind} x={0} y={0} /></g>}
              </LabelBox>
            )
          })}
          <Plate x={600} y={56} size={35} text="Generics" />
        </g>
      )}

      {array && <Rack time={time} name={w.pizza} />}
      {limit && <Sorter time={time} w={w} />}
      {size && (
        <g>
          <Bench x={70} width={820} />
          <LabelBox x={210} y={TOP} width={120} height={70} label={w.cake} tone="#c9b89a">
            <g transform={`translate(0 ${-54 + Math.abs(Math.sin(time * 4)) * -8}) rotate(${Math.sin(time * 4) * 5})`}><Cake x={0} y={0} size={1.9} /></g>
          </LabelBox>
          <Mark x={312} y={206} r={23} ok={false} opacity={ramp(time, at('size') + 1)} />
          {[[456, 104, 0.75, 'bread'], [602, 130, 1, 'pizza'], [786, 180, 1.9, 'cake']].map(([x, width, scale, kind], i) => {
            const go = ramp(time, at('size') + 2.4 + i * 0.8, 0.6)
            return go > 0 && (
              <LabelBox key={i} x={Number(x)} y={TOP} width={Number(width)} height={60} label={names[[1, 0, 2][i]!]} tone={TONES[[1, 0, 2][i]!]} opacity={go}>
                <g transform="translate(0 -40)"><Item kind={kind as Kind} x={0} y={0} size={Number(scale)} /></g>
              </LabelBox>
            )
          })}
        </g>
      )}

      <Board>
        {three && (
          <g>
            <RowLabel x={36} y={464}>{w.work}</RowLabel>
            {names.map((name, i) => (
              <g key={i} opacity={ramp(time, at('open') + 0.3 + i * 0.9)}>
                <Node x={300 + i * 200} y={414} width={176} height={48} size={27} text={name} fill={TONES[i]} />
                <rect x={250 + i * 200} y={452} width={100} height={26} rx={6} fill={lids(i) > 0.5 ? NEW_LID : color.track} />
                <Mark x={300 + i * 200} y={465} r={18} ok opacity={lids(i)} />
              </g>
            ))}
            <text x={500} y={518} fontSize={27} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('again') + 0.6)}>{`${[0, 1, 2].filter((i) => lids(i) > 0.5).length} × ${w.times}`}</text>
            <Tally x={830} y={440} total={3} done={lids(0) + lids(1) + lids(2)} size={28} gap={7} fill={color.sauce} />
          </g>
        )}
        {any && (
          <g>
            <Node x={190} y={456} width={220} height={66} size={29} text={w.any} fill="#c9b89a" />
            <Arrow from={[312, 456]} to={[372, 456]} />
            <text x={400} y={420} fontSize={27} fontWeight={650} fill={color.ink}>{w.what}</text>
            {[0, 1, 2, 3].map((i) => <Node key={i} x={444 + i * 112} y={474} width={96} height={64} size={34} text={i === 2 && reveal > 0.5 ? '' : '?'} />)}
            {reveal > 0.5 && <><Soap x={668} y={496} size={0.95} /><Mark x={722} y={444} r={18} ok={false} /></>}
          </g>
        )}
        <g opacity={drawing ? 1 : 0}>
          <Node x={170} y={456} width={200} height={66} size={29} text={w.plan} fill="#2f5f9e" ink="#fff" />
          <text x={170} y={518} fontSize={fitSize(w.once, 24, 250)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={ramp(time, at('plan') + 2.4)}>{w.once}</text>
          <Arrow from={[284, 456]} to={[340, 456]} />
          <Node x={446} y={456} width={180} height={66} size={29} text={label ?? '?'} dashed={!label} fill={label ? TONES[0] : '#fff'} stroke={label ? 'none' : color.ink} />
          <g opacity={ramp(time, at('fill') + 2.4)}>
            <Pizza x={640} y={428} size={36} order={0} baked={0.9} />
            <Arrow from={[694, 428]} to={[744, 428]} />
            <Mark x={786} y={428} r={20} ok />
          </g>
          <g opacity={ramp(time, at('fill') + 3.8)}>
            <Soap x={640} y={512} size={0.8} />
            <Arrow from={[694, 496]} to={[744, 496]} />
            <Mark x={786} y={496} r={20} ok={false} />
          </g>
        </g>
        <g opacity={named || recap ? 1 : 0}>
          <Node x={200} y={448} width={240} height={66} size={29} text={`${w.plan}: ?`} fill="#2f5f9e" ink="#fff" />
          <text x={200} y={512} fontSize={fitSize(w.once, 25, 280)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.once}</text>
          {names.map((name, i) => (
            <g key={i} opacity={recap ? 1 : ramp(time, at('name') + 1.6 + i * 1.1)}>
              <Arrow from={[334, 448]} to={[472, 404 + i * 52]} />
              <Node x={606} y={404 + i * 52} width={240} height={44} size={27} text={name} fill={TONES[i]} />
              <g transform={`translate(790 ${404 + i * 52})`}><Item kind={KINDS[i]!} x={0} y={i ? 18 : 14} size={0.62} /></g>
            </g>
          ))}
        </g>
        {array && (
          <g>
            {[0, 1, 2, 3, 4].map((i) => {
              const go = ramp(time, at('array') + 0.6 + i * 0.6, 0.4)
              return (
                <g key={i}>
                  <rect x={256 + i * 106} y={418} width={98} height={72} rx={8} fill={color.track} stroke={color.counter} strokeWidth={3} />
                  {i < 4 && go > 0 && !(i === 3 && time >= at('array') + 5) && <Pizza x={305 + i * 106} y={454} size={36} order={0} baked={0.9} />}
                </g>
              )
            })}
            <Node x={128} y={454} width={196} height={62} size={27} text="Array" fill={color.counter} ink="#fff" />
            <Bread x={866} y={474} size={0.85} opacity={ramp(time, at('array') + 3.4)} />
            <Mark x={912} y={424} r={20} ok={false} opacity={ramp(time, at('array') + 4)} />
          </g>
        )}
        {limit && (
          <g>
            <Node x={180} y={418} width={270} height={54} size={29} text="2 < 3 < 5" fill={color.leaf} ink="#fff" opacity={ramp(time, at('limit') + 1.6)} />
            <Arrow from={[330, 418]} to={[392, 418]} opacity={ramp(time, at('limit') + 1.6)} />
            <Node x={574} y={418} width={330} height={54} size={27} text={w.compare} opacity={ramp(time, at('limit') + 1.6)} />
            <Mark x={786} y={418} r={22} ok opacity={ramp(time, at('limit') + 2)} />
            <g opacity={ramp(time, at('limit') + 3.4)}>
              <Node x={180} y={492} width={270} height={54} size={30} text="♪ < ♫ ?" fill="#fff" stroke={color.sauce} dashed />
              <Arrow from={[330, 492]} to={[392, 492]} />
              <Node x={574} y={492} width={330} height={54} size={27} text={w.not} />
              <Mark x={786} y={492} r={22} ok={false} />
            </g>
          </g>
        )}
        {size && (
          <g>
            {[1, 0, 2].map((kind, i) => {
              const width = [110, 200, 320][i]!
              const x = [250, 376, 592][i]!
              const go = ramp(time, at('size') + 2.4 + i * 0.8, 0.8)
              return go > 0 && (
                <g key={kind} opacity={go}>
                  <rect x={x} y={422} width={width * go} height={62} rx={8} fill={TONES[kind]} />
                  <text opacity={ramp(go, 0.8, 0.2)} x={x + width / 2} y={462} fontSize={fitSize(names[kind]!, 27, width - 14)} fontWeight={700} textAnchor="middle" fill={color.ink}>{names[kind]}</text>
                  <path d={`M${x} 498V510H${x + width}V498`} stroke={color.ink} strokeWidth={3.5} fill="none" />
                </g>
              )
            })}
            <text x={36} y={462} fontSize={fitSize(w.fits, 25, 196)} fontWeight={650} fill={color.ink}>{w.fits}</text>
          </g>
        )}
      </Board>
      <Cut time={time} at={[at('any'), at('plan'), at('name'), at('array'), at('limit'), at('size'), at('recap')]} />
    </>
  )
}

/** A long shelf with places. Only pizzas may go in, and only pizzas come out. */
function Rack({ time, name }: { time: number; name: string }) {
  const bread = time - at('array') - 3.2
  const near = clamp(bread / 0.8)
  const back = clamp((bread - 0.9) / 0.6)
  return (
    <g>
      <rect x={130} y={128} width={560} height={136} rx={8} fill={color.woodDark} />
      {[0, 1, 2, 3, 4].map((i) => {
        const go = ramp(time, at('array') + 0.6 + i * 0.6, 0.5)
        return (
          <g key={i}>
            <rect x={142 + i * 108} y={140} width={102} height={96} rx={4} fill="#5b3a1f" />
            {i < 4 && go > 0 && <Pizza x={193 + i * 108} y={mix(60, 212, i === 3 ? go - ramp(time, at('array') + 5, 0.8) * 0.9 : go)} size={42} order={0} baked={0.9} />}
          </g>
        )
      })}
      <rect x={130} y={236} width={560} height={14} rx={3} fill={color.wood} />
      <path d="M150 264V346M670 264V346" stroke={color.woodDark} strokeWidth={16} />
      <Plate x={410} y={300} size={30} text={`Array: ${name}`} fill={color.counter} />
      <Person x={852} y={362} look={WAITER} time={time} mood={back > 0 ? -0.2 : 0.8} facing={-1} arms="hold" />
      {bread > -1.2 && <Bread x={mix(852, 716, near) + back * 136} y={mix(312, 226, near) + back * 86} size={0.95} />}
      <Mark x={724} y={120} r={24} ok={false} opacity={ramp(time, at('array') + 4.2, 0.3)} />
      <Plate x={838} y={56} size={35} text="Generics" />
    </g>
  )
}

/** Three pizzas of different sizes change places until they are in order. */
function Sorter({ time, w }: { time: number; w: Words }) {
  const swap = ramp(time, at('limit') + 1.6, 1.2)
  const sizes = [5, 2, 3]
  const to = [2, 0, 1]
  return (
    <g>
      <Person x={118} y={362} look={WAITER} time={time} mood={0.8} arms="point" />
      <Bench x={220} width={650} />
      <rect x={262} y={226} width={566} height={30} rx={6} fill={TONES[0]} />
      <text x={545} y={249} fontSize={24} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.sort}</text>
      {sizes.map((n, i) => {
        const x = mix(350 + i * 195, 350 + to[i]! * 195, swap)
        const lift = Math.sin(swap * Math.PI) * [44, 0, 0][i]!
        const size = 24 + n * 9
        return (
          <g key={n}>
            <Pizza x={x} y={222 - size * 0.42 - lift} size={size} order={0} baked={0.9} />
            <circle cx={x} cy={140 - lift - n * 4} r={19} fill={color.ink} />
            <text x={x} y={148 - lift - n * 4} fontSize={24} fontWeight={750} textAnchor="middle" fill="#fff">{n}</text>
          </g>
        )
      })}
      <Plate x={545} y={56} size={35} text="Constraint" opacity={ramp(time, at('limit') + 3.4)} />
    </g>
  )
}
