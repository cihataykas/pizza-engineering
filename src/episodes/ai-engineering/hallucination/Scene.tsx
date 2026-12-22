import { percent, type Lang } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { NotePaper, Robot, type RobotArms } from '../../../shop/Robot'
import { Room } from '../../../shop/Room'
import { Monitor } from '../../../shop/Shelf'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { ANSWERS, invented, isOnPage, likely, madeUp, page, tone } from './check'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words; lang: Lang }

const [ADA, ROBOT] = [120, 470] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w, lang }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const boards = [
    ['open', Known], ['sure', Sure], ['wrong', Compare], ['why', Gap], ['page', FromPage], ['allow', Choice],
    ['source', Source], ['name', NameBoard], ['computer', Things], ['tone', Tone], ['less', Less], ['recap', Recap],
  ] as const
  const Current = boards.findLast(([cue]) => time >= at(cue))?.[1] ?? Known
  return (
    <>
      {time >= at('computer') && time < at('tone') ? <Screen {...part} /> : <Shop {...part} />}
      <Plate x={486} y={322} size={38} text="Hallucination" opacity={show('name', 'computer') + show('recap')} />
      <Board>
        <Current {...part} />
      </Board>
      <Cut time={time} at={[at('page'), at('name'), at('computer'), at('tone'), at('less'), at('recap')]} />
    </>
  )
}

/** Grandma looks down from the wall. */
function Portrait() {
  return (
    <g transform="translate(638 98)">
      <path d="M0-74L-34-52M0-74L34-52" stroke={color.woodDark} strokeWidth={3} />
      <rect x={-52} y={-54} width={104} height={120} rx={5} fill={color.woodDark} />
      <rect x={-43} y={-45} width={86} height={102} rx={2} fill="#f1dfb4" />
      <path d="M-36 57Q-34 28 0 28T36 57Z" fill="#8a5aa8" />
      <circle cy={-29} r={12} fill="#dfe3e4" />
      <rect x={-7} y={18} width={14} height={14} fill="#e6b48e" />
      <rect x={-22} y={-20} width={44} height={46} rx={21} fill="#f0c29c" />
      <path d="M-24 4Q-28-25 0-25T24 4Q18-12 0-14T-24 4Z" fill="#dfe3e4" />
      <g fill="none" stroke={color.ink} strokeWidth={2.2}>
        <circle cx={-9} cy={4} r={7} /><circle cx={9} cy={4} r={7} /><path d="M-2 4H2" />
        <path d="M-7 16Q0 21 7 16" strokeLinecap="round" />
      </g>
      <circle cx={-9} cy={4} r={2.4} fill={color.ink} /><circle cx={9} cy={4} r={2.4} fill={color.ink} />
      <path d="M-43-45H-10L-43 20Z" fill="#fff" opacity={0.2} />
    </g>
  )
}

function Garlic({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-2-26Q0-16-11-9Q-22-1-17 9Q-12 16 0 16T17 9Q22-1 11-9Q2-16 4-26Z" fill="#fffaf0" stroke="#b79ab8" strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M-3-12Q-10 2-5 15M4-12Q10 2 5 15" stroke="#cdb4ce" strokeWidth={2} fill="none" />
    </g>
  )
}

/** Grandma's notebook, open. Its middle is at `x`, `y`. */
function Notebook({ x, y, scale = 1, lit = 0 }: { x: number; y: number; scale?: number; lit?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-58} y={-35} width={116} height={72} rx={5} fill="#8a5aa8" />
      <path d="M-53-30Q-26-38 0-29Q26-38 53-30V31Q26 24 0 32Q-26 24-53 31Z" fill="#fffdf6" />
      <path d="M0-29V32" stroke="#cdbf98" strokeWidth={2.5} />
      <path d="M-45-18H-9M-45-7H-9M-45 4H-14M-45 15H-9M10 20H44" stroke="#a9b8b9" strokeWidth={3.5} strokeLinecap="round" />
      {lit > 0 && <rect x={6} y={-28} width={42} height={42} rx={6} fill={color.cheese} opacity={lit} />}
      <Garlic x={27} y={-2} scale={0.75} />
    </g>
  )
}

function Lens({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M13 13L32 32" stroke={color.woodDark} strokeWidth={9} strokeLinecap="round" />
      <circle r={18} fill="#dff1f5" fillOpacity={0.45} stroke={color.ink} strokeWidth={5} />
      <path d="M-10-4Q-8-11-1-12" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** Likely words turn around the head of the robot. */
function Thoughts({ time, w }: Part) {
  const list = [w.honey, w.basil, w.cinnamon, w.tomato]
  return (
    <g opacity={during(script, time, 'why', 'page')}>
      {list.map((text, i) => {
        const angle = Math.PI + (((time * 0.1 + i / list.length) % 1) * Math.PI)
        const fade = clamp(Math.sin(angle - Math.PI) * 4 - 1.2)
        return <Node key={i} x={ROBOT - 45 + Math.cos(angle) * 135} y={150 + Math.sin(angle) * 116} size={21} text={text} fill="#fff" opacity={fade} />
      })}
    </g>
  )
}

interface Moment { robot: { mood: number; look: number; arms: RobotArms }; ada: { mood: number; arms: 'down' | 'wave' | 'point' | 'hold' } }
function momentAt(time: number): Moment {
  const t = (cue: string) => time - at(cue)
  if (t('sure') < 0) return { robot: { mood: 0.4, look: -0.7, arms: 'down' }, ada: { mood: 0.7, arms: t('open') < 3 ? 'wave' : 'down' } }
  if (t('wrong') < 0) return { robot: { mood: 1, look: -0.7, arms: t('sure') > 0.8 ? 'wave' : 'down' }, ada: { mood: 0.8, arms: 'down' } }
  if (t('why') < 0) return { robot: { mood: t('wrong') > 4 ? -0.6 : 0.7, look: -0.7, arms: t('wrong') > 4 ? 'shrug' : 'down' }, ada: { mood: t('wrong') > 2.4 ? -0.6 : 0.2, arms: 'hold' } }
  if (t('page') < 0) return { robot: { mood: 0.1, look: Math.sin(time * 1.6) * 0.8, arms: 'down' }, ada: { mood: 0, arms: 'hold' } }
  if (t('allow') < 0) return { robot: { mood: 0.9, look: t('page') < 3 ? 0.3 : -0.7, arms: 'down' }, ada: { mood: t('page') > 4 ? 1 : 0.5, arms: t('page') < 1.8 ? 'point' : 'down' } }
  if (t('source') < 0) return { robot: { mood: 0.5, look: -0.7, arms: t('allow') > 2.6 ? 'shrug' : 'down' }, ada: { mood: t('allow') > 3.4 ? 0.9 : 0.5, arms: t('allow') < 2.4 ? 'wave' : 'down' } }
  if (t('name') < 0) return { robot: { mood: 0.8, look: -0.7, arms: t('source') > 1 && t('source') < 3.4 ? 'point' : 'down' }, ada: { mood: t('source') > 5 ? 1 : 0.4, arms: 'hold' } }
  if (t('tone') < 0) return { robot: { mood: 1, look: -0.5, arms: 'wave' }, ada: { mood: -0.3, arms: 'hold' } }
  if (t('less') < 0) return { robot: { mood: 1, look: -0.5, arms: t('tone') > 4 ? 'wave' : 'down' }, ada: { mood: 0.2, arms: 'down' } }
  return { robot: { mood: 0.7, look: -0.6, arms: 'down' }, ada: { mood: 0.8, arms: 'hold' } }
}

function Shop({ time, w, lang }: Part) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const { robot, ada } = momentAt(time)
  const both = time >= at('tone') && time < at('less')
  const robotX = both ? 584 : ROBOT
  const less = time >= at('less') && time < at('recap')
  const onCounter = (time >= at('page') && time < at('source')) || less
  const given = time < at('less') ? ramp(time, at('page') + 0.6, 1.1) : 1
  const back = ramp(time, at('source') + 0.2, 0.9)
  const holds = (time >= at('wrong') && time < at('page')) || time >= at('source')
  const checking = (time >= at('source') + 3.2 && time < at('name')) || less
  const bookX = time >= at('source') && time < at('name') ? mix(ROBOT + 92, ADA, back) : ADA
  const bookY = time >= at('source') && time < at('name') ? mix(COUNTER_Y - 32, 294, back) - Math.sin(back * Math.PI) * 40 : 294
  return (
    <g>
      <Room
        time={time}
        back={
          <>
            {!both && <Portrait />}
            {both && <Cook x={396} time={time} pose="standing" look={-0.6} mood={-0.2} />}
            <Robot x={robotX} y={314} time={time} mood={robot.mood} look={robot.look} arms={robot.arms} />
          </>
        }
        front={
          <>
            <Person x={ADA} y={364} look={1} time={time} mood={ada.mood} arms={ada.arms} />
            {onCounter && <Notebook x={mix(ADA, ROBOT + 92, given)} y={mix(290, COUNTER_Y - 32, given) - Math.sin(given * Math.PI) * 50} scale={0.8} lit={ramp(time, at('page') + 2.4) * (0.6 + Math.sin(time * 5) * 0.25)} />}
            {holds && !both && !less && <Notebook x={bookX} y={bookY} scale={0.84} lit={checking ? 0.8 : time < at('page') ? ramp(time, at('wrong') + 2.4) * 0.8 : 0} />}
            {less && <NotePaper x={ADA} y={254} width={104} height={74} text={w.claim} tone={color.leaf} lines={2} />}
            {checking && <Lens x={ADA + (less ? 30 : 24) + Math.sin(time * 2.4) * 5} y={(less ? 312 : 290) + Math.cos(time * 2.4) * 3} />}
          </>
        }
      />
      {time >= at('why') && time < at('page') && <Thoughts time={time} w={w} lang={lang} />}
      <Bubble x={ADA} y={186} shift={4} text={w.ask} opacity={ramp(time, at('open') + 0.4) * show('open', 'sure')} />
      <Bubble x={ROBOT} y={90} shift={-30} text={w.answer} opacity={ramp(time, at('sure') + 0.5) * show('sure', 'wrong')} />
      <Bubble x={ADA} y={186} shift={4} text={w.garlicSaid} opacity={ramp(time, at('wrong') + 2.8) * show('wrong', 'why')} />
      <Bubble x={ROBOT} y={90} shift={-20} text={w.found} opacity={ramp(time, at('page') + 3.6) * show('page', 'allow')} />
      <Bubble x={ADA} y={186} shift={4} text={w.grandpa} opacity={ramp(time, at('allow') + 0.3) * (1 - ramp(time, at('allow') + 6, 0.4))} />
      <Bubble x={ROBOT} y={90} shift={-20} text={w.dontKnow} opacity={ramp(time, at('allow') + 2.8) * show('allow', 'source')} />
      <Bubble x={ROBOT} y={90} shift={-20} text={w.where} opacity={ramp(time, at('source') + 1.4) * show('source', 'name')} />
      <Bubble x={ROBOT} y={90} shift={-30} text={w.answer} opacity={show('name', 'computer')} />
      <Bubble x={396} y={94} shift={-26} size={22} text={w.unsure} opacity={both ? ramp(time, at('tone') + 1.2) : 0} />
      <Bubble x={584} y={90} shift={16} size={22} text={w.honeySure} opacity={both ? ramp(time, at('tone') + 4.4) : 0} />
    </g>
  )
}

/** A screen full of things that look real. */
function Screen({ time, w }: Part) {
  const start = at('computer')
  const labels = [w.bookRow, w.link, w.number]
  return (
    <g>
      <PlainWall tint="#b9cdf0" />
      <rect x={250} y={318} width={690} height={50} fill="url(#wood)" />
      <rect x={240} y={308} width={710} height={14} rx={5} fill={color.woodDark} />
      <Monitor x={595} y={310} width={620} height={230}>
        <rect width={620} height={34} fill={color.ink} />
        {[18, 38, 58].map((x, i) => <circle key={x} cx={x} cy={17} r={6} fill={[color.sauce, color.cheese, color.leaf][i]} />)}
        {w.items.map((item, i) => {
          const typed = clamp((time - start - 0.5 - i * 1.1) / 0.9)
          const y = 50 + i * 60
          return typed > 0 && (
            <g key={i}>
              <rect x={16} y={y} width={588} height={50} rx={8} fill={color.track} />
              <text x={30} y={y + 33} fontSize={fitSize(labels[i]!, 22, 86)} fontWeight={650} fill={color.inkSoft}>{labels[i]}</text>
              <text x={124} y={y + 34} fontSize={fitSize(item, 26, 420)} fontWeight={700} fill={i === 1 ? '#2f5fb0' : color.ink} textDecoration={i === 1 ? 'underline' : undefined}>{item.slice(0, Math.ceil(typed * item.length))}</text>
              <Mark x={578} y={y + 25} ok={false} r={16} opacity={ramp(time, start + 4.6 + i * 0.5, 0.4)} />
            </g>
          )
        })}
      </Monitor>
      <Robot x={118} y={362} time={time} mood={1} look={0.9} arms="point" />
    </g>
  )
}

function Known({ time, w }: Part) {
  const start = at('open')
  return (
    <g>
      <RowLabel y={414}>{w.read}</RowLabel>
      {['Margherita', 'Pesto', 'Funghi', 'Diavola'].map((name, i) => (
        <g key={name} opacity={ramp(time, start + 0.6 + i * 0.4)}>
          <Node x={98 + i * 148} y={468} width={138} height={64} size={24} text={name} fill={[color.sauce, color.leaf, '#5d7378', '#a86a10'][i]} ink="#fff" />
        </g>
      ))}
      <Node x={786} y={468} width={262} height={64} size={24} text={w.missing} dashed fill="#fff" stroke={color.sauce} opacity={ramp(time, start + 3.8)} />
      <Mark x={904} y={428} ok={false} r={19} opacity={ramp(time, start + 4.6)} />
    </g>
  )
}

/** How sure somebody sounds. It has no number, because nobody can measure it like this. */
function Meter({ x, y, width, value, fill, opacity = 1 }: { x: number; y: number; width: number; value: number; fill: string; opacity?: number }) {
  return (
    <g>
      <rect x={x} y={y - 17} width={width} height={34} rx={7} fill={color.track} />
      <rect x={x} y={y - 17} width={(width * value * opacity) / 100} height={34} rx={7} fill={fill} />
    </g>
  )
}

function Sure({ time, w }: Part) {
  const start = at('sure')
  return (
    <g>
      <RowLabel x={40} y={429}>{w.sounds}</RowLabel>
      <Meter x={280} y={420} width={620} value={tone.robot[1]} fill={color.fire} opacity={ramp(time, start + 1, 1.4)} />
      <g opacity={ramp(time, start + 3.4)}>
        <RowLabel x={40} y={495}>{w.saw}</RowLabel>
        <Node x={350} y={486} width={140} height={50} size={26} text={w.no} fill="#ffe1d8" />
        <Mark x={456} y={486} ok={false} r={19} />
      </g>
    </g>
  )
}

function Compare({ time, w }: Part) {
  const start = at('wrong')
  const rows = [{ who: w.robot, claims: invented, from: 0.3 }, { who: w.book, claims: page, from: 2 }]
  return (
    <g>
      {rows.map(({ who, claims, from }, i) => {
        const y = 420 + i * 66
        return (
          <g key={i} opacity={ramp(time, start + from)}>
            <RowLabel x={40} y={y + 9}>{who}</RowLabel>
            {claims.map((claim, n) => {
              const secret = claim === 'garlic'
              const wrong = !isOnPage(claim)
              const judged = ramp(time, start + 3.6)
              return (
                <g key={claim}>
                  <Node x={270 + n * 212} y={y} width={164} height={50} size={26} text={w[claim]} fill={wrong ? '#ffe1d8' : secret ? '#cfeadb' : color.track} />
                  {(wrong || secret) && <Mark x={270 + n * 212 + 100} y={y} ok={!wrong} r={18} opacity={judged} />}
                </g>
              )
            })}
          </g>
        )
      })}
    </g>
  )
}

function Gap({ time, w, lang }: Part) {
  const start = at('why')
  const filled = ramp(time, start + 4.6)
  return (
    <g>
      <text x={40} y={424} fontSize={30} fontWeight={700} fill={color.ink}>{w.secret}</text>
      <Node x={186} y={476} width={292} height={60} size={27} text={filled > 0.5 ? `${w.honey} + ${w.cinnamon}` : '?'} dashed={filled <= 0.5} stroke={color.sauce} fill={filled > 0.5 ? '#ffe1d8' : '#fff'} />
      <Arrow from={[446, 476]} to={[352, 476]} width={6} grow={ramp(time, start + 4)} stroke={color.sauce} />
      {likely.map(([word, chance], i) => {
        const y = 400 + i * 38
        const grown = ramp(time, start + 0.8 + i * 0.4)
        const real = word === 'garlic'
        return (
          <g key={word}>
            <text x={616} y={y + 8} fontSize={24} fontWeight={650} textAnchor="end" fill={color.ink}>{w[word]}</text>
            <rect x={630} y={y - 12} width={200} height={24} rx={5} fill={color.track} />
            <rect x={630} y={y - 12} width={chance * 5 * grown} height={24} rx={5} fill={real ? color.leaf : i < 2 ? color.sauce : color.muted} />
            <text x={842} y={y + 8} fontSize={24} fontWeight={700} fill={color.ink} opacity={grown}>{percent(chance, lang)}</text>
            {(real || i < 2) && <Mark x={926} y={y} ok={real} r={14} opacity={ramp(time, start + 5)} />}
          </g>
        )
      })}
    </g>
  )
}

/** Three boxes in a row, with arrows and a tick at the end. */
function Chain({ time, start, texts, gaps, tones }: { time: number; start: number; texts: string[]; gaps: number[]; tones: string[] }) {
  return (
    <g>
      {texts.map((text, i) => (
        <g key={i}>
          {i > 0 && <Arrow from={[294 + (i - 1) * 290, 446]} to={[338 + (i - 1) * 290, 446]} width={6} grow={ramp(time, start + gaps[i]! - 0.5)} />}
          <Node x={168 + i * 290} y={446} width={236} height={78} size={31} text={text} fill={tones[i]} opacity={ramp(time, start + gaps[i]!)} />
        </g>
      ))}
      <Mark x={900} y={446} ok r={25} opacity={ramp(time, start + gaps.at(-1)! + 0.7)} />
    </g>
  )
}

function FromPage({ time, w }: Part) {
  return <Chain time={time} start={at('page')} texts={[w.page, w.robot, w.garlic]} gaps={[0.8, 2.2, 3.8]} tones={['#e9dcf2', '#d5e2de', '#cfeadb']} />
}

function Source({ time, w }: Part) {
  return <Chain time={time} start={at('source')} texts={[w.claim, w.source, w.check]} gaps={[0.4, 1.8, 3.6]} tones={['#d5e2de', '#e9dcf2', color.cheese]} />
}

function Choice({ time, w }: Part) {
  const start = at('allow')
  return (
    <g>
      {[w.invent, w.idk].map((text, i) => {
        const x = 250 + i * 460
        return (
          <g key={i} opacity={ramp(time, start + 0.6 + i * 1.8)}>
            <Node x={x} y={440} width={390} height={78} size={30} text={text} fill={i ? '#cfeadb' : '#ffe1d8'} />
            <Mark x={x} y={504} ok={i === 1} r={20} opacity={ramp(time, start + 1.4 + i * 2.2)} />
          </g>
        )
      })}
    </g>
  )
}

function NameBoard({ time, w }: Part) {
  const start = at('name')
  return (
    <g>
      <Node x={176} y={450} width={280} height={78} size={27} text={`${w.honey} + ${w.cinnamon}`} fill="#ffe1d8" opacity={ramp(time, start + 0.3)} />
      {[w.right, w.true_].map((text, i) => {
        const y = 418 + i * 64
        const moment = start + 2.6 + i * 2
        return (
          <g key={i}>
            <Arrow from={[334, 450]} to={[416, y]} width={5} stroke={color.muted} grow={ramp(time, moment - 0.4)} />
            <Node x={592} y={y} width={328} height={52} size={27} text={text} opacity={ramp(time, moment)} />
            <Mark x={796} y={y} ok={i === 0} r={21} opacity={ramp(time, moment + 0.5)} />
          </g>
        )
      })}
    </g>
  )
}

function Things({ time, w }: Part) {
  const start = at('computer')
  return (
    <g>
      {[w.bookRow, w.link, w.number].map((text, i) => {
        const x = 170 + i * 310
        const stamp = ramp(time, start + 4.6 + i * 0.5, 0.35)
        return (
          <g key={i}>
            <Node x={x} y={418} width={240} height={56} size={29} text={text} opacity={ramp(time, start + 0.5 + i * 1.1)} />
            {stamp > 0 && (
              <g transform={`translate(${x} 488) rotate(-4) scale(${1.5 - stamp * 0.5})`} opacity={stamp}>
                <Node x={0} y={0} width={210} height={50} size={28} text={w.madeUp} fill="#fff" stroke={color.sauce} ink={color.sauce} />
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}

function Tone({ time, w }: Part) {
  const start = at('tone')
  return (
    <g>
      <g fontSize={24} fontWeight={650} fill={color.inkSoft}>
        <text x={170} y={402}>{w.whenRight}</text>
        <text x={566} y={402}>{w.whenWrong}</text>
      </g>
      {([['cook', w.cook], ['robot', w.robot]] as const).map(([who, name], i) => {
        const y = 434 + i * 58
        return (
          <g key={who}>
            <RowLabel y={y + 9}>{name}</RowLabel>
            {tone[who].map((value, n) => <Meter key={n} x={170 + n * 396} y={y} width={366} value={value} fill={n ? (i ? color.sauce : color.muted) : color.leaf} opacity={ramp(time, start + 0.8 + i * 3.2 + n * 0.8, 0.8)} />)}
          </g>
        )
      })}
    </g>
  )
}

function Less({ time, w }: Part) {
  const start = at('less')
  return (
    <g>
      <text x={932} y={402} fontSize={23} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{w.example}</text>
      {[madeUp.before, madeUp.after].map((wrong, i) => {
        const y = 434 + i * 58
        const done = clamp((time - start - 0.4 - i * 2) / 1.4) * ANSWERS
        return (
          <g key={i} opacity={ramp(time, start + 0.2 + i * 1.8)}>
            <text x={28} y={y + 9} fontSize={fitSize(i ? w.after : w.before, 25, 196)} fontWeight={650} fill={color.ink}>{i ? w.after : w.before}</text>
            <Tally x={232} y={y - 14} total={ANSWERS} done={done} size={27} gap={3.6} fill={(n) => (n < wrong ? color.sauce : '#8fcfae')} />
            {Array.from({ length: wrong }, (_, n) => done > n + 0.6 && <path key={n} d="M-6-6L6 6M6-6L-6 6" transform={`translate(${245.5 + n * 30.6} ${y - 0.5})`} stroke="#fff" strokeWidth={4} strokeLinecap="round" />)}
            <text x={932} y={y + 11} fontSize={32} fontWeight={750} textAnchor="end" fill={color.sauce} opacity={ramp(done, ANSWERS - 1, 1)}>{wrong}</text>
          </g>
        )
      })}
    </g>
  )
}

function Recap({ time, w }: Part) {
  const start = at('recap')
  return (
    <g>
      <Node x={230} y={450} width={340} height={84} size={34} text={w.voice} fill={color.fire} opacity={ramp(time, start + 1.4)} />
      <text x={480} y={470} fontSize={60} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, start + 2.4)}>≠</text>
      <Node x={730} y={450} width={340} height={84} size={34} text={w.proof} fill="#cfeadb" opacity={ramp(time, start + 3)} />
    </g>
  )
}
