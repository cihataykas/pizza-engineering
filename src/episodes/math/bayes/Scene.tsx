import { percent, type Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { ChanceGauge, MaskPizza, WallSheet } from '../../../shop/ChanceParts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Bin, Letter } from '../../../shop/Machine'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { AppBar, Phone } from '../../../shop/Phone'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)['en']
const BLUE = '#2f7fb0'

/** The old messages: 1,000 in all, 100 of them spam. The word "free" is in 60 and in 45. */
const COUNT = { all: 1000, spam: 100, freeSpam: 60, freeGood: 45 }
const GOOD = COUNT.all - COUNT.spam
const FREE = COUNT.freeSpam + COUNT.freeGood
/** What one clue makes of a chance. `spam` and `good` say how often the clue is there. */
interface Clue { spam: number; good: number }
const bayes = (before: number, { spam, good }: Clue) => (before * spam) / (before * spam + (1 - before) * good)
const START = COUNT.spam / COUNT.all
const FREE_CLUE: Clue = { spam: COUNT.freeSpam / COUNT.spam, good: COUNT.freeGood / GOOD }
const CLICK_CLUE: Clue = { spam: 0.5, good: 0.02 }
const HELLO_CLUE: Clue = { spam: 0.05, good: 0.3 }
/** The number after each clue, with the start in front. */
const chain = (start: number, clues: readonly Clue[]) => clues.reduce<number[]>((list, clue) => [...list, bayes(list.at(-1)!, clue)], [start])
const whole = (v: number, lang: Lang) => percent(v < 0.01 ? Math.round(v * 1000) / 10 : Math.round(v * 100), lang)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  return (
    <>
      {time < at('all') ? <Message time={time} w={w} />
        : time < at('name') ? <Dots time={time} w={w} />
        : time < at('write') ? <Theorem time={time} w={w} lang={lang} />
        : time < at('use1') ? <Dots time={time} w={w} />
        : time < at('use2') ? <Filter time={time} w={w} lang={lang} />
        : time < at('use3') ? <Bank time={time} w={w} lang={lang} />
        : time < at('start') ? <Watch time={time} w={w} />
        : time < at('recap') ? <Trick time={time} w={w} lang={lang} />
        : <Theorem time={time} w={w} lang={lang} />}
      <Board>
        {time < at('all') ? <Verdict time={time} w={w} />
          : time < at('free') ? <Hundreds time={time} w={w} />
          : time < at('ratio') ? <WithWord time={time} w={w} />
          : time < at('name') ? <Ratio time={time} w={w} lang={lang} />
          : time < at('write') ? <Steps start={at('name')} time={time} w={w} lang={lang} numbers={chain(START, [FREE_CLUE, CLICK_CLUE])} clues={[w.word, w.click]} delays={[1.2, 3.6]} />
          : time < at('use1') ? <Formula time={time} w={w} lang={lang} />
          : time < at('use2') ? <Steps start={at('use1')} time={time} w={w} lang={lang} numbers={INBOX} clues={[w.hello, w.word, w.click]} delays={INBOX_AT} />
          : time < at('use3') ? <Steps start={at('use2')} time={time} w={w} lang={lang} numbers={BANK} clues={[w.country, w.night, w.price]} delays={BANK_AT} />
          : time < at('start') ? <Alarms time={time} w={w} lang={lang} />
          : time < at('recap') ? <Starts time={time} w={w} lang={lang} />
          : <Steps start={at('recap')} time={time} w={w} lang={lang} numbers={chain(START, [FREE_CLUE, CLICK_CLUE])} clues={[w.word, w.click]} delays={[1.6, 3.4]} />}
      </Board>
      <Cut time={time} at={[at('all'), at('name'), at('write'), at('use1'), at('use2'), at('use3'), at('start'), at('recap')]} />
    </>
  )
}

/** A text of two lines in a phone message. */
function Lines({ x, y, text, size = 26, width }: { x: number; y: number; text: string; size?: number; width: number }) {
  return <>{text.split('\n').map((line, i) => <text key={i} x={x} y={y + i * size * 1.25} fontSize={fitSize(line, size, width)} fontWeight={700} fill={color.ink}>{line}</text>)}</>
}

/** The owner reads the message, and wants to throw it away. Then a guest writes the same word. */
function Message({ time, w }: { time: number; w: Words }) {
  const toBin = ease(clamp((time - at('sure') - 2.6) / 1.2))
  const guest = ramp(time, at('but') + 0.2)
  const back = guest > 0 ? 0 : toBin
  return (
    <g>
      <PlainWall tint="#d9e6f2" />
      <Phone x={70} y={34} width={260} height={290} fill="#eef4f2">
        <AppBar width={260} title={w.inbox} />
        <g opacity={ramp(time, at('open') + 0.4) * (1 - back * 0.7)}>
          <rect x={14} y={62} width={232} height={92} rx={12} fill="#ffe9ae" stroke="#c98a1a" strokeWidth={3} />
          <Lines x={28} y={98} text={w.message} width={204} />
        </g>
        <g opacity={guest}>
          <rect x={14} y={174} width={232} height={92} rx={12} fill="#fffefa" stroke={color.leaf} strokeWidth={3} />
          <Lines x={28} y={210} text={w.lemonade} width={204} />
        </g>
      </Phone>
      <Person x={500} y={362} look={OWNER} time={time} mood={guest > 0.5 ? -0.2 : time > at('sure') + 1 ? -0.6 : 0.6} facing={time > at('sure') && guest < 0.5 ? 1 : -1} arms={time > at('sure') + 1 && guest < 0.5 ? 'point' : 'down'} />
      <Bubble x={500} y={130} text={w.spamAsk} size={27} opacity={ramp(time, at('open') + 3) * (1 - ramp(time, at('sure') + 0.4))} />
      <g opacity={ramp(time, at('sure') + 0.3) * (1 - guest)}>
        <Bin x={760} y={356} text={w.spam} width={150}>
          {toBin > 0.98 && <g transform="translate(0 -104)"><Letter x={0} y={0} junk turn={-12} size={0.9} /></g>}
        </Bin>
        {toBin < 0.98 && <Letter x={mix(596, 760, toBin)} y={mix(170, 240, toBin) - Math.sin(toBin * Math.PI) * 90} junk turn={toBin * 160} size={1.1} />}
      </g>
      {guest > 0 && (
        <g opacity={guest}>
          <Person x={650} y={362} look={1} time={time} mood={0.8} facing={1} arms="hold" />
          <Bench x={740} width={190} />
          <g transform={`translate(836 ${COUNTER_Y - 4})`}>
            <path d="M-38-120H38L28 0H-28Z" fill="#fdf6d8" stroke="#7f9b98" strokeWidth={4} strokeLinejoin="round" />
            <path d="M-34-88H34L27-4H-27Z" fill="#f5d95a" />
            <circle cx={30} cy={-116} r={24} fill="#ffe98a" stroke="#e0b21e" strokeWidth={5} />
            <path d="M-12-20L10-158" stroke={color.sauce} strokeWidth={8} strokeLinecap="round" />
          </g>
        </g>
      )}
    </g>
  )
}

function Verdict({ time, w }: { time: number; w: Words }) {
  const good = time >= at('but')
  return (
    <g>
      <Node x={168} y={452} width={210} height={76} size={38} text={w.word} fill="#ffe9ae" stroke="#c98a1a" opacity={ramp(time, at('open') + 0.6)} />
      <Arrow from={[290, good ? 438 : 452]} to={[424, good ? 416 : 452]} opacity={ramp(time, at('sure') + 0.8)} stroke={color.sauce} width={7} />
      <Node x={556} y={good ? 414 : 452} width={230} height={66} size={36} text={w.spam} fill={time >= at('sure') + 0.8 ? color.sauce : color.track} ink={time >= at('sure') + 0.8 ? '#fff' : color.ink} opacity={ramp(time, at('open') + 2.4)} />
      {time < at('sure') + 0.8 && <text x={720} y={474} fontSize={64} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('open') + 2.8)}>?</text>}
      {good && (
        <g opacity={ramp(time, at('but') + 1)}>
          <Arrow from={[290, 466]} to={[424, 490]} stroke={color.leaf} width={7} />
          <Node x={556} y={492} width={230} height={66} size={36} text={w.good} fill={color.leaf} ink="#fff" />
          <text x={790} y={478} fontSize={78} fontWeight={750} textAnchor="middle" fill={color.ink}>?</text>
        </g>
      )}
    </g>
  )
}

const GRID = { x: 100, y: 36, step: 15.5, columns: 50, rows: 20, spam: 5 }
const place = (column: number, row: number) => [GRID.x + column * GRID.step + (column >= GRID.spam ? 14 : 0), GRID.y + row * GRID.step] as const
const isFree = (column: number, row: number) => (column < GRID.spam ? row < COUNT.freeSpam / GRID.spam : row < 1)
const cells = Array.from({ length: COUNT.all }, (_, i) => [i % GRID.columns, Math.floor(i / GRID.columns)] as const)
const dots = (free: boolean, spam: boolean) => cells.filter(([c, r]) => isFree(c, r) === free && c < GRID.spam === spam)
const dotPath = (list: typeof cells) => list.map(([c, r]) => `M${place(c, r)[0]} ${place(c, r)[1]}h0`).join('')
const PATHS = { spam: dotPath(dots(false, true)), good: dotPath(dots(false, false)), freeSpam: dotPath(dots(true, true)), freeGood: dotPath(dots(true, false)) }
/** Where the 105 messages with the word go: seven rows of fifteen, spam first. */
const GATHER = [...dots(true, true), ...dots(true, false)].map(([c, r], i) => ({ from: place(c, r), to: [214 + Math.floor(i / 7) * 38, 76 + (i % 7) * 38] as const, spam: i < COUNT.freeSpam }))

/** All old messages. Spam is square, good ones are round. */
function Dots({ time, w }: { time: number; w: Words }) {
  const marked = time < at('ratio') ? ramp(time, at('free') + 0.4) : 1
  const gone = during(script, time, 'ratio', 'write') * ramp(time, at('ratio') + 0.3)
  const move = ease(clamp((time - at('ratio') - 0.5) / 1.6))
  const inside = time < at('free') ? clamp((time - at('all') - 0.3) / 1.6) : 1
  const gathering = time >= at('ratio') && time < at('name')
  const writing = time >= at('write')
  return (
    <g>
      <PlainWall tint="#d9e6f2" />
      <WallSheet x={54} y={12} width={852} height={338} />
      <g opacity={(1 - marked * 0.75) * (1 - gone)}>
        <path d={PATHS.spam} stroke={color.sauce} strokeWidth={11} strokeLinecap="square" opacity={clamp(inside * 2)} />
        <path d={PATHS.good} stroke={color.leaf} strokeWidth={11} strokeLinecap="round" opacity={clamp(inside * 2 - 1)} />
      </g>
      {!gathering ? (
        <g>
          <path d={PATHS.freeSpam} stroke={color.sauce} strokeWidth={marked > 0.5 ? 13 : 11} strokeLinecap="square" opacity={clamp(inside * 2)} />
          <path d={PATHS.freeGood} stroke={color.leaf} strokeWidth={marked > 0.5 ? 14 : 11} strokeLinecap="round" opacity={clamp(inside * 2 - 1)} />
          {marked > 0 && (
            <g opacity={marked} fill="none" stroke={color.ink} strokeWidth={4}>
              <rect x={GRID.x - 10} y={GRID.y - 10} width={GRID.step * 4 + 20} height={GRID.step * 11 + 20} rx={6} />
              <rect x={place(5, 0)[0] - 10} y={GRID.y - 10} width={GRID.step * 44 + 20} height={20} rx={6} />
            </g>
          )}
          {marked > 0 && !writing && <Plate x={520} y={96} size={27} text={w.withFree} opacity={marked} />}
        </g>
      ) : GATHER.map(({ from, to, spam }, i) => {
        const [x, y] = [mix(from[0], to[0], move), mix(from[1], to[1], move)]
        const r = mix(6, 14, move)
        return spam ? <rect key={i} x={x - r} y={y - r} width={r * 2} height={r * 2} rx={2} fill={color.sauce} /> : <circle key={i} cx={x} cy={y} r={r} fill={color.leaf} />
      })}
    </g>
  )
}

function Hundreds({ time, w }: { time: number; w: Words }) {
  const width = 840
  const grow = ease(clamp((time - at('all') - 0.5) / 1.4))
  return (
    <g>
      <rect x={60} y={406} width={width} height={62} rx={6} fill={color.track} />
      <rect x={60} y={406} width={(width * COUNT.spam * grow) / COUNT.all} height={62} fill={color.sauce} />
      <rect x={60 + (width * COUNT.spam) / COUNT.all} y={406} width={((width * GOOD) / COUNT.all) * ramp(time, at('all') + 2.6, 0.8)} height={62} fill={color.leaf} />
      <text x={102} y={448} fontSize={34} fontWeight={750} textAnchor="middle" fill="#fff" opacity={grow}>{COUNT.spam}</text>
      <text x={522} y={448} fontSize={38} fontWeight={750} textAnchor="middle" fill="#fff" opacity={ramp(time, at('all') + 3.2)}>{GOOD}</text>
      <text x={60} y={512} fontSize={29} fontWeight={700} fill={color.sauce} opacity={grow}>■ {w.spam}</text>
      <text x={522} y={512} fontSize={29} fontWeight={700} textAnchor="middle" fill={color.leaf} opacity={ramp(time, at('all') + 3.2)}>● {w.good}</text>
    </g>
  )
}

function WithWord({ time, w }: { time: number; w: Words }) {
  const rows = [{ name: `■ ${w.spam}`, n: COUNT.freeSpam, of: COUNT.spam, tone: color.sauce, d: 1 }, { name: `● ${w.good}`, n: COUNT.freeGood, of: GOOD, tone: color.leaf, d: 3 }]
  return (
    <g>
      {rows.map(({ name, n, of, tone, d }, i) => {
        const grow = ease(clamp((time - at('free') - d) / 1))
        return (
          <g key={i}>
            <text x={36} y={428 + i * 74} fontSize={29} fontWeight={700} fill={tone}>{name}</text>
            <rect x={190} y={394 + i * 74} width={500} height={48} rx={5} fill={color.track} />
            <rect x={190} y={394 + i * 74} width={(500 * n * grow) / of} height={48} rx={5} fill={tone} />
            <text x={718} y={431 + i * 74} fontSize={38} fontWeight={750} fill={tone} direction="ltr" opacity={grow}>{n} / {of}</text>
          </g>
        )
      })}
    </g>
  )
}

function Ratio({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('ratio') + d, 0.5)
  const share = COUNT.freeSpam / FREE
  return (
    <g>
      <rect x={60} y={406} width={560 * share} height={66} fill={color.sauce} />
      <rect x={60 + 560 * share} y={406} width={560 * (1 - share)} height={66} fill={color.leaf} />
      <text x={60 + 280 * share} y={451} fontSize={36} fontWeight={750} textAnchor="middle" fill="#fff">■ {COUNT.freeSpam}</text>
      <text x={60 + 560 * share + 280 * (1 - share)} y={451} fontSize={36} fontWeight={750} textAnchor="middle" fill="#fff">● {COUNT.freeGood}</text>
      <text x={340} y={514} fontSize={29} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={show(1.6)}>{FREE} {w.messages}</text>
      <g opacity={show(3)}>
        <text x={786} y={466} fontSize={70} fontWeight={750} textAnchor="middle" fill={color.sauce}>{whole(share, lang)}</text>
        <text x={786} y={514} fontSize={28} fontWeight={700} textAnchor="middle" fill={color.sauce}>{w.spam}</text>
      </g>
    </g>
  )
}

/** The number moves along a list of numbers, one step for each clue. */
function moving(time: number, start: number, numbers: readonly number[], delays: readonly number[]) {
  return delays.reduce((value, d, i) => mix(value, numbers[i + 1]!, ease(clamp((time - start - d - 0.3) / 0.9))), numbers[0]!)
}

/** A big gauge. The clues lie next to it as cards. */
function Theorem({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const recap = time >= at('recap')
  const start = recap ? at('recap') : at('name')
  const delays = recap ? [1.6, 3.4] : [1.2, 3.6]
  const value = moving(time, start, chain(START, [FREE_CLUE, CLICK_CLUE]), delays)
  return (
    <g>
      <PlainWall tint={recap ? '#ffe3b0' : '#d9e6f2'} />
      <Plate x={480} y={34} size={33} text="Bayes’ theorem" opacity={ramp(time, start + 0.3)} />
      <Bench x={250} width={460} />
      <ChanceGauge x={480} y={176} r={78} value={value} lang={lang} name={w.spamAsk} />
      {[w.word, w.click].map((text, i) => {
        const seen = ease(clamp((time - start - delays[i]!) / 0.6))
        return (
          <g key={i} opacity={seen} transform={`translate(${(i ? 1 : -1) * (1 - seen) * 120} 0)`}>
            <rect x={(i ? 796 : 164) - 108} y={116} width={216} height={104} rx={12} fill="#ffe9ae" stroke="#c98a1a" strokeWidth={4} />
            <text x={i ? 796 : 164} y={150} fontSize={23} fontWeight={650} textAnchor="middle" fill="#8a5a00">{w.clue} {i + 1}</text>
            <text x={i ? 796 : 164} y={196} fontSize={fitSize(text, 34, 196)} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>
          </g>
        )
      })}
    </g>
  )
}

/** The numbers in a row, with the clue on each arrow. */
function Steps({ start, time, w, lang, numbers, clues, delays }: { start: number; time: number; w: Words; lang: Lang; numbers: readonly number[]; clues: readonly string[]; delays: readonly number[] }) {
  const step = clues.length === 2 ? 340 : 262
  const first = 480 - (step * clues.length) / 2
  return (
    <g>
      {numbers.map((value, i) => {
        const x = first + i * step
        const seen = i ? ramp(time, start + delays[i - 1]! + 0.9, 0.4) : ramp(time, start + 0.2)
        const up = i > 0 && value > numbers[i - 1]!
        return (
          <g key={i}>
            <Node x={x} y={446} width={132} height={76} size={40} text={whole(value, lang)} fill={value > 0.5 ? color.sauce : i && !up ? color.leaf : color.track} ink={value > 0.5 || (i && !up) ? '#fff' : color.ink} opacity={seen} />
            {i === 0 && <text x={x} y={518} fontSize={fitSize(w.knew, 24, 190)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.knew}</text>}
            {i > 0 && (
              <g opacity={ramp(time, start + delays[i - 1]!, 0.4)}>
                <Arrow from={[x - step + 74, 446]} to={[x - 74, 446]} width={6} stroke={up ? color.sauce : color.leaf} />
                <text x={x - step / 2} y={424} fontSize={fitSize(clues[i - 1]!, 25, step - 142)} fontWeight={700} textAnchor="middle" fill={color.ink}>{clues[i - 1]}</text>
                <text x={x} y={520} fontSize={30} fontWeight={750} textAnchor="middle" fill={up ? color.sauce : color.leaf}>{up ? '▲' : '▼'}</text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

function Formula({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('write') + d, 0.5)
  return (
    <g direction="ltr" fontWeight={750} textAnchor="middle">
      <g opacity={show(0.4)}>
        <text x={62} y={456} fontSize={50} fill={color.ink}>P(</text>
        <text x={156} y={454} fontSize={fitSize(w.spam, 38, 130)} fill={color.sauce}>{w.spam}</text>
        <text x={246} y={456} fontSize={56} fill={BLUE} opacity={show(3)}>|</text>
        <text x={338} y={454} fontSize={fitSize(w.word, 38, 146)} fill="#8a5a00">{w.word}</text>
        <text x={424} y={456} fontSize={50} fill={color.ink}>)</text>
      </g>
      <g opacity={show(3)}>
        <path d="M246 474V494" stroke={BLUE} strokeWidth={4} />
        <text x={246} y={520} fontSize={24} fill={BLUE}>{w.given}</text>
      </g>
      <text x={482} y={454} fontSize={44} fill={color.ink} opacity={show(1.4)}>=</text>
      <g opacity={show(1.4)}>
        <text x={624} y={428} fontSize={36} fill={color.sauce}>{COUNT.freeSpam}</text>
        <path d="M530 443H718" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
        <text x={624} y={486} fontSize={36} fill={color.ink}><tspan fill={color.sauce}>{COUNT.freeSpam}</tspan> + <tspan fill={color.leaf}>{COUNT.freeGood}</tspan></text>
      </g>
      <text x={764} y={454} fontSize={44} fill={color.ink} opacity={show(4.6)}>=</text>
      <text x={862} y={458} fontSize={50} fill={color.sauce} opacity={show(4.6)}>{whole(COUNT.freeSpam / FREE, lang)}</text>
    </g>
  )
}

const INBOX = chain(START, [HELLO_CLUE, FREE_CLUE, CLICK_CLUE])
const INBOX_AT = [1, 2.4, 3.8] as const

/** The message in the filter. A lens stops at each word. */
function Filter({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const start = at('use1')
  const value = moving(time, start, INBOX, INBOX_AT)
  const now = INBOX_AT.filter((d) => time >= start + d).length - 1
  return (
    <g>
      <PlainWall tint="#cfd6f2" />
      <Phone x={70} y={34} width={400} height={290} fill="#eef4f2">
        <AppBar width={400} title={w.inbox} />
        <rect x={20} y={62} width={360} height={210} rx={14} fill="#fffefa" stroke={color.muted} strokeWidth={3} />
        {[w.hello, w.word, w.click].map((text, i) => {
          const on = i === now
          const up = INBOX[i + 1]! > INBOX[i]!
          return (
            <g key={i}>
              <rect x={36} y={76 + i * 64} width={250} height={52} rx={9} fill={i > now ? color.track : up ? '#fbe3df' : '#d6ebe0'} stroke={on ? color.ink : 'none'} strokeWidth={4} />
              <text x={161} y={111 + i * 64} fontSize={fitSize(text, 29, 230)} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
              <text x={332} y={113 + i * 64} fontSize={34} fontWeight={750} textAnchor="middle" fill={up ? color.sauce : color.leaf} opacity={i <= now ? 1 : 0}>{up ? '▲' : '▼'}</text>
            </g>
          )
        })}
      </Phone>
      <Bench x={540} width={380} />
      <ChanceGauge x={730} y={176} r={116} value={value} lang={lang} name={w.spamAsk} />
    </g>
  )
}

/** A card is used by somebody else about once in a thousand times. These numbers are only an example. */
const BANK = chain(0.001, [{ spam: 0.4, good: 0.02 }, { spam: 0.5, good: 0.05 }, { spam: 0.6, good: 0.05 }])
const BANK_AT = [0.8, 2, 3.2] as const

function Bank({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const start = at('use2')
  const value = moving(time, start, BANK, BANK_AT)
  const seen = (i: number) => ramp(time, start + BANK_AT[i]!, 0.4)
  const ask = ramp(time, start + 4.6, 0.5)
  return (
    <g>
      <PlainWall tint="#e6dcf2" />
      <g transform="translate(166 100)">
        <rect x={-116} y={-66} width={240} height={146} rx={14} fill="#0d231e" opacity={0.2} />
        <rect x={-120} y={-72} width={240} height={146} rx={14} fill={BLUE} />
        <path d="M-120-40H120V-10H-120Z" fill="#1d4f72" />
        <rect x={-100} y={8} width={42} height={32} rx={5} fill="#f2b632" />
        <text className="code" x={102} y={56} fontSize={25} fontWeight={700} textAnchor="end" fill="#fff">•••• 0042</text>
      </g>
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={seen(i)} transform={`translate(${84 + i * 126} 262)`}>
          <rect x={-56} y={-56} width={112} height={112} rx={14} fill="#fffefa" stroke={color.ink} strokeWidth={4} />
          {i === 0 && <g><circle r={37} fill="#9fcfe8" stroke={color.ink} strokeWidth={3} /><path d="M-26-22Q-6-34 2-16T-10 6Q-26 4-32-8ZM8 4Q26-4 32 8Q24 28 8 32Q0 18 8 4Z" fill={color.leaf} /><path d="M0-52Q-18-52-18-34Q-18-20 0-2Q18-20 18-34Q18-52 0-52Z" fill={color.sauce} stroke="#fffefa" strokeWidth={3} /><circle cy={-34} r={6} fill="#fff" /></g>}
          {i === 1 && <g><rect x={-46} y={-46} width={92} height={92} rx={8} fill="#26305e" /><path d="M8-30A30 30 0 1 0 30 12A25 25 0 0 1 8-30Z" fill="#ffe08a" /><circle cx={24} cy={-26} r={3} fill="#fff" /><circle cx={-32} cy={30} r={2.5} fill="#fff" /></g>}
          {i === 2 && <g><path d="M-40-6L-6-42H38V2L4 38Q0 42-4 38L-40 2Q-44-2-40-6Z" fill="#f2b632" stroke={color.ink} strokeWidth={4} /><circle cx={24} cy={-28} r={6} fill="#fffefa" stroke={color.ink} strokeWidth={3} /><text x={-2} y={12} fontSize={32} fontWeight={800} textAnchor="middle" fill={color.ink}>$$$</text></g>}
        </g>
      ))}
      <Bench x={436} width={270} />
      <ChanceGauge x={570} y={176} r={92} value={value} lang={lang} name={w.notYou} />
      <Phone x={762} y={52} width={156} height={262} fill="#eef4f2" opacity={ask}>
        <text x={78} y={92} fontSize={fitSize(w.you, 27, 140)} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.you}</text>
        <rect x={14} y={130} width={128} height={48} rx={10} fill={color.leaf} />
        <path d="M62 154l12 12l22-24" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x={14} y={192} width={128} height={48} rx={10} fill={color.sauce} />
        <path d="M66 204l24 24M90 204l-24 24" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      </Phone>
    </g>
  )
}

/** One of 1,000 people is ill. The watch finds that one, and is wrong for 5 of 100 healthy ones. */
const PEOPLE = 1000
const ILL = 1
const FALSE = Math.round((PEOPLE - ILL) * 0.05)
const SICK = 512
const mixed = (i: number) => Math.abs(Math.sin(i * 12.9898 + 1) * 43758.5453) % 1
const ALARMS = cells.map((_, i) => i).filter((i) => i !== SICK).sort((a, b) => mixed(a) - mixed(b)).slice(0, FALSE)

function Watch({ time, w }: { time: number; w: Words }) {
  const start = at('use3')
  const seen = clamp((time - start - 1.6) / 2)
  const step = 12.4
  const spot = (i: number) => [306 + (i % 50) * step, 66 + Math.floor(i / 50) * step] as const
  const beat = Math.exp(-((time * 1.3) % 1) * 5)
  const real = ramp(time, start + 4)
  const [sx, sy] = spot(SICK)
  return (
    <g>
      <PlainWall tint="#ffd9c9" />
      <g transform="translate(136 184)">
        <rect x={-44} y={-160} width={88} height={320} rx={16} fill="#5d7378" />
        <path d="M-22-140V-100M22 140V100" stroke="#fff" strokeOpacity={0.3} strokeWidth={6} strokeLinecap="round" />
        <rect x={-78} y={-88} width={156} height={176} rx={34} fill={color.ink} />
        <rect x={-64} y={-74} width={128} height={148} rx={24} fill={seen > 0 ? '#5a1f1a' : '#0f3b2f'} />
        <rect x={77} y={-24} width={10} height={40} rx={4} fill={color.ink} />
        <path transform={`translate(0 ${-10}) scale(${2 + beat * 0.35})`} d="M0 10C-22-6-14-20-5-18Q-1-17 0-12Q1-17 5-18C14-20 22-6 0 10Z" fill={color.sauce} />
        <path d="M-52 44H-22L-12 26L4 62L14 44H52" stroke="#fff" strokeWidth={5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </g>
      <WallSheet x={266} y={14} width={672} height={336} />
      <text x={602} y={46} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.people}</text>
      <path d={cells.map((_, i) => `M${spot(i)[0]} ${spot(i)[1]}h0`).join('')} stroke="#b7d6c6" strokeWidth={8} strokeLinecap="round" />
      <path d={ALARMS.slice(0, Math.floor(seen * ALARMS.length)).map((i) => `M${spot(i)[0]} ${spot(i)[1]}h0`).join('')} stroke="#d9930d" strokeWidth={13} strokeLinecap="round" />
      <rect x={sx - 7} y={sy - 7} width={14} height={14} fill={color.sauce} opacity={seen >= 0.5 ? 1 : 0} />
      <circle cx={sx} cy={sy} r={mix(40, 18, real)} fill="none" stroke={color.sauce} strokeWidth={5} opacity={real} />
      <text x={602} y={336} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.sauce} opacity={real}>■ {w.real}: {ILL}</text>
    </g>
  )
}

function Alarms({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (d: number) => ramp(time, at('use3') + d, 0.5)
  const n = Math.floor(clamp((time - at('use3') - 1.6) / 2) * (FALSE + ILL))
  const all = FALSE + ILL
  return (
    <g>
      <RowLabel y={422}>{w.alarms}</RowLabel>
      {Array.from({ length: all }, (_, i) => {
        const x = 176 + (i % 26) * 21
        const y = 402 + Math.floor(i / 26) * 28
        return i < n && (i === 0
          ? <rect key={i} x={x - 8} y={y - 8} width={16} height={16} fill={color.sauce} />
          : <circle key={i} cx={x} cy={y} r={8.5} fill="#d9930d" />)
      })}
      <text x={168} y={506} fontSize={fitSize(`■ ${w.real}: ${ILL}`, 27, 240)} fontWeight={700} fill={color.sauce} opacity={show(3.8)}>■ {w.real}: {ILL}</text>
      <text x={430} y={506} fontSize={fitSize(`● ${w.falseOnes}: ≈ ${FALSE}`, 27, 290)} fontWeight={700} fill="#8a5a00" opacity={show(4.4)}>● {w.falseOnes}: ≈ {FALSE}</text>
      <Node x={838} y={450} width={176} height={96} size={56} text={`≈ ${whole(ILL / all, lang)}`} fill={color.sauce} ink="#fff" opacity={show(5)} />
    </g>
  )
}

/** The same oven again, but the word is written with numbers. The gauge does not move. */
function Trick({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const start = at('start')
  const second = ramp(time, start + 3.4, 0.6)
  return (
    <g>
      <PlainWall tint="#d9e6f2" />
      <Phone x={70} y={34} width={330} height={290} fill="#eef4f2">
        <AppBar width={330} title={w.inbox} />
        <rect x={16} y={62} width={298} height={206} rx={14} fill="#ffe9ae" stroke="#c98a1a" strokeWidth={3} />
        <MaskPizza x={165} y={198} r={52} mask={0b1000} />
        <text className="code" x={165} y={122} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink} opacity={1 - second}>{w.word}</text>
        <text className="code" x={165} y={122} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={second}>{w.trick}</text>
      </Phone>
      <Bench x={480} width={400} />
      <ChanceGauge x={680} y={176} r={96} value={mix(bayes(START, FREE_CLUE), START, ease(second))} lang={lang} name={w.spamAsk} />
      <Plate x={680} y={26} size={24} text={w.unknown} fill="#8a5a00" opacity={ramp(time, start + 4.4)} />
    </g>
  )
}

function Starts({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  return (
    <g>
      {[START, 0.5].map((value, i) => {
        const y = 416 + i * 76
        return (
          <g key={i} opacity={ramp(time, at('start') + 0.2 + i * 1.2, 0.4)}>
            <RowLabel y={y + 9}>{w.start}</RowLabel>
            <Node x={258} y={y} width={126} height={60} size={36} text={whole(value, lang)} fill={i ? '#fbe3df' : color.track} />
            <Arrow from={[338, y]} to={[560, y]} width={6} />
            <text x={446} y={y - 13} fontSize={fitSize(w.word, 25, 190)} fontWeight={700} textAnchor="middle" fill="#8a5a00">{w.word}</text>
            <Node x={640} y={y} width={136} height={60} size={36} text={whole(bayes(value, FREE_CLUE), lang)} fill={color.sauce} ink="#fff" />
            <Mark x={752} y={y} ok={i === 0} r={21} />
          </g>
        )
      })}
    </g>
  )
}
