import { clamp, during, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y, STAGE } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Gadget } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { Music } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Cook, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Room } from '../../../shop/Room'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TONES = ['#8a5aa8', color.sauce, '#4b6cb0'] as const
const LANE = { x: 180, width: 740 }

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const many = time < at('once')
  const starts = [at('open') + 3, at('more') + 1.6, at('more') + 3.8]
  const radios = starts.filter((start) => time >= start).length
  const loud = show('loud', 'once')

  const closing = time >= at('close') && time < at('station')
  const dark = closing ? ramp(time, at('close') + 2.6, 0.8) * (1 - ramp(time, at('station') - 0.5, 0.4)) : 0
  const silent = closing && time >= at('close') + 2
  const swapping = time >= at('station') + 2.2 && time < at('station') + 3.2
  const jazz = time < at('station') + 2.2
  const opened = many ? 1 : ramp(time, at('once') + 0.8, 0.8)
  const playing = !many && time >= at('once') + 2.4 && !silent && !swapping

  return (
    <>
      <Room
        time={time}
        back={<Cook x={620} time={time} pose={many && time >= at('more') && !loud ? 'making' : 'standing'} look={-1} mood={loud > 0.5 ? -0.8 : 1} />}
        front={
          <>
            <Person x={96} y={360} look={2} time={time} mood={loud > 0.5 ? -0.8 : 0.8} arms={loud > 0.5 ? 'wave' : 'down'} opacity={1 - dark} />
            {many
              ? [0, 1, 2].map((i) => i < radios && (
                <g key={i}>
                  <Gadget kind="radio" x={372 + i * 84} y={COUNTER_Y - 4} time={time} size={0.85} opacity={ramp(time, starts[i]!, 0.3)} />
                  <Music x={360 + i * 84} y={176} time={time + i * 0.3} tone={TONES[i]} />
                </g>
              ))
              : (
                <g>
                  <Gadget kind="radio" x={420} y={COUNTER_Y - 4} time={playing ? time : 0} size={1.05} opacity={ramp(time, at('once') + 2)} />
                  <Music x={410} y={158} time={time} tone={jazz ? TONES[0] : TONES[1]} opacity={playing ? 1 : 0} />
                </g>
              )}
            {many && time >= at('more') && <Pizza x={620} y={COUNTER_Y - 10} size={34} order={radios} made={clamp(((time - at('more')) % 2.2) / 1.8)} />}
          </>
        }
      />
      <rect width={STAGE.width} height={STAGE.shop} fill="#0d1a2b" opacity={dark * 0.6 + (many ? 0 : (1 - opened) * 0.6)} />
      {!many && time < at('name') && (
        <g transform="translate(196 206)">
          <path d="M-40-22L0-46L40-22" stroke={color.ink} strokeWidth={3} fill="none" />
          <rect x={-68} y={-24} width={136} height={46} rx={7} fill={dark > 0.4 || opened < 0.5 ? color.sauce : color.leaf} />
          <text y={9} fontSize={fitSize(dark > 0.4 || opened < 0.5 ? w.closed : w.open, 27, 120)} fontWeight={750} textAnchor="middle" fill="#fff">{dark > 0.4 || opened < 0.5 ? w.closed : w.open}</text>
        </g>
      )}
      <Bubble x={104} y={176} shift={26} text={w.hello} size={27} opacity={loud} />
      <Plate x={812} y={44} size={34} text="useEffect" opacity={show('name', 'list') + show('recap')} />
      <Plate x={812} y={44} size={34} text="Cleanup" opacity={show('cleanup', 'without')} />

      <Board>
        {many ? (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <RowLabel y={416 + i * 48}>{w.radio} {i + 1}</RowLabel>
                <Track x={LANE.x} y={392 + i * 48} width={LANE.width} height={34} />
                <Lane from={starts[i]!} to={at('once')} time={time} begin={at('open')} end={at('once')} y={392 + i * 48} fill={TONES[i]!} />
              </g>
            ))}
          </g>
        ) : (
          <g>
            <Day time={time} w={w} opacity={time < at('list') ? 1 : show('recap')} finished={time >= at('name')} />
            <g opacity={show('list', 'cleanup')}>
              {[['Jazz', 'Jazz', w.same, w.skip, color.leaf], ['Jazz', 'Pop', w.changed, w.again, '#d9930d']].map(([was, is, what, then, fill], i) => (
                <g key={i} opacity={ramp(time, at('list') + 0.8 + i * 2.6)}>
                  <Node x={120} y={422 + i * 68} width={120} height={48} size={26} text={was!} fill={TONES[0]} ink="#fff" />
                  <Arrow from={[192, 422 + i * 68]} to={[232, 422 + i * 68]} />
                  <Node x={304} y={422 + i * 68} width={120} height={48} size={26} text={is!} fill={i ? TONES[1] : TONES[0]} ink="#fff" />
                  <text x={398} y={431 + i * 68} fontSize={fitSize(what!, 26, 180)} fontWeight={650} fill={color.inkSoft}>{what}</text>
                  <Arrow from={[592, 422 + i * 68]} to={[640, 422 + i * 68]} />
                  <Node x={780} y={422 + i * 68} width={250} height={48} size={26} text={then!} fill={fill!} ink="#fff" />
                </g>
              ))}
            </g>
            <g opacity={show('cleanup', 'without')}>
              {[0, 1].map((i) => (
                <g key={i} opacity={ramp(time, at('cleanup') + 0.5 + i * 2.6)}>
                  <Track x={60} y={398 + i * 66} width={720} height={48} />
                  <rect x={60} y={398 + i * 66} width={(i ? 720 : 430) * ramp(time, at('cleanup') + 0.7 + i * 2.6, 1.6)} height={48} rx={6} fill={i ? color.sauce : color.leaf} />
                  <text x={80} y={431 + i * 66} fontSize={26} fontWeight={700} fill="#fff">{w.on}</text>
                  <text x={i ? 760 : 510} y={431 + i * 66} fontSize={fitSize(i ? w.forgot : w.off, 26, 220)} fontWeight={700} textAnchor={i ? 'end' : 'start'} fill={i ? '#fff' : color.ink} opacity={ramp(time, at('cleanup') + 2 + i * 2.6)}>{i ? w.forgot : w.off}</text>
                  <Mark x={850} y={422 + i * 66} r={22} ok={i === 0} opacity={ramp(time, at('cleanup') + 2.2 + i * 2.6)} />
                </g>
              ))}
            </g>
            <g opacity={show('without', 'recap')}>
              <text x={92} y={466} fontSize={fitSize(w.bill, 28, 120)} fontWeight={700} fill={color.ink}>{w.bill}</text>
              {['90', '+', '80', '=', '170'].map((text, i) => (
                <Node key={i} x={290 + i * 118} y={456} width={i % 2 ? 40 : 110} height={62} size={34} text={text} fill={i % 2 ? 'none' : i === 4 ? color.leaf : color.track} ink={i === 4 ? '#fff' : color.ink} opacity={ramp(time, at('without') + 1.4 + i * 0.5)} />
              ))}
              <Mark x={862} y={456} r={24} ok opacity={ramp(time, at('without') + 4)} />
            </g>
          </g>
        )}
      </Board>
      <Cut time={time} at={[at('once'), at('station')]} />
    </>
  )
}

type Words = (typeof words)['en']

function Lane({ from, to, time, begin, end, y, fill }: { from: number; to: number; time: number; begin: number; end: number; y: number; fill: string }) {
  if (time <= from) return null
  const x = (t: number) => LANE.x + ((t - begin) / (end - begin)) * LANE.width
  return <rect x={x(from)} y={y} width={Math.max(0, x(Math.min(time, to)) - x(from))} height={34} rx={6} fill={fill} />
}

/** The shop opens and closes. The radio does the same, one step inside. */
function Day({ time, w, opacity, finished }: { time: number; w: Words; opacity: number; finished: boolean }) {
  const other = time >= at('station')
  const grown = other
    ? finished ? 1 : clamp((time - at('station')) / 5)
    : clamp((time - at('once') - 0.8) / (at('close') + 3 - at('once') - 0.8))
  const bar = (from: number, to: number, y: number, fill: string, text: string) => {
    const right = Math.min(to, grown)
    if (right <= from) return null
    return (
      <g>
        <rect x={LANE.x + from * LANE.width} y={y} width={(right - from) * LANE.width} height={48} rx={7} fill={fill} />
        {right - from > 0.2 && <text x={LANE.x + from * LANE.width + 18} y={y + 33} fontSize={26} fontWeight={700} fill="#fff">{text}</text>}
      </g>
    )
  }
  return (
    <g opacity={opacity}>
      <RowLabel y={431}>{w.shop}</RowLabel>
      <RowLabel y={497}>{w.radio}</RowLabel>
      <Track x={LANE.x} y={398} width={LANE.width} height={48} />
      <Track x={LANE.x} y={464} width={LANE.width} height={48} />
      {bar(0, 1, 398, color.leaf, w.open)}
      {other ? <>{bar(0.06, 0.44, 464, TONES[0], 'Jazz')}{bar(0.5, 0.94, 464, TONES[1], 'Pop')}</> : bar(0.12, 0.92, 464, TONES[0], 'Jazz')}
    </g>
  )
}
