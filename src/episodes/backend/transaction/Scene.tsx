import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Coin, Till } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { script } from './script'

const { at } = script
const words = {
  en: { angry: 'Where is\nmy pizza?', fine: 'No pizza,\nno problem', guest: 'Ada', till: 'Till', orders: 'Orders', others: 'What others see', inside: 'What we are doing', draft: 'not final', mail: 'Email sent', undo: 'undo' },
  tr: { angry: 'Pizzam\nnerede?', fine: 'Param\nbende', guest: 'Ada', till: 'Kasa', orders: 'Sipariş', others: 'Başkaları bunu görür', inside: 'Bizim yaptığımız', draft: 'kesin değil', mail: 'E-posta gitti', undo: 'geri al' },
} satisfies Record<Lang, Record<string, string>>

const [ADA, TILL, TRAY, COOK] = [156, 398, 500, 600] as const
const PRICE = 90
const MONEY = { guest: 200, till: 500 }

/** One try: when it starts, when the oven answers, and how it ends. */
interface Try { start: number; oven: number; ok: boolean; tray: boolean }
const first: Try = { start: at('open') + 1, oven: at('fail') + 1, ok: false, tray: false }
const second: Try = { start: at('tray') + 1.4, oven: at('undo') + 1, ok: false, tray: true }
const third: Try = { start: at('done') + 0.3, oven: at('done') + 4, ok: true, tray: true }
const tryAt = (time: number) => (time < at('tray') ? first : time < at('done') ? second : third)

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const now = tryAt(time)
  const paid = ease(clamp((time - now.start) / 1.2))
  const settled = ease(clamp((time - now.oven - (now.ok ? 0.6 : 1.6)) / 1.2))
  const broken = now.ok ? 0 : ramp(time, now.oven, 0.6)
  const made = clamp((time - now.start - 0.6) / 1.6)
  const baking = made >= 1 && !(now.ok && time > now.oven)
  const served = now.ok && settled > 0.5
  const lost = !now.ok && !now.tray && broken > 0.5

  const from: [number, number] = [ADA + 24, 300]
  const mid: [number, number] = now.tray ? [TRAY, COUNTER_Y - 22] : [TILL, COUNTER_Y - 40]
  const end: [number, number] = !now.tray ? mid : now.ok ? [TILL, COUNTER_Y - 40] : from
  const coin = settled > 0 ? [mix(mid[0], end[0], settled), mix(mid[1], end[1], settled)] as const : [mix(from[0], mid[0], paid), mix(from[1], mid[1], paid)] as const
  const arc = Math.sin((settled > 0 ? settled : paid) * Math.PI) * 50
  const inTill = now.tray ? now.ok && settled >= 1 : paid >= 1

  return (
    <>
      <Room
        time={time}
        heat={1 - broken * 0.9}
        smoke={broken * (now.tray ? 1 - settled * 0.8 : 1)}
        back={<Cook x={COOK} time={time} pose={made > 0 && made < 1 ? 'making' : 'standing'} mood={broken > 0.5 ? -0.8 : 0.8} look={broken > 0.5 || baking ? 0.8 : -0.4} />}
        baking={baking && <Pizza x={818} y={252} size={27} order={0} baked={broken > 0.5 ? 0.2 : clamp((time - now.start - 2.2) / 1.6)} />}
        front={
          <>
            <Till x={TILL} y={COUNTER_Y - 7} value={String(MONEY.till + (inTill ? PRICE : 0))} />
            {now.tray && <Tray x={TRAY} y={COUNTER_Y - 7} />}
            {made > 0 && made < 1 && <Pizza x={COOK} y={COUNTER_Y - 12} size={38} order={0} made={made} />}
            <Person x={ADA} y={364} look={6} time={time} mood={served ? 1 : lost ? -1 : 0.4} arms={served || paid === 0 ? 'hold' : 'down'} />
            {!inTill && [0, 1, 2].map((i) => <Coin key={i} x={coin[0] + (i - 1) * 15} y={coin[1] - arc - (i === 1 ? 9 : 0)} r={12} />)}
            {now.ok && time > now.oven && (
              <Pizza x={mix(720, ADA, settled)} y={mix(240, 300, settled) - Math.sin(settled * Math.PI) * 46} size={34} order={0} baked={1} steam={time} />
            )}
          </>
        }
      />
      <Mark x={818} y={78} ok={now.ok} r={22} opacity={now.ok ? ramp(time, now.oven, 0.3) * show('done', 'name') : broken * (1 - ramp(time, at('done') - 0.3, 0.3))} />
      <Bubble x={ADA} y={194} shift={20} text={w.angry} opacity={ramp(time, at('fail') + 3) * show('fail', 'tray')} />
      <Bubble x={ADA} y={194} shift={20} text={w.fine} opacity={ramp(time, at('undo') + 3.8) * show('undo', 'done')} />
      <Plate x={440} y={50} size={36} text="Transaction" opacity={show('name', 'others') + show('recap')} />

      <Board>
        {time >= at('others') && time < at('outside') ? <Outsiders time={time} w={w} />
          : time >= at('outside') && time < at('recap') ? <Mail time={time} w={w} />
          : time >= at('words') && time < at('others') ? <Endings time={time} />
          : <Ledger time={time} w={w} now={now} paid={paid} settled={settled} ordered={now.ok ? time > now.oven : false} />}
      </Board>
      <Cut time={time} at={[at('tray'), at('done')]} />
    </>
  )
}

function Tray({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy={-3} rx={42} ry={8} fill="#8fa5a6" />
      <ellipse cy={-6} rx={42} ry={8} fill="#dfe9ea" />
      <ellipse cy={-6} rx={32} ry={5} fill="#c0d0d2" />
    </g>
  )
}

function Cell({ x, title, value, draft, bad = false }: { x: number; title: string; value: string; draft?: string; bad?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <text x={0} y={406} fontSize={23} fontWeight={650} fill={color.ink}>{title}</text>
      <rect y={418} width={210} height={62} rx={8} fill={color.track} stroke={bad ? color.sauce : 'none'} strokeWidth={4} />
      <text x={20} y={460} fontSize={34} fontWeight={750} fill={color.ink} opacity={draft ? 0.4 : 1}>{value}</text>
      {draft && (
        <>
          <path d="M88 449H112M105 442L112 449L105 456" stroke={color.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <rect x={122} y={426} width={78} height={46} rx={6} fill="#fff" stroke="#d9930d" strokeWidth={3} strokeDasharray="6 5" />
          <text x={161} y={460} fontSize={30} fontWeight={750} textAnchor="middle" fill="#8a5a00">{draft}</text>
        </>
      )}
    </g>
  )
}

/** Three numbers that must change together. A dashed box is a change that is not final yet. */
function Ledger({ time, w, now, paid, settled, ordered }: { time: number; w: (typeof words)[Lang]; now: Try; paid: number; settled: number; ordered: boolean }) {
  const moved = paid >= 1
  const final = now.tray ? now.ok && settled >= 1 : moved
  const open = now.tray && moved && settled < 1
  const undone = now.tray && !now.ok && settled >= 1
  const half = !now.tray && time > now.oven + 0.6
  const guest = MONEY.guest - (final ? PRICE : 0)
  const label = open ? w.draft : final && now.tray ? 'COMMIT' : undone ? 'ROLLBACK' : ''
  return (
    <g>
      <Cell x={30} title={w.guest} value={String(guest)} draft={open ? String(MONEY.guest - PRICE) : undefined} />
      <Cell x={264} title={w.till} value={String(MONEY.till + (final ? PRICE : 0))} draft={open ? String(MONEY.till + PRICE) : undefined} />
      <Cell x={498} title={w.orders} value={final && now.tray ? '1' : '0'} draft={open && ordered ? '1' : undefined} bad={half} />
      {half && [135, 369, 603].map((x, i) => <Mark key={x} x={x + 88} y={398} ok={i < 2} opacity={ramp(time, now.oven + 0.8 + i * 0.4, 0.3)} />)}
      {now.tray && (
        <>
          <path d={`M30 500H${708}`} stroke={open ? '#d9930d' : final ? color.leaf : undone ? color.sauce : color.track} strokeWidth={6} strokeLinecap="round" strokeDasharray={open ? '10 12' : undefined} />
          {label && <Node x={836} y={450} width={200} height={62} size={28} text={label} fill={open ? '#fff' : final ? color.leaf : color.sauce} ink={open ? '#8a5a00' : '#fff'} stroke={open ? '#d9930d' : 'none'} dashed={open} />}
        </>
      )}
    </g>
  )
}

/** The same half-done work, ended in the two possible ways. */
function Endings({ time }: { time: number }) {
  return (
    <g>
      {[true, false].map((keep, i) => {
        const y = 420 + i * 66
        const ended = ramp(time, at('words') + (keep ? 1.4 : 4), 0.4)
        const done = ended > 0.5
        const values = !done || keep ? [110, 590, 1] : [200, 500, 0]
        const tone = keep ? color.leaf : color.sauce
        return (
          <g key={i}>
            {values.map((value, n) => (
              <Node key={n} x={100 + n * 134} y={y} width={114} height={50} size={29} text={String(value)} fill={done ? color.track : '#fff'} stroke={done ? tone : '#d9930d'} dashed={!done} />
            ))}
            <Arrow from={[446, y]} to={[520, y]} stroke={tone} grow={ended} />
            <Node x={640} y={y} width={210} height={50} size={27} text={keep ? 'COMMIT' : 'ROLLBACK'} fill={tone} ink="#fff" opacity={ended} />
          </g>
        )
      })}
    </g>
  )
}

/** The same numbers from inside and from outside, until COMMIT. */
function Outsiders({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const step = clamp((time - at('others') - 1.2) / 3)
  const committed = time > at('others') + 6
  const mine = [MONEY.guest - (step > 0 ? PRICE : 0), MONEY.till + (step > 0.4 ? PRICE : 0), step > 0.8 ? 1 : 0]
  const theirs = committed ? [110, 590, 1] : [200, 500, 0]
  return (
    <g>
      {[mine, theirs].map((row, r) => (
        <g key={r}>
          <text x={28} y={427 + r * 66} fontSize={24} fontWeight={650} fill={color.ink}>{r ? w.others : w.inside}</text>
          {row.map((value, i) => (
            <Node key={i} x={390 + i * 130} y={418 + r * 66} width={112} height={50} size={28} text={String(value)}
              fill={r && committed ? color.leaf : r ? color.track : '#fff'} ink={r && committed ? '#fff' : color.ink} stroke={r ? 'none' : '#d9930d'} dashed={!r && !committed} />
          ))}
        </g>
      ))}
      <Node x={842} y={451} width={160} height={60} size={27} text="COMMIT" fill={color.leaf} ink="#fff" opacity={ramp(time, at('others') + 5.7, 0.4)} />
    </g>
  )
}

function Mail({ time, w }: { time: number; w: (typeof words)[Lang] }) {
  const back = ramp(time, at('outside') + 1.6, 1.4)
  const fly = ease(clamp((time - at('outside') - 1) / 2.4))
  return (
    <g>
      <rect x={28} y={388} width={440} height={130} rx={10} fill={color.track} />
      <text x={48} y={420} fontSize={23} fontWeight={650} fill={color.ink}>database</text>
      {[200, 500, 0].map((value, i) => (
        <Node key={i} x={112 + i * 134} y={470} width={112} height={56} size={29} text={String(back > 0.5 ? value : [110, 590, 1][i])} fill="#fff" stroke={back > 0.5 ? color.leaf : '#d9930d'} dashed={back <= 0.5} />
      ))}
      <path d="M470 372V532" stroke={color.muted} strokeWidth={3} strokeDasharray="8 8" />
      <Mark x={468} y={388} ok opacity={ramp(time, at('outside') + 3)} />
      <g transform={`translate(${mix(540, 700, fly)} ${456 - Math.sin(fly * Math.PI) * 24})`}>
        <rect x={-46} y={-30} width={92} height={60} rx={6} fill={color.cheese} stroke={color.ink} strokeWidth={3} />
        <path d="M-44-27L0 8L44-27" stroke={color.ink} strokeWidth={3} fill="none" />
      </g>
      <Arrow from={[770, 456]} to={[826, 456]} stroke={color.muted} opacity={fly} />
      <Mark x={866} y={456} ok={false} r={24} opacity={ramp(time, at('outside') + 4.4)} />
      <text x={700} y={518} fontSize={23} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={fly}>{w.mail}</text>
    </g>
  )
}
