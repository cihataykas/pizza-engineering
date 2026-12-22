import type { ReactNode } from 'react'
import { fill } from '../../../engine/language'
import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Board } from '../../../shop/Board'
import { Chili, TeamCook } from '../../../shop/DotnetParts'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { GuestHead } from '../../../shop/Lessons'
import { Flame } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { Note } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const ONE = 330
const TWO = 630
const ADDRESS = '#4b6cb0'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const shared = time < at('copy') || (time >= at('class') && time < at('usual')) || time >= at('recap')
  const big = (time >= at('size') && time < at('struct')) || (time >= at('usual') && time < at('recap'))
  return (
    <>
      <PlainWall />
      <Bench x={-20} width={250} />
      <Bench x={730} width={250} />
      {big ? (time < at('struct') ? <Sizes time={time} w={w} /> : time < at('look') ? <Usual time={time} w={w} /> : <Envelopes time={time} w={w} />) : shared ? <Shared time={time} w={w} /> : <Copied time={time} w={w} />}
      <Plate x={480} y={44} size={34} text="struct" opacity={show('struct', 'class')} />
      <Plate x={480} y={44} size={34} text="class" opacity={show('class', 'usual')} />
      <Plate x={225} y={44} size={32} text="struct" opacity={show('usual', 'look')} />
      <Plate x={735} y={44} size={32} text="class" opacity={show('usual', 'look')} />
      <Plate x={128} y={44} size={30} text="Value type" opacity={show('struct', 'class')} fill={color.counter} />
      <Plate x={150} y={44} size={30} text="Reference type" opacity={show('class', 'usual')} fill={ADDRESS} />
      <Plate x={480} y={44} size={30} text="Value & reference types" opacity={show('recap')} />
      <Board>
        <OneBox time={time} w={w} opacity={(time < at('copy') ? 1 : 0) + show('class', 'usual')} />
        <TwoBoxes time={time} w={w} opacity={(time >= at('copy') && time < at('both') ? 1 : 0) + show('struct', 'class')} />
        <SideBySide time={time} w={w} opacity={show('both', 'struct') + show('recap')} />
        <Lists time={time} w={w} opacity={show('usual', 'look')} />
        <Alike time={time} w={w} opacity={show('look', 'recap')} />
      </Board>
      <Cut time={time} at={[at('copy'), at('size'), at('struct'), at('class'), at('usual'), at('look'), at('recap')]} />
    </>
  )
}

type Words = (typeof words)['en']
interface PartProps { time: number; w: Words }

/** The recipe. `hot` writes the third line. */
function Recipe({ x, y, w, hot = 0, scale = 1, opacity = 1, tone = color.sauce }: { x: number; y: number; w: Words; hot?: number; scale?: number; opacity?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <Note x={0} y={0} width={138} height={118} tone={tone}>
        {[w.tomato, w.cheese].map((line, i) => <text key={line} x={-56} y={39 + i * 31} fontSize={fitSize(line, 24, 112)} fontWeight={650} fill={color.ink}>{line}</text>)}
        {hot > 0 && (
          <g opacity={hot}>
            <text x={-56} y={102} fontSize={fitSize(w.chili, 24, 90)} fontWeight={800} fill={color.sauce}>{w.chili}</text>
            <Chili x={48} y={94} size={0.9} />
          </g>
        )}
      </Note>
    </g>
  )
}

/** A small card that only says where something is. */
function AddressCard({ x, y, scale = 1, opacity = 1, turn = 0 }: { x: number; y: number; scale?: number; opacity?: number; turn?: number }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`} opacity={opacity}>
      <rect x={-29} y={-19} width={58} height={42} rx={7} fill="#0d231e" opacity={0.18} />
      <rect x={-29} y={-22} width={58} height={42} rx={7} fill={ADDRESS} stroke="#fff" strokeWidth={2.5} />
      <path d="M-14 10C-24-2-22-13-14-13S-4-2-14 10Z" fill="#fff" />
      <circle cx={-14} cy={-5} r={3} fill={ADDRESS} />
      <text x={10} y={9} fontSize={27} fontWeight={800} textAnchor="middle" fill="#fff">7</text>
    </g>
  )
}

/** Shelf 7 on its pole, with the one recipe on it. */
function Shelf({ children }: { children?: ReactNode }) {
  return (
    <g>
      <rect x={396} y={236} width={168} height={14} rx={4} fill={color.woodDark} />
      <rect x={396} y={236} width={168} height={5} rx={2} fill="#c78f5a" />
      <path d="M480 250V356" stroke={color.woodDark} strokeWidth={16} />
      <rect x={430} y={350} width={100} height={12} rx={4} fill={color.woodDark} />
      {children}
      <circle cx={480} cy={276} r={24} fill={ADDRESS} stroke="#fff" strokeWidth={3} />
      <text x={480} y={286} fontSize={29} fontWeight={800} textAnchor="middle" fill="#fff">7</text>
    </g>
  )
}

/** Both cooks have the address of the same sheet. */
function Shared({ time, w }: PartProps) {
  const told = time < at('chili') ? ramp(time, at('open') + 3.2, 1.4) : 1
  const later = time >= at('copy')
  const from = later ? at('class') + 3 : at('chili') + 1.6
  const near = later ? ramp(time, at('class') + 2, 0.8) * (1 - ramp(time, at('class') + 5, 0.8)) : ramp(time, at('chili') + 0.4, 1) * (1 - ramp(time, at('hot') - 0.6, 0.8))
  const hot = time >= at('recap') ? 1 : ramp(time, from + 0.4, 0.8)
  const t = time - at('hot')
  const cooking = !later && t > 0
  const burnt = cooking ? ramp(t, 2.6, 0.5) : 0
  const two = mix(TWO + 20, 592, near)
  return (
    <g>
      <TeamCook x={ONE - 20} n={1} time={time} mood={burnt > 0.5 ? -1 : hot > 0.5 && later ? -0.4 : 0.8} facing={cooking ? -1 : 1} pose={cooking ? 'point' : 'hold'} />
      <Shelf><Recipe x={480} y={118} w={w} hot={hot} /></Shelf>
      <TeamCook x={two} n={2} time={time} mood={0.9} facing={-1} pose={near > 0.8 ? 'point' : 'hold'} />
      {near > 0.8 && <path d={`M${536 + Math.sin(time * 16) * 5} ${212 + Math.cos(time * 11) * 3}l22 28`} stroke={color.ink} strokeWidth={7} strokeLinecap="round" />}
      <AddressCard x={cooking ? ONE + 18 : ONE - 20} y={cooking ? 312 : 300} />
      {told > 0 && <AddressCard x={mix(ONE - 20, two, told)} y={300 - Math.sin(told * Math.PI) * 120} opacity={near > 0.8 ? 0 : 1} />}
      {near > 0.8 && <AddressCard x={two + 28} y={316} />}
      {cooking && (
        <g>
          <Pizza x={150} y={COUNTER_Y - 13} size={50} order={0} made={clamp(0.4 + t / 1.6)} baked={ramp(t, 1.4, 1)} steam={t > 2 ? time : undefined} />
          {t > 1 && [[-22, -8], [6, -14], [24, -4], [-2, 4]].map(([dx, dy], i) => <Chili key={i} x={150 + dx!} y={COUNTER_Y - 14 + dy!} size={0.62} turn={i * 50} opacity={ramp(t, 1 + i * 0.2, 0.3)} />)}
          <Flame x={ONE - 66} y={222} size={0.8} time={time} opacity={burnt} />
          <Bubble x={ONE - 24} y={148} shift={-46} text={w.hot} size={28} opacity={burnt} />
        </g>
      )}
    </g>
  )
}

/** The second cook gets a sheet of their own. */
function Copied({ time, w }: PartProps) {
  const named = time >= at('struct')
  const start = named ? at('struct') : at('copy')
  const still = time >= at('both') && !named
  const fly = still ? 1 : ramp(time, start + 1, 1.4)
  const hot = still ? 1 : ramp(time, start + 3, 0.7)
  const writing = !still && time > start + 2.7 && time < start + 4.2
  return (
    <g>
      <TeamCook x={ONE - 20} n={1} time={time} mood={0.9} facing={1} pose={named ? 'down' : 'hold'} />
      {!named && <AddressCard x={ONE - 20} y={300} />}
      <Shelf><Recipe x={480} y={118} w={w} /></Shelf>
      <TeamCook x={TWO + 20} n={2} time={time} mood={0.9} facing={1} pose={writing ? 'point' : 'down'} />
      {fly > 0 && <Recipe x={mix(480, 806, fly)} y={mix(118, 136, fly) - Math.sin(fly * Math.PI) * 40} w={w} hot={hot} tone={color.counter} />}
      {writing && <path d={`M${742 + Math.sin(time * 16) * 5} ${236 + Math.cos(time * 11) * 3}l-24 32`} stroke={color.ink} strokeWidth={7} strokeLinecap="round" />}
      <Mark x={556} y={122} r={19} ok opacity={still ? 1 : ramp(time, start + 4)} />
    </g>
  )
}

/** A small note is copied in a moment, a thick book is not. */
function Sizes({ time }: PartProps) {
  const t = time - at('size')
  const fly = ramp(t, 0.8, 1)
  const card = ramp(t, 3, 1)
  return (
    <g>
      <TeamCook x={ONE - 20} n={1} time={time} mood={0.9} pose="point" facing={-1} />
      <TeamCook x={TWO + 20} n={2} time={time} mood={0.9} pose="point" facing={1} />
      <Note x={70} y={188} width={62} height={66} tone={color.sauce} size={30} lines={['4']} />
      <Note x={mix(70, 156, fly)} y={188 - Math.sin(fly * Math.PI) * 40} width={62} height={66} tone={color.counter} size={30} lines={['4']} opacity={ramp(fly, 0, 0.1)} />
      <g transform={`translate(808 ${COUNTER_Y - 7})`}>
        <rect x={-46} y={-122} width={100} height={122} rx={5} fill="#fffdf6" stroke="#d6cfb8" strokeWidth={2} />
        <path d="M46-116V-6M40-116V-6M34-116V-6" stroke="#d6cfb8" strokeWidth={2.5} />
        <rect x={-50} y={-124} width={82} height={124} rx={6} fill={color.sauce} />
        <rect x={-50} y={-124} width={16} height={124} rx={5} fill="#0d231e" opacity={0.25} />
        <rect x={-24} y={-104} width={46} height={26} rx={3} fill="#fffdf6" />
      </g>
      <AddressCard x={mix(900, 902, card)} y={mix(120, 234, card)} opacity={card} scale={1.1} />
      <Mark x={190} y={150} ok r={20} opacity={ramp(t, 2)} />
      <Mark x={902} y={176} ok r={20} opacity={ramp(t, 4)} />
    </g>
  )
}

/** Small things on the left, bigger ones on the right. */
function Usual({ time }: PartProps) {
  const t = time - at('usual')
  return (
    <g>
      <TeamCook x={ONE - 10} n={1} time={time} mood={0.9} facing={-1} pose="point" />
      <TeamCook x={TWO + 10} n={2} time={time} mood={0.9} facing={1} pose="point" />
      <Note x={62} y={180} width={74} height={74} tone={color.sauce} size={34} lines={['42']} opacity={ramp(t, 0.6)} />
      <g transform={`translate(164 ${COUNTER_Y - 8})`} opacity={ramp(t, 1.2)}>
        <rect x={-40} y={-80} width={80} height={80} rx={6} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} />
        <path d="M-40-56V-74Q-40-80-34-80H34Q40-80 40-74V-56Z" fill={color.counter} />
        <path d="M-20-87V-73M20-87V-73" stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
        <text y={-14} fontSize={36} fontWeight={800} textAnchor="middle" fill={color.ink}>23</text>
      </g>
      <g transform="translate(796 134)" opacity={ramp(t, 3)}>
        <rect x={-46} width={92} height={120} rx={7} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} />
        <GuestHead x={0} y={34} look={1} r={25} />
        <path d="M-32 72H32M-32 88H32M-32 104H12" stroke={color.muted} strokeWidth={6} strokeLinecap="round" />
      </g>
      <g transform="translate(900 134)" opacity={ramp(t, 3.7)}>
        <rect x={-46} width={92} height={120} rx={7} fill="#fffdf6" stroke="#cdbf98" strokeWidth={2} />
        <path d="M-46 13V7Q-46 0-39 0H39Q46 0 46 7V13Z" fill={color.sauce} />
        <Pizza x={0} y={42} size={32} order={0} baked={0.8} />
        <path d="M-32 72H32M-32 88H32M-32 104H12" stroke={color.muted} strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  )
}

/** Two closed envelopes. From outside you cannot tell what is in them. */
function Envelopes({ time, w }: PartProps) {
  const t = time - at('look')
  const open = ramp(t, 4.6, 0.6)
  return (
    <g>
      <TeamCook x={ONE - 20} n={1} time={time} mood={open > 0.5 ? 0.8 : -0.2} pose="point" facing={-1} />
      <TeamCook x={TWO + 20} n={2} time={time} mood={open > 0.5 ? 0.8 : -0.2} pose="point" facing={1} />
      {[120, 840].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          {i === 0
            ? <Recipe x={0} y={mix(200, 96, open)} w={w} scale={0.9} opacity={open} tone={color.counter} />
            : <AddressCard x={0} y={mix(220, 142, open)} scale={1.4} opacity={open} />}
          <rect x={-72} y={168} width={144} height={86} rx={6} fill="#e9d9b2" stroke="#b9a06a" strokeWidth={3} />
          <path d={open > 0.5 ? 'M-72 170L0 214L72 170' : 'M-72 170L0 220L72 170'} fill="none" stroke="#b9a06a" strokeWidth={3} />
          <circle cy={216} r={17} fill={color.sauce} opacity={1 - open} />
        </g>
      ))}
      <Bubble x={ONE - 20} y={146} shift={56} text={w.which} size={26} opacity={ramp(t, 1.4) * (1 - open)} />
    </g>
  )
}

/** A recipe in the memory of the computer. */
function Box({ x, y, hot, opacity = 1 }: { x: number; y: number; hot: boolean; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={-86} y={-30} width={172} height={60} rx={8} fill={hot ? '#ffdcd3' : '#fffdf6'} stroke={hot ? color.sauce : color.ink} strokeWidth={3.5} />
      <circle cx={-50} r={17} fill={color.sauce} />
      <path d="M-58-15Q-50-24-42-15" stroke={color.leaf} strokeWidth={5} strokeLinecap="round" fill="none" />
      <path d="M-16 10L8-14Q18-12 20 10Z" fill={color.cheese} stroke="#a86a00" strokeWidth={2.5} strokeLinejoin="round" />
      {hot && <Chili x={54} y={0} size={1.25} />}
    </g>
  )
}

const cooksName = (w: Words, n: number) => fill(w.cook, { n })

function OneBox({ time, w, opacity }: PartProps & { opacity: number }) {
  const later = time >= at('copy')
  const told = later ? 1 : ramp(time, at('open') + 4.4)
  const hot = later ? time > at('class') + 3.8 : time > at('chili') + 2.4
  return (
    <g opacity={opacity}>
      <Node x={110} y={456} width={150} height={58} size={27} text={cooksName(w, 1)} fill={color.track} />
      <AddressCard x={236} y={456} scale={1.2} />
      <Arrow from={[284, 456]} to={[384, 456]} stroke={ADDRESS} width={5} />
      <Box x={480} y={456} hot={hot} />
      <text x={480} y={410} fontSize={fitSize(w.shelf, 24, 190)} fontWeight={700} textAnchor="middle" fill={ADDRESS}>{w.shelf}</text>
      <text x={480} y={518} fontSize={fitSize(w.one, 24, 220)} fontWeight={650} textAnchor="middle" fill={color.inkSoft}>{w.one}</text>
      <g opacity={told}>
        <Arrow from={[676, 456]} to={[576, 456]} stroke={ADDRESS} width={5} />
        <AddressCard x={724} y={456} scale={1.2} />
        <Node x={850} y={456} width={150} height={58} size={27} text={cooksName(w, 2)} fill={color.track} />
      </g>
    </g>
  )
}

function TwoBoxes({ time, w, opacity }: PartProps & { opacity: number }) {
  const start = time >= at('struct') ? at('struct') : at('copy')
  const second = ramp(time, start + 1.6)
  const hot = time > start + 3.4
  return (
    <g opacity={opacity}>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${i * 470} 0)`} opacity={i ? second : 1}>
          <Node x={110} y={452} width={150} height={58} size={27} text={cooksName(w, i + 1)} fill={color.track} />
          <Arrow from={[196, 452]} to={[240, 452]} />
          <Box x={336} y={452} hot={i === 1 && hot} />
        </g>
      ))}
      <Mark x={336} y={504} ok r={18} opacity={ramp(time, start + 4)} />
      <text x={808} y={513} fontSize={fitSize(w.two, 24, 220)} fontWeight={650} textAnchor="middle" fill={color.inkSoft} opacity={second}>{w.two}</text>
    </g>
  )
}

function SideBySide({ time, w, opacity }: PartProps & { opacity: number }) {
  const last = time >= at('recap')
  const start = last ? at('recap') : at('both')
  return (
    <g opacity={opacity}>
      <path d="M480 384V528" stroke="#d5e2de" strokeWidth={3} />
      <g opacity={ramp(time, start + 0.4)}>
        <text x={240} y={410} fontSize={last ? 28 : fitSize(w.copy, 27, 300)} fontWeight={750} textAnchor="middle" fill={color.ink}>{last ? 'struct' : w.copy}</text>
        <Box x={122} y={464} hot={false} />
        <Box x={352} y={464} hot opacity={ramp(time, start + 1.2)} />
      </g>
      <g opacity={ramp(time, start + 2.4)}>
        <text x={720} y={410} fontSize={last ? 28 : fitSize(w.address, 27, 300)} fontWeight={750} textAnchor="middle" fill={color.ink}>{last ? 'class' : w.address}</text>
        <AddressCard x={552} y={464} scale={1.1} />
        <Arrow from={[592, 464]} to={[628, 464]} stroke={ADDRESS} width={5} />
        <Box x={720} y={464} hot />
        <Arrow from={[848, 464]} to={[812, 464]} stroke={ADDRESS} width={5} />
        <AddressCard x={890} y={464} scale={1.1} />
      </g>
    </g>
  )
}

function Lists({ time, w, opacity }: PartProps & { opacity: number }) {
  return (
    <g opacity={opacity}>
      {[['struct', w.copy, [w.number, w.date], color.counter], ['class', w.address, [w.guest, w.order], ADDRESS]].map(([name, how, things, tone], i) => (
        <g key={i} transform={`translate(${28 + i * 462} 0)`} opacity={ramp(time, at('usual') + 0.4 + i * 2.6)}>
          <rect y={384} width={442} height={144} rx={10} fill={color.track} />
          <text x={22} y={420} fontSize={27} fontWeight={750} fill={color.ink}>{name as string}</text>
          <text x={420} y={420} fontSize={fitSize(how as string, 24, 200)} fontWeight={650} textAnchor="end" fill={color.inkSoft}>{how as string}</text>
          {(things as string[]).map((thing, k) => <Node key={k} x={120 + k * 204} y={474} width={186} height={58} size={27} text={thing} fill={tone as string} ink="#fff" />)}
        </g>
      ))}
    </g>
  )
}

/** Two names that look alike, until you open them. */
function Alike({ time, w, opacity }: PartProps & { opacity: number }) {
  const open = ramp(time, at('look') + 4.6, 0.6)
  return (
    <g opacity={opacity}>
      <text x={36} y={466} fontSize={fitSize(w.same, 27, 120)} fontWeight={700} fill={color.ink}>{w.same}</text>
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${156 + i * 426} 0)`}>
          <Node x={76} y={456} width={150} height={62} size={30} text={w.recipe} fill="#fff" stroke={color.ink} opacity={ramp(time, at('look') + 0.8 + i * 0.5)} />
          <g opacity={open}>
            <Arrow from={[160, 456]} to={[196, 456]} stroke={i ? ADDRESS : color.counter} width={5} />
            {i ? <AddressCard x={244} y={456} scale={1.3} /> : <Box x={290} y={456} hot={false} />}
            {i === 1 && <text x={298} y={465} fontSize={26} fontWeight={750} fill={ADDRESS}>class</text>}
            {i === 0 && <text x={290} y={412} fontSize={26} fontWeight={750} textAnchor="middle" fill={color.counter}>struct</text>}
          </g>
        </g>
      ))}
    </g>
  )
}
