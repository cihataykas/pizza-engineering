import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { NET, PaperSlip } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import { Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const CODES = [['200', color.leaf], ['404', '#c77700'], ['500', color.sauce]] as const
const VERBS = [['GET', NET], ['POST', color.leaf], ['DELETE', color.sauce]] as const

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time >= at('card') && time < at('recap') ? <Postcard {...part} /> : <Shop {...part} />}
      <Plate x={480} y={44} size={38} text="HTTP" opacity={show('name', 'verbs') + show('recap')} />
      <Board>
        {time < at('answer') ? <Fields {...part} />
          : time < at('codes') ? <Answer {...part} />
          : time < at('name') ? <Codes {...part} />
          : time < at('verbs') || time >= at('recap') ? <Both {...part} />
          : time < at('digit') ? <Verbs {...part} />
          : time < at('forget') ? <Digits {...part} />
          : time < at('card') ? <Again {...part} />
          : <Readers {...part} />}
      </Board>
      <Cut time={time} at={[at('card'), at('recap')]} />
    </>
  )
}

/** Guests on the left, the kitchen behind its counter on the right. Slips go to and fro. */
function Shop({ time, w }: Part) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const loud = time < at('slip')
  const go = (from: string, delay: number, seconds: number) => ease(clamp((time - at(from) - delay) / seconds))
  const there = go('slip', 3.8, 1.6)
  const back = go('answer', 0.8, 2)
  const verb = Math.min(2, Math.max(0, Math.floor((time - at('verbs')) / 2.1)))
  const code = Math.min(2, Math.max(0, Math.floor((time - at('codes')) / 2.4)))
  const loop = (time * 0.32) % 1
  const forget = time >= at('forget') && time < at('card')
  return (
    <g>
      <PlainWall tint="#1b5fc4" />
      <rect x={668} y={34} width={262} height={224} rx={6} fill={color.ink} /><rect x={678} y={44} width={242} height={204} fill="#ffe9b0" />
      <Person x={806} y={318} look={OWNER} time={time} mood={loud || code === 2 && show('codes', 'name') > 0 ? -0.5 : 0.8} arms={back > 0 && time < at('codes') ? 'point' : 'down'} facing={-1} />
      <rect x={640} y={252} width={320} height={116} fill={color.counter} /><rect x={628} y={242} width={332} height={18} rx={6} fill="url(#marble)" />
      {[0, 1, 2].map((i) => <Person key={i} x={96 + i * 128} y={362} look={i} time={time} scale={0.94} mood={loud ? -0.1 : 0.7} arms={loud ? 'wave' : 'down'} />)}

      {loud && [w.one, w.two, w.three].map((text, i) => <Bubble key={i} x={96 + i * 128} y={[164, 100, 164][i]!} shift={[40, 0, 40][i]} text={text} opacity={ramp(time, 0.8 + i * 1.1)} />)}
      <Bubble x={806} y={92} text="???" size={30} opacity={ramp(time, 4.6) * show('open', 'slip')} />

      {show('slip', 'answer') > 0 && <PaperSlip x={mix(490, 700, there)} y={mix(64, 150, there)} head="GET /menu" rows={[w.turkish]} width={220} size={26} scale={mix(1.2, 0.62, there)} opacity={ramp(time, at('slip') + 0.6)} />}
      {show('answer', 'codes') > 0 && <Reply x={mix(700, 500, back)} y={mix(150, 66, back)} scale={mix(0.6, 1.15, back)} code={0} w={w} />}
      {show('codes', 'name') > 0 && <Reply x={500} y={66} scale={1.15} code={code} w={w} />}
      {(show('name', 'verbs') > 0 || time >= at('recap')) && (loop < 0.5
        ? <PaperSlip x={mix(486, 640, ease(loop * 2))} y={150} head="GET /menu" rows={[w.turkish]} width={190} scale={0.86} />
        : <Reply x={mix(640, 486, ease(loop * 2 - 1))} y={140} scale={0.76} code={0} w={w} />)}
      {show('verbs', 'digit') > 0 && <PaperSlip x={500} y={76} head={VERBS[verb]![0]} rows={[['/menu', '/orders', '/orders/7'][verb]!]} tone={VERBS[verb]![1]} width={230} size={29} scale={1.1} />}
      {show('digit', 'forget') > 0 && <Reply x={500} y={66} scale={1.15} code={time < at('digit') + 4.6 ? 1 : 2} w={w} />}
      {forget && <g><PaperSlip x={510} y={90} head="GET /menu" rows={[w.turkish, 'Leo']} width={210} size={25} scale={1.05} opacity={ramp(time, at('forget') + 2.6)} /><Bubble x={806} y={92} text={w.who} size={24} opacity={ramp(time, at('forget') + 0.8)} /></g>}
    </g>
  )
}

/** The answer of the kitchen: a big number and a picture. */
function Reply({ x, y, scale, code, w }: { x: number; y: number; scale: number; code: number; w: W }) {
  const [text, tone] = CODES[code]!
  return (
    <PaperSlip x={x} y={y} head={text} rows={['', '']} tone={tone} width={200} size={28} scale={scale}>
      {code === 0 && <g><rect x={-84} y={42} width={64} height={48} rx={4} fill="#dfe9fb" /><Word x={-52} y={73} anchor="middle" text={w.menu} size={20} room={60} /><Pizza x={40} y={66} size={36} order={0} baked={1} /></g>}
      {code === 1 && <g><ellipse cy={68} rx={48} ry={17} fill="none" stroke={color.muted} strokeWidth={4} strokeDasharray="9 7" /><text y={79} fontSize={32} fontWeight={800} textAnchor="middle" fill={color.muted}>?</text></g>}
      {code === 2 && <g><rect x={-40} y={46} width={80} height={48} rx={5} fill="#5f7479" /><rect x={-30} y={54} width={60} height={32} rx={3} fill={color.ink} /><path d="M58 88Q46 76 58 66T56 46M-56 88Q-68 76-56 66T-58 46" stroke="#8fa3a8" strokeWidth={6} fill="none" strokeLinecap="round" /><path d="M-10 60L10 80M10 60L-10 80" stroke={color.sauce} strokeWidth={6} strokeLinecap="round" /></g>}
    </PaperSlip>
  )
}

function Postcard({ time, w }: Part) {
  const p = clamp((time - at('card') - 0.4) / 6)
  const x = mix(130, 800, p)
  return (
    <g>
      <Street />
      {[230, 480, 730].map((px, i) => <g key={px}><Person x={px} y={362} look={[3, 5, 6][i]!} time={time} scale={0.94} facing={x > px ? 1 : -1} mood={0.3} arms={Math.abs(x - px) < 130 ? 'point' : 'down'} /></g>)}
      <g transform={`translate(${x} ${108 + Math.sin(time * 2.4) * 6}) rotate(${Math.sin(time * 1.6) * 3})`}>
        <rect x={-104} y={-62} width={208} height={124} rx={5} fill="#0d231e" opacity={0.18} transform="translate(5 6)" /><rect x={-104} y={-62} width={208} height={124} rx={5} fill="#fffdf6" stroke={color.muted} strokeWidth={2} />
        <path d="M6-50V50" stroke={color.muted} strokeWidth={3} /><rect x={62} y={-50} width={30} height={36} fill={color.sauce} /><path d="M20 6H92M20 24H92M20 42H74" stroke={color.muted} strokeWidth={4} />
        <text className="code" x={-94} y={-16} fontSize={21} fontWeight={700} fill={NET}>GET</text><text className="code" x={-94} y={10} fontSize={21} fontWeight={700} fill={color.ink}>/menu</text><Word x={-94} y={38} text={w.turkish} size={20} room={92} />
      </g>
    </g>
  )
}

function Fields({ time, w }: Part) {
  const on = (i: number) => ramp(time, at('slip') + 2 + i * 1.1)
  return (
    <g>
      {[[w.what, w.bring, 'GET'], [w.which, w.menu, '/menu'], [w.wish, w.turkish, 'tr']].map(([ask, value], i) => (
        <g key={i}>
          <Word x={172 + i * 308} y={418} anchor="middle" text={ask!} size={27} room={284} weight={700} opacity={time < at('slip') ? 0.35 : 1} />
          <Node x={172 + i * 308} y={468} width={284} height={62} size={29} text="?" stroke={color.muted} dashed opacity={1 - on(i)} />
          <Node x={172 + i * 308} y={468} width={284} height={62} size={29} text={value!} fill={NET} ink="#fff" opacity={on(i)} />
        </g>
      ))}
    </g>
  )
}

function Answer({ time, w }: Part) {
  return (
    <g>
      <g opacity={ramp(time, at('answer') + 2.4)}><Node x={260} y={438} width={260} height={74} size={46} text="200" fill={color.leaf} ink="#fff" /><Word x={260} y={512} anchor="middle" text={w.number} size={27} room={300} /></g>
      <g opacity={ramp(time, at('answer') + 3.8)}><Node x={680} y={438} width={300} height={74} size={34} text={w.menu} fill="#dfe9fb" /><Word x={680} y={512} anchor="middle" text={w.thing} size={27} room={340} /></g>
    </g>
  )
}

function Codes({ time, w }: Part) {
  return (
    <g>
      {CODES.map(([code, tone], i) => (
        <g key={code} opacity={ramp(time, at('codes') + 0.2 + i * 2.4)}>
          <Node x={172 + i * 308} y={432} width={250} height={74} size={46} text={code} fill={tone} ink="#fff" />
          <Word x={172 + i * 308} y={508} anchor="middle" text={[w.ok, w.none, w.broke][i]!} size={27} room={296} />
        </g>
      ))}
    </g>
  )
}

function Both({ time, w }: Part) {
  const all = time >= at('recap')
  return (
    <g>
      <Node x={140} y={454} width={210} height={112} size={30} text={w.browser} fill={NET} ink="#fff" /><Node x={820} y={454} width={210} height={112} size={30} text={w.server} fill={color.ink} ink="#fff" />
      <Arrow from={[260, 426]} to={[700, 426]} grow={all ? 1 : ramp(time, at('name') + 1.8, 0.9)} stroke={NET} /><Arrow from={[700, 486]} to={[260, 486]} grow={all ? 1 : ramp(time, at('name') + 4, 0.9)} stroke={color.leaf} />
      <Node x={480} y={426} height={42} size={27} text="request" fill="#fff" stroke={NET} opacity={all ? 1 : ramp(time, at('name') + 1.8)} /><Node x={480} y={486} height={42} size={27} text="response" fill="#fff" stroke={color.leaf} opacity={all ? 1 : ramp(time, at('name') + 4)} />
    </g>
  )
}

function Verbs({ time, w }: Part) {
  return (
    <g>
      {VERBS.map(([verb, tone], i) => (
        <g key={verb} opacity={ramp(time, at('verbs') + 0.1 + i * 2.1)}>
          <Node x={180} y={404 + i * 50} width={200} height={42} size={28} mono text={verb} fill={tone} ink="#fff" />
          <Word x={310} y={414 + i * 50} text={[w.asks, w.sends, w.takes][i]!} size={28} room={600} />
        </g>
      ))}
    </g>
  )
}

function Digits({ time, w }: Part) {
  return (
    <g>
      {[['2', w.good, color.leaf], ['4', w.you, '#c77700'], ['5', w.kitchen, color.sauce]].map(([digit, text, tone], i) => {
        const x = 172 + i * 308
        return (
          <g key={digit} opacity={ramp(time, at('digit') + 0.4 + i * 2)}>
            <rect x={x - 92} y={394} width={62} height={74} rx={9} fill={tone} />
            {[-26, 40].map((dx) => <rect key={dx} x={x + dx} y={394} width={62} height={74} rx={9} fill={color.track} />)}
            <text x={x - 61} y={447} fontSize={48} fontWeight={800} textAnchor="middle" fill="#fff">{digit}</text>
            {[5, 71].map((dx) => <text key={dx} x={x + dx} y={445} fontSize={40} fontWeight={700} textAnchor="middle" fill={color.muted}>x</text>)}
            <Word x={x} y={510} anchor="middle" text={text!} size={27} room={296} />
          </g>
        )
      })}
    </g>
  )
}

/** Three slips, and each of them says everything. */
function Again({ time, w }: Part) {
  return (
    <g>
      {[1, 2, 3].map((n, i) => (
        <g key={n} opacity={ramp(time, at('forget') + 1.4 + i * 1.2)}>
          <Word x={40} y={414 + i * 50} text={`${w.slip} ${n}`} size={27} room={140} weight={700} />
          {[['GET', 250, 120], ['/menu', 420, 180], [w.turkish, 640, 220], ['Leo', 846, 150]].map(([text, x, width]) => <Node key={text} x={x as number} y={404 + i * 50} width={width as number} height={40} size={25} text={text as string} fill={text === 'Leo' ? color.cheese : '#dfe9fb'} />)}
        </g>
      ))}
    </g>
  )
}

function Readers({ time, w }: Part) {
  const p = clamp((time - at('card') - 0.4) / 6)
  return (
    <g>
      {[1, 2, 3].map((n, i) => {
        const on = ramp(p, 0.14 + i * 0.3, 0.05)
        const x = 172 + i * 308
        return (
          <g key={n} opacity={0.25 + on * 0.75}>
            <path d={`M${x - 46} 424Q${x} 382 ${x + 46} 424Q${x} 466 ${x - 46} 424Z`} fill="#fff" stroke={color.ink} strokeWidth={5} /><circle cx={x} cy={424} r={15} fill={on > 0.5 ? color.sauce : color.muted} />
            <Word x={x} y={502} anchor="middle" text={w.reads} size={27} room={280} opacity={on} />
          </g>
        )
      })}
      <Mark x={926} y={400} ok={false} opacity={ramp(p, 0.9, 0.1)} />
    </g>
  )
}
