import { during, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { old: 'old', fresh: 'new', salty: 'Too salty!', good: 'Yummy!', sauce: 'New sauce', sad: 'Unhappy', errors: 'Errors', code: 'Code', data: 'Data', oldV: 'old version', newV: 'new version', watch: 'watching' },
  tr: { old: 'eski', fresh: 'yeni', salty: 'Çok tuzlu!', good: 'Nefis!', sauce: 'Yeni sos', sad: 'Mutsuz', errors: 'Hata', code: 'Kod', data: 'Veri', oldV: 'eski sürüm', newV: 'yeni sürüm', watch: 'izliyoruz' },
} satisfies Record<Lang, Record<string, string>>

const TABLES = Array.from({ length: 10 }, (_, i) => ({ x: 412 + (i % 5) * 116, y: i < 5 ? 208 : 354 }))

/** How many tables eat the new sauce, in table order. */
export function onNew(time: number): number {
  if (time < at('one')) return Math.min(10, Math.max(0, Math.floor((time - at('open') - 1.4) / 0.32)))
  if (time < at('back') + 3.4) return time < at('one') + 3 ? 0 : 1
  // The counted errors send the new version back, and the last line starts over with one table.
  if (time >= at('data') + 1.4) return time < at('recap') ? 0 : 1
  const grow = time - at('grow')
  return grow < 1.6 ? 0 : grow < 3.6 ? 1 : grow < 5.6 ? 5 : 10
}

/** The sauce is too salty until the cook fixes it before the second try. */
export function unhappy(time: number): number {
  if (time < at('one')) return time < at('salty') + 0.4 ? 0 : 10
  return time > at('back') + 0.4 && time < at('back') + 3.4 ? 1 : 0
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const count = onNew(time)
  const sad = unhappy(time)
  const watching = show('watch', 'back')
  const compare = show('measure', 'recap')

  return (
    <>
      <PlainWall />
      <Cook x={158} time={time} pose={time < at('salty') || show('grow', 'name') > 0 ? 'making' : 'standing'} mood={sad ? -1 : 1} look={1} />
      <Bench x={30} width={256} />
      <Pot x={74} text={w.old} tone={color.sauce} active={count < 10} />
      <Pot x={242} text={w.fresh} tone="#d9930d" active={count > 0} />
      {TABLES.map((table, i) => {
        const fresh = i < count
        const upset = fresh && sad > 0
        return (
          <g key={i} transform={`translate(${table.x} ${table.y})`}>
            {i === 0 && watching > 0 && <rect x={-56} y={-116} width={112} height={122} rx={12} fill="#fff" stroke={color.ink} strokeWidth={4} strokeDasharray="9 6" opacity={watching * 0.75} />}
            <Person x={0} y={0} look={i % 7} time={time} scale={0.62} mood={upset ? -1 : 0.7} />
            <path d="M-46-34H46L50 0H-50Z" fill={fresh ? '#ffe3a1' : '#fffdf6'} />
            <path d="M-46-34H46L47-26H-47Z" fill={fresh ? '#d9930d' : color.sauce} />
            <text y={-7} fontSize={20} fontWeight={700} textAnchor="middle" fill={color.ink}>{fresh ? w.fresh : w.old}</text>
            <Pizza x={0} y={-41} size={26} order={fresh ? 2 : 0} baked={0.9} />
          </g>
        )
      })}
      <Bubble x={644} y={100} shift={0} text={w.salty} opacity={show('salty', 'one')} />
      <Bubble x={412} y={100} shift={20} text={w.salty} opacity={ramp(time, at('back') + 0.3) * (1 - ramp(time, at('back') + 3.2))} />
      <Bubble x={876} y={100} shift={-16} text={w.good} opacity={ramp(time, at('grow') + 5.8) * show('grow', 'name')} />
      <Plate x={412} y={74} size={22} text={w.watch} opacity={watching} />
      <Plate x={644} y={48} size={32} text="Canary & rollback" opacity={show('name', 'bird') + show('recap')} />
      <Canary time={time} opacity={show('bird', 'measure')} />

      <Board>
        {compare > 0 ? (
          time < at('data') ? (
            <g>
              <Errors y={398} label={w.oldV} errors={1} ok w={w} lang={lang} />
              <Errors y={466} label={w.newV} errors={Math.round(1 + ramp(time, at('measure') + 2, 4) * 11)} ok={time < at('measure') + 3.5} w={w} lang={lang} />
            </g>
          ) : (
            <g>
              <Back y={414} label={w.code} grow={ramp(time, at('data') + 0.8, 1)} ok w={w} />
              <Back y={484} label={w.data} grow={ramp(time, at('data') + 3, 1) * 0.5} ok={false} w={w} />
            </g>
          )
        ) : (
          <g>
            <RowLabel y={424}>{w.sauce}</RowLabel>
            <RowLabel y={494}>{w.sad}</RowLabel>
            {TABLES.map((_, i) => (
              <g key={i}>
                <Node x={230 + i * 54} y={416} width={46} height={46} text={i < count ? '✓' : ''} size={26} fill={i < count ? '#d9930d' : color.track} ink="#fff" />
                <circle cx={230 + i * 54} cy={486} r={20} fill={i < sad ? color.sauce : color.track} />
                {i < sad && <path d={`M${222 + i * 54} 494q8-9 16 0M${223 + i * 54} 479v3M${237 + i * 54} 479v3`} stroke="#fff" strokeWidth={3.5} strokeLinecap="round" fill="none" />}
              </g>
            ))}
            <text x={800} y={427} fontSize={34} fontWeight={750} fill={color.ink}>{percent(count * 10, lang)}</text>
            <text x={800} y={497} fontSize={34} fontWeight={750} fill={sad ? color.sauce : color.ink}>{sad}</text>
          </g>
        )}
      </Board>
      <Cut time={time} at={[at('one')]} />
    </>
  )
}

function Pot({ x, text, tone, active }: { x: number; text: string; tone: string; active: boolean }) {
  return (
    <g transform={`translate(${x} 255)`}>
      <ellipse cy={-46} rx={33} ry={9} fill={tone} />
      <path d="M-34-46Q0-32 34-46V-6Q34 0 28 0H-28Q-34 0-34-6Z" fill={active ? '#5d7076' : '#94a4a7'} />
      <ellipse cy={-46} rx={34} ry={9} fill="none" stroke="#c3d0d3" strokeWidth={3} />
      <text y={-11} fontSize={20} fontWeight={700} textAnchor="middle" fill="#fff">{text}</text>
    </g>
  )
}

function Canary({ time, opacity }: { time: number; opacity: number }) {
  if (opacity <= 0) return null
  const hop = Math.max(0, Math.sin(time * 5)) * 5
  return (
    <g transform="translate(644 58)" opacity={opacity}>
      <rect x={-92} y={-48} width={184} height={96} rx={12} fill={color.ink} />
      <path d="M-62 34H62" stroke={color.wood} strokeWidth={7} strokeLinecap="round" />
      <g transform={`translate(0 ${-hop})`}>
        <path d="M-10 26V34M4 26V34" stroke="#e08a2c" strokeWidth={3} />
        <path d="M-52 12L-20-2L-24 18Z" fill="#e0a800" />
        <ellipse cx={-4} cy={8} rx={27} ry={20} fill="#ffd23f" />
        <circle cx={18} cy={-16} r={15} fill="#ffd23f" />
        <path d="M-18 4Q-4-4 8 8Q-4 20-18 4Z" fill="#e0a800" />
        <path d="M31-19L44-14L31-9Z" fill="#e8703a" />
        <circle cx={22} cy={-19} r={2.8} fill={color.ink} />
      </g>
    </g>
  )
}

const percent = (value: number, lang: Lang) => (lang === 'tr' ? `%${value}` : `${value}%`)

function Errors({ y, label, errors, ok, w, lang }: { y: number; label: string; errors: number; ok: boolean; w: (typeof words)[Lang]; lang: Lang }) {
  return (
    <g>
      <RowLabel y={y + 32}>{label}</RowLabel>
      <rect x={220} y={y} width={490} height={46} rx={7} fill={color.track} />
      <rect x={220} y={y} width={errors * 36} height={46} rx={7} fill={ok ? color.leaf : color.sauce} />
      <text x={730} y={y + 33} fontSize={26} fontWeight={700} fill={color.ink}>{w.errors}: {percent(errors, lang)}</text>
      <Mark x={918} y={y + 23} ok={ok} />
    </g>
  )
}

function Back({ y, label, grow, ok, w }: { y: number; label: string; grow: number; ok: boolean; w: (typeof words)[Lang] }) {
  return (
    <g>
      <RowLabel y={y + 9}>{label}</RowLabel>
      <Node x={240} y={y} width={180} height={50} text={w.newV} fill="#d9930d" ink="#fff" />
      <Arrow from={[346, y]} to={[560, y]} grow={grow} stroke={ok ? color.leaf : color.sauce} />
      <Node x={672} y={y} width={180} height={50} text={w.oldV} dashed={!ok} stroke={ok ? 'none' : color.muted} fill={ok ? color.leaf : '#fff'} ink={ok ? '#fff' : color.inkSoft} />
      <Mark x={804} y={y} ok={ok} opacity={grow > 0.45 ? 1 : 0} />
    </g>
  )
}
