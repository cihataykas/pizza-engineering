import { clamp, during, ease, follow, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Person, WAITER } from '../../../shop/People'
import { Phone } from '../../../shop/Phone'
import { Pizza } from '../../../shop/Pizza'
import { Park } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: {
    garden: 'Garden', house: 'House', garage: 'Garage', cellar: 'Cellar', keys: 'All your keys,\nplease!', may: 'May I bring it\nto the table?', yes: 'Yes!', no: 'No, thanks', angry: 'Hey!',
    camera: 'Camera', place: 'Location', people: 'Contacts', app: 'App', phone: 'Phone', you: 'You', ask: 'asks', allow: 'Allow', deny: 'Don’t allow', again: 'Ask again', settings: 'Settings', silent: 'no question',
    why: ['Find the', 'nearest truck?'],
  },
  tr: {
    garden: 'Bahçe', house: 'Ev', garage: 'Garaj', cellar: 'Kiler', keys: 'Bütün anahtarlar\nlütfen!', may: 'Masaya\nbırakayım mı?', yes: 'Evet!', no: 'Hayır, sağ ol', angry: 'Hey!',
    camera: 'Kamera', place: 'Konum', people: 'Rehber', app: 'Uygulama', phone: 'Telefon', you: 'Sen', ask: 'sorar', allow: 'İzin ver', deny: 'İzin verme', again: 'Yeniden sor', settings: 'Ayarlar', silent: 'soru çıkmaz',
    why: ['En yakın kamyonu', 'bulalım mı?'],
  },
} satisfies Record<Lang, Record<string, string | string[]>>
type Words = (typeof words)[Lang]

const [GATE, TABLE, HOME] = [372, 610, 838]
const WAIT = 286

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const refused = time >= at('no') && time < at('name')
  const named = time >= at('name')
  const recap = time >= at('recap')

  const courier = follow([
    [0.6, 60], [3.4, WAIT], [at('barge') + 0.6, WAIT], [at('barge') + 3.4, TABLE - 74], [at('early') - 0.01, TABLE - 74],
    [at('early'), WAIT], [at('yes') + 2, WAIT], [at('yes') + 4.4, TABLE - 74], [at('no') - 0.01, TABLE - 74], [at('no'), WAIT],
    [at('recap'), WAIT], [at('recap') + 3.2, WAIT], [at('recap') + 5.4, TABLE - 74],
  ], time, ease)
  const gate = follow([
    [at('barge') + 0.2, 0], [at('barge') + 1.2, 1], [at('early') - 0.01, 1], [at('early'), 0], [at('yes') + 1, 0], [at('yes') + 2, 1], [at('no') - 0.01, 1], [at('no'), 0],
    [at('recap') + 2.2, 0], [at('recap') + 3.2, 1],
  ], time, ease)
  const handed = refused ? ease(clamp((time - at('no') - 3) / 1.8)) : 0
  const owner = refused ? mix(TABLE + 130, GATE + 122, ease(clamp((time - at('no')) / 2))) : TABLE + 130
  const placed = (time >= at('barge') + 3.2 && time < at('early')) || (time >= at('yes') + 4.2 && time < at('no')) || time >= at('recap') + 5.2
  const upset = time >= at('barge') + 1.4 && time < at('ask')
  const walking = (from: number, to: number) => time > from && time < to
  const carrying = !placed && handed === 0

  return (
    <>
      <Park>
        <House />
        <Table x={TABLE} pizza={placed} />
        <Person x={owner} y={352} look={3} time={time} scale={0.92} facing={-1} mood={upset ? -1 : handed > 0.9 || placed ? 1 : 0.4}
          walking={refused && walking(at('no'), at('no') + 2)} arms={handed > 0.9 ? 'hold' : upset ? 'point' : 'down'} />
        {!named || recap ? (
          <>
            <Person x={courier} y={356} look={WAITER} time={time} scale={0.92} mood={upset && time < at('early') ? 0.2 : 0.8} arms={carrying ? 'hold' : 'down'}
              walking={walking(0.6, 3.4) || walking(at('barge') + 0.6, at('barge') + 3.4) || walking(at('yes') + 2, at('yes') + 4.4) || walking(at('recap') + 3.2, at('recap') + 5.4)} />
            {carrying && <Pizza x={courier} y={300} size={29} order={0} baked={1} steam={time} />}
          </>
        ) : null}
        <Fence gate={gate} />
        {handed > 0 && <Pizza x={mix(WAIT + 10, owner - 4, handed)} y={300 - Math.sin(handed * Math.PI) * 74} size={29} order={0} baked={1} />}

        <Bubble x={owner} y={186} shift={0} text={w.angry} size={27} opacity={ramp(time, at('barge') + 1.8) * show('barge', 'early')} />
        <Bubble x={WAIT} y={190} shift={-30} text={w.keys} opacity={show('early', 'ask')} />
        {show('early', 'ask') > 0 && [w.garden, w.house, w.garage, w.cellar].map((name, i) => (
          <Key key={name} x={92 + i * 122} y={50} name={name} opacity={ramp(time, at('early') + 1 + i * 0.4) * show('early', 'ask')} />
        ))}
        <Bubble x={WAIT} y={190} shift={-20} text={w.may} opacity={ramp(time, at('ask') + 1.6) * show('ask', 'yes') + show('no', 'name') * (1 - ramp(time, at('no') + 2.4)) + ramp(time, at('recap') + 0.6) * (1 - ramp(time, at('recap') + 3))} />
        <Bubble x={owner} y={186} shift={0} text={w.yes} size={27} opacity={show('yes', 'no') + ramp(time, at('recap') + 1.8) * (1 - ramp(time, at('recap') + 4.4))} />
        <Bubble x={owner} y={186} shift={50} text={w.no} size={25} opacity={ramp(time, at('no') + 1.6) * show('no', 'name') * (1 - ramp(time, at('no') + 4.6))} />

        {named && !recap && <Screen time={time} w={w} lang={lang} />}
        <Plate x={610} y={44} size={32} text="Permissions" opacity={show('name', 'system')} />
        <Plate x={610} y={44} size={32} text="Permissions" opacity={show('recap')} />
      </Park>

      <Board>
        {!named ? <Gates time={time} w={w} /> :
          time < at('system') || recap ? <Doors time={time} w={w} /> :
            time < at('once') ? <Asking time={time} w={w} /> : <Later time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('early'), at('no'), at('name'), at('recap')]} />
    </>
  )
}

function House() {
  return (
    <g>
      <rect x={GATE - 4} y={290} width={600} height={40} fill="#9fd08f" />
      <path d={`M${GATE} 330V318Q560 306 960 316V368H${GATE - 30}Z`} fill="#8cc47d" />
      <rect x={HOME - 78} y={150} width={210} height={172} fill="#fdf1d8" />
      <path d={`M${HOME - 98} 154L${HOME + 24} 70L${HOME + 150} 154Z`} fill={color.brick} />
      <path d={`M${HOME - 98} 154L${HOME + 24} 70L${HOME + 40} 80L${HOME - 70} 158Z`} fill={color.brickDark} />
      <rect x={HOME + 32} y={218} width={58} height={104} rx={4} fill={color.woodDark} />
      <circle cx={HOME + 44} cy={272} r={4} fill={color.cheese} />
      <rect x={HOME - 52} y={190} width={58} height={50} rx={3} fill="#bfe0ec" stroke={color.woodDark} strokeWidth={5} />
      <path d={`M${HOME - 23} 190V240M${HOME - 52} 215H${HOME + 6}`} stroke={color.woodDark} strokeWidth={4} />
      <g fill={color.sauce}>
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={HOME - 46 + i * 16} cy={248} r={7} />)}
      </g>
    </g>
  )
}

function Table({ x, pizza }: { x: number; pizza: boolean }) {
  return (
    <g>
      <path d={`M${x - 6} 280H${x + 6}L${x + 9} 344H${x - 9}Z`} fill={color.woodDark} />
      <path d={`M${x} 280V150`} stroke="#f4f8f7" strokeWidth={6} />
      <path d={`M${x - 76} 172Q${x} 104 ${x + 76} 172Q${x + 50} 162 ${x + 26} 172Q${x} 162 ${x - 26} 172Q${x - 50} 162 ${x - 76} 172Z`} fill={color.sauce} />
      <path d={`M${x - 26} 172Q${x - 20} 138 ${x} 137Q${x + 20} 138 ${x + 26} 172Q${x} 162 ${x - 26} 172Z`} fill="#fffaf0" />
      <ellipse cx={x} cy={280} rx={58} ry={13} fill={color.woodDark} />
      <ellipse cx={x} cy={276} rx={58} ry={13} fill="#c48a52" />
      {pizza && <Pizza x={x} y={268} size={34} order={0} baked={1} />}
    </g>
  )
}

/** A white fence. The gate is on the left and swings open. */
function Fence({ gate }: { gate: number }) {
  const post = (x: number) => <path key={x} d={`M${x} 362V306L${x + 8} 296L${x + 16} 306V362Z`} fill="#fff" stroke="#b9cbc5" strokeWidth={2} />
  return (
    <g>
      <path d={`M${GATE + 74} 316H960M${GATE + 74} 342H960`} stroke="#e6eeec" strokeWidth={9} />
      {Array.from({ length: 20 }, (_, i) => post(GATE + 82 + i * 27))}
      <g transform={`translate(${GATE} 0) scale(${mix(1, 0.14, gate)} 1)`}>
        <path d="M0 316H76M0 342H76" stroke="#dbe6e2" strokeWidth={9} />
        {[4, 30, 56].map((x) => post(x))}
      </g>
      <rect x={GATE - 12} y={284} width={14} height={80} rx={3} fill={color.counter} />
      <rect x={GATE + 72} y={284} width={14} height={80} rx={3} fill={color.counter} />
    </g>
  )
}

function Key({ x, y, name, opacity }: { x: number; y: number; name: string; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-54} y={-40} width={108} height={76} rx={10} fill="#fffdf6" />
      <g fill="none" stroke="#c9922a" strokeWidth={6} strokeLinecap="round">
        <circle cx={-22} cy={-16} r={10} />
        <path d="M-11-16H26M14-16V-6M26-16V-4" />
      </g>
      <text y={26} fontSize={22} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
    </g>
  )
}

/** What the phone shows: an app, the question, or the settings. */
function Screen({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const asked = ramp(time, at('system') + 1) * (time < at('once') ? 1 : 0)
  const answered = time >= at('system') + 4.2
  const settings = time >= at('settings')
  const flip = ramp(time, at('settings') + 2.6)
  const back = ramp(time, at('settings') + 5.2)
  const on = flip * (1 - back)
  const size = lang === 'tr' ? 20 : 22
  return (
    <Phone x={96} y={26} width={232} height={318} fill="#e5efe9">
      <path d="M-10 90L90 40L150 130L260 70M40-10L70 150L20 330M150 130L190 330" stroke="#fff" strokeWidth={16} fill="none" />
      <rect x={96} y={166} width={64} height={52} fill="#b7d9b0" />
      <g opacity={settings ? 0 : 1}>
        <circle cx={116} cy={236} r={26} fill="#4b6cb0" opacity={answered && time < at('once') ? 0.3 : 0} />
        <circle cx={116} cy={236} r={11} fill="#4b6cb0" stroke="#fff" strokeWidth={4} opacity={answered && time < at('once') ? 1 : 0} />
      </g>
      {time < at('system') && [w.camera, w.place, w.people].map((name, i) => (
        <g key={name} transform={`translate(16 ${34 + i * 92})`} opacity={ramp(time, at('name') + 1.6 + i * 0.7)}>
          <rect width={200} height={72} rx={14} fill="#fff" />
          <Lock x={36} y={34} open={0} />
          <text x={68} y={45} fontSize={25} fontWeight={700} fill={color.ink}>{name}</text>
        </g>
      ))}
      {time >= at('once') && !settings && (
        <g transform="translate(116 236)" opacity={ramp(time, at('once') + 2.4)}>
          <circle r={24} fill="#fff" stroke={color.sauce} strokeWidth={5} />
          <circle r={9} fill={color.muted} />
          <path d="M-16 16L16-16" stroke={color.sauce} strokeWidth={5} />
        </g>
      )}
      {asked > 0 && !answered && (
        <g opacity={asked}>
          <rect width={232} height={318} fill="#0d231e" opacity={0.4} />
          <rect x={12} y={74} width={208} height={184} rx={16} fill="#fff" />
          <text x={116} y={106} fontSize={23} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.place}</text>
          {w.why.map((line, i) => <text key={line} x={116} y={134 + i * 25} fontSize={size} textAnchor="middle" fill={color.ink}>{line}</text>)}
          <rect x={24} y={172} width={184} height={36} rx={9} fill={time > at('system') + 3.6 ? color.leaf : color.counter} />
          <text x={116} y={198} fontSize={22} fontWeight={700} textAnchor="middle" fill="#fff">{w.allow}</text>
          <rect x={24} y={214} width={184} height={36} rx={9} fill={color.track} />
          <text x={116} y={240} fontSize={22} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.deny}</text>
        </g>
      )}
      {settings && (
        <g>
          <rect width={232} height={318} fill="#fffdf6" />
          <rect width={232} height={50} fill={color.ink} />
          <text x={116} y={34} fontSize={24} fontWeight={700} textAnchor="middle" fill="#fff">{w.settings}</text>
          {[w.camera, w.place, w.people].map((name, i) => {
            const amount = i === 1 ? on : i === 0 ? 1 : 0
            return (
              <g key={name} transform={`translate(0 ${72 + i * 70})`}>
                <text x={18} y={33} fontSize={24} fontWeight={650} fill={color.ink}>{name}</text>
                <rect x={150} y={8} width={64} height={34} rx={17} fill={amount > 0.5 ? color.leaf : color.muted} />
                <circle cx={mix(167, 197, amount)} cy={25} r={13} fill="#fff" />
                <path d="M18 60H214" stroke={color.track} strokeWidth={3} />
              </g>
            )
          })}
        </g>
      )}
    </Phone>
  )
}

function Lock({ x, y, open }: { x: number; y: number; open: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-11-4V-14A11 11 0 0 1 11-14V-4" transform={`rotate(${open * -38} -11 -4)`} fill="none" stroke={open > 0.5 ? color.leaf : color.ink} strokeWidth={6} />
      <rect x={-17} y={-5} width={34} height={27} rx={5} fill={open > 0.5 ? color.leaf : color.ink} />
      <circle cy={7} r={4} fill="#fff" />
    </g>
  )
}

/** The question, the answer, and the way that follows. */
function Gates({ time, w }: { time: number; w: Words }) {
  const barge = time < at('early')
  const early = !barge && time < at('ask')
  const no = time >= at('no')
  const answer = early ? ramp(time, at('early') + 3.4) : no ? ramp(time, at('no') + 1.8) : ramp(time, at('yes') + 0.4)
  const good = !early && !no
  const asked = barge ? 0 : no ? 1 : early ? 1 : ramp(time, at('ask') + 1.6)
  const done = barge ? ramp(time, at('barge') + 3) : no ? ramp(time, at('no') + 4.6) : early ? 0 : ramp(time, at('yes') + 4.2)
  return (
    <g>
      <Node x={176} y={452} width={210} height={76} text={barge ? '—' : early ? '4 × ?' : '1 × ?'} size={34} fill={asked > 0.5 ? color.ink : '#fff'} ink={asked > 0.5 ? '#fff' : color.inkSoft} dashed={barge} stroke={barge ? color.sauce : 'none'} />
      <Mark x={176} y={504} ok={false} opacity={barge ? ramp(time, at('barge') + 1.6) : 0} />
      <Arrow from={[292, 452]} to={[372, 452]} opacity={barge ? 0.25 : asked} />
      <g opacity={barge ? 0.25 : Math.max(0.25, answer)}>
        <Node x={480} y={452} width={194} height={76} text={barge || answer < 0.1 ? '?' : good ? w.yes : w.no} size={good ? 31 : 25} fill={barge || answer < 0.1 ? color.track : good ? color.leaf : color.sauce} ink={barge || answer < 0.1 ? color.ink : '#fff'} />
      </g>
      <Arrow from={[588, 452]} to={[668, 452]} opacity={Math.max(0.25, done)} />
      <g transform="translate(790 452)">
        <rect x={-104} y={-44} width={208} height={88} rx={9} fill={color.track} />
        <g opacity={done}><Pizza x={-34} y={2} size={42} order={0} baked={1} /></g>
        <Mark x={58} y={0} ok={!barge} r={22} opacity={done} />
      </g>
    </g>
  )
}

function Doors({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {[w.camera, w.place, w.people].map((name, i) => {
        const x = 176 + i * 304
        const open = time >= at('recap') && i === 1 ? ramp(time, at('recap') + 2.4) : 0
        return (
          <g key={name} opacity={time >= at('recap') ? 1 : ramp(time, at('name') + 1.6 + i * 0.7)}>
            <rect x={x - 124} y={400} width={248} height={100} rx={10} fill={color.track} stroke={open > 0.5 ? color.leaf : 'none'} strokeWidth={4} />
            <Lock x={x - 82} y={448} open={open} />
            <text x={x + 26} y={459} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{name}</text>
          </g>
        )
      })}
    </g>
  )
}

/** App, phone, person. The answer stays with the phone. */
function Asking({ time, w }: { time: number; w: Words }) {
  const t = time - at('system')
  const answer = ramp(t, 4.2)
  const kept = ramp(t, 5)
  return (
    <g>
      <Node x={140} y={430} width={200} height={66} text={w.app} size={27} fill={color.counter} ink="#fff" />
      <Node x={480} y={430} width={200} height={66} text={w.phone} size={27} fill={color.ink} ink="#fff" />
      <Node x={820} y={430} width={200} height={66} text={w.you} size={27} />
      <Arrow from={[246, 430]} to={[372, 430]} grow={ramp(t, 0.4, 0.7)} />
      <Arrow from={[586, 418]} to={[712, 418]} grow={ramp(t, 1.4, 0.7)} />
      <Arrow from={[712, 444]} to={[586, 444]} grow={answer} opacity={answer} stroke={color.leaf} />
      <Node x={480} y={496} width={250} height={48} text={`${w.place}: ✓`} size={26} fill={color.leaf} ink="#fff" opacity={kept} />
    </g>
  )
}

/** After a clear no: silence, until the person opens the settings. */
function Later({ time, w }: { time: number; w: Words }) {
  const settings = time >= at('settings')
  const t = time - (settings ? at('settings') : at('once'))
  const open = settings ? ramp(t, 2.6) * (1 - ramp(t, 5.2)) : 0
  return (
    <g>
      <Node x={160} y={440} width={236} height={66} text={settings ? w.you : w.again} size={27} fill={settings ? color.track : color.counter} ink={settings ? color.ink : '#fff'} />
      <Arrow from={[284, 440]} to={[380, 440]} grow={ramp(t, 1, 0.7)} />
      <Node x={490} y={440} width={204} height={66} text={settings ? w.settings : w.phone} size={27} fill={color.ink} ink="#fff" />
      <Arrow from={[598, 440]} to={[690, 440]} grow={ramp(t, 1.9, 0.7)} stroke={settings ? color.ink : color.muted} />
      <rect x={700} y={396} width={236} height={88} rx={10} fill={color.track} stroke={open > 0.5 ? color.leaf : color.sauce} strokeWidth={4} opacity={ramp(t, 2)} />
      <g opacity={ramp(t, 2)}>
        <Lock x={742} y={438} open={open} />
        <text x={842} y={449} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.place}</text>
      </g>
      {!settings && <text x={490} y={508} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={ramp(t, 2.6)}>{w.silent}</text>}
    </g>
  )
}
