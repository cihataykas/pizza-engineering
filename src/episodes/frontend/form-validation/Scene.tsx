import { clamp, during, ease, follow, mix, ramp, type Keyframe, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, minutes } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Bench } from '../../../shop/Station'
import { PAVEMENT, Storefront } from '../../../shop/Storefront'
import { BehindGlass } from '../../../shop/Window'
import type { SceneProps } from '../../types'
import { isCount, script } from './script'

const { at } = script
const words = {
  en: { name: 'Name', pizza: 'Pizza', count: 'How many', hint: 'Write 1 to 10', many: 'How many?', window: 'Window', kitchen: 'Kitchen', lost: 'Lost', order: 'Order', someone: 'Someone else', early: 'typing', late: 'finished', helpful: 'helpful', safe: 'safe' },
  tr: { name: 'İsim', pizza: 'Pizza', count: 'Kaç tane', hint: '1 ile 10 arası', many: 'Kaç tane?', window: 'Vitrin', kitchen: 'Mutfak', lost: 'Kayıp', order: 'Sipariş ver', someone: 'Başka biri', early: 'yazıyor', late: 'bitirdi', helpful: 'yardım', safe: 'güvenlik' },
} satisfies Record<Lang, Record<string, string>>

/** The slip on its way: 0 is the window, 1 is the kitchen. */
const trips: Keyframe[] = [
  [at('trip') + 0.4, 0], [at('trip') + 2.8, 1], [at('trip') + 4.2, 1], [at('trip') + 6.6, 0],
  [at('again') + 1.8, 0], [at('again') + 3.4, 1], [at('again') + 4.4, 1], [at('again') + 6, 0],
  [at('fixed') + 2.2, 0], [at('fixed') + 4, 1],
]

function countAt(time: number) {
  if (time < at('again') + 0.8) return ''
  if (time < at('fixed') + 1) return '0'
  if (time >= at('kind') && time < at('kind') + 4) return time < at('kind') + 1.2 ? '' : '1'
  if (time >= at('kind') + 4 && time < at('server')) return '12'
  return '2'
}

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const checks = time >= at('check')
  const count = countAt(time)
  const way = follow(trips, time, ease)
  const ok = isCount(count)
  const cooking = time > at('fixed') + 4
  const polite = time >= at('kind') && time < at('server')
  // While the guest is still typing, the line gets no mark at all.
  const judged = checks ? (polite ? ramp(time, at('kind') + 5.2, 0.3) : ramp(time, at('check') + 4, 0.3)) : 0
  const noted = ok ? 0 : polite ? judged : show('note', 'name')
  const rejected = !checks && way > 0.98

  return (
    <>
      <Storefront>
        <BehindGlass>
          <Cook x={818} time={time} pose={cooking ? 'making' : 'standing'} mood={rejected ? -0.8 : cooking ? 1 : 0.2} look={-0.6} />
          <Bench x={734} width={200} />
        </BehindGlass>
        <Form w={w} count={count} checks={checks ? ramp(time, at('check') + 1.6) : 0} judged={judged} ok={ok} noted={noted} typing={time > at('open') + 1 && time < at('open') + 4 ? (time * 2) % 1 : 0} />
      </Storefront>
      {way > 0.02 && way < 0.98 && (
        <g transform={`translate(${mix(664, 748, way)} ${250 - Math.sin(way * Math.PI) * 40}) rotate(${way * 14 - 7})`}>
          <rect x={-19} y={-25} width={38} height={50} rx={3} fill="#fffdf6" stroke={color.ink} strokeWidth={2.5} />
          <path d="M-11-13H11M-11-2H11M-11 9H4" stroke={color.inkSoft} strokeWidth={3} />
        </g>
      )}
      <Person x={228} y={PAVEMENT} look={5} time={time} mood={ok && time > at('fixed') ? 1 : !checks && time > at('trip') + 6 ? -0.8 : 0.1} arms={way < 0.05 ? 'point' : 'down'} />
      <Bubble x={818} y={128} shift={0} text={w.many} opacity={rejected ? 1 : 0} />
      <Plate x={630} y={56} size={34} text="Form validation" opacity={show('name', 'kind') + show('recap')} />

      <Board>
        {time >= at('server') ? <TwoGates time={time} w={w} /> : polite ? <Polite time={time} w={w} /> : <Road time={time} w={w} unit={minutes[lang]} way={way} checks={checks} />}
      </Board>
      <Cut time={time} at={[at('check')]} />
    </>
  )
}

function Form({ w, count, checks, judged, ok, noted, typing }: {
  w: (typeof words)[Lang]; count: string; checks: number; judged: number; ok: boolean; noted: number; typing: number
}) {
  const rows = [[w.name, 'Ada'], [w.pizza, 'Funghi'], [w.count, count]] as const
  return (
    <g transform="translate(352 106)">
      <rect x={4} y={6} width={310} height={190} rx={8} fill="#0d231e" opacity={0.18} />
      <rect width={310} height={190} rx={8} fill="#fffdf6" />
      {rows.map(([label, value], i) => {
        const last = i === 2
        const y = 12 + i * 44
        const bad = last && noted > 0.3
        return (
          <g key={label}>
            <text x={14} y={y + 27} fontSize={22} fontWeight={650} fill={color.ink}>{label}</text>
            <rect x={134} y={y} width={120} height={37} rx={5} fill="#fff" stroke={bad ? color.sauce : color.muted} strokeWidth={bad ? 4 : 2} />
            <text x={146} y={y + 27} fontSize={24} fontWeight={600} fill={color.ink}>{value}</text>
            {last && typing > 0.5 && <path d={`M146 ${y + 8}V${y + 30}`} stroke={color.ink} strokeWidth={2.5} />}
            <Mark x={282} y={y + 18} r={14} ok={!last || ok} opacity={last ? judged : checks} />
          </g>
        )
      })}
      {noted > 0 ? (
        <g opacity={noted}>
          <path d="M150 140L160 150H140Z" fill={color.sauce} />
          <rect x={122} y={148} width={174} height={34} rx={5} fill={color.sauce} />
          <text x={209} y={172} fontSize={22} fontWeight={650} textAnchor="middle" fill="#fff">{w.hint}</text>
        </g>
      ) : (
        <g>
          <rect x={122} y={147} width={132} height={35} rx={6} fill={color.counter} />
          <text x={188} y={172} fontSize={22} fontWeight={650} textAnchor="middle" fill="#fff">{w.order}</text>
        </g>
      )}
    </g>
  )
}

/** The way to the kitchen, and the minutes lost on it. */
function Road({ time, w, unit, way, checks }: { time: number; w: (typeof words)[Lang]; unit: string; way: number; checks: boolean }) {
  const lost = checks ? 0 : time > at('again') + 6 ? 4 : time > at('trip') + 6.6 ? 2 : 0
  const gate = checks ? ramp(time, at('check') + 1) : 0
  const through = time > at('fixed') + 1.2
  const x = mix(210, 740, way)
  return (
    <g>
      <Node x={104} y={424} width={160} height={58} text={w.window} size={26} fill={color.counter} ink="#fff" />
      <path d="M200 424H760" stroke={color.track} strokeWidth={16} strokeLinecap="round" />
      <path d={`M200 424H${x}`} stroke={checks ? color.leaf : '#d9930d'} strokeWidth={16} strokeLinecap="round" />
      <Node x={852} y={424} width={160} height={58} text={w.kitchen} size={26} fill={color.ink} ink="#fff" />
      <g opacity={gate}>
        <path d={through ? 'M296 384V398M296 450V464' : 'M296 384V464'} stroke={color.ink} strokeWidth={9} strokeLinecap="round" />
        <Mark x={296} y={490} ok={through} opacity={time > at('note') ? 1 : 0} />
      </g>
      <g transform={`translate(${x} 424)`}>
        <rect x={-19} y={-26} width={38} height={52} rx={4} fill="#fffdf6" stroke={color.ink} strokeWidth={3} />
        <path d="M-10-13H10M-10-2H10M-10 9H3" stroke={color.inkSoft} strokeWidth={3} />
      </g>
      <g opacity={checks && gate < 1 ? 0 : 1}>
        <RowLabel y={508}>{w.lost}</RowLabel>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={130 + i * 38} y={484} width={30} height={30} rx={5} fill={i < lost ? color.sauce : color.track} opacity={checks ? 0 : 1} />
        ))}
        <text x={checks ? 130 : 296} y={508} fontSize={26} fontWeight={700} fill={lost ? color.sauce : color.ink}>{lost} {unit}</text>
      </g>
    </g>
  )
}

/** Typing "12": no mark after the first digit, a note after the line is done. */
function Polite({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const t = time - at('kind')
  const steps = [['1', w.early, 1.2], ['12', w.early, 4], ['12', w.late, 5.2]] as const
  return (
    <g>
      {steps.map(([value, label, start], i) => {
        const p = ramp(t, start, 0.4)
        const x = 170 + i * 300
        return (
          <g key={start} opacity={p}>
            {i > 0 && <Arrow from={[x - 188, 432]} to={[x - 108, 432]} stroke={color.muted} />}
            <rect x={x - 90} y={402} width={180} height={60} rx={7} fill="#fff" stroke={i === 2 ? color.sauce : color.muted} strokeWidth={i === 2 ? 5 : 3} />
            <text x={x - 70} y={443} fontSize={32} fontWeight={650} fill={color.ink}>{value}{i < 2 ? '|' : ''}</text>
            {i === 2 && <Mark x={x + 58} y={432} ok={false} />}
            <text x={x} y={502} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{label}</text>
          </g>
        )
      })}
    </g>
  )
}

/** Two ways into the kitchen. Only one of them passes the window. */
function TwoGates({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const sneaks = clamp((time - at('server') - 1.6) / 2.6)
  const good = clamp((time - at('both') - 0.4) / 4)
  const recap = time >= at('recap')
  const gate = (x: number, top: number, bottom: number) => <path d={`M${x} ${top}V${bottom}`} stroke={color.ink} strokeWidth={9} strokeLinecap="round" />
  const slip = (x: number, y: number, bad: boolean) => (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-26} y={-19} width={52} height={38} rx={4} fill="#fffdf6" stroke={bad ? color.sauce : color.leaf} strokeWidth={3} />
      <text y={8} fontSize={23} fontWeight={700} textAnchor="middle" fill={color.ink}>{bad ? '-5' : '2'}</text>
    </g>
  )
  const label = (x: number, text: string) => <text x={x} y={398} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('both') + 0.6)}>{text}</text>
  return (
    <g>
      <Node x={110} y={434} width={164} height={50} text={w.window} size={25} fill={color.counter} ink="#fff" />
      <Node x={110} y={500} width={196} height={46} text={w.someone} size={24} fill="#fff" stroke={color.sauce} dashed />
      <path d="M204 434H740M220 500H620L690 460" stroke={color.track} strokeWidth={12} fill="none" />
      <Node x={858} y={446} width={160} height={74} text={w.kitchen} size={26} fill={color.ink} ink="#fff" />
      {gate(330, 410, 458)}
      {gate(716, 410, 490)}
      {label(330, w.helpful)}
      {label(716, w.safe)}
      {time < at('both') ? slip(mix(240, 664, sneaks), mix(500, 478, clamp((sneaks - 0.85) / 0.15)), true) : (!recap && slip(mix(230, 740, good), 434, false))}
      <Mark x={716} y={514} ok={false} opacity={ramp(sneaks, 0.98, 0.02) * (time < at('both') ? 1 : 0)} />
      <Mark x={330} y={474} ok opacity={ramp(good, 0.2, 0.05)} />
      <Mark x={716} y={514} ok opacity={ramp(good, 0.95, 0.04)} />
    </g>
  )
}
