import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { BoltSign, MorningWindow, PinBoard, WifiSign } from '../../../shop/AndroidParts'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y, STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { Photo } from '../../../shop/Lessons'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import { Monitor } from '../../../shop/Shelf'
import { Battery } from '../../../shop/Truck'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const SCREEN = 610
const PAPER = '#fff6d6'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const board = time >= at('card')

  // Darkness: once in the first chapter, once while the card waits, once while the phone restarts.
  const dark = time < at('lost') ? ramp(time, at('off') + 0.7, 0.4)
    : time >= at('wait') && time < at('done') ? ramp(time, at('wait') + 2.6, 0.4)
      : time >= at('name') && time < at('needs') ? ramp(time, at('name') + 3, 0.4) * (1 - ramp(time, at('name') + 5, 0.4)) : 0
  const morning = (time >= at('lost') && time < at('card')) || time >= at('done')
  const internet = time >= at('done') + 0.4 && !(time >= at('retry') && time < at('retry') + 4.6)
  const power = dark < 0.5
  const ready = internet && power

  const early = clamp((time - at('open') - 1.2) / (at('off') + 0.6 - at('open') - 1.2)) * 4
  const late = clamp((time - at('done') - 2.4) / 2.6) * 10
  const recap = time >= at('recap') ? clamp((time - at('recap') - 3) / 2.2) * 10 : 0
  const retried = time >= at('retry') && time < at('time') ? clamp((time - at('retry') - 4.8) / 1.2) * 10 : 0
  const sent = Math.floor(time < at('card') ? early : time < at('done') ? 0 : time < at('name') ? late : time < at('needs') ? 10 : time < at('retry') ? 0 : time < at('time') ? retried : time < at('recap') ? 0 : recap)
  const working = (sent > 0 && sent < 10 && dark < 0.5 && !(time >= at('lost') && time < at('card')))
  const cookIn = time < at('off') ? 1 : time < at('lost') ? 1 - ramp(time, at('off') + 2.6, 0.7) : time < at('wait') ? 1 : time < at('done') ? 1 - ramp(time, at('wait') + 0.6, 0.6) : ramp(time, at('done') + 1.8, 0.6)
  const lost = time >= at('lost') && time < at('card')
  const pinned = board ? ramp(time, at('card') + 1.6, 0.7) : 0
  const away = time >= at('time') && time < at('recap')

  return (
    <>
      <Room
        time={time}
        heat={1 - dark}
        back={(
          <g>
            <MorningWindow opacity={morning ? 1 : 0} />
            {cookIn > 0 && <g opacity={cookIn}><Cook x={328} time={time} pose={lost ? 'standing' : working ? 'reaching' : 'standing'} look={lost ? 0 : 1} mood={lost ? -0.3 : 0.8} /></g>}
          </g>
        )}
        front={(
          <g>
            <Monitor x={SCREEN} y={COUNTER_Y - 4} width={166} height={72}>
              <rect width={166} height={72} fill={dark > 0.5 ? '#0d1a2b' : '#fbfdfc'} />
              {dark < 0.5 && (
                <g>
                  <text x={83} y={40} fontSize={34} fontWeight={750} textAnchor="middle" fill={lost ? color.sauce : color.ink}>{sent} / 10</text>
                  <rect x={18} y={52} width={130} height={10} rx={5} fill={color.track} />
                  <rect x={18} y={52} width={13 * sent} height={10} rx={5} fill={lost ? color.sauce : color.leaf} />
                </g>
              )}
            </Monitor>
          </g>
        )}
      />
      {!board && working && [0, 1, 2].map((i) => {
        const fly = ((time * 0.45 + i / 3) % 1)
        return <Photo key={i} x={SCREEN - 40 + i * 40} y={mix(128, 20, fly)} width={52} height={46} turn={(i - 1) * 8} opacity={Math.sin(fly * Math.PI)}><Pizza x={0} y={0} size={19} order={i} baked={0.9} /></Photo>
      })}
      <rect width={STAGE.width} height={STAGE.shop} fill="#0d1a2b" opacity={dark * 0.74} />
      {board && (
        <PinBoard x={392} y={24} width={318} height={104}>
          <Note x={90} y={mix(150, 12, pinned)} width={150} height={82} size={fitSize(w.job[0]!, 24, 130)} tone="#4b6cb0" lines={w.job} opacity={ramp(time, at('card') + 0.4)} />
          <circle cx={90} cy={16} r={7} fill={color.sauce} opacity={pinned} />
          <g opacity={time < at('wait') ? ramp(time, at('card') + 2.8) : 1}>
            <WifiSign x={210} y={40} on={internet} size={0.95} />
            <Mark x={210} y={80} r={15} ok={internet} />
          </g>
          <g opacity={time < at('wait') ? ramp(time, at('card') + 3.6) : 1}>
            <BoltSign x={276} y={38} on={power} size={1.05} />
            <Mark x={276} y={80} r={15} ok={power} />
          </g>
          {time >= at('needs') && time < at('retry') && [210, 276].map((x, i) => <circle key={x} cx={x} cy={38} r={30} fill="none" stroke={color.cheese} strokeWidth={6} opacity={Math.max(0, Math.sin(clamp((time - at('needs') - 1.6 - i) / 1.6) * Math.PI))} />)}
          <rect width={318} height={104} fill="#0d1a2b" opacity={dark * 0.3} />
        </PinBoard>
      )}
      {(time < at('off') || time >= at('lost')) && (time < at('wait') || time >= at('done')) && dark < 0.5 && <Person x={132} y={360} look={OWNER} time={time} mood={lost ? -0.4 : 0.8} arms={ready && time < at('name') && board ? 'wave' : time > at('card') && time < at('wait') ? 'point' : away ? 'wave' : 'down'} />}
      <Bubble x={330} y={90} shift={20} text={w.what} opacity={show('lost', 'card') * ramp(time, at('lost') + 1.4)} />
      <Bubble x={132} y={148} shift={10} text={w.go} opacity={show('done', 'name') * ramp(time, at('done') + 1)} />
      <Bubble x={132} y={148} shift={10} text={w.eight} opacity={show('time', 'recap') * ramp(time, at('time') + 0.8)} />
      <Plate x={821} y={318} size={27} text="WorkManager" opacity={show('name', 'needs') + show('recap')} />
      <Plate x={821} y={318} size={29} text="Constraints" opacity={show('needs', 'retry')} />
      <Plate x={821} y={318} size={29} text="Retry" opacity={show('retry', 'time')} />

      <Board>
        <g opacity={time < at('card') ? 1 : 0}>
          <RowLabel y={lost ? 436 : 466}>{w.photos}</RowLabel>
          <Tally x={190} y={lost ? 400 : 430} total={10} done={early} size={50} gap={14} fill={time >= at('off') + 0.7 ? color.sauce : color.leaf} />
          <Mark x={874} y={lost ? 425 : 455} r={24} ok={false} opacity={ramp(time, at('off') + 1.4)} />
          <g opacity={show('lost', 'card') * ramp(time, at('lost') + 2.6)}>
            <RowLabel y={506}>{w.written}</RowLabel>
            <Node x={340} y={497} width={240} height={54} size={27} text={w.none} fill="#fff" stroke={color.sauce} dashed />
          </g>
        </g>
        <g opacity={show('card', 'done')}>
          <RowLabel y={424}>{w.task}</RowLabel>
          <RowLabel y={496}>{w.needs}</RowLabel>
          <Node x={300} y={415} width={270} height={54} size={27} text={w.send} fill="#dbe4f5" stroke="#4b6cb0" opacity={ramp(time, at('card') + 0.8)} />
          {[[w.internet, internet], [w.power, power]].map(([text, ok], i) => (
            <g key={i} opacity={ramp(time, at('card') + 2.6 + i * 0.9)}>
              <Node x={265 + i * 250} y={487} width={200} height={54} size={27} text={String(text)} fill={ok ? '#e2f3e8' : '#fbe3df'} stroke={ok ? color.leaf : color.sauce} />
              <Mark x={362 + i * 250} y={464} r={17} ok={Boolean(ok)} />
            </g>
          ))}
          <Node x={794} y={451} width={210} height={84} size={29} text={w.waits} fill={color.cheese} stroke="#d9930d" opacity={ramp(time, at('wait') + 0.6)} />
          <Arrow from={[628, 451]} to={[680, 451]} opacity={ramp(time, at('wait') + 0.4)} />
        </g>
        <g opacity={show('done', 'name')}>
          <Node x={130} y={420} width={190} height={52} size={26} text={w.internet} fill="#e2f3e8" stroke={color.leaf} opacity={ramp(time, at('done') + 0.3)} />
          <Node x={350} y={420} width={190} height={52} size={26} text={w.power} fill="#e2f3e8" stroke={color.leaf} opacity={ramp(time, at('done') + 0.7)} />
          <Mark x={224} y={400} r={15} ok opacity={ramp(time, at('done') + 0.5)} />
          <Mark x={444} y={400} r={15} ok opacity={ramp(time, at('done') + 0.9)} />
          <Tally x={190} y={470} total={10} done={late} size={46} gap={14} fill={color.leaf} />
          <text x={28} y={501} fontSize={fitSize(w.photos, 26, 150)} fontWeight={650} fill={color.ink}>{w.photos}</text>
          <Mark x={830} y={493} r={22} ok opacity={ramp(time, at('done') + 5)} />
        </g>
        <Steps time={time} start={at('name')} items={[w.saved, w.restart, w.there]} pause={1.7} tick opacity={show('name', 'needs')} />
        <Steps time={time} start={at('recap')} items={[w.write, w.moment, w.done]} pause={1.6} tick opacity={show('recap')} />
        <g opacity={show('needs', 'retry')}>
          {[w.wifi, w.charging, w.battery].map((text, i) => (
            <g key={i} transform={`translate(${174 + i * 306} 0)`} opacity={ramp(time, at('needs') + 1.6 + i * 1)}>
              <rect x={-138} y={388} width={276} height={136} rx={12} fill={color.track} />
              {i === 0 && <WifiSign x={0} y={440} on size={1.6} />}
              {i === 1 && <BoltSign x={0} y={434} on size={1.6} />}
              {i === 2 && <Battery x={0} y={414} level={0.8} scale={0.8} />}
              <text y={508} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
              <Mark x={126} y={396} r={18} ok opacity={ramp(time, at('needs') + 2.1 + i * 1)} />
            </g>
          ))}
        </g>
        <Tries time={time} w={w} opacity={show('retry', 'time')} />
        <g opacity={show('time', 'recap')}>
          {[w.owner, 'WorkManager'].map((name, row) => (
            <g key={row}>
              <text x={28} y={428 + row * 74} fontSize={fitSize(name, 25, 176)} fontWeight={650} fill={color.ink}>{name}</text>
              <Track x={220} y={396 + row * 74} width={690} height={48} />
            </g>
          ))}
          <g opacity={ramp(time, at('time') + 0.8)}>
            <rect x={482} y={390} width={10} height={60} rx={4} fill={color.sauce} />
            <text x={506} y={429} fontSize={27} fontWeight={750} fill={color.ink}>8:00</text>
          </g>
          <rect x={420} y={472} width={400 * ramp(time, at('time') + 3, 1)} height={44} rx={8} fill={color.cheese} stroke="#d9930d" strokeWidth={2.5} opacity={ramp(time, at('time') + 3, 0.2)} />
          <text x={620} y={503} fontSize={fitSize(w.some, 26, 300)} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('time') + 3.8)}>{w.some}</text>
          <Mark x={792} y={470} r={18} ok opacity={ramp(time, at('time') + 5.4)} />
        </g>
      </Board>
      <Cut time={time} at={[at('lost'), at('card'), at('done'), at('retry'), at('time'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']

function Steps({ time, start, items, pause, tick, opacity }: { time: number; start: number; items: string[]; pause: number; tick?: boolean; opacity: number }) {
  if (opacity <= 0) return null
  return (
    <g opacity={opacity}>
      {items.map((text, i) => (
        <g key={i} opacity={ramp(time, start + 0.6 + i * pause)}>
          <Node x={166 + i * 314} y={456} width={236} height={84} size={29} text={text} fill={[PAPER, color.track, '#e2f3e8'][i]} stroke={['#d9930d', color.muted, color.leaf][i]} />
          {i > 0 && <Arrow from={[166 + i * 314 - 190, 456]} to={[166 + i * 314 - 126, 456]} />}
          {tick && i === 2 && <Mark x={908} y={416} r={20} ok opacity={ramp(time, start + 1 + i * pause)} />}
        </g>
      ))}
    </g>
  )
}

/** Three tries. The gaps between them grow. */
function Tries({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  if (opacity <= 0) return null
  const r = at('retry')
  const x = [90, 330, 800]
  const starts = [r + 0.5, r + 2.3, r + 5]
  return (
    <g opacity={opacity}>
      <path d="M40 456H920" stroke="#d5e2de" strokeWidth={6} strokeLinecap="round" />
      {[0, 1].map((i) => {
        const part = clamp((time - starts[i]! - 0.4) / (starts[i + 1]! - starts[i]! - 0.4))
        return part > 0 && (
          <g key={i}>
            <path d={`M${x[i]! + 34} 456H${mix(x[i]! + 34, x[i + 1]! - 34, part)}`} stroke="#d9930d" strokeWidth={12} strokeLinecap="round" />
            <text x={(x[i]! + x[i + 1]!) / 2} y={432} fontSize={fitSize(i ? w.longer : w.wait, 26, i ? 380 : 170)} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(part, 0.2, 0.2)}>{i ? w.longer : w.wait}</text>
          </g>
        )
      })}
      {x.map((middle, i) => (
        <g key={i} opacity={ramp(time, starts[i]!)}>
          <Mark x={middle} y={456} r={28} ok={i === 2} />
          <text x={middle} y={516} fontSize={28} fontWeight={750} textAnchor="middle" fill={color.ink}>{i + 1}</text>
        </g>
      ))}
    </g>
  )
}
