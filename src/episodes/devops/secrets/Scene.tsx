import { clamp, during, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Paper } from '../../../shop/Props'
import { Bench, PlainWall } from '../../../shop/Station'
import { Safe } from '../../../shop/Street'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { sauce: 'Sauce', tomato: 'tomato', basil: 'basil', secret: 'secret', honey: 'honey', pepper: 'pepper', safe: 'in the safe', wall: 'Wall', photo: 'Photo', vault: 'Safe', click: 'Click!', next: 'I need the secret.', history: 'History', now: 'Now', browser: 'browser', server: 'server', everyone: 'everyone can look', code: 'Code', store: 'Secret store', useless: 'useless now' },
  tr: { sauce: 'Sos', tomato: 'domates', basil: 'fesleğen', secret: 'gizli', honey: 'bal', pepper: 'biber', safe: 'kasada', wall: 'Duvar', photo: 'Fotoğraf', vault: 'Kasa', click: 'Klik!', next: 'Sır bana lazım.', history: 'Geçmiş', now: 'Şimdi', browser: 'tarayıcı', server: 'sunucu', everyone: 'herkes bakabilir', code: 'Kod', store: 'Secret kasası', useless: 'artık işe yaramaz' },
} satisfies Record<Lang, Record<string, string>>

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const after = (id: string, wait = 0) => time >= at(id) + wait
  const shot = at('photo') + 2.2
  const flash = clamp(1 - Math.abs(time - shot) / 0.3)
  const crossed = ramp(time, at('erase') + 0.8)
  const moved = after('wall', 0.8)
  const guest = ramp(time, at('photo') + 0.2, 1.4) * (1 - ramp(time, at('safe') - 0.6, 0.8))
  const visitor = ramp(time, at('wall') + 1.6, 1.2)
  const open = ramp(time, at('give') + 2.4) * (1 - ramp(time, at('name') - 0.8))
  const locked = after('safe', 2.6)
  const inHand = ramp(time, at('give') + 3.4) * (1 - ramp(time, at('name') - 1.6))

  return (
    <>
      <PlainWall />
      <Cook x={352} time={time} pose={inHand > 0.5 ? 'holding' : after('give', 1) && !after('name') ? 'reaching' : after('photo') ? 'standing' : 'making'}
        mood={guest > 0.5 && after('erase') ? -1 : 0.8} look={after('erase') && !after('give') ? 1 : after('give') ? -1 : 0} />
      <Bench x={262} width={210} />
      <Pizza x={418} y={250} size={34} order={0} made={0.6} />
      <Safe x={126} y={352} open={open}>
        {locked && <Node x={12} y={-64} width={78} height={44} text={w.pepper} size={22} fill="#fffdf6" />}
      </Safe>
      {inHand > 0 && <Node x={352} y={238} width={96} height={40} text={w.pepper} size={22} fill="#fffdf6" stroke={color.leaf} opacity={inHand} />}

      <Paper x={520} y={42} width={270} height={196}>
        <rect x={125} y={-9} width={20} height={20} rx={10} fill={color.sauce} />
        <text x={24} y={42} fontSize={30} fontWeight={750} fill={color.sauce}>{w.sauce}</text>
        <g fontSize={26} fontWeight={600} fill={color.ink}>
          <text x={24} y={84}>• {w.tomato}</text>
          <text x={24} y={120}>• {w.basil}</text>
          <text x={24} y={164}>
            • {w.secret}: <tspan fontWeight={750} fill={moved ? color.leaf : color.sauce}>{moved ? w.safe : w.honey}</tspan>
          </text>
        </g>
        {!moved && crossed > 0 && <path d={`M${lang === 'en' ? 128 : 106} 156h${(lang === 'en' ? 72 : 42) * crossed}`} stroke={color.ink} strokeWidth={6} strokeLinecap="round" />}
      </Paper>
      {guest > 0 && (
        <g opacity={Math.min(1, guest * 3)}>
          <Person x={mix(1010, 866, guest)} y={360} look={2} facing={-1} time={time} walking={guest < 1} arms="point" mood={after('photo', 2) ? 1 : 0} />
          <PhoneInHand x={mix(954, 810, guest)} y={270} />
        </g>
      )}
      {visitor > 0 && (
        <g opacity={(1 - ramp(time, at('give') - 0.5)) * Math.min(1, visitor * 3)}>
          <Person x={mix(1010, 866, visitor)} y={360} look={5} facing={-1} time={time} walking={visitor < 1} arms="point" mood={0} />
          <PhoneInHand x={mix(954, 810, visitor)} y={270} />
        </g>
      )}
      {flash > 0 && <path d="M808 214L818 244L848 230L828 256L856 272L824 276L830 308L808 284L786 308L792 276L760 272L788 256L768 230L798 244Z" fill="#fff" opacity={flash} />}
      <Bubble x={872} y={188} shift={-4} text={w.click} opacity={ramp(time, shot - 0.1, 0.3) * (1 - ramp(time, shot + 2))} />
      <Bubble x={352} y={88} shift={0} text={w.next} opacity={show('give', 'name') * (1 - inHand)} size={22} />
      <Plate x={190} y={60} size={36} text="Secrets" opacity={show('name', 'history') + show('recap')} />

      <Board>
        {show('history', 'browser') > 0 ? (
          <History time={time} w={w} />
        ) : show('browser', 'recap') > 0 ? (
          <Browser time={time} w={w} />
        ) : (
          <Places time={time} w={w} moved={moved} crossed={crossed > 0.5} shot={time > shot} locked={locked} />
        )}
      </Board>
    </>
  )
}

function PhoneInHand({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-6)`}>
      <rect x={-13} y={-24} width={26} height={44} rx={5} fill={color.ink} />
      <circle cx={-5} cy={-16} r={3.5} fill="#8fb7c4" />
    </g>
  )
}

/** Where the secret can be read right now. */
function Places({ time, w, moved, crossed, shot, locked }: {
  time: number; w: (typeof words)[Lang]; moved: boolean; crossed: boolean; shot: boolean; locked: boolean
}) {
  const named = time >= at('name')
  const places = [
    { x: 160, name: named ? w.code : w.wall, text: named ? 'PAYMENT_KEY' : moved ? w.safe : crossed ? '—' : w.honey, seen: !moved && !crossed, on: 1 },
    { x: 480, name: w.photo, text: w.honey, seen: !locked, on: shot ? 1 : 0 },
    { x: 800, name: named ? w.store : w.vault, text: '• • • • •', seen: false, on: locked ? 1 : 0 },
  ]
  return (
    <g>
      {places.map((p, i) => (
        <g key={p.name} opacity={0.28 + p.on * 0.72}>
          <text x={p.x} y={408} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{p.name}</text>
          <Node x={p.x} y={458} width={230} height={62} size={27} text={p.on ? p.text : ''} fill={p.on && p.seen ? '#fbe3de' : color.track} stroke={p.on && p.seen ? color.sauce : 'none'} />
          {i === 1 && locked ? (
            <g>
              <path d={`M${p.x - 40} 458h80`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
              <text x={p.x} y={520} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.leaf}>{w.useless}</text>
            </g>
          ) : (
            <Eye x={p.x} y={514} seen={p.seen} opacity={p.on} blink={Math.sin(time * 2)} />
          )}
        </g>
      ))}
    </g>
  )
}

function Eye({ x, y, seen, opacity, blink }: { x: number; y: number; seen: boolean; opacity: number; blink: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={seen ? color.sauce : color.leaf} strokeWidth={4} strokeLinecap="round">
      <path d="M-24 0Q0-20 24 0Q0 20-24 0Z" />
      <circle r={6} cx={blink * 3} fill={seen ? color.sauce : color.leaf} />
      {!seen && <path d="M-20 15L20-15" />}
    </g>
  )
}

function History({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const steps = ['KEY = "honey"', 'KEY = ""', 'KEY = env']
  const labels = ['v1', 'v2', 'v3']
  const find = ramp(time, at('history') + 4.5)
  return (
    <g>
      <RowLabel y={404}>{w.history}</RowLabel>
      <path d="M130 456H830" stroke={color.muted} strokeWidth={5} />
      {steps.map((text, i) => {
        const shown = ramp(time, at('history') + 0.6 + i * 1.1)
        return (
          <g key={i}>
            <Node x={180 + i * 300} y={456} width={236} height={56} mono size={24} text={text} fill={i === 0 ? '#fbe3de' : color.track} stroke={i === 0 ? color.sauce : color.muted} opacity={shown} />
            <text x={180 + i * 300} y={516} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={shown}>{labels[i]}{i === 2 ? ` · ${w.now}` : ''}</text>
          </g>
        )
      })}
      <g transform={`translate(${mix(830, 262, find)} ${mix(500, 476, find)})`} opacity={find} fill="none" stroke={color.ink} strokeWidth={6}>
        <circle r={24} fill="#fff" fillOpacity={0.3} />
        <path d="M18 18L40 40" strokeLinecap="round" />
      </g>
    </g>
  )
}

function Browser({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const go = ramp(time, at('browser') + 1, 1.6)
  return (
    <g>
      <Node x={150} y={446} width={200} height={90} size={27} text={w.server} fill={color.counter} ink="#fff" />
      <Arrow from={[264, 446]} to={[470, 446]} grow={go} />
      <Node x={mix(300, 410, go)} y={408} mono size={22} text="KEY" fill={color.cheese} opacity={go} />
      <g transform="translate(490 392)">
        <rect width={270} height={118} rx={9} fill="#fff" stroke={color.ink} strokeWidth={4} />
        <path d="M0 26H270" stroke={color.ink} strokeWidth={4} />
        <circle cx={16} cy={13} r={4} fill={color.sauce} />
        <circle cx={31} cy={13} r={4} fill="#d9930d" />
        <circle cx={46} cy={13} r={4} fill={color.leaf} />
        <text className="code" x={135} y={82} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.sauce} opacity={ramp(time, at('browser') + 2.8)}>KEY = honey</text>
      </g>
      <text x={625} y={532} fontSize={21} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.browser}: {w.everyone}</text>
      <Mark x={826} y={446} ok={false} r={26} opacity={ramp(time, at('browser') + 3.6)} />
    </g>
  )
}
