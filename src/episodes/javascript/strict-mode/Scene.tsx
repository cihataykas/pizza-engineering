import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Cards, Compare, LEO, Leads, Sticky } from '../../../shop/ScriptParts'
import { Bell } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import { LetterBox, WallClock, WoodSign } from '../../../shop/StructureParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const RIGHT = 'Napoli'
const WRONG = 'Napoil'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time >= at('glass') && time < at('name') ? <Glass {...part} />
        : time >= at('name') && time < at('recap') ? <Files {...part} />
        : <Kitchen {...part} />}
      <Plate x={480} y={40} size={33} text="Strict mode" opacity={show('name', 'auto') + show('recap')} />
      <Board>
        {time < at('quiet') ? <Letters {...part} />
          : time < at('late') ? <Leads y={452} from={WRONG} to={w.silence} x={[270, 690]} width={[300, 420]} size={30} height={72} opacity={ramp(time, at('quiet') + 2)} />
          : time < at('rule') ? <Wrong {...part} />
          : time < at('bell') ? <Leads y={452} from={w.wrongName} to={w.rings} x={[270, 690]} width={[300, 420]} ok size={30} height={72} opacity={ramp(time, at('rule') + 2.4)} />
          : time < at('glass') ? <Letters {...part} />
          : time < at('name') ? <BeforeNow {...part} />
          : time < at('loud') ? <Leads y={452} from="use strict" to={w.rings} x={[270, 690]} width={[300, 420]} ok size={30} height={72} opacity={ramp(time, at('name') + 3)} />
          : time < at('auto') ? (
            <Compare head={[w.without, 'use strict']} headShown={ramp(time, at('loud') + 0.2)} rows={[
              { name: w.wrongName, cells: [w.newSign, w.error] }, { name: w.frozen, cells: [w.nothing, w.error] }, { name: w.alone, cells: [w.wholeShop, 'undefined'] },
            ]} shown={ramp(time, at('loud') + 0.6) + ramp(time, at('loud') + 1.8) + ramp(time, at('loud') + 3.8)} />
          ) : time < at('first') ? (
            <Cards items={[{ title: 'module', text: w.always, body: <Mark x={0} y={0} ok r={24} /> }, { title: 'class', text: w.always, body: <Mark x={0} y={0} ok r={24} /> }, { title: w.old, text: w.yourself, body: <Sticky x={0} y={-22} width={120} height={44} text="use strict" size={21} /> }]}
              shown={(i) => ramp(time, at('auto') + [1.6, 2.6, 4.6][i]!)} />
          ) : time < at('recap') ? (
            <g>
              <Leads y={418} from={`1. use strict`} to={w.works} x={[270, 690]} ok opacity={ramp(time, at('first') + 2)} />
              <Leads y={488} from={`1. ${w.other}`} to={w.noUse} x={[270, 690]} ok={false} opacity={ramp(time, at('first') + 4)} />
            </g>
          ) : (
            <Cards items={[{ title: w.loud, fill: '#dcefe4', body: <g transform="translate(0 30)"><Bell x={0} y={0} time={time} ring={Math.max(0, Math.sin(time * 2))} scale={0.9} /></g> }, { title: w.quiet, fill: '#fbe3de', body: <WallClock x={0} y={4} hour={9} r={36} /> }]} shown={(i) => ramp(time, at('recap') + 1 + i * 2)} />
          )}
      </Board>
      <Cut time={time} at={[at('rule'), at('glass'), at('name'), at('first'), at('recap')]} />
    </>
  )
}

/** The signs over the counter say how many of each pizza are left. */
function Sign({ x, name, count, bad = false, drop = 1 }: { x: number; name: string; count: number; bad?: boolean; drop?: number }) {
  return (
    <g transform={`translate(0 ${(1 - drop) * -90})`} opacity={drop}>
      <path d={`M${x - 52} 0V78M${x + 52} 0V78`} stroke={color.ink} strokeWidth={3} />
      <WoodSign x={x} y={98} text={name} width={148} height={46} size={29} tone={bad ? '#a4633f' : color.wood} ring={bad ? 1 : 0} />
      <Node x={x} y={148} width={72} height={48} size={33} text={String(count)} fill="#fffdf6" />
    </g>
  )
}

function Kitchen({ time, w }: Part) {
  const strict = time >= at('rule') && time < at('glass')
  const recap = time >= at('recap')
  const late = time >= at('late') && time < at('rule')
  const writes = time < at('late') || (time >= at('bell') && time < at('glass')) || recap
  const slipAt = time < at('late') ? 2.4 : recap ? at('recap') + 0.6 : at('bell') + 0.6
  const ring = (time >= at('bell') + 2.4 && time < at('glass') - 0.4) || (recap && time > at('recap') + 1.6 && time < at('recap') + 4) ? 1 : 0
  const wrongSign = strict || recap ? 0 : time < at('quiet') ? 0 : ease(clamp((time - at('quiet') - 1.6) / 0.8))
  return (
    <g>
      <PlainWall tint={late ? '#4d5f9c' : undefined} />
      <Sign x={350} name={RIGHT} count={6} />
      <Sign x={510} name="Funghi" count={3} />
      {wrongSign > 0 && <Sign x={670} name={WRONG} count={5} bad={late || time > at('quiet') + 4} drop={wrongSign} />}
      <Cook x={790} time={time} pose={late ? 'standing' : 'making'} mood={ring ? 0.4 : late ? -0.4 : 0.4} look={ring ? -1 : 0} />
      <Bench x={650} width={290} />
      {!late && <Pizza x={790} y={246} size={34} order={0} baked={0.1} />}
      {late && <g>{[0, 1, 2, 3, 4].map((i) => <Pizza key={i} x={682 + i * 57} y={247} size={24} order={0} baked={0.7} />)}<WallClock x={890} y={70} hour={9} r={34} /></g>}
      {(strict || recap) && <Bell x={882} y={256} time={time} ring={ring} scale={0.7} />}
      <Person x={late ? 96 : 150} y={362} look={LEO} time={time} mood={ring ? -0.2 : late ? -0.2 : 0.7} arms={writes ? 'hold' : 'down'} />
      {late && <Person x={240} y={362} look={OWNER} time={time} mood={-0.7} facing={-1} />}
      {writes && <Sticky x={150} y={256} width={132} height={86} size={28} text={`${WRONG}\n5`} opacity={ramp(time, slipAt)} />}
      <Bubble x={150} y={166} shift={-10} text={`${RIGHT}: ${w.left}`} size={26} opacity={ramp(time, 0.7) * (1 - ramp(time, at('quiet') - 0.4))} />
      <Bubble x={240} y={150} shift={-50} text={w.why} size={27} opacity={ramp(time, at('late') + 2) * (late ? 1 : 0)} />
      {strict && <Sticky x={430} y={190} width={170} height={96} size={27} text={w.rule} turn={-2} tone="#fff" opacity={ramp(time, at('rule') + 1)} />}
      <Bubble x={790} y={116} shift={-14} text={w.unknown} size={25} opacity={ring * ramp(time, (recap ? at('recap') : at('bell')) + 2.6)} />
    </g>
  )
}

/** The two names, letter by letter. */
function Letters({ time, w }: Part) {
  const strict = time >= at('bell')
  const start = strict ? at('bell') : 0
  return (
    <g>
      {[RIGHT, WRONG].map((name, row) => (
        <g key={name} opacity={ramp(time, start + 0.8 + row * 2)}>
          {[...name].map((letter, i) => {
            const bad = row === 1 && i > 3
            return <LetterBox key={i} x={330 + i * 62} y={418 + row * 68} size={54} letter={letter} tone={bad ? '#fbe3de' : '#fffdf6'} ink={bad ? color.sauce : color.ink} dashed={bad} />
          })}
          {strict && <g><Mark x={736} y={418 + row * 68} ok={!row} r={22} />{!row && <Word x={280} y={428} anchor="end" text={w.known} size={27} room={230} />}</g>}
        </g>
      ))}
    </g>
  )
}

function Wrong({ time, w }: Part) {
  const start = at('late')
  return (
    <g>
      {[[w.sign, 6], [w.fridge, 5]].map(([name, count], i) => (
        <g key={i} opacity={ramp(time, start + 0.6 + i)}>
          <Node x={240 + i * 480} y={424} width={330} height={56} size={30} text={`${name}`} />
          <Node x={240 + i * 480} y={490} width={120} height={56} size={38} text={String(count)} fill={i ? '#dcefe4' : '#fbe3de'} />
        </g>
      ))}
      <text x={480} y={474} fontSize={56} fontWeight={800} textAnchor="middle" fill={color.sauce} opacity={ramp(time, start + 2.4)}>≠</text>
    </g>
  )
}

/** The price behind glass: paint on the glass does not change it. */
function Glass({ time, w }: Part) {
  const start = at('glass')
  const second = time > start + 5.4
  const paint = second ? ramp(time, start + 5.6) : ramp(time, start + 1, 1.2) * (1 - ramp(time, start + 5, 0.4))
  const ring = second && time > start + 6.2 ? 1 : 0
  return (
    <g>
      <PlainWall />
      <g transform="translate(480 60)">
        <rect x={-166} y={-14} width={332} height={196} rx={8} fill={color.woodDark} />
        <rect x={-150} y={2} width={300} height={164} fill="#fffdf6" />
        <Word x={0} y={44} anchor="middle" text={w.price} size={29} room={270} fill={color.inkSoft} />
        <text x={-72 * ease(clamp(paint * 3))} y={128} fontSize={72} fontWeight={800} textAnchor="middle" fill={color.ink}>100</text>
        <rect x={-150} y={2} width={300} height={164} fill="#bfe3f0" opacity={0.4} /><path d="M-130 146L-20 12M-96 160L30 8" stroke="#fff" strokeWidth={9} opacity={0.7} />
        <g opacity={paint} transform="rotate(-6)"><path d="M-146 90L-12 116" stroke={color.sauce} strokeWidth={9} strokeLinecap="round" /><text x={66} y={138} fontSize={76} fontWeight={800} textAnchor="middle" fill={color.sauce}>120</text></g>
      </g>
      <Person x={250} y={362} look={LEO} time={time} mood={ring ? -0.2 : 0.6} arms="point" />
      <Bench x={700} width={220} /><Bell x={810} y={256} time={time} ring={ring} scale={1.1} />
    </g>
  )
}

function BeforeNow({ time, w }: Part) {
  const start = at('glass')
  return (
    <g>
      <Leads y={418} from={`${w.before}: 100`} to={w.silence} x={[270, 690]} width={[300, 420]} ok={false} opacity={ramp(time, start + 2.4)} />
      <Leads y={488} from={`${w.now}: 100`} to={w.rings} x={[270, 690]} width={[300, 420]} ok opacity={ramp(time, start + 6)} />
    </g>
  )
}

/** A file with grey lines. The first one may say “use strict”. */
function File({ x, y = 76, name, strict, first = true, width = 230, opacity = 1 }: { x: number; y?: number; name?: string; strict: number; first?: boolean; width?: number; opacity?: number }) {
  if (opacity <= 0) return null
  const lines = [0.7, 0.5, 0.84, 0.62, 0.4]
  const place = first ? 0 : 2
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-width / 2 + 5} y={6} width={width} height={256} rx={8} fill="#0d231e" opacity={0.2} />
      <path d={`M${-width / 2} 8Q${-width / 2} 0 ${-width / 2 + 8} 0H${width / 2 - 30}L${width / 2} 30V248Q${width / 2} 256 ${width / 2 - 8} 256H${-width / 2 + 8}Q${-width / 2} 256 ${-width / 2} 248Z`} fill="#fffdf6" />
      <path d={`M${width / 2 - 30} 0V30H${width / 2}Z`} fill="#c9d7d2" />
      {name && <Word x={-width / 2 + 18} y={34} text={name} size={25} room={width - 66} weight={750} fill={color.inkSoft} />}
      {lines.map((part, i) => {
        const row = i + (i >= place ? 1 : 0)
        return <rect key={i} x={-width / 2 + 18} y={60 + row * 32} width={(width - 40) * part} height={15} rx={6} fill="#c9d7d2" />
      })}
      <g opacity={strict}><rect x={-width / 2 + 10} y={51 + place * 32} width={width - 20} height={33} rx={6} fill={first ? color.cheese : '#e3e8e6'} /><text className="code" x={-width / 2 + 20} y={75 + place * 32} fontSize={23} fontWeight={700} fill={color.ink}>'use strict'</text></g>
    </g>
  )
}

function Files({ time, w }: Part) {
  const auto = time >= at('auto') && time < at('first')
  const first = time >= at('first')
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {!auto && !first && (
        <g>
          <File x={330} strict={ramp(time, at('name') + 1.6)} width={270} name="shop.js" />
          <Arrow from={[70, 142]} to={[176, 142]} stroke={color.sauce} width={7} opacity={ramp(time, at('name') + 2.4)} />
          <Bell x={690} y={262} time={time} ring={ramp(time, at('name') + 3) * (0.5 + 0.5 * Math.sin(time * 3))} scale={1.7} />
        </g>
      )}
      {auto && [['module', 1.6], ['class', 2.6], [w.old, 4.6]].map(([name, start], i) => (
        <g key={i} opacity={ramp(time, at('auto') + (start as number) - 1)}>
          <File x={190 + i * 290} y={60} name={name as string} strict={0} />
          {i < 2 && <Bell x={250 + i * 290} y={330} time={time} ring={0} scale={0.8} />}
        </g>
      ))}
      {first && [true, false].map((good, i) => (
        <g key={i} opacity={ramp(time, at('first') + 1 + i * 2.6)}>
          <File x={mix(290, 670, i)} y={50} width={270} name={w.old} strict={1} first={good} />
          <Mark x={mix(290, 670, i) + 136} y={64} ok={good} r={24} opacity={ramp(time, at('first') + 2 + i * 2.6)} />
        </g>
      ))}
    </g>
  )
}
