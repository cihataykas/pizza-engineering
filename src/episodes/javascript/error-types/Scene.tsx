import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { PaperSlip } from '../../../shop/InternetParts'
import { Smoke } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestTable, KitchenPass, LongShelf } from '../../../shop/NodeParts'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { ADA, Cards, LEO, MIA, MiniOven } from '../../../shop/ScriptParts'
import { Bench, PlainWall } from '../../../shop/Station'
import { Cake, Lemonade } from '../../../shop/SwiftParts'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const KINDS = ['SyntaxError', 'ReferenceError', 'TypeError', 'RangeError'] as const
const TONES = ['#4b6cb0', '#8a5aa8', '#d9930d', '#2f8f94'] as const
const CUES = ['syntax', 'reference', 'type', 'range'] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  const kinds = time >= at('syntax') && time < at('name')
  const now = kinds ? CUES.findLastIndex((id) => time >= at(id)) : -1
  return (
    <>
      <PlainWall tint={time >= at('name') ? '#b9cdf0' : undefined} />
      {time < at('syntax') ? <Returned {...part} />
        : now === 0 ? <Torn {...part} />
        : now === 1 ? <Zoe {...part} />
        : now === 2 ? <Juice {...part} />
        : now === 3 ? <Minus {...part} />
        : time < at('throw') ? <ErrorObject {...part} />
        : time < at('own') ? <Ball {...part} />
        : time < at('salt') ? <Own {...part} />
        : time < at('recap') ? <Salt {...part} />
        : <Row time={time} start={at('recap') - 2} />}
      <Plate x={250} y={42} size={33} text="Error" opacity={show('name', 'throw')} />
      <Plate x={480} y={42} size={33} text="throw & catch" opacity={show('throw', 'own')} />
      <Board>
        {time < at('better') ? <Node x={480} y={452} width={520} height={86} size={38} text={w.what} fill="#fbe3de" opacity={ramp(time, 3.4)} />
          : time < at('syntax') ? <Cards items={KINDS.map((_, i) => ({ title: '?', fill: `${TONES[i]}33`, body: <circle r={24} fill={TONES[i]} /> }))} shown={(i) => ramp(time, at('better') + 3 + i * 0.6)} />
          : kinds ? <Cards items={KINDS.map((title, i) => ({ title, text: [w.unreadable, w.unknown, w.cannot, w.tooFar][i]!, fill: `${TONES[i]}33`, body: <circle r={17} fill={TONES[i]} /> }))} lit={now} shown={(i) => ramp(time, at(CUES[i]!) + (i === now ? 3.6 : 0))} />
          : time < at('throw') ? <Anatomy {...part} />
          : time < at('own') ? (
            <g>
              {[[w.on, true], [w.stop, false]].map(([text, ok], i) => (
                <g key={i} opacity={ramp(time, at('throw') + 3 + i * 3)}>
                  <Node x={260 + i * 440} y={452} width={400} height={84} size={32} text={text as string} fill={ok ? '#dcefe4' : '#fbe3de'} /><Mark x={72 + i * 440} y={414} ok={ok as boolean} r={21} />
                </g>
              ))}
            </g>
          ) : time < at('salt') ? <Cards items={[...KINDS, 'OvenTooHotError'].map((title, i) => ({ title, fill: i === 4 ? '#fbe3de' : `${TONES[i]}33`, body: i === 4 ? <MiniOven x={0} y={34} time={time} size={0.72} /> : <circle r={17} fill={TONES[i]} /> }))} shown={(i) => (i === 4 ? ramp(time, at('own') + 1.6) : 0.55)} />
          : time < at('recap') ? (
            <g>
              <Node x={250} y={452} width={340} height={84} size={34} text={w.noError} fill="#dcefe4" opacity={ramp(time, at('salt') + 2)} />
              <Arrow from={[440, 452]} to={[540, 452]} opacity={ramp(time, at('salt') + 5)} />
              <Node x={710} y={452} width={300} height={84} size={36} text={w.test} fill="#fbe3de" stroke={color.sauce} opacity={ramp(time, at('salt') + 5)} /><Mark x={860} y={412} ok={false} r={22} opacity={ramp(time, at('salt') + 5.8)} />
            </g>
          ) : <First {...part} />}
      </Board>
      <Cut time={time} at={[at('syntax'), at('reference'), at('type'), at('range'), at('name'), at('throw'), at('own'), at('salt'), at('recap')]} />
    </>
  )
}

/** The counter to the kitchen, with a cook behind it. */
function Pass({ time, mood, pose = 'standing' }: { time: number; mood: number; pose?: 'standing' | 'making' }) {
  return (
    <g>
      <KitchenPass x={640} width={280}><Cook x={780} time={time} pose={pose} mood={mood} look={-1} /></KitchenPass>
      <LongShelf x={620} y={262} width={320} />
    </g>
  )
}

function Returned({ time, w }: Part) {
  const go = ease(clamp((time - 0.8) / 1.6))
  const fan = ramp(time, at('better') + 2.6, 1)
  return (
    <g>
      <Pass time={time} mood={0} />
      <Person x={300} y={362} look={WAITER} time={time} mood={-0.5} arms="hold" />
      <Note x={mix(700, 300, go)} y={mix(176, 222, go)} width={186} height={96} size={27} lines={w.wrong.split('\n')} opacity={1 - fan} />
      <Bubble x={300} y={164} shift={-20} text={w.what} size={27} opacity={ramp(time, 3.4) * (1 - ramp(time, at('better')))} />
      <g opacity={fan}><Row time={time} start={at('better') + 2.6} y={64} step={150} from={76} blank /></g>
    </g>
  )
}

/** Four slips in four colors. */
function Row({ time, start, y = 104, step = 226, from = 141, blank = false }: { time: number; start: number; y?: number; step?: number; from?: number; blank?: boolean }) {
  return (
    <g>
      {KINDS.map((name, i) => (
        <g key={name} opacity={ramp(time, start + i * 0.5)}>
          {blank ? <Note x={from + i * step} y={y} width={112} height={92} tone={TONES[i]} size={44} lines={['?']} /> : <PaperSlip x={from + i * step} y={y} width={206} head={name} rows={['', '', '']} tone={TONES[i]} size={23} />}
          {!blank && <g transform={`translate(${from + i * step} ${y + 94})`}>{i === 0 ? <path d="M-60-20H34M-60 6H-6M10-4L22 12M22-4L10 12" stroke={TONES[0]} strokeWidth={8} strokeLinecap="round" /> : i === 1 ? <text y={26} fontSize={74} fontWeight={800} textAnchor="middle" fill={TONES[1]}>?</text> : i === 2 ? <Lemonade x={0} y={40} full={1} size={1.1} /> : <text y={24} fontSize={62} fontWeight={800} textAnchor="middle" fill={TONES[3]}>−3</text>}</g>}
        </g>
      ))}
    </g>
  )
}

function Torn({ time, w }: Part) {
  return (
    <g>
      <Pass time={time} mood={-0.5} />
      <g transform="translate(300 74) rotate(-3)" opacity={ramp(time, at('syntax') + 0.3)}>
        <path d="M-226 0H150L166 26L140 52L170 84L146 112L166 142L150 170H-226Z" fill="#fffdf6" stroke="#d9c9a2" strokeWidth={2} /><rect x={-226} width={378} height={16} fill={TONES[0]} />
        <Word x={-200} y={98} text={w.half} size={38} room={336} weight={700} />
        <path d="M-200 130H20" stroke="#d9c9a2" strokeWidth={8} strokeLinecap="round" />
      </g>
      <Bubble x={780} y={102} shift={-10} text={w.cannotRead} size={25} opacity={ramp(time, at('syntax') + 2.6)} />
    </g>
  )
}

function Zoe({ time, w }: Part) {
  const x = mix(80, 860, clamp((time - at('reference') - 0.6) / 4.4))
  const walking = x > 81 && x < 859
  return (
    <g>
      {['Ada', 'Leo', 'Mia'].map((name, i) => (
        <g key={name}>
          <GuestTable x={230 + i * 250} look={[ADA, LEO, MIA][i]!} time={time} mood={0.5} />
          <Node x={230 + i * 250} y={326} width={92} height={38} size={25} text={name} fill={color.ink} ink="#fff" />
        </g>
      ))}
      <Note x={120} y={34} width={176} height={92} size={26} tone={TONES[1]} lines={w.bring.split('\n')} opacity={ramp(time, at('reference') + 0.2)} />
      <Person x={x} y={366} look={WAITER} time={time} walking={walking} mood={-0.4} arms="hold" /><Pizza x={x} y={294} size={32} order={2} baked={0.9} />
      <Bubble x={x} y={172} shift={x > 700 ? -70 : 60} text={w.whoZoe} size={26} opacity={ramp(time, at('reference') + 2.6)} />
    </g>
  )
}

function Juice({ time, w }: Part) {
  const cut = Math.abs(Math.sin((time - at('type')) * 2.6))
  const tries = time > at('type') + 1.4
  return (
    <g>
      <Note x={200} y={70} width={210} height={104} size={28} tone={TONES[2]} lines={w.slice.split('\n')} opacity={ramp(time, at('type') + 0.2)} />
      <Cook x={520} time={time} pose="holding" mood={tries ? -0.5 : 0.5} />
      <Bench x={380} width={480} />
      <Lemonade x={680} y={254} full={1} size={1.55} />
      <g transform={`translate(${680} ${tries ? 150 - cut * 34 : 100}) rotate(${tries ? -8 : -30})`}><path d="M-96 0H26Q16 22-16 22H-96Z" fill="#dfe8ea" stroke="#8aa0a4" strokeWidth={3} /><rect x={24} y={-7} width={66} height={20} rx={7} fill={color.woodDark} /></g>
      <Bubble x={520} y={108} shift={-20} text={w.cannotSlice} size={25} opacity={ramp(time, at('type') + 3)} />
    </g>
  )
}

function Minus({ time, w }: Part) {
  return (
    <g>
      <Pass time={time} mood={-0.4} />
      <Note x={190} y={54} width={250} height={100} size={40} tone={TONES[3]} lines={[w.minus]} opacity={ramp(time, at('range') + 0.2)} />
      <rect x={60} y={300} width={480} height={14} rx={4} fill={color.wood} /><path d="M86 314V362M514 314V362" stroke={color.woodDark} strokeWidth={12} />
      {[0, 1, 2].map((i) => <g key={i} opacity={ramp(time, at('range') + 1.4 + i * 0.5)}><ellipse cx={150 + i * 150} cy={282} rx={58} ry={17} fill="none" stroke={color.sauce} strokeWidth={4} strokeDasharray="10 8" /><path d={`M${136 + i * 150} 232H${164 + i * 150}`} stroke={color.sauce} strokeWidth={8} strokeLinecap="round" /></g>)}
      <Bubble x={780} y={102} shift={-20} text={w.cannotCount} size={25} opacity={ramp(time, at('range') + 3)} />
    </g>
  )
}

function ErrorObject({ time, w }: Part) {
  return (
    <g>
      <PaperSlip x={250} y={92} width={360} head="TypeError" tone={TONES[2]} size={29} scale={1.05} rows={[w.message, w.place]} opacity={ramp(time, at('name') + 0.4)} />
      <Person x={620} y={362} look={WAITER} time={time} mood={0.8} facing={-1} arms="point" />
      <Lemonade x={800} y={262} full={1} size={1.3} /><rect x={720} y={262} width={170} height={14} rx={4} fill={color.wood} /><path d="M742 276V362M868 276V362" stroke={color.woodDark} strokeWidth={12} />
    </g>
  )
}

function Anatomy({ time, w }: Part) {
  return (
    <g>
      {[['name', 'TypeError'], ['message', w.message], ['stack', w.place]].map(([key, value], i) => (
        <g key={key} opacity={ramp(time, at('name') + 2.4 + i * 1.2)}>
          <text className="code" x={60} y={414 + i * 48} fontSize={27} fontWeight={700} fill={TONES[0]}>{key}</text><Node x={590} y={405 + i * 48} width={600} height={42} size={28} text={value!} fill={i ? color.track : `${TONES[2]}44`} />
        </g>
      ))}
    </g>
  )
}

/** The ball is caught the first time. The second time, nobody stands there. */
function Ball({ time }: Part) {
  const start = at('throw')
  const second = time > start + 5
  const go = clamp((time - (second ? start + 5.4 : start + 1)) / 1.3)
  const x = mix(250, 690, go)
  const drop = second ? clamp((time - start - 6.7) / 0.5) : 0
  return (
    <g>
      <Person x={190} y={362} look={WAITER} time={time} mood={-0.3} arms={go > 0 ? 'point' : 'hold'} />
      {!second && <g><Person x={790} y={362} look={LEO} time={time} mood={go >= 1 ? 1 : 0.4} facing={-1} arms="hold" /><path d="M756 296L712 246" stroke={color.woodDark} strokeWidth={9} strokeLinecap="round" /><ellipse cx={690} cy={228} rx={36} ry={42} fill="#fff" fillOpacity={0.5} stroke={color.woodDark} strokeWidth={6} /><path d="M662 204L716 254M664 250L716 204M690 186V270M654 228H726" stroke={color.woodDark} strokeWidth={2} /><Plate x={790} y={120} size={27} text="catch" fill={color.leaf} /></g>}
      {second && <g><Node x={760} y={230} width={170} height={150} size={26} text="" fill="none" stroke={color.muted} dashed /><Mark x={760} y={230} ok={false} r={28} opacity={drop} /></g>}
      <g transform={`translate(${x + drop * 40} ${mix(270, 228, go) - Math.sin(go * Math.PI) * 120 + drop * 118})`}><circle r={24} fill={color.sauce} /><path d="M0-12V4M0 11V12" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g>
    </g>
  )
}

function Own({ time, w }: Part) {
  return (
    <g>
      <Bench x={90} width={360} /><MiniOven x={270} y={254} time={time} size={1.9} heat={1} /><Smoke time={time} amount={0.8} x={270} y={90} />
      <PaperSlip x={680} y={84} width={350} head="OvenTooHotError" tone={color.sauce} size={30} scale={1.05} rows={[w.tooHot, '480 °C']} opacity={ramp(time, at('own') + 1)} />
    </g>
  )
}

function Salt({ time, w }: Part) {
  const start = at('salt')
  const yuck = time > start + 4
  return (
    <g>
      <Cook x={300} time={time} pose="making" mood={0.9} />
      <Bench x={130} width={440} /><Cake x={400} y={254} size={1.2} />
      <g transform="translate(210 254)"><rect x={-34} y={-86} width={68} height={86} rx={10} fill="#eaf5f1" stroke="#a9c4bc" strokeWidth={2} /><rect x={-28} y={-62} width={56} height={56} rx={6} fill="#fff" /><Node x={0} y={-34} width={64} height={34} size={23} text={w.salt} fill={color.sauce} ink="#fff" /></g>
      <Person x={750} y={362} look={MIA} time={time} mood={yuck ? -1 : 0.7} facing={-1} arms="hold" />
      <Bubble x={750} y={166} text={w.taste} size={30} opacity={yuck ? ramp(time, start + 4) : 0} />
      <Mark x={300} y={64} ok r={24} opacity={ramp(time, start + 2)} />
    </g>
  )
}

function First({ time, w }: Part) {
  return (
    <g>
      <Word x={480} y={408} anchor="middle" text={w.look} size={30} room={880} weight={750} opacity={ramp(time, at('recap') + 1)} />
      {[w.theText, w.theName, w.theThing, w.theNumber].map((text, i) => <g key={i} opacity={ramp(time, at('recap') + 1.8 + i * 0.7)}><Arrow from={[141 + i * 226, 424]} to={[141 + i * 226, 450]} stroke={TONES[i]} width={6} /><Node x={141 + i * 226} y={490} width={206} height={56} size={28} text={text} fill={`${TONES[i]}33`} /></g>)}
    </g>
  )
}
