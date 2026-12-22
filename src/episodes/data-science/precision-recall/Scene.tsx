import { fill, type Lang, percent } from '../../../engine/language'
import { clamp, during, ease, follow, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y, Smoke } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Plate } from '../../../shop/Labels'
import { textWidth } from '../../../shop/measure'
import { Bin, Chalkboard, EarMuffs, Letter, OvenCamera, SmokeAlarm, Toaster, TinyPizza } from '../../../shop/Machine'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import { Bell, Monitor } from '../../../shop/Shelf'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { type Baked, judge, LEVELS, pizzas } from './alarm'
import { script } from './script'
import { words } from './words'

const { at } = script
interface Part { time: number; w: (typeof words)[Lang]; lang: Lang }

const COOK = 470
const CHALK = { x: 26, y: 26, width: 346, height: 158 }

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang], lang }
  return (
    <>
      {time >= at('cost') && time < at('spam') ? <FireAlarm {...part} />
        : time >= at('spam') && time < at('recap') ? <Mail {...part} />
        : <Kitchen {...part} />}
      <Board>
        {time < at('recall') ? <Day {...part} />
          : time < at('precision') ? <Share {...part} of="recall" />
          : time < at('level') ? <Share {...part} of="precision" />
          : time < at('cost') ? <Level {...part} />
          : time < at('recap') ? <Mistakes {...part} />
          : <Result {...part} />}
      </Board>
      <Cut time={time} at={[at('first'), at('second'), at('never'), at('recall'), at('level'), at('cost'), at('spam'), at('recap')]} />
    </>
  )
}

/** The pizzas we see in the oven, one after the other. The hundred of the day are on the board. */
interface Bake { start: number; seconds: number; burns: boolean; rings: boolean }
const bakes: Bake[] = [
  { start: at('open'), seconds: 6.5, burns: true, rings: true },
  ...[0, 1, 2, 3].map((i) => ({ start: at('hundred') + i * 1.5, seconds: 1.5, burns: false, rings: false })),
  { start: at('first'), seconds: 3.5, burns: true, rings: true },
  { start: at('first') + 3.5, seconds: 3.5, burns: true, rings: true },
  { start: at('ignore'), seconds: 2.6, burns: false, rings: true },
  { start: at('ignore') + 2.6, seconds: 4.4, burns: false, rings: true },
  { start: at('second'), seconds: 3.6, burns: true, rings: true },
  { start: at('second') + 3.6, seconds: 3.9, burns: true, rings: false },
  { start: at('never'), seconds: 7.5, burns: true, rings: false },
]

function Kitchen({ time, w, lang }: Part) {
  const named = time >= at('recall')
  const bake = named
    ? { start: at('recall') + Math.floor((time - at('recall')) / 3) * 3, seconds: 3, burns: false, rings: false }
    : bakes.findLast((b) => b.start <= time) ?? bakes[0]!
  const t = clamp((time - bake.start) / bake.seconds)
  const baked = bake.burns ? follow([[0, 0.2], [0.35, 1], [0.6, 2]], t) : clamp(t * 1.2 + 0.1)
  const alarmed = bake.rings && t > 0.45 && t < 0.92
  const smoke = bake.burns ? ramp(t, 0.42, 0.2) : 0
  const ignoring = time >= at('ignore') && time < at('second')
  const asleep = time >= at('never') && !named
  const muffs = ignoring ? ramp(time, at('ignore') + 4, 0.5) : 0
  const unheard = bake.burns && !bake.rings && t > 0.6
  const mood = ignoring ? (muffs > 0.5 ? 0.3 : -0.7) : unheard ? -0.9 : alarmed && time < at('first') ? -0.2 : 0.9
  const show = (from: string, to?: string) => during(script, time, from, to)

  return (
    <g>
      <Room
        time={time}
        smoke={smoke}
        back={
          <g>
            <Cook x={COOK} time={time} pose={alarmed && !ignoring ? 'reaching' : bake.burns || ignoring ? 'standing' : 'making'} look={named ? -0.8 : alarmed || unheard ? 1 : 0.3} mood={mood} />
            <EarMuffs x={COOK} y={168 + Math.sin(time * 2)} opacity={muffs} />
          </g>
        }
        baking={<Pizza x={mix(752, 818, ramp(t, 0, 0.12))} y={252} size={30} order={0} baked={baked} />}
        front={
          <g>
            {!bake.burns && !ignoring && <Pizza x={COOK} y={COUNTER_Y - 12} size={34} order={1} made={t} />}
            <Pizza x={352} y={COUNTER_Y - 12} size={32} order={2} baked={1} steam={time} />
            <Bell x={634} y={COUNTER_Y - 6} time={time} scale={0.8} ring={alarmed ? 1 : 0} />
            <OvenCamera x={672} y={96} turn={50} time={time} seeing={asleep ? 0 : 1} reach={118} />
            {named ? (
              <g>
                <Questions time={time} w={w} lang={lang} />
                <Person x={84} y={364} look={4} time={time} mood={0.8} scale={0.8} />
                <Person x={176} y={366} look={5} time={time} mood={0.8} scale={0.8} facing={-1} />
              </g>
            ) : (
              <g>
                <Person x={84} y={364} look={0} time={time} mood={mood * 0.8} />
                <Person x={182} y={366} look={1} time={time} mood={mood * 0.8} />
              </g>
            )}
          </g>
        }
      />
      <Bubble x={COOK} y={88} shift={-20} text={w.caught} opacity={time >= at('first') && time < at('ignore') && alarmed ? ramp(t, 0.5, 0.1) : 0} />
      <Bubble x={COOK} y={88} shift={-20} text={w.again} opacity={ignoring && alarmed && muffs === 0 ? ramp(t, 0.45, 0.1) : 0} />
      <Bubble x={COOK} y={88} shift={-20} text={w.silent} opacity={unheard ? ramp(t, 0.65, 0.1) * (1 - ramp(t, 0.94, 0.06)) : 0} />
      <Bubble x={634} y={72} shift={-26} text={w.zzz} opacity={asleep ? ramp(time, at('never') + 0.4) * (1 - ramp(t, 0.55, 0.08)) : 0} />
      {!named && time >= at('first') && time < at('never') && <Plate x={122} y={60} text={fill(w.alarm, { n: time < at('second') ? 1 : 2 })} opacity={show('first', 'second') + show('second', 'never')} />}
    </g>
  )
}

/** The two questions, and in the level cue the two numbers. */
function Questions({ time, w, lang }: Part) {
  const moving = time >= at('level') && time < at('recap')
  const level = Math.ceil(levelAt(time) - 0.01)
  const score = judge(level)
  const rows = [
    { name: 'Recall', ask: w.all, value: score.recall, on: time < at('precision') || time >= at('level') },
    { name: 'Precision', ask: w.real, value: score.precision, on: time >= at('precision') },
  ]
  return (
    <Chalkboard {...CHALK}>
      {rows.map((row, i) => (
        <g key={row.name} transform={`translate(18 ${i * 78})`} opacity={row.on ? 1 : 0.35}>
          <text y={36} fontSize={29} fontWeight={750} fill={color.cheese}>{row.name}</text>
          {moving ? (
            <g>
              <rect y={48} width={310} height={17} rx={5} fill="#fff" opacity={0.18} />
              <rect y={48} width={310 * row.value / 100} height={17} rx={5} fill={i ? '#8fc7ff' : '#ffb27a'} />
              <text x={310} y={36} fontSize={29} fontWeight={750} textAnchor="end" fill="#fff">{percent(Math.round(row.value), lang)}</text>
            </g>
          ) : <text y={64} fontSize={23} fontWeight={600} fill="#fff">{row.ask}</text>}
        </g>
      ))}
    </Chalkboard>
  )
}

const cell = (i: number) => [48 + (i % 20) * 29.6, 396 + Math.floor(i / 20) * 30] as const

/** All 100 pizzas of the day. A yellow square means: here the bell rang. */
function Day({ time, w }: Part) {
  const cue = (['never', 'second', 'ignore', 'first', 'hundred', 'open'] as const).find((id) => time >= at(id))!
  const start = at(cue)
  if (cue === 'open') return <Waiting time={time} w={w} />
  const level = cue === 'never' ? LEVELS.never : cue === 'second' ? LEVELS.second : LEVELS.first
  const sweep = cue === 'hundred' || cue === 'ignore' ? 100 : Math.floor(clamp((time - start - 0.6) / (cue === 'never' ? 2.4 : 3.4)) * 100)
  const shown = cue === 'hundred' ? Math.floor(clamp((time - start - 0.3) / 3) * 100) : 100
  const seen = judge(level, pizzas.slice(0, sweep))
  const all = judge(level)
  const late = ramp(time, start + 4.2)
  const pulse = 1 + Math.sin(time * 8) * 0.12
  const rows: [string, string | number, boolean | undefined][] = cue === 'hundred'
    ? [[w.pizzas, shown, undefined], [w.burnt, judge(level, pizzas.slice(0, shown)).burnt, undefined]]
    : cue === 'never'
      ? [[w.rings, 0, undefined], [w.right, fill(w.of, { a: all.right, b: 100 }), true], [w.found, fill(w.of, { a: 0, b: all.burnt }), false]]
      : [[w.rings, seen.rings, undefined], [w.found, fill(w.of, { a: seen.found, b: all.burnt }), undefined],
        ...(cue === 'ignore' ? [[w.nothing, all.forNothing, false] as [string, number, boolean]] : cue === 'second' && late > 0 ? [[w.missed, all.missed, false] as [string, number, boolean]] : [])]
  return (
    <g>
      {pizzas.slice(0, shown).map((pizza, i) => {
        const [x, y] = cell(i)
        const rang = cue !== 'hundred' && i < sweep && pizza.heat >= level
        const focus = cue === 'ignore' ? rang && !pizza.burnt : cue === 'second' ? !rang && pizza.burnt && late > 0.5 : cue === 'hundred' && pizza.burnt && time > start + 3.4
        return (
          <g key={i} opacity={cue === 'ignore' && !focus ? 0.35 : 1}>
            {rang && <rect x={x - 14} y={y - 14} width={28} height={28} rx={6} fill="#ffc21a" stroke={color.ink} strokeWidth={2.5} />}
            <TinyPizza x={x} y={y} r={(rang ? 9 : 10.5) * (focus ? pulse : 1)} burnt={pizza.burnt} />
            {focus && cue === 'second' && <circle cx={x} cy={y} r={14} fill="none" stroke={color.sauce} strokeWidth={3.5} />}
          </g>
        )
      })}
      {cue !== 'hundred' && cue !== 'ignore' && sweep < 100 && <rect x={cell(sweep)[0] - 15} y={cell(sweep)[1] - 15} width={30} height={30} rx={6} fill="none" stroke={color.ink} strokeWidth={4} />}
      {rows.map(([label, value, ok], i) => {
        const size = Math.min(1, (ok === undefined ? 270 : 232) / (textWidth(label, 27) + textWidth(String(value), 30) + 12))
        return (
        <g key={label} transform={`translate(0 ${408 + i * 50})`}>
          <text x={660} y={8} fontSize={26 * size} fontWeight={650} fill={color.ink}>{label}</text>
          <text x={ok === undefined ? 930 : 892} y={9} fontSize={30 * size} fontWeight={750} textAnchor="end" fill={ok === false ? color.sauce : color.ink}>{value}</text>
          {ok !== undefined && <Mark x={916} y={0} ok={ok} r={14} />}
        </g>
        )
      })}
    </g>
  )
}

/** Three little pictures: the pizza gets dark, the camera sees it, the bell rings. */
function Waiting({ time, w }: Part | Omit<Part, 'lang'>) {
  const t = time - at('open')
  const heat = follow([[0, 1], [2, 4], [4, 9.4]], clamp(t, 0, 4.4))
  const x = (h: number) => 60 + (h / 10) * 840
  const on = heat >= LEVELS.first
  return (
    <g>
      <rect x={60} y={436} width={840} height={30} rx={8} fill={color.track} />
      <rect x={60} y={436} width={x(heat) - 60} height={30} rx={8} fill={on ? color.sauce : '#d9930d'} />
      <TinyPizza x={x(heat)} y={451} r={26} burnt={on} />
      <path d={`M${x(LEVELS.first)} 418V478`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      <text x={x(LEVELS.first)} y={406} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.level}</text>
      <text x={60} y={512} fontSize={24} fontWeight={650} fill={color.inkSoft}>{w.fine}</text>
      <text x={900} y={512} fontSize={24} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.dark}</text>
    </g>
  )
}

/** The pizzas that count for one of the two numbers, for both alarms. */
function Share({ time, w, lang, of }: Part & { of: 'recall' | 'precision' }) {
  const start = at(of)
  return (
    <g>
      {([LEVELS.first, LEVELS.second] as const).map((level, row) => {
        const score = judge(level)
        const y = 418 + row * 72
        const items: Baked[] = pizzas.filter((p) => (of === 'recall' ? p.burnt : p.heat >= level))
          .sort((a, b) => Number(b.burnt) - Number(a.burnt) || b.heat - a.heat)
        const [pitch, r] = of === 'recall' ? [42, 14] : [26.5, 8.5]
        const from = start + (row ? 5 : 0.8)
        return (
          <g key={level} opacity={row ? mix(0.25, 1, ramp(time, from - 0.4)) : 1}>
            <RowLabel y={y + 9}>{fill(w.alarm, { n: row + 1 })}</RowLabel>
            {items.map((pizza, i) => {
              const x = 188 + i * pitch
              const good = of === 'recall' ? pizza.heat >= level : pizza.burnt
              const lit = ramp(time, from + (i / items.length) * 2.2, 0.25)
              return (
                <g key={i}>
                  {(of === 'precision' || (good && lit > 0)) && <rect x={x - r - 4} y={y - r - 4} width={r * 2 + 8} height={r * 2 + 8} rx={6} fill="#ffc21a" stroke={color.ink} strokeWidth={2.5} opacity={of === 'recall' ? lit : 1} />}
                  <TinyPizza x={x} y={y} r={r} burnt={pizza.burnt} />
                  {good && lit > 0 && <path d={`M${x - 5} ${y + r + 11}l4 4l8-8`} stroke={color.leaf} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={lit} />}
                </g>
              )
            })}
            <g opacity={ramp(time, from + 2.2)}>
              <text x={824} y={y + 9} fontSize={26} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{of === 'recall' ? `${score.found} / ${score.burnt}` : `${score.found} / ${score.rings}`}</text>
              <text x={936} y={y + 11} fontSize={34} fontWeight={750} textAnchor="end" fill={score[of] < 60 ? color.sauce : color.leaf}>{percent(score[of], lang)}</text>
            </g>
          </g>
        )
      })}
    </g>
  )
}

const levelAt = (time: number) => follow([
  [at('level') + 1.4, LEVELS.first], [at('level') + 4.2, LEVELS.second], [at('level') + 5.4, LEVELS.second], [at('level') + 7.8, LEVELS.first],
], time, ease)

/** Every pizza at the place where the camera sees it, from fine to burnt. */
function Level({ time, w }: Part) {
  const level = levelAt(time)
  const width = 90
  const left = (heat: number) => 30 + (heat - 1) * width
  const x = left(level)
  return (
    <g>
      <rect x={x} y={376} width={930 - x} height={130} fill="#ffc21a" opacity={0.3} />
      {Array.from({ length: 10 }, (_, i) => i + 1).map((heat) => (
        pizzas.filter((p) => p.heat === heat).sort((a, b) => Number(b.burnt) - Number(a.burnt)).map((pizza, i) => (
          <TinyPizza key={`${heat}-${i}`} x={left(heat) + 23 + (i % 3) * 22} y={494 - Math.floor(i / 3) * 21} r={9.6} burnt={pizza.burnt} />
        ))
      ))}
      <path d={`M${x} 376V508`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
      <text x={30} y={531} fontSize={22} fontWeight={650} fill={color.inkSoft}>{w.fine}</text>
      <text x={930} y={531} fontSize={22} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.dark}</text>
      <text x={Math.min(x + 12, 930 - textWidth(w.level, 23))} y={399} fontSize={23} fontWeight={750} fill={color.ink}>{w.level}</text>
    </g>
  )
}

function FireAlarm({ time, w }: Part) {
  const start = at('cost')
  const ring = ramp(time, start + 1.4, 0.3)
  return (
    <g>
      <PlainWall tint="#e8c9a0" />
      <SmokeAlarm x={480} y={24} time={time} ring={ring} />
      <Bench x={336} width={288} />
      <Toaster x={480} y={COUNTER_Y - 4} pop={ramp(time, start + 0.8, 0.3)} />
      <Smoke time={time} amount={ramp(time, start + 0.6)} x={480} y={186} />
      <Person x={176} y={364} look={3} time={time} mood={ring > 0.5 ? -0.2 : 0.6} arms={ring > 0.5 ? 'point' : 'down'} />
      <Person x={782} y={364} look={OWNER} time={time} mood={0.9} facing={-1} />
      <Bubble x={176} y={182} text={w.toast} opacity={ramp(time, start + 2)} />
      <Bubble x={782} y={148} text={w.safe} opacity={ramp(time, start + 3.8)} />
      <Plate x={782} y={46} size={30} text="Recall ↑" opacity={ramp(time, start + 5)} />
    </g>
  )
}

function Mail({ time, w }: Part) {
  const start = at('spam')
  const back = ramp(time, start + 3.6, 1)
  const flights = [{ from: start + 0.2, junk: true }, { from: start + 1.4, junk: false }, { from: start + 4.6, junk: true }]
  return (
    <g>
      <PlainWall tint="#c5d3e8" />
      <Bench x={40} width={400} />
      <Monitor x={240} y={COUNTER_Y - 6} width={330} height={176}>
        <rect width={330} height={40} fill={color.counter} />
        <text x={16} y={29} fontSize={23} fontWeight={700} fill="#fff">{w.inbox}</text>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(0 ${50 + i * 41})`} opacity={i === 0 ? back : 1}>
            <rect x={10} width={310} height={35} rx={5} fill={i === 0 ? '#fff0c4' : color.track} />
            <Letter x={36} y={17.5} size={0.42} />
            <path d={`M66 12H${210 - i * 24}M66 23H${270 - i * 30}`} stroke={color.muted} strokeWidth={5} strokeLinecap="round" />
          </g>
        ))}
      </Monitor>
      <Person x={562} y={364} look={6} time={time} mood={time > start + 2.4 && back < 0.6 ? -0.8 : 0.9} facing={time > start + 2 && back < 0.5 ? 1 : -1} arms={time > start + 2.2 && back < 0.4 ? 'point' : 'down'} />
      <Bubble x={562} y={184} text={w.phew} opacity={ramp(time, start + 4.6)} />
      <Bin x={800} y={362} text="Spam" width={150}>
        {flights.map(({ from, junk }) => {
          const t = clamp((time - from) / 1.4)
          if (t <= 0) return null
          // The real letter stops above the bin and goes back to the inbox.
          const go = junk ? ease(t) : Math.min(ease(t), 0.86) * (1 - back)
          if (!junk && back >= 1) return null
          const x = mix(-380, 0, go)
          const y = mix(-250, -76, go * go) - Math.sin(go * Math.PI) * 70
          return <Letter key={from} x={x} y={y} junk={junk} turn={go * (junk ? 200 : 20)} size={0.95} />
        })}
      </Bin>
      <Mark x={896} y={150} ok={false} r={22} opacity={ramp(time, start + 2.6, 0.3) * (1 - back)} />
      <Plate x={790} y={46} size={30} text="Precision ↑" opacity={ramp(time, start + 5)} />
    </g>
  )
}

/** What each kind of mistake costs. */
function Mistakes({ time, w }: Part) {
  const spam = time >= at('spam')
  const start = spam ? at('spam') : at('cost')
  const rows = spam
    ? [{ name: w.spamIn, size: 0.2, bad: false }, { name: w.spamLost, size: 1, bad: true }]
    : [{ name: w.fireNothing, size: 0.2, bad: false }, { name: w.fireMissed, size: 1, bad: true }]
  return (
    <g>
      {rows.map((row, i) => {
        const y = 420 + i * 68
        const grow = ramp(time, start + 0.8 + i * 1.6, 0.9)
        return (
          <g key={row.name}>
            <RowLabel y={y + 9}>{row.name}</RowLabel>
            <rect x={312} y={y - 24} width={612} height={48} rx={8} fill={color.track} />
            <rect x={312} y={y - 24} width={612 * row.size * grow} height={48} rx={8} fill={row.bad ? color.sauce : '#d9930d'} />
            <text x={row.bad ? 336 : 456} y={y + 9} fontSize={26} fontWeight={700} fill={row.bad ? '#fff' : color.ink} opacity={ramp(grow, 0.6, 0.4)}>{row.bad ? w.big : w.small}</text>
          </g>
        )
      })}
    </g>
  )
}

function Result({ time, w, lang }: Part) {
  return (
    <g>
      {['Precision', 'Recall'].map((name, i) => <text key={name} x={440 + i * 300} y={404} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>)}
      {([LEVELS.first, LEVELS.second] as const).map((level, row) => {
        const score = judge(level)
        const y = 442 + row * 56
        return (
          <g key={level}>
            <RowLabel y={y + 9}>{fill(w.alarm, { n: row + 1 })}</RowLabel>
            {[score.precision, score.recall].map((value, i) => (
              <g key={i}>
                <rect x={310 + i * 300} y={y - 22} width={260} height={44} rx={8} fill={color.track} />
                <rect x={310 + i * 300} y={y - 22} width={260 * value / 100 * ramp(time, at('recap') + 0.6 + i * 0.6 + row * 0.3, 0.9)} height={44} rx={8} fill={i ? '#ffb27a' : '#8fc7ff'} />
                <text x={440 + i * 300} y={y + 10} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{percent(value, lang)}</text>
              </g>
            ))}
          </g>
        )
      })}
    </g>
  )
}
