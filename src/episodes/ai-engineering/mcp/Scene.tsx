import type { Lang } from '../../../engine/language'
import { clamp, during, ease, mix, ramp } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate, Tally } from '../../../shop/Labels'
import { Cable, Gadget, type GadgetKind, Plug, type PlugKind, SocketBar, StockBox, Table } from '../../../shop/Library'
import { color } from '../../../shop/palette'
import { Robot } from '../../../shop/Robot'
import { PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { adapters, agreed, ROBOTS, TOOLS } from './plugs'
import { script } from './script'
import { words } from './words'

const { at } = script
type Words = (typeof words)[Lang]
interface Part { time: number; w: Words }

const tools: readonly { kind: GadgetKind; plug: PlugKind; tone: string }[] = [
  { kind: 'mixer', plug: 'round', tone: '#8f2a1d' },
  { kind: 'scale', plug: 'flat', tone: '#4b6cb0' },
  { kind: 'clock', plug: 'three', tone: '#c47f06' },
  { kind: 'phone', plug: 'square', tone: '#1c5e3b' },
  { kind: 'radio', plug: 'cross', tone: '#8a5aa8' },
]
const scarves = [color.sauce, '#4b6cb0', '#d9930d'] as const
/** Eight places on the wall. Tools take the even ones, robots the odd ones, and the last place is free. */
const place = (i: number) => 129 + i * 108
const toolX = (tool: number) => (tool < TOOLS ? place(tool * 2) : place(7))
const socketX = (robot: number) => place(robot * 2 + 1)
const robotX = (robot: number) => socketX(robot) - 50
const SHELF = 104

export function Scene({ time, lang }: SceneProps) {
  const part = { time, w: words[lang] }
  return (
    <>
      <PlainWall tint="#d9cdb8" />
      {time < at('agree') ? <Tangle {...part} />
        : time < at('server') ? <OneBar {...part} />
        : time < at('once') ? <Server {...part} />
        : time < at('words') ? <Calendar {...part} />
        : time < at('trust') ? <Whisper {...part} />
        : time < at('recap') ? <Trust {...part} />
        : <OneBar {...part} />}
      <Board>
        {time < at('twelve') ? <Shapes {...part} />
          : time < at('agree') ? <Grid {...part} />
          : time < at('seven') ? <Shapes {...part} />
          : time < at('name') ? <Compare {...part} />
          : time < at('server') ? <Bridge {...part} />
          : time < at('once') ? <Offer {...part} />
          : time < at('words') ? <Once {...part} />
          : time < at('trust') ? <Carries {...part} />
          : time < at('recap') ? <Checklist {...part} />
          : <Bridge {...part} />}
      </Board>
      <Cut time={time} at={[at('agree'), at('server'), at('once'), at('words'), at('trust'), at('recap')]} />
    </>
  )
}

function WallShelf() {
  return (
    <g>
      <path d="M96 112V130M480 112V130M864 112V130" stroke={color.woodDark} strokeWidth={9} />
      <rect x={52} y={SHELF} width={870} height={13} rx={4} fill={color.wood} />
      <rect x={52} y={SHELF} width={870} height={5} rx={2} fill="#c78f5a" />
    </g>
  )
}

/** Every robot reaches every plug with its own adapter. */
function Tangle({ time, w }: Part) {
  const start = at('twelve')
  const extra = at('more')
  const total = time >= extra ? TOOLS + 1 : TOOLS
  const mess = ramp(time, start + 3)
  const cables = Array.from({ length: ROBOTS * total }, (_, i) => {
    const [robot, tool] = i < ROBOTS * TOOLS ? [Math.floor(i / TOOLS), i % TOOLS] : [i - ROBOTS * TOOLS, TOOLS]
    const from = tool < TOOLS ? start + 0.6 + i * 0.36 : extra + 1.8 + robot * 0.5
    return { a: [robotX(robot) + (tool - 1.5) * 7, 262] as const, b: [toolX(tool), 168] as const, tone: tools[tool]!.tone, grow: ramp(time, from, 0.6) }
  })
  return (
    <g>
      {cables.map((cable, i) => <Cable key={i} from={cable.a} to={cable.b} sag={36} stroke={cable.tone} grow={cable.grow} width={4.5} />)}
      <WallShelf />
      {tools.slice(0, total).map((tool, i) => {
        const drop = i < TOOLS ? 1 : ramp(time, extra + 0.6, 0.7)
        const swing = Math.sin(time * 2 + i * 1.4) * (mess > 0 ? 1 : 4)
        const x = toolX(i)
        return (
          <g key={tool.kind} transform={`translate(0 ${(1 - drop) * -180})`}>
            <Gadget kind={tool.kind} x={x} y={SHELF} time={time} size={0.92} />
            <path d={`M${x} ${SHELF + 13}Q${x + swing} 134 ${x + swing} 146`} stroke={color.ink} strokeWidth={5} fill="none" />
            <Plug kind={tool.plug} x={x + swing} y={158} turn={90} size={1.05} />
          </g>
        )
      })}
      {scarves.map((scarf, i) => (
        <Robot key={i} x={robotX(i)} y={364} size={0.76} time={time + i * 1.3} scarf={scarf} look={Math.sin(time * 1.2 + i)} mood={time > extra + 2 ? -0.7 : mess > 0.5 ? -0.2 : 0.4} arms={time < start || time > extra + 2 ? 'shrug' : 'down'} />
      ))}
      {/* The adapters sit on the cables, just below the plugs, so that all of them can be counted. */}
      {cables.map((cable, i) => (
        <g key={i} transform={`translate(${mix(cable.a[0], cable.b[0], 0.83)} 192)`} opacity={ramp(cable.grow, 0.75, 0.25)}>
          <rect x={-14} y={-10} width={28} height={20} rx={4} fill={cable.tone} stroke="#fff" strokeWidth={3} />
        </g>
      ))}
      <Plate x={862} y={248} size={24} text={w.newTool} fill={color.sauce} opacity={ramp(time, extra + 1)} />
    </g>
  )
}

/** One long socket. Everybody has the same plug. */
function OneBar({ time, w }: Part) {
  const recap = time >= at('recap')
  const base = recap ? at('recap') - 1 : at('agree')
  const settled = time >= at('name')
  const extra = !settled ? ramp(time, at('seven') + 3.6, 0.8) : 0
  const bar = recap ? 1 : ramp(time, base + 0.4, 0.8)
  const plugged = (i: number) => ramp(time, base + (recap ? 0.6 : 2.2) + i * (recap ? 0.15 : 0.5), 0.5)
  const all = plugged(ROBOTS + TOOLS - 1)
  return (
    <g>
      <WallShelf />
      <g opacity={bar}><SocketBar x={75} y={150} width={864} places={8} /></g>
      {tools.slice(0, extra > 0 ? TOOLS + 1 : TOOLS).map((tool, i) => {
        const go = i < TOOLS ? plugged(ROBOTS + i) : ramp(time, at('seven') + 4.4, 0.5)
        const x = toolX(i)
        const y = 132 + go * 14
        return (
          <g key={tool.kind} transform={`translate(0 ${i < TOOLS ? 0 : (1 - extra) * -180})`}>
            <Gadget kind={tool.kind} x={x} y={SHELF} time={time} size={0.92} />
            <path d={`M${x} ${SHELF + 13}V${y}`} stroke={color.ink} strokeWidth={5} />
            <Plug kind="agreed" x={x} y={y} turn={90} size={0.98} />
          </g>
        )
      })}
      {scarves.map((scarf, i) => {
        const go = plugged(i)
        const y = mix(270, 211, go)
        return (
          <g key={i}>
            <path d={`M${socketX(i)} ${y + 12}C${socketX(i)} 290 ${robotX(i) + 40} 300 ${robotX(i) + 24} 286`} stroke={scarf} strokeWidth={5} fill="none" strokeLinecap="round" />
            <Plug kind="agreed" x={socketX(i)} y={y} turn={-90} size={0.98} />
            <Robot x={robotX(i)} y={364} size={0.74} time={time + i * 1.3} scarf={scarf} mood={0.4 + all * 0.6} look={0.3} arms={go > 0 && go < 1 ? 'point' : settled && Math.sin(time * 0.9 + i * 2.1) > 0.5 ? 'wave' : 'down'} />
          </g>
        )
      })}
      {all > 0.9 && Array.from({ length: 3 }, (_, i) => {
        const t = (time * 0.35 + i / 3) % 1
        return <circle key={i} cx={mix(socketX(i), toolX(i + 1), ease(t))} cy={177} r={9} fill={color.cheese} stroke={color.ink} strokeWidth={3} opacity={Math.sin(t * Math.PI)} />
      })}
      {settled && <Plate x={place(7)} y={177} size={34} text="MCP" opacity={recap ? 1 : during(script, time, 'name', 'server')} />}
      <Plate x={862} y={260} size={24} text={w.newTool} fill={color.leaf} opacity={extra} />
    </g>
  )
}

/** The app asks, the server says what it offers. */
function Server({ time, w }: Part) {
  const start = at('server')
  const plug = ramp(time, start + 0.4, 0.8)
  const asked = ramp(time, start + 4.6)
  const told = [ramp(time, start + 1.8), ramp(time, start + 2.8)]
  const pulse = (time * 0.8) % 1
  return (
    <g>
      <Robot x={140} y={364} size={1.05} time={time} look={0.7} mood={0.8} arms={asked > 0.5 ? 'point' : 'down'} />
      <path d={`M182 272C240 330 280 236 ${mix(300, 372, plug)} 236`} stroke={color.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Plug kind="agreed" x={mix(300, 372, plug)} y={236} size={1.3} />
      {plug === 1 && <circle cx={mix(200, 360, pulse)} cy={mix(286, 236, pulse)} r={7} fill={color.cheese} stroke={color.ink} strokeWidth={2.5} opacity={Math.sin(pulse * Math.PI)} />}
      <g>
        <ellipse cx={522} cy={362} rx={130} ry={9} fill="url(#ground)" />
        <rect x={400} y={92} width={244} height={270} rx={14} fill="#5d7378" />
        <rect x={400} y={92} width={244} height={52} rx={14} fill={color.ink} />
        <text x={522} y={127} fontSize={27} fontWeight={700} textAnchor="middle" fill="#fff">MCP server</text>
        <circle cx={404} cy={236} r={21} fill="#d5e2de" stroke={color.ink} strokeWidth={4} />
        {[w.stock, w.menu].map((text, i) => <Node key={i} x={536} y={194 + i * 66} width={188} height={52} size={25} text={text} fill={i ? '#fff2c4' : '#dff1e7'} opacity={told[i]} />)}
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={462 + i * 26} cy={330} r={7} fill={Math.sin(time * 5 + i * 1.7) > 0 ? '#8ff0d0' : color.ink} />)}
      </g>
      <Table x={720} width={200} />
      <StockBox x={770} y={COUNTER_Y - 6} size={1.15} />
      <g transform="translate(866 256)">
        <rect x={-38} y={-92} width={76} height={92} rx={5} fill={color.sauce} />
        <rect x={-30} y={-84} width={60} height={76} rx={3} fill="#fffdf6" />
        <path d="M-20-68H20M-20-54H20M-20-40H8M-20-26H20" stroke="#b7c6c1" strokeWidth={5} strokeLinecap="round" />
      </g>
      <path d="M644 200C700 170 720 200 736 216M644 260C690 300 800 330 852 270" stroke={color.ink} strokeWidth={5} strokeDasharray="8 9" strokeLinecap="round" fill="none" strokeDashoffset={-time * 26} />
      <Bubble x={140} y={112} shift={10} text={w.what} opacity={asked} />
    </g>
  )
}

function Calendar({ time, w }: Part) {
  const start = at('once')
  const main = ramp(time, start + 0.6)
  return (
    <g>
      <Gadget kind="calendar" x={480} y={110} time={time} size={1.05} />
      <rect x={410} y={110} width={140} height={12} rx={4} fill={color.wood} />
      <path d={`M480 122V${mix(124, 142, main)}`} stroke={color.ink} strokeWidth={6} />
      <SocketBar x={150} y={160} width={660} places={5} />
      <Plug kind="agreed" x={480} y={mix(134, 155, main)} turn={90} size={1.15} />
      {[0, 1, 2].map((i) => {
        const x = [216, 348, 744][i]!
        const robot = [150, 420, 822][i]!
        const go = ramp(time, start + 2 + i * 0.8, 0.5)
        const y = mix(290, 222, go)
        const pulse = (time * 0.7 + i * 0.3) % 1
        return (
          <g key={i}>
            <path d={`M${x} ${y + 12}Q${x} 310 ${robot} 300`} stroke={scarves[i]} strokeWidth={6} fill="none" />
            <Plug kind="agreed" x={x} y={y} turn={-90} size={1.05} />
            <Robot x={robot} y={364} size={0.66} time={time + i} scarf={scarves[i]} mood={0.3 + go * 0.7} look={i === 2 ? -0.6 : 0.4} arms={go > 0.9 && Math.sin(time * 1.3 + i * 2) > 0 ? 'wave' : 'down'} />
            {go === 1 && <circle cx={mix(480, x, pulse)} cy={187} r={9} fill={color.cheese} stroke={color.ink} strokeWidth={3} opacity={Math.sin(pulse * Math.PI)} />}
          </g>
        )
      })}
      <Plate x={650} y={62} size={26} text={w.calendar} fill={color.counter} />
    </g>
  )
}

const Bolt = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <path d="M4-16L-9 3H-1L-5 16L9-4H1Z" fill="#f2b632" stroke={color.ink} strokeWidth={2} strokeLinejoin="round" transform={`translate(${x} ${y}) scale(${size})`} />
)

/** Left: a real cable. Right: a cable that carries words. */
function Whisper({ time, w }: Part) {
  const start = at('words')
  const second = ramp(time, start + 3)
  const tricked = ramp(time, start + 6)
  const t = clamp((time - start - 4) / 2.2)
  return (
    <g>
      <rect width={352} height={368} fill="#fff6da" opacity={0.45} />
      <path d="M352 0V368" stroke={color.ink} strokeWidth={4} />
      <g transform="translate(90 346)">
        <path d="M-34 0H34L24-14H-24Z" fill={color.ink} />
        <path d="M0-14V-150" stroke={color.ink} strokeWidth={8} />
        <path d="M-50-130L-26-196H26L50-130Z" fill={color.cheese} />
        <ellipse cy={-126} rx={92} ry={62} fill="url(#lamp)" opacity={0.75 + Math.sin(time * 5) * 0.08} />
      </g>
      <path d="M118 338C190 350 190 236 270 236" stroke={color.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Plug kind="round" x={276} y={236} size={1.2} />
      <rect x={302} y={204} width={32} height={64} rx={7} fill="#fffdf6" stroke={color.ink} strokeWidth={4} />
      {[0, 1, 2].map((i) => {
        const p = (time * 0.6 + i / 3) % 1
        return <Bolt key={i} x={mix(262, 134, p)} y={p < 0.5 ? mix(230, 292, p * 2) : mix(292, 334, p * 2 - 1)} size={1.05} />
      })}
      <Plate x={176} y={44} size={25} text={w.real} fill={color.counter} />
      <g opacity={0.25 + second * 0.75}>
        <Table x={760} width={160} />
        <Gadget kind="radio" x={840} y={COUNTER_Y - 6} time={time} size={1.35} />
        <g transform={`translate(818 ${COUNTER_Y - 44})`}>
          <path d="M-44-24Q-22-34 0-24Q22-34 44-24Q42 2 22 0Q8-2 0-12Q-8-2-22 0Q-42 2-44-24Z" fill={color.ink} />
          <ellipse cx={-20} cy={-14} rx={8} ry={5} fill="#fff" />
          <ellipse cx={20} cy={-14} rx={8} ry={5} fill="#fff" />
        </g>
        <Cable from={[784, 246]} to={[528, 270]} sag={64} stroke="#8a5aa8" width={6} />
        <Plug kind="agreed" x={520} y={268} turn={190} size={1.15} />
      </g>
      <Robot x={446} y={364} time={time} look={0.7} mood={tricked > 0.5 ? 0.1 : 0.6} arms={tricked > 0.5 ? 'shrug' : 'down'} />
      {t > 0 && t < 1 && <Node x={mix(720, 556, ease(t))} y={mix(286, 312, Math.sin(t * Math.PI))} width={206} height={44} size={23} text={w.trick} fill="#ffd9cf" stroke={color.sauce} />}
      <Bubble x={446} y={128} shift={10} text={w.huh} opacity={tricked} />
      <Plate x={690} y={44} size={27} text="MCP" opacity={second} />
      <Bubble x={840} y={156} shift={-28} text={w.trick} opacity={during2(time, start + 3.6, start + 9)} />
    </g>
  )
}
const during2 = (time: number, from: number, to: number) => Math.min(ramp(time, from, 0.3), 1 - ramp(time, to, 0.3))

function Trust({ time, w }: Part) {
  const start = at('trust')
  const out = ramp(time, start + 3, 0.8)
  return (
    <g>
      <SocketBar x={300} y={170} width={340} places={3} />
      <Table x={24} width={150} />
      <StockBox x={98} y={COUNTER_Y - 6} size={1.4} />
      <Cable from={[150, 240]} to={[268, 196]} sag={36} stroke={color.leaf} width={6} />
      <Plug kind="agreed" x={282} y={197} size={1.2} />
      <Mark x={234} y={150} ok r={24} opacity={ramp(time, start + 1.4)} />
      <Table x={786} width={150} />
      <Gadget kind="radio" x={862} y={COUNTER_Y - 6} time={time} size={1.25} />
      <text x={862} y={172} fontSize={40} fontWeight={750} textAnchor="middle" fill={color.sauce}>?</text>
      <Cable from={[812, 240]} to={[mix(672, 740, out), mix(196, 316, out)]} sag={34} stroke="#8a5aa8" width={6} />
      <Plug kind="agreed" x={mix(658, 726, out)} y={mix(197, 318, out)} turn={180 - out * 24} size={1.2} />
      <Mark x={700} y={150} ok={false} r={24} opacity={ramp(time, start + 3.6)} />
      <Robot x={470} y={364} size={0.62} time={time} look={out > 0.5 ? 0.7 : 0} mood={0.8} arms={out > 0 && out < 1 ? 'point' : 'down'} />
      <Bubble x={470} y={150} shift={0} text={w.noThanks} opacity={during2(time, start + 3.4, start + 7.6)} />
    </g>
  )
}

function Shapes({ time, w }: Part) {
  const agree = time >= at('agree')
  const start = agree ? at('agree') : 0
  return (
    <g>
      <RowLabel x={40} y={426}>{w.different}</RowLabel>
      {tools.slice(0, TOOLS).map((tool, i) => (
        <g key={tool.kind} opacity={agree ? 1 : ramp(time, start + 2.2 + i * 0.7)}>
          <rect x={40 + i * 104} y={444} width={92} height={74} rx={9} fill={color.track} />
          <Plug kind={tool.plug} x={82 + i * 104} y={481} size={1.45} turn={agree ? 0 : Math.sin(time * 2.4 + i) * 8} />
        </g>
      ))}
      {agree
        ? (
          <g>
            <Arrow from={[474, 481]} to={[570, 481]} grow={ramp(time, start + 1.6)} width={6} />
            <g opacity={ramp(time, start + 2.4)}>
              <text x={690} y={426} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.same}</text>
              <rect x={600} y={440} width={180} height={84} rx={10} fill={color.cheese} />
              <Plug kind="agreed" x={684} y={482} size={1.9} />
              <Mark x={836} y={482} ok r={26} />
            </g>
          </g>
        )
        : <text x={700} y={500} fontSize={64} fontWeight={750} textAnchor="middle" fill={color.sauce} opacity={ramp(time, 5)}>?</text>}
    </g>
  )
}

/** One cell for each adapter: robots down, tools across. */
function Grid({ time, w }: Part) {
  const [start, extra] = [at('twelve'), at('more')]
  const more = ramp(time, extra + 0.8)
  const columns = more > 0 ? TOOLS + 1 : TOOLS
  const when = (robot: number, tool: number) => (tool < TOOLS ? start + 0.6 + (robot * TOOLS + tool) * 0.36 : extra + 1.8 + robot * 0.5)
  let count = 0
  for (let robot = 0; robot < ROBOTS; robot++) for (let tool = 0; tool < columns; tool++) if (time > when(robot, tool) + 0.3) count++
  const total = more > 0 ? adapters(ROBOTS, TOOLS + 1) : adapters(ROBOTS, TOOLS)
  const done = count === total
  return (
    <g>
      {Array.from({ length: columns }, (_, tool) => <Gadget key={tool} kind={tools[tool]!.kind} x={150 + tool * 84} y={417} time={0} size={0.42} opacity={tool < TOOLS ? 1 : more} />)}
      {scarves.map((scarf, robot) => (
        <g key={robot}>
          <g transform={`translate(72 ${441 + robot * 39})`}>
            <rect x={-19} y={-14} width={38} height={28} rx={9} fill="#dbe6e7" stroke={scarf} strokeWidth={4} />
            <circle cx={-7} r={3.6} fill={color.ink} />
            <circle cx={7} r={3.6} fill={color.ink} />
          </g>
          {Array.from({ length: columns }, (_, tool) => {
            const lit = ramp(time, when(robot, tool), 0.4)
            return (
              <g key={tool} transform={`translate(${150 + tool * 84} ${441 + robot * 39})`} opacity={tool < TOOLS ? 1 : more}>
                <rect x={-36} y={-16} width={72} height={32} rx={6} fill={color.track} />
                <rect x={-36} y={-16} width={72} height={32} rx={6} fill={tools[tool]!.tone} opacity={lit} />
                {lit > 0.5 && <text y={8} fontSize={23} fontWeight={750} textAnchor="middle" fill="#fff">{tool < TOOLS ? robot * TOOLS + tool + 1 : ROBOTS * TOOLS + robot + 1}</text>}
              </g>
            )
          })}
        </g>
      ))}
      <text x={752} y={432} fontSize={27} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.adapters}</text>
      <text x={752} y={496} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>{ROBOTS} × {more > 0 ? TOOLS + 1 : TOOLS} = <tspan fill={color.sauce}>{done ? total : count}</tspan></text>
    </g>
  )
}

function Compare({ time, w }: Part) {
  const start = at('seven')
  const more = ramp(time, start + 4.6)
  const count = TOOLS + (more > 0 ? 1 : 0)
  const rows = [
    { label: w.before, sum: `${ROBOTS} × ${count} =`, value: adapters(ROBOTS, count), from: adapters(ROBOTS, TOOLS), fill: color.sauce, when: 0.2 },
    { label: w.now, sum: `${ROBOTS} + ${count} =`, value: agreed(ROBOTS, count), from: agreed(ROBOTS, TOOLS), fill: color.leaf, when: 1 },
  ]
  return (
    <g>
      {rows.map((row, i) => {
        const y = 424 + i * 66
        return (
          <g key={i}>
            <RowLabel x={40} y={y + 9}>{row.label}</RowLabel>
            <Tally x={176} y={y - 15} total={adapters(ROBOTS, TOOLS + 1)} done={row.from * ramp(time, start + row.when, 1.6) + (row.value - row.from) * more} size={30} gap={5} fill={(n) => (n < row.from ? row.fill : '#d9930d')} />
            <text x={846} y={y + 11} fontSize={29} fontWeight={650} textAnchor="end" fill={color.ink}>{row.sum}</text>
            <text x={858} y={y + 13} fontSize={38} fontWeight={750} fill={row.fill}>{row.value}</text>
          </g>
        )
      })}
    </g>
  )
}

function Bridge({ time, w }: Part) {
  const recap = time >= at('recap')
  const start = recap ? at('recap') : at('name')
  const shown = (recap ? [1.8, 0.6, 2.8, 3.4] : [4, 1, 5.2, 6]).map((when) => ramp(time, start + when))
  const pulse = (time * 0.5) % 1
  return (
    <g>
      <path d="M260 452H380M580 452L672 420M580 452L672 486" stroke={color.ink} strokeWidth={6} opacity={shown[0]} strokeLinecap="round" />
      <Node x={150} y={452} width={226} height={88} size={31} text={w.apps} fill={color.counter} ink="#fff" opacity={shown[0]} />
      <g opacity={shown[1]}>
        <rect x={380} y={400} width={200} height={104} rx={14} fill={color.cheese} stroke={color.ink} strokeWidth={4} />
        <text x={480} y={468} fontSize={46} fontWeight={750} textAnchor="middle" fill={color.ink}>MCP</text>
      </g>
      <Node x={792} y={417} width={226} height={58} size={29} text={w.toolsBig} fill={color.leaf} ink="#fff" opacity={shown[2]} />
      <Node x={792} y={488} width={226} height={58} size={29} text={w.data} fill="#4b6cb0" ink="#fff" opacity={shown[3]} />
      {shown[0]! > 0.9 && <circle cx={mix(270, 372, pulse)} cy={452} r={9} fill={color.sauce} opacity={Math.sin(pulse * Math.PI)} />}
    </g>
  )
}

function Offer({ time, w }: Part) {
  const start = at('server')
  return (
    <g>
      <Node x={150} y={452} width={226} height={88} size={30} text={w.app} fill={color.counter} ink="#fff" opacity={ramp(time, start + 3.6)} />
      <Node x={496} y={452} width={230} height={88} size={31} text="MCP server" fill={color.cheese} opacity={ramp(time, start + 0.6)} />
      <Node x={806} y={417} width={226} height={58} size={29} text={w.toolsBig} fill={color.leaf} ink="#fff" opacity={ramp(time, start + 1.8)} />
      <Node x={806} y={488} width={226} height={58} size={29} text={w.data} fill="#4b6cb0" ink="#fff" opacity={ramp(time, start + 2.8)} />
      <path d="M614 452L690 420M614 452L690 486" stroke={color.ink} strokeWidth={6} strokeLinecap="round" opacity={ramp(time, start + 2)} />
      <Arrow from={[268, 436]} to={[372, 436]} grow={ramp(time, start + 4.6)} width={6} stroke={color.sauce} />
      <text x={320} y={418} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.sauce} opacity={ramp(time, start + 4.6)}>{w.asks}</text>
      <Arrow from={[372, 472]} to={[268, 472]} grow={ramp(time, start + 5.8)} width={6} stroke={color.leaf} />
      <text x={320} y={507} fontSize={24} fontWeight={700} textAnchor="middle" fill={color.leaf} opacity={ramp(time, start + 5.8)}>{w.offers}</text>
    </g>
  )
}

function Once({ time, w }: Part) {
  const start = at('once')
  return (
    <g>
      <Node x={170} y={452} width={236} height={82} size={31} text={w.calendar} fill="#4b6cb0" ink="#fff" />
      <text x={352} y={432} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={ramp(time, start + 0.8)}>{w.once}</text>
      <path d={`M290 452H${mix(290, 414, ramp(time, start + 0.6))}`} stroke={color.ink} strokeWidth={7} strokeLinecap="round" />
      <Node x={490} y={452} width={150} height={76} size={36} text="MCP" fill={color.cheese} />
      {[0, 1, 2].map((i) => (
        <g key={i} opacity={ramp(time, start + 2 + i * 0.8)}>
          <path d={`M566 452L664 ${402 + i * 50}`} stroke={color.ink} strokeWidth={5} strokeLinecap="round" />
          <Node x={792} y={402 + i * 50} width={244} height={42} size={26} text={`${w.app} ${i + 1}`} fill={color.counter} ink="#fff" />
        </g>
      ))}
    </g>
  )
}

function Carries({ time, w }: Part) {
  const start = at('words')
  return (
    <g>
      <Node x={190} y={424} width={250} height={56} size={28} text={w.real} fill={color.counter} ink="#fff" />
      <Arrow from={[326, 424]} to={[420, 424]} grow={ramp(time, start + 0.8)} width={6} />
      <g opacity={ramp(time, start + 1.2)}><Bolt x={466} y={424} size={1.3} /><text x={500} y={434} fontSize={29} fontWeight={700} fill={color.ink}>{w.power}</text></g>
      <Node x={190} y={490} width={250} height={56} size={30} text="MCP" fill={color.cheese} opacity={ramp(time, start + 3)} />
      <Arrow from={[326, 490]} to={[420, 490]} grow={ramp(time, start + 3.4)} width={6} />
      <g opacity={ramp(time, start + 3.8)}>
        <path d="M446 474H486Q492 474 492 480V498Q492 504 486 504H466L454 514V504H446Q440 504 440 498V480Q440 474 446 474Z" fill="#fff" stroke={color.ink} strokeWidth={3.5} />
        <path d="M452 484H480M452 494H472" stroke={color.ink} strokeWidth={3.5} />
        <text x={508} y={500} fontSize={29} fontWeight={700} fill={color.ink}>{w.words}</text>
      </g>
      <g opacity={ramp(time, start + 5.4)}>
        <path d="M806 456L846 524H766Z" fill="#f2b632" stroke={color.ink} strokeWidth={4} strokeLinejoin="round" />
        <text x={806} y={516} fontSize={38} fontWeight={750} textAnchor="middle" fill={color.ink}>!</text>
      </g>
    </g>
  )
}

function Checklist({ time, w }: Part) {
  const start = at('trust')
  const rows = [[w.known, true], [w.stranger, false]] as const
  return (
    <g>
      <text x={530} y={412} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.fits}</text>
      <text x={792} y={412} fontSize={25} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.trust}</text>
      {rows.map(([label, ok], i) => {
        const y = 450 + i * 56
        return (
          <g key={i}>
            <rect x={28} y={y - 23} width={904} height={48} rx={8} fill={i ? '#ffeae4' : '#e8f5ee'} />
            <RowLabel x={52} y={y + 9}>{label}</RowLabel>
            <Mark x={530} y={y} ok r={19} opacity={ramp(time, start + 0.6 + i * 1.6)} />
            <Mark x={792} y={y} ok={ok} r={19} opacity={ramp(time, start + 1.4 + i * 2.2)} />
          </g>
        )
      })}
    </g>
  )
}
