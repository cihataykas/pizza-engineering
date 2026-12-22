import { during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { CodeCard } from '../../../shop/Code'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color, orderColor } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Mozzarella } from '../../../shop/Props'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { code, script } from './script'

const { at } = script
const words = {
  en: { cook: 'Cook', see: 'sees', take: 'takes', yes: 'Yes!', none: 'None left', had: 'In stock', promised: 'Promised', wait: 'waits', gap: 'the gap' },
  tr: { cook: 'Aşçı', see: 'görüyor:', take: 'alıyor', yes: 'Var!', none: 'Kalmadı', had: 'Eldeki', promised: 'Söz', wait: 'bekliyor', gap: 'boşluk' },
} satisfies Record<Lang, Record<string, string>>

const COOKS = [376, 592] as const
const MIDDLE = 484

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const after = (id: string, wait = 0) => time >= at(id) + wait
  const locked = after('key')

  // The unlucky round: both reach, the first cook ends up with it.
  const grab = ease(ramp(time, at('clash') + 1, 1)) * (locked ? 0 : 1)
  // The round with a key.
  const taken = ease(ramp(time, at('first') + 3.4, 1)) * (locked ? 1 : 0)
  const moved = Math.max(grab, taken)
  const keyAt = !after('first', 0.6) ? 0
    : !after('first', 5) ? -ramp(time, at('first') + 0.6)
    : !after('second', 0.6) ? -1 + ramp(time, at('first') + 5)
    : !after('second', 4.8) ? ramp(time, at('second') + 0.6)
    : 1 - ramp(time, at('second') + 4.8)
  const lost = !locked && after('clash', 2)
  const looking = (after('look') && !after('promise')) || (locked && after('first', 1.4))

  return (
    <>
      <Room
        time={time}
        back={COOKS.map((x, i) => {
          const reaching = !locked ? after('clash', 0.6) && !after('clash', 3) : i === 0 ? after('first', 2.8) && !after('first', 4.6) : false
          return (
            <g key={x} transform={i === 1 && reaching ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
              <Cook x={x} time={time} seed={i * 1.9} pose={reaching ? 'reaching' : 'standing'} look={looking ? (i ? -1 : 1) : 0}
                scarf={i ? '#e0a326' : undefined} skin={i ? '#8a5a3c' : undefined} mood={i === 1 && lost ? -1 : 0.8} />
            </g>
          )
        })}
        front={
          <>
            <Mozzarella x={mix(MIDDLE, COOKS[0] + 40, moved)} y={COUNTER_Y - 10} />
            {locked && <KeyRack x={MIDDLE} y={COUNTER_Y - 128 - (1 - ramp(time, at('key') + 0.5)) * 20} opacity={ramp(time, at('key') + 0.5)} />}
            {locked && <Key x={MIDDLE + keyAt * 82} y={COUNTER_Y - 116 + Math.abs(keyAt) * 64} opacity={ramp(time, at('key') + 0.5)} />}
            {[0, 1].map((i) => {
              const fed = i === 0 && (locked ? after('second') : after('clash', 4))
              return (
                <g key={i}>
                  <Person x={70 + i * 118} y={362 + i * 2} look={i} time={time} arms={fed ? 'hold' : 'down'}
                    mood={fed ? 1 : i === 1 && lost ? -1 : after('promise') && !locked ? 0.8 : 0} />
                  {fed && <Pizza x={70} y={300} size={31} order={0} baked={1} steam={time} />}
                </g>
              )
            })}
          </>
        }
      />
      {COOKS.map((x, i) => (
        <Bubble key={x} x={x} y={88} text={w.yes} size={26} opacity={show('promise', 'clash')} shift={i ? 14 : -14} />
      ))}
      <Bubble x={COOKS[1]} y={88} text={w.none} opacity={ramp(time, at('second') + 2.6) * show('second', 'name')} />
      <Mark x={188} y={186} ok={false} r={20} opacity={lost ? ramp(time, at('clash') + 2.6) : 0} />
      <Plate x={484} y={48} size={34} text="Race condition" opacity={show('name', 'gap') + show('recap')} />

      <Board>
        <Steps time={time} w={w} locked={locked && (time < at('name') || time >= at('recap'))} />
      </Board>
      <CodeCard source={code} title="SQL" opacity={show('code', 'blind')} size={23} />
      <Cut time={time} at={[at('key'), at('name'), at('recap')]} />
    </>
  )
}

function KeyRack({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-30} y={-12} width={60} height={20} rx={4} fill={color.wood} />
      <circle cy={4} r={4} fill={color.woodDark} />
    </g>
  )
}

function Key({ x, y, opacity }: { x: number; y: number; opacity: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity} fill="none" stroke="#b27a08" strokeWidth={13} strokeLinecap="round">
      {(['#8a5d05', '#f2b632'] as const).map((tone, i) => (
        <g key={tone} stroke={tone} strokeWidth={i ? 6 : 11}>
          <circle cy={10} r={11} />
          <path d="M0 22V52M0 50H11M0 38H9" />
        </g>
      ))}
    </g>
  )
}

/** What each cook does, from left to right, and what is left on the shelf. */
function Steps({ time, w, locked }: { time: number; w: (typeof words)[Lang]; locked: boolean }) {
  const replay = time >= at('name')
  const t = (id: string, wait: number) => (replay ? 1 : ramp(time, at(id) + wait))
  const boxes = locked
    ? [
        [{ x: 270, text: `${w.see} 1`, on: t('first', 1.8) }, { x: 420, text: w.take, on: t('first', 3.4) }],
        [{ x: 270, text: w.wait, on: t('first', 1.8), soft: true }, { x: 600, text: `${w.see} 0`, on: t('second', 1.8) }],
      ]
    : [
        [{ x: 270, text: `${w.see} 1`, on: t('look', 1.5) }, { x: 600, text: w.take, on: t('clash', 1.4) }],
        [{ x: 290, text: `${w.see} 1`, on: t('look', 1.5) }, { x: 620, text: w.take, on: t('clash', 1.4) }],
      ]
  const promised = locked ? (replay || time >= at('first') + 3.8 ? 1 : 0) : replay || time >= at('promise') + 0.6 ? 2 : 0
  const gap = during(script, time, 'gap', 'code')
  return (
    <g>
      {gap > 0 && (
        <g opacity={gap}>
          <rect x={366} y={384} width={160} height={138} rx={8} fill={color.cheese} opacity={0.6} />
          <text x={446} y={461} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.gap}</text>
        </g>
      )}
      {boxes.map((row, i) => {
        const y = 418 + i * 68
        return (
          <g key={i}>
            <RowLabel y={y + 9}>{w.cook} {i + 1}</RowLabel>
            {!gap && <path d={`M170 ${y}H720`} stroke={color.track} strokeWidth={8} strokeLinecap="round" />}
            {locked && i === 0 && (
              <rect x={194} y={y - 29} width={300} height={58} rx={10} fill="none" stroke="#e0a326" strokeWidth={4} opacity={t('first', 1)} />
            )}
            {row.map((box) => (
              <Node key={box.x} x={box.x} y={y} width={138} height={42} size={22} text={box.text} opacity={box.on}
                fill={'soft' in box ? '#fff' : orderColor[i as 0 | 1]} ink={'soft' in box ? color.inkSoft : '#fff'} stroke={'soft' in box ? color.muted : 'none'} dashed={'soft' in box} />
            ))}
          </g>
        )
      })}
      {[{ name: w.had, value: 1 }, { name: w.promised, value: promised }].map((row, i) => (
        <g key={row.name} fill={promised > 1 && i === 1 ? color.sauce : color.ink}>
          <text x={746} y={428 + i * 68} fontSize={24} fontWeight={650}>{row.name}</text>
          <text x={880} y={433 + i * 68} fontSize={40} fontWeight={750} textAnchor="middle">{row.value}</text>
        </g>
      ))}
      <Mark x={924} y={486} ok={promised < 2} opacity={promised > 0 ? 1 : 0} />
    </g>
  )
}
