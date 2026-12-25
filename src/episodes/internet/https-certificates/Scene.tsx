import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Word } from '../../../shop/GeometryParts'
import { Seal, Stamp } from '../../../shop/IosParts'
import { BrowserWindow, Carton, NET, OpenLock } from '../../../shop/InternetParts'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PlainWall } from '../../../shop/Station'
import { SmallShop, Street } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type W = (typeof words)[Lang]
interface Part { time: number; w: W }
const { at } = script
const REAL = 'napoli.example'
/** The letter l is a number 1 here. */
const COPY = 'napo1i.example'
const UNTIL = '2027-03-14'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const part = { time, w }
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('card') || (time >= at('check') && time < at('name')) ? <Shops {...part} />
        : time < at('check') ? <CityHall {...part} />
        : time >= at('look') && time < at('recap') ? <Pair {...part} />
        : <Browser {...part} />}
      <Plate x={770} y={50} size={34} text="Certificate" opacity={show('name', 'ca')} />
      <Plate x={776} y={50} size={25} text="Certificate authority" opacity={show('ca', 'days')} />
      <Plate x={770} y={50} size={38} text="HTTPS" opacity={show('recap')} />
      <Board>
        {time < at('box') ? <Alike {...part} />
          : time < at('card') ? <Wrong {...part} />
          : time < at('name') ? <Checks {...part} />
          : time < at('ca') || time >= at('recap') ? <Sum time={time} />
          : time < at('days') ? <Trusted {...part} />
          : time < at('honest') ? <Renewals {...part} />
          : time < at('look') ? <Proves {...part} />
          : <Letters {...part} />}
      </Board>
      <Cut time={time} at={[at('card'), at('check'), at('name'), at('look'), at('recap')]} />
    </>
  )
}

/** The ID card of a shop. */
function IdCard({ x, y, w, scale = 1, seal = 1, turn = 0, name = 'Napoli', until = UNTIL }: { x: number; y: number; w: W; scale?: number; seal?: number; turn?: number; name?: string; until?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <rect x={-146} y={-88} width={300} height={184} rx={14} fill="#0d231e" opacity={0.2} /><rect x={-150} y={-92} width={300} height={184} rx={14} fill="#fffdf6" stroke={color.counter} strokeWidth={5} />
      <path d="M-150-54V-78Q-150-92-136-92H136Q150-92 150-78V-54Z" fill={color.counter} /><Word x={0} y={-63} anchor="middle" text={w.id} size={26} room={270} fill={color.cheese} weight={750} />
      <Word x={-134} y={-22} text={w.name} size={20} room={150} fill={color.inkSoft} /><Word x={-134} y={8} text={name} size={30} room={170} weight={750} />
      <Word x={-134} y={42} text={w.until} size={20} room={150} fill={color.inkSoft} /><text x={-134} y={70} fontSize={25} fontWeight={700} fill={color.ink}>{until}</text>
      <circle cx={92} cy={24} r={36} fill="none" stroke={color.muted} strokeWidth={3} strokeDasharray="7 6" /><Seal x={92} y={24} r={36} opacity={seal} />
    </g>
  )
}

function Shops({ time, w }: Part) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const fake = time >= at('fake')
  const checking = time >= at('check')
  const give = ease(clamp((time - at('box') - 0.6) / 2))
  const stay = checking && !fake ? ramp(time, at('check') + 0.8) : 0
  const hand = fake ? ramp(time, at('fake') + 0.8) : 0
  return (
    <g>
      <Street />
      <SmallShop x={120} name="Napoli" /><SmallShop x={840} name="Napoli" />
      <Person x={262} y={362} look={OWNER} time={time} scale={0.94} mood={0.9} arms={stay ? 'hold' : 'wave'} />
      <Person x={698} y={362} look={5} time={time} scale={0.94} facing={-1} mood={fake ? -0.6 : 0.9} arms={hand ? 'hold' : 'wave'} />
      <Person x={480} y={362} look={1} time={time} facing={fake || give > 0 && !checking ? 1 : -1} mood={checking ? 0.8 : give >= 1 ? -0.4 : 0.1} arms={checking ? 'point' : give > 0 && give < 0.2 ? 'hold' : 'down'} />
      <Bubble x={480} y={170} text={w.which} opacity={ramp(time, 3) * show('open', 'box')} />
      {show('box', 'card') > 0 && <Carton x={mix(520, 660, give)} y={332} size={1.2} locked />}
      <Bubble x={698} y={170} text={w.thanks} opacity={ramp(time, at('box') + 2.8) * show('box', 'card')} />
      {stay > 0 && <g opacity={stay}><IdCard x={490} y={102} w={w} scale={0.86} /></g>}
      {hand > 0 && <g opacity={hand}><IdCard x={580} y={104} w={w} scale={0.86} seal={0} turn={2} /></g>}
      <Bubble x={262} y={180} shift={-40} text={w.come} opacity={checking && !fake ? ramp(time, at('check') + 4.6) : 0} />
      <Mark x={704} y={44} ok={false} r={26} opacity={fake ? ramp(time, at('fake') + 3) : 0} />
      <Plate x={366} y={150} text={w.stop} size={34} fill={color.sauce} opacity={fake ? ramp(time, at('fake') + 4) : 0} />
    </g>
  )
}

/** The city hall puts its seal on the card. */
function CityHall({ time, w }: Part) {
  const down = clamp((time - at('card') - 3) / 0.7)
  const up = clamp((time - at('card') - 4) / 0.8)
  return (
    <g>
      <PlainWall tint="#b3261e" />
      <Plate x={178} y={46} size={30} text={w.hall} />
      <rect x={60} y={90} width={92} height={118} rx={4} fill="#ffe9b0" stroke={color.woodDark} strokeWidth={7} /><path d="M106 90V208M60 148H152" stroke={color.woodDark} strokeWidth={5} />
      <Person x={250} y={356} look={WAITER} time={time} mood={0.7} arms={down > 0 && up < 1 ? 'point' : 'hold'} />
      <Person x={838} y={356} look={OWNER} time={time} mood={0.9} facing={-1} />
      <rect x={330} y={300} width={420} height={68} fill={color.wood} /><rect x={316} y={288} width={448} height={16} rx={5} fill={color.woodDark} />
      <IdCard x={540} y={176} w={w} scale={1.12} seal={down >= 1 ? 1 : 0} />
      <Stamp x={643} y={mix(60, 204, down) - up * 150} opacity={1 - up} />
    </g>
  )
}

function Page({ time }: { time: number }) {
  return (
    <g>
      <rect width={600} height={300} fill="#fff6e0" /><rect width={600} height={50} fill={color.counter} /><text x={20} y={35} fontSize={28} fontWeight={750} fill={color.cheese}>Napoli</text>
      {[0, 1, 2].map((i) => <Pizza key={i} x={78 + i * 128} y={140 + Math.sin(time * 1.4 + i) * 2} size={58} order={i} baked={0.9} />)}
    </g>
  )
}

function Browser({ time, w }: Part) {
  const pop = ramp(time, at('name') + 1)
  const honest = time >= at('honest') && time < at('look')
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      <BrowserWindow x={50} y={36} width={500} height={296} url={`https://${REAL}`} lock><Page time={time} /></BrowserWindow>
      <g opacity={pop}><path d="M138 46V20H624V106" stroke={NET} strokeWidth={5} strokeDasharray="12 10" fill="none" /><IdCard x={746} y={210} w={w} scale={1.15} name={REAL} /></g>
      {honest && <g opacity={ramp(time, at('honest') + 3)}><Plate x={300} y={286} size={44} text="?" fill="#d9930d" /></g>}
    </g>
  )
}

function Pair({ time, w }: Part) {
  const mark = ramp(time, at('look') + 3.6)
  return (
    <g>
      <rect width={960} height={368} fill="#dfe9f5" />
      {[REAL, COPY].map((url, i) => <BrowserWindow key={url} x={36 + i * 456} y={56} width={432} height={270} url={url} lock><Page time={time} /></BrowserWindow>)}
      <Plate x={252} y={336} size={24} text={w.real} fill={color.leaf} opacity={mark} /><Plate x={708} y={336} size={24} text={w.other} fill={color.sauce} opacity={mark} />
    </g>
  )
}

function Alike({ time, w }: Part) {
  return (
    <g>
      <Node x={250} y={436} width={300} height={76} size={40} text="Napoli" fill={color.ink} ink={color.cheese} /><Node x={710} y={436} width={300} height={76} size={40} text="Napoli" fill={color.ink} ink={color.cheese} />
      <text x={480} y={452} fontSize={48} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={ramp(time, 1.6)}>=</text>
      <Word x={480} y={516} anchor="middle" text={w.same} size={28} room={500} opacity={ramp(time, 1.6)} />
    </g>
  )
}

function Wrong({ time }: Part) {
  const p = ease(clamp((time - at('box') - 0.6) / 2))
  return (
    <g>
      <Arrow from={[250, 454]} to={[620, 454]} grow={p} stroke={color.sauce} width={6} /><Carton x={mix(210, 560, p)} y={490} size={1.6} locked />
      <Node x={760} y={454} width={240} height={76} size={36} text="Napoli" fill={color.ink} ink={color.cheese} /><Mark x={876} y={418} ok={false} r={24} opacity={ramp(p, 0.9, 0.1)} />
    </g>
  )
}

function Checks({ time, w }: Part) {
  const fake = time >= at('fake')
  const checking = time >= at('check')
  return (
    <g>
      {[[w.seal, fake ? w.none : w.known], [w.name, w.right], [w.until, w.fresh]].map(([name, text], i) => {
        const on = fake ? ramp(time, at('fake') + 1.8 + (i ? 0 : 0.6)) : checking ? ramp(time, at('check') + 0.8 + i * 1.3) : 0
        const ok = !(fake && i === 0)
        const x = 172 + i * 308
        return (
          <g key={i} opacity={fake && i > 0 ? 0.4 : 1}>
            <Word x={x} y={416} anchor="middle" text={name!} size={27} room={284} weight={700} />
            <Node x={x} y={466} width={284} height={62} size={28} text="?" stroke={color.muted} dashed opacity={1 - on} />
            <Node x={x} y={466} width={284} height={62} size={28} text={text!} fill={ok ? '#dcefe4' : '#fbe3de'} stroke={ok ? color.leaf : color.sauce} opacity={on} /><Mark x={x + 134} y={436} ok={ok} opacity={on} />
          </g>
        )
      })}
    </g>
  )
}

/** HTTPS is made of three things. */
function Sum({ time }: { time: number }) {
  const all = time >= at('recap')
  const on = (i: number) => all ? 1 : ramp(time, at('name') + [0.6, 3, 4][i]!)
  return (
    <g>
      <g opacity={on(0)}><Seal x={96} y={440} r={32} /><Word x={150} y={450} text="Certificate" size={29} room={170} weight={700} /></g>
      <text x={340} y={456} fontSize={42} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={on(1)}>+</text>
      <g opacity={on(1)}><OpenLock x={412} y={450} size={1.5} /><Word x={456} y={450} text="TLS" size={31} room={90} weight={700} /></g>
      <text x={556} y={456} fontSize={42} fontWeight={800} textAnchor="middle" fill={color.ink} opacity={on(2)}>+</text>
      <g opacity={on(2)}><Word x={592} y={450} text="HTTP" size={31} room={100} weight={700} /><text x={716} y={456} fontSize={42} fontWeight={800} textAnchor="middle" fill={color.ink}>=</text><Node x={840} y={441} width={190} height={72} size={40} text="HTTPS" fill={NET} ink="#fff" /></g>
    </g>
  )
}

function Trusted({ time, w }: Part) {
  const lit = ramp(time, at('ca') + 4)
  return (
    <g>
      <Word x={40} y={410} text={w.trust} size={27} room={560} weight={700} />
      {['CA 1', 'CA 2', 'CA 3'].map((name, i) => <g key={name}><Node x={130 + i * 200} y={466} width={180} height={64} size={30} text={name} fill={i === 1 && lit > 0.5 ? color.cheese : color.track} /><Seal x={66 + i * 200} y={466} r={17} /></g>)}
      <g opacity={lit}><path d="M330 502V518H790V504" fill="none" stroke={color.leaf} strokeWidth={5} /><Node x={790} y={466} width={270} height={64} size={28} text={REAL} fill="#dcefe4" stroke={color.leaf} /><Mark x={922} y={436} ok /></g>
    </g>
  )
}

/** One card after the other. A new one always comes before the old one has run out. */
function Renewals({ time, w }: Part) {
  const now = clamp((time - at('days') - 0.6) / 6.4) * 840
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const start = 50 + i * 200
        const y = i % 2 ? 462 : 400
        const on = ramp(now, i * 200 - 10, 24)
        return <g key={i} opacity={on}><rect x={start} y={y} width={240} height={48} rx={9} fill={i % 2 ? color.leaf : NET} /><Seal x={start + 30} y={y + 24} r={16} /><Word x={start + 134} y={y + 33} anchor="middle" text={w.renew} size={26} room={160} fill="#fff" weight={700} /></g>
      })}
      <path d={`M${50 + now} 388V522`} stroke={color.sauce} strokeWidth={5} strokeLinecap="round" /><path d={`M${50 + now} 388l-11-13h22Z`} fill={color.sauce} />
    </g>
  )
}

function Proves({ time, w }: Part) {
  return (
    <g>
      {[[w.yes, true], [w.no, false]].map(([text, ok], i) => (
        <g key={i} opacity={ramp(time, at('honest') + 0.8 + i * 2.6)}><Mark x={190} y={420 + i * 72} ok={!!ok} r={25} /><Word x={240} y={431 + i * 72} text={ok ? w.yes : w.no} size={33} room={640} weight={700} /><title>{text as string}</title></g>
      ))}
    </g>
  )
}

function Letters({ time }: Part) {
  const lit = ramp(time, at('look') + 3.6)
  return (
    <g>
      {[REAL, COPY].map((url, row) => (
        <g key={url}>
          {[...url].map((letter, i) => {
            const other = i === 4
            return <g key={i}><rect x={98 + i * 55} y={386 + row * 74} width={49} height={62} rx={7} fill={other && lit > 0.5 ? (row ? color.sauce : color.leaf) : color.track} /><text className="code" x={122 + i * 55} y={431 + row * 74} fontSize={38} fontWeight={700} textAnchor="middle" fill={other && lit > 0.5 ? '#fff' : color.ink}>{letter}</text></g>
          })}
          <Mark x={906} y={417 + row * 74} ok={row === 0} r={22} opacity={lit} />
        </g>
      ))}
    </g>
  )
}
