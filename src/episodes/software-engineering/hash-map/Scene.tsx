import { memo } from 'react'
import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person } from '../../../shop/People'
import { Coat, HookRail, Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { fullest, hang, hookFor, HOOKS, letters, numberOf, sumOf } from './hooks'
import { script } from './script'

const { at } = script
const words = {
  en: {
    mine: 'My coat,\nplease!', checked: 'Coats checked', which: 'Which\nhook?', hook: 'hook', last: 'last digit', back: 'I’m back!', taken: 'It’s\ntaken!', thanks: 'Thanks!', key: 'key', value: 'value', rule: 'hash function', coat: 'coat', profile: 'profile', user: 'User name',
    most: 'Most on one hook', hooks: 'hooks', order: 'Hook order', abc: 'A to Z', look: 'Look at 2 coats', name: 'name', never: 'no search', found: 'Found',
  },
  tr: {
    mine: 'Paltomu\nverir misin?', checked: 'Bakılan palto', which: 'Hangi\naskı?', hook: 'askı', last: 'son rakam', back: 'Ben geldim!', taken: 'Burası\ndolu!', thanks: 'Teşekkürler!', key: 'key', value: 'value', rule: 'hash function', coat: 'palto', profile: 'profil', user: 'Kullanıcı adı',
    most: 'Bir askıda en çok', hooks: 'askı', order: 'Askı sırası', abc: 'A’dan Z’ye', look: '2 paltoya bak', name: 'isim', never: 'arama yok', found: 'Bulundu',
  },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const TOTAL = 500
const TONE: Record<string, string> = { Ada: '#d8412f', Leo: '#4b6cb0', Efe: '#2b8a57', Mia: '#c47f06', Ben: '#8a5aa8', Can: '#2f8f94', Ali: '#a5639b', Sam: '#5d7378', Tom: '#8a5a3c', Zoe: '#cf5f8a' }
const LOOK: Record<string, number> = { Ada: 1, Leo: 0, Efe: 5 }
const EVERYONE = Object.keys(TONE)
const RAIL = { x: 296, y: 58, step: 68 }
const hookX = (hook: number) => RAIL.x + hook * RAIL.step
const COAT_Y = RAIL.y + 44

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const sums = time >= at('sum') && time < at('name')

  return (
    <>
      <PlainWall tint="#e2c99c" />
      {time < at('idea') ? <Crowded {...part} />
        : time >= at('computer') && time < at('grow') ? <Login {...part} />
        : <Rail {...part} />}
      {time >= at('name') && <Plate x={132} y={44} size={32} text="Hash map" opacity={show('name', 'computer') + show('recap')} />}

      <Board>
        {time < at('idea') ? <Checked {...part} />
          : time < at('sum') ? <Question {...part} />
          : sums ? <Sum {...part} />
          : time < at('grow') ? <Machine {...part} />
          : time < at('sorted') ? <Grow {...part} />
          : time < at('recap') ? <Sorted {...part} />
          : <Machine {...part} />}
      </Board>
      <Cut time={time} at={[at('idea'), at('digit'), at('find'), at('crash'), at('name'), at('computer'), at('grow'), at('recap')]} />
    </>
  )
}

const COLUMNS = 50
const small = (i: number) => [232 + (i % COLUMNS) * 14.3, 34 + Math.floor(i / COLUMNS) * 31] as const

/** Exactly 500 coats, close together. */
const Coats = memo(function Coats() {
  const tones = Object.values(TONE).slice(0, 7)
  const paths = tones.map(() => '')
  for (let i = 0; i < TOTAL; i++) {
    const [x, y] = small(i)
    paths[(i * 5 + Math.floor(i / 9)) % tones.length] += `M${x} ${y}l5 4l1.5 13l-3 0.5l-0.5-7v14h-6v-14l-0.5 7l-3-0.5l1.5-13Z`
  }
  return (
    <g>
      {Array.from({ length: TOTAL / COLUMNS }, (_, row) => <path key={row} d={`M222 ${33 + row * 31}H946`} stroke={color.woodDark} strokeWidth={4} />)}
      {paths.map((d, i) => <path key={i} d={d} fill={tones[i]} />)}
    </g>
  )
})

const checkedAt = (time: number) => Math.round(clamp((time - at('open') - 2.8) / 9) * TOTAL)

function Crowded({ time, w }: Part) {
  const checked = checkedAt(time)
  const [x, y] = small(Math.min(TOTAL - 1, checked))
  return (
    <g>
      <rect x={214} y={18} width={740} height={326} rx={8} fill="#fffaf0" />
      <Coats />
      {checked > 0 && (
        <g>
          <rect x={x - 11} y={y - 6} width={22} height={34} rx={5} fill="none" stroke={color.ink} strokeWidth={4} />
        </g>
      )}
      <Person x={104} y={364} look={LOOK.Ada!} time={time} mood={checked > 60 ? -0.7 : 0.5} />
      <Bubble x={104} y={176} shift={6} text={w.mine} opacity={during(script, time, 'open', 'idea')} />
    </g>
  )
}

function Checked({ time, w }: Part) {
  const checked = checkedAt(time)
  return (
    <g>
      <text x={40} y={424} fontSize={30} fontWeight={700} fill={color.ink}>{w.checked}</text>
      <text x={920} y={424} fontSize={32} fontWeight={750} textAnchor="end" fill={color.sauce}>{checked} / {TOTAL}</text>
      <rect x={40} y={448} width={880} height={44} rx={8} fill={color.track} />
      <rect x={40} y={448} width={(880 * checked) / TOTAL} height={44} rx={8} fill={color.sauce} />
    </g>
  )
}

/** Who stands at the rail, which coats hang there, and which one is on its way. */
interface Moment { guest: string; hung: string[]; from: number; moving?: { name: string; start: number; out?: boolean }; aim?: number }
function momentAt(time: number): Moment {
  if (time < at('sum')) return { guest: 'Ada', hung: [], from: at('idea') }
  if (time < at('digit')) return { guest: 'Ada', hung: [], from: 0, moving: { name: 'Ada', start: at('sum') + 6.4 }, aim: at('sum') + 5.6 }
  if (time < at('find')) return { guest: 'Leo', hung: ['Ada'], from: at('digit'), moving: { name: 'Leo', start: at('digit') + 6 }, aim: at('digit') + 5.4 }
  if (time < at('crash')) return { guest: 'Ada', hung: ['Leo'], from: at('find'), moving: { name: 'Ada', start: at('find') + 5.4, out: true }, aim: at('find') + 4.4 }
  if (time < at('share')) return { guest: 'Efe', hung: ['Leo', 'Ada'], from: at('crash'), aim: at('crash') + 4.4 }
  if (time < at('name')) return { guest: 'Efe', hung: ['Leo', 'Ada'], from: 0, moving: { name: 'Efe', start: at('share') + 1 }, aim: 0 }
  if (time < at('grow')) return { guest: 'Ada', hung: ['Leo', 'Ada', 'Efe', 'Mia', 'Ben'], from: 0, aim: at('name') + 1 }
  if (time < at('recap')) return { guest: 'Efe', hung: EVERYONE, from: 0 }
  return { guest: 'Ada', hung: ['Leo', 'Efe', 'Mia', 'Ben'], from: 0, moving: { name: 'Ada', start: at('recap') + 3.4, out: true }, aim: at('recap') + 2.2 }
}

const HANDS = [158, 208] as const

function Rail({ time, w }: Part) {
  const { guest, hung, from, moving, aim } = momentAt(time)
  const hook = hookFor(guest)
  const aimed = aim !== undefined && time >= aim
  const rail = hang(hung)
  const go = moving ? ramp(time, moving.start, 1) : 0
  const carried = moving && (moving.out ? 1 - go : go)
  // A second coat on the same hook hangs behind the first, a little lower, so that both tags can be read.
  const spot = (name: string, place: number) => [hookX(hookFor(name)) + place * 9, COAT_Y + place * 32] as const
  const tag = (place: number) => (place ? 104 : 62)
  const walk = from ? ramp(time, from, 0.9) : 1
  const bumped = time >= at('crash') && time < at('share')
  const bump = bumped ? ramp(time, at('crash') + 5, 0.9) : 0
  const mood = bumped && bump > 0.5 ? -0.8 : time < at('sum') ? -0.2 : 0.8
  const x = mix(-70, 84, walk)
  const carriedCoat = () => {
    if (!moving || carried === undefined) return null
    const place = rail[hookFor(moving.name)]!.length
    const [tx, ty] = spot(moving.name, moving.name === 'Efe' ? place : 0)
    const e = ease(carried)
    return <Coat x={mix(x + HANDS[0] - 84, tx, e)} y={mix(HANDS[1], ty, e)} tone={TONE[moving.name]!} text={moving.name} tag={tag(moving.name === 'Efe' ? place : 0)} />
  }
  const crash = bumped || (time >= at('share') && time < at('name'))
  return (
    <g>
      <HookRail {...RAIL} count={HOOKS} active={aimed ? hook : undefined} />
      {moving?.name === 'Efe' && carriedCoat()}
      {rail.flatMap((names) => names.map((name, place) => {
        const [cx, cy] = spot(name, place)
        return <Coat key={name} x={cx} y={cy} tone={TONE[name]!} text={name} tag={tag(place)} />
      }).reverse())}
      <Person x={x} y={364} look={LOOK[guest]!} time={time} mood={mood} walking={walk > 0 && walk < 1} arms={aimed ? 'point' : 'down'} />
      {moving?.name !== 'Efe' && carriedCoat()}
      {bumped && <Coat x={mix(x + HANDS[0] - 84, hookX(hook) - 78, bump)} y={mix(HANDS[1], 206, bump)} turn={bump > 0.9 ? Math.sin(time * 9) * 3 : 0} tone={TONE.Efe!} text="Efe" tag={tag(0)} />}
      {crash && <Mark x={hookX(hook) + 62} y={RAIL.y + 92} ok={!bumped} r={20} opacity={bumped ? ramp(time, at('crash') + 5.8) : ramp(time, at('share') + 2.2)} />}
      <Bubble x={84} y={178} shift={6} text={w.which} opacity={during(script, time, 'idea', 'sum')} />
      <Bubble x={84} y={178} shift={14} text={w.back} opacity={during(script, time, 'find', 'crash') * ramp(time, at('find') + 0.8) * (1 - ramp(time, at('find') + 6, 0.4))} />
      <Bubble x={84} y={178} shift={6} text={w.taken} opacity={Math.min(ramp(time, at('crash') + 5.6), during(script, time, 'crash', 'share'))} />
      <Bubble x={84} y={178} shift={14} text={w.thanks} opacity={Math.min(ramp(time, at('recap') + 4.4), during(script, time, 'recap'))} />
    </g>
  )
}

function Question({ time, w }: Part) {
  return (
    <g>
      <Node x={190} y={452} width={190} height={78} size={40} text="Ada" fill="#fff" stroke={color.ink} />
      <Arrow from={[300, 452]} to={[390, 452]} grow={ramp(time, at('idea') + 1)} width={6} />
      <Node x={480} y={452} width={150} height={78} size={44} text="?" fill={color.cheese} />
      <Arrow from={[570, 452]} to={[660, 452]} grow={ramp(time, at('idea') + 2)} width={6} />
      <Node x={790} y={452} width={230} height={78} size={32} text={`${w.hook} ?`} dashed stroke={color.muted} fill="#fff" />
    </g>
  )
}

/** Letters become numbers, numbers become a sum, and its last digit is the hook. */
function Sum({ time, w }: Part) {
  const cue = (['share', 'crash', 'find', 'digit', 'sum'] as const).find((id) => time >= at(id))!
  const name = cue === 'digit' ? 'Leo' : cue === 'crash' || cue === 'share' ? 'Efe' : 'Ada'
  const start = at(cue)
  const [first, step, total] = { sum: [1.8, 0.8, 4.6], digit: [0.4, 0.35, 1.6], find: [1, 0.4, 2.8], crash: [1.4, 0.7, 3.4], share: [-9, 0, -9] }[cue] as [number, number, number]
  const sum = String(sumOf(name))
  const cut = sum.length > 1
  const digit = ramp(time, start + total + (cue === 'digit' ? 2.4 : 0.8))
  if (cue === 'share') {
    return (
      <g>
        <Node x={150} y={452} width={190} height={74} size={30} text={`${w.hook} ${hookFor(name)}`} fill={color.sauce} ink="#fff" />
        <Arrow from={[258, 452]} to={[340, 452]} width={6} />
        {['Ada', 'Efe'].map((n, i) => (
          <g key={n}>
            <Node x={426 + i * 156} y={452} width={132} height={74} size={34} text={n} fill={TONE[n]} ink="#fff" />
            <Mark x={490 + i * 156} y={418} ok={i === 1} r={16} opacity={ramp(time, start + 3.4 + i * 0.9)} />
          </g>
        ))}
        <text x={920} y={462} fontSize={27} fontWeight={750} textAnchor="end" fill={color.ink} opacity={ramp(time, start + 3.4)}>{w.look}</text>
      </g>
    )
  }
  return (
    <g>
      {letters(name).map((letter, i) => {
        const x = 92 + i * 128
        const shown = ramp(time, start + first + i * step, 0.4)
        return (
          <g key={i}>
            <rect x={x - 46} y={390} width={92} height={62} rx={8} fill={TONE[name]} />
            <text x={x} y={435} fontSize={40} fontWeight={750} textAnchor="middle" fill="#fff">{letter}</text>
            <text x={x} y={502} fontSize={42} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={shown}>{numberOf(letter)}</text>
            {i < 2 && <text x={x + 64} y={499} fontSize={34} fontWeight={700} textAnchor="middle" fill={color.inkSoft} opacity={shown}>+</text>}
          </g>
        )
      })}
      <g opacity={ramp(time, start + total)}>
        <text x={440} y={500} fontSize={38} fontWeight={700} textAnchor="middle" fill={color.inkSoft}>=</text>
        <text x={516} y={504} fontSize={54} fontWeight={750} textAnchor="middle">
          {cut && <tspan fill={digit > 0.5 ? color.muted : color.ink}>{sum[0]}</tspan>}
          <tspan fill={digit > 0.5 ? color.sauce : color.ink}>{sum.at(-1)}</tspan>
        </text>
        {cut && <text x={516} y={436} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={digit}>{w.last}</text>}
      </g>
      <Arrow from={[580, 486]} to={[664, 486]} grow={digit} width={6} />
      <Node x={796} y={470} width={220} height={82} size={36} text={`${w.hook} ${hookFor(name)}`} fill={color.sauce} ink="#fff" opacity={digit} />
    </g>
  )
}

/** Key in, hash function, value out. */
function Machine({ time, w }: Part) {
  const computer = time >= at('computer') && time < at('grow')
  const recap = time >= at('recap')
  const start = computer ? at('computer') : recap ? at('recap') : at('name')
  const [a, b, c] = computer || recap ? [0.6, 1.6, 2.6] : [2, 4.8, 3.4]
  const name = computer ? 'Leo' : 'Ada'
  const labels = computer ? [w.user, w.rule, w.profile] : [w.key, w.rule, w.value]
  return (
    <g>
      <Node x={150} y={436} width={180} height={72} size={36} text={name} fill="#fff" stroke={color.ink} />
      <Arrow from={[250, 436]} to={[322, 436]} grow={ramp(time, start + 0.6)} width={6} />
      <Node x={440} y={436} width={220} height={72} size={32} text={`${sumOf(name) < HOOKS ? letters(name).map(numberOf).join(' + ') : sumOf(name)} → ${hookFor(name)}`} fill={color.cheese} />
      <Arrow from={[560, 436]} to={[632, 436]} grow={ramp(time, start + 1.2)} width={6} />
      <Node x={776} y={436} width={270} height={72} size={29} text={`${w.hook} ${hookFor(name)}: ${computer ? w.profile : w.coat}`} fill={TONE[name]} ink="#fff" />
      {labels.map((label, i) => (
        <text key={i} x={[150, 440, 776][i]} y={512} fontSize={29} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + [a, b, c][i]!)}>{label}</text>
      ))}
    </g>
  )
}

function Login({ time, w }: Part) {
  const typed = 'Leo'.slice(0, Math.floor(clamp((time - at('computer') - 0.8) / 1.2) * 3 + 0.01))
  const found = ramp(time, at('computer') + 4.4)
  return (
    <g>
      <rect x={236} y={300} width={488} height={68} fill="url(#front)" />
      <rect x={224} y={290} width={512} height={18} rx={5} fill="url(#marble)" />
      <Monitor x={480} y={292} width={420} height={206}>
        <text x={24} y={38} fontSize={23} fontWeight={650} fill={color.inkSoft}>{w.user}</text>
        <rect x={24} y={50} width={372} height={46} rx={7} fill="#fff" stroke={color.ink} strokeWidth={3} />
        <text x={40} y={82} fontSize={27} fontWeight={700} fill={color.ink}>{typed}{time % 1 < 0.5 && found === 0 ? '|' : ''}</text>
        <g opacity={found} transform={`translate(0 ${(1 - found) * 12})`}>
          <rect x={24} y={110} width={372} height={82} rx={9} fill={color.track} />
          <circle cx={70} cy={151} r={30} fill={TONE.Leo} />
          <circle cx={70} cy={143} r={11} fill="#c98d64" />
          <path d="M50 172Q52 156 70 156T90 172Z" fill="#fff" />
          <text x={118} y={161} fontSize={29} fontWeight={750} fill={color.ink}>Leo</text>
          <Mark x={362} y={151} ok r={17} />
        </g>
      </Monitor>
      <Person x={120} y={364} look={LOOK.Leo!} time={time} mood={0.5 + found * 0.5} facing={1} />
    </g>
  )
}

/** The same ten coats on ten hooks, then on twenty. */
function Grow({ time, w }: Part) {
  const more = ramp(time, at('grow') + 5, 1.2)
  const wide = more > 0.5
  const count = wide ? HOOKS * 2 : HOOKS
  const before = hang(EVERYONE, HOOKS)
  const after = hang(EVERYONE, HOOKS * 2)
  const [stepBefore, stepAfter] = [90, 46]
  const X = (hook: number, step: number) => 480 - ((step === stepBefore ? HOOKS : HOOKS * 2) * step) / 2 + step / 2 + hook * step
  return (
    <g>
      <RowLabel y={404}>{`${count} ${w.hooks}`}</RowLabel>
      <text x={932} y={404} fontSize={25} fontWeight={700} textAnchor="end" fill={wide ? color.leaf : color.sauce}>{w.most}: {fullest(wide ? after : before)}</text>
      {Array.from({ length: count }, (_, i) => {
        const x = X(i, wide ? stepAfter : stepBefore)
        const width = (wide ? stepAfter : stepBefore) - 5
        return (
          <g key={i} opacity={wide ? ramp(more, 0.5, 0.5) : 1 - ramp(more, 0, 0.5)}>
            <rect x={x - width / 2} y={416} width={width} height={92} rx={5} fill={color.track} />
            <text x={x} y={530} fontSize={20} fontWeight={700} textAnchor="middle" fill={color.ink}>{i}</text>
          </g>
        )
      })}
      {EVERYONE.map((name) => {
        const [h1, h2] = [hookFor(name, HOOKS), hookFor(name, HOOKS * 2)]
        const x = mix(X(h1, stepBefore), X(h2, stepAfter), more)
        const y = mix(492 - before[h1]!.indexOf(name) * 29, 492 - after[h2]!.indexOf(name) * 29, more) - Math.sin(more * Math.PI) * 14
        return (
          <g key={name} transform={`translate(${x} ${y})`}>
            <rect x={-20} y={-13} width={40} height={26} rx={5} fill={TONE[name]} />
            <text y={7} fontSize={20} fontWeight={700} textAnchor="middle" fill="#fff">{name}</text>
          </g>
        )
      })}
    </g>
  )
}

function Sorted({ time, w }: Part) {
  const inHooks = hang(EVERYONE).flat()
  const rows = [inHooks, [...EVERYONE].sort()]
  return (
    <g>
      {rows.map((names, r) => (
        <g key={r} opacity={r ? ramp(time, at('sorted') + 3.4) : 1}>
          <RowLabel y={424 + r * 70}>{r ? w.abc : w.order}</RowLabel>
          {names.map((name, i) => <Node key={name} x={216 + i * 70} y={415 + r * 70} width={62} height={44} size={24} text={name} fill={r ? '#dff1e7' : color.track} opacity={ramp(time, at('sorted') + 0.4 + i * 0.12 + r * 3, 0.3)} />)}
          <Mark x={904} y={415 + r * 70} ok={r === 1} r={18} opacity={ramp(time, at('sorted') + 2.2 + r * 2.4)} />
        </g>
      ))}
    </g>
  )
}
