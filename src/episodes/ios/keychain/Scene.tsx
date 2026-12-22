import { clamp, during, mix, ramp } from '../../../engine/timeline'
import { Coin, Safe } from '../../../shop/Backroom'
import { Board } from '../../../shop/Board'
import { Caretaker, CellarWall, DrawerStuff, KeyShape, LockerWall, Sideboard } from '../../../shop/IosParts'
import { StockBox } from '../../../shop/Library'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { PlainWall } from '../../../shop/Station'
import { Bread } from '../../../shop/SwiftParts'
import { Padlock } from '../../../shop/Tasting'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

type Words = (typeof words)['en']
const { at } = script
const WALL = { x: 270, y: 62 }
const BAKER = 6

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  return (
    <>
      {time < at('locker') ? <Counter time={time} w={w} /> : <Cellar time={time} w={w} />}
      <Board>
        <g opacity={show('open', 'drawer')}>
          <KeyShape x={170} y={428} size={1.5} />
          <Arrow from={[230, 454]} to={[372, 454]} width={5} opacity={ramp(time, at('open') + 1)} />
          <text x={300} y={438} fontSize={25} fontWeight={650} textAnchor="middle" fill={color.ink} opacity={ramp(time, at('open') + 1)}>{w.opens}</text>
          <g transform="translate(460 520) scale(0.92)" opacity={ramp(time, at('open') + 1.4)}><Safe x={0} y={0} /></g>
          <Arrow from={[546, 454]} to={[640, 454]} width={5} opacity={ramp(time, at('open') + 2.8)} />
          <g opacity={ramp(time, at('open') + 3)}>
            {[0, 1, 2].map((i) => <Coin key={i} x={694 + i * 34} y={454 - (i % 2) * 14} r={20} />)}
            <text x={808} y={463} fontSize={fitSize(w.all, 27, 140)} fontWeight={650} fill={color.ink}>{w.all}</text>
          </g>
        </g>
        <g opacity={show('drawer', 'locker')}>
          <text x={36} y={424} fontSize={fitSize(w.inside, 27, 230)} fontWeight={650} fill={color.ink}>{w.inside}</text>
          {w.things.map((text, i) => <Node key={text} x={390 + i * 200} y={415} width={180} height={50} size={26} text={text} fill={i === 2 ? color.cheese : color.track} opacity={ramp(time, at('drawer') + 1 + i * 0.7)} />)}
          <g opacity={show('found', 'locker') * ramp(time, at('found') + 1)}>
            <text x={36} y={497} fontSize={fitSize(w.who, 27, 250)} fontWeight={650} fill={color.ink}>{w.who}</text>
            <Node x={390} y={488} width={180} height={50} size={27} text={w.everyone} fill="#fff" stroke={color.sauce} opacity={ramp(time, at('found') + 2)} />
            <Mark x={516} y={488} r={22} ok={false} opacity={ramp(time, at('found') + 2.6)} />
          </g>
        </g>
        <Shelf time={time} w={w} />
      </Board>
      <Cut time={time} at={[at('locker'), at('name'), at('defaults'), at('faceid'), at('stays'), at('recap')]} />
    </>
  )
}

/** The safe, and the drawer where the key lies. */
function Counter({ time, w }: { time: number; w: Words }) {
  const put = clamp((time - at('drawer') - 1.4) / 0.9)
  const found = time >= at('found')
  const thief = ramp(time, at('found') - 0.6, 1.2)
  const open = found ? ramp(time, at('found') + 1, 0.8) : ramp(time, at('drawer') + 0.6, 0.7) * (1 - ramp(time, at('drawer') + 3.6, 0.7))
  const safe = ramp(time, at('open') + 1.4, 0.8) * (1 - ramp(time, at('open') + 4.6, 0.8))
  const owner = mix(258, 296, ramp(time, at('drawer') - 0.4, 0.8)) - ramp(time, at('found') - 0.8, 0.8) * 60
  return (
    <g>
      <PlainWall />
      <Safe x={130} y={352} open={safe}>
        {[0, 1, 2, 3].map((i) => <Coin key={i} x={-24 + i * 18} y={-34 - (i % 2) * 6} r={14} />)}
      </Safe>
      <Sideboard x={560} open={open}>
        <DrawerStuff x={-86} />
        {put > 0.4 && <KeyShape x={58} y={mix(-80, -34, clamp((put - 0.4) / 0.6))} size={1.05} turn={8} />}
      </Sideboard>
      <Person x={owner} y={362} look={OWNER} time={time} facing={time < at('drawer') && safe > 0 ? -1 : 1} arms={time < at('drawer') + 1.4 ? 'hold' : open > 0.2 && !found ? 'point' : 'down'} mood={found ? -0.7 : 0.8} walking={time > at('drawer') - 0.4 && time < at('drawer') + 0.4} />
      {time < at('drawer') + 1.4 && <KeyShape x={owner} y={268} size={1.1} />}
      {thief > 0 && <Person x={mix(1000, 806, thief)} y={362} look={4} time={time} facing={-1} walking={thief < 1} arms={open > 0 ? 'point' : 'down'} mood={0.9} />}
      <Bubble x={806} y={158} size={25} text={w.found} opacity={found ? ramp(time, at('found') + 2) : 0} />
    </g>
  )
}

/** The lockers of the caretaker, and whoever stands in front of them. */
function Cellar({ time, w }: { time: number; w: Words }) {
  const pulse = (from: number, to: number) => ramp(time, from, 0.7) * (1 - ramp(time, to, 0.7))
  const between = (from: string, to?: string) => time >= at(from) && (to === undefined || time < at(to))
  const named = between('name', 'defaults')
  const open = pulse(at('locker') + 2.4, at('locker') + 5.6) + pulse(at('face') + 3.4, at('name')) + (named ? 1 - ramp(time, at('locked') + 3, 0.8) : 0)
    + pulse(at('faceid') + 5, at('stays')) + (between('stays', 'recap') ? ramp(time, at('stays') + 0.6) : 0) + pulse(at('recap') + 1, 999)
  const put = clamp((time - at('locker') - 3.2) / 0.8)
  const baker = between('neighbor', 'face') || (between('faceid', 'stays') && time < at('faceid') + 3)
  const owner = between('locker', 'neighbor') || between('face', 'defaults') || (between('faceid', 'stays') && time >= at('faceid') + 3) || between('stays')
  const arrive = baker ? ramp(time, between('faceid') ? at('faceid') - 0.4 : at('neighbor'), 0.8) : between('faceid', 'stays') ? ramp(time, at('faceid') + 3, 0.7) : between('face', 'name') ? ramp(time, at('face'), 0.8) : 1
  const leave = between('stays', 'recap') ? ramp(time, at('stays') + 2, 2.4) : 0
  const x = mix(1010, 778, arrive) + leave * 260
  const look = between('face', 'name') ? ramp(time, at('face') + 1.6) : between('faceid', 'stays') ? ramp(time, at('faceid') + 4) : 0
  const refused = between('neighbor', 'face') ? ramp(time, at('neighbor') + 2) : between('faceid', 'stays') ? ramp(time, at('faceid') + 1) : 0
  const tokens = between('name', 'stays')
  const empty = between('stays', 'recap')
  const drawer = between('defaults', 'faceid') || between('recap')

  return (
    <g>
      <CellarWall />
      <LockerWall x={WALL.x} y={WALL.y} open={clamp(open)} glow={time < at('locker') + 2.4 ? ramp(time, at('locker') + 1.2) : between('locked', 'defaults') ? ramp(time, at('locked') + 3.8) : 0}>
        {!empty && !tokens && (time >= at('neighbor') || put === 1) && <KeyShape x={-4} y={-46} size={0.9} turn={-40} />}
        {tokens && <g><rect x={-28} y={-48} width={56} height={34} rx={5} fill={color.cheese} stroke={color.ink} strokeWidth={3} /><path d="M-18-31h0M-6-31h0M6-31h0M18-31h0" stroke={color.ink} strokeWidth={8} strokeLinecap="round" /></g>}
      </LockerWall>
      <Caretaker x={176} y={362} time={time} arms={open > 0.1 ? 'point' : 'down'} mood={refused > 0.5 && baker ? -0.5 : 0.7} />

      {drawer && (
        <g transform="translate(262 0)">
          <Sideboard x={550} width={236} open={between('defaults', 'recap') ? 0.94 : ramp(time, at('recap') + 0.4)}>
            <DrawerStuff x={-26} />
          </Sideboard>
        </g>
      )}
      {(owner && !between('recap')) && (
        <g>
          <Person x={x} y={362} look={OWNER} time={time} facing={leave > 0 ? 1 : -1} walking={arrive < 1 || (leave > 0 && leave < 1)} mood={0.8} arms={(between('locker', 'neighbor') && put === 0) || empty ? 'hold' : 'down'} />
          {between('locker', 'neighbor') && put < 1 && <KeyShape x={mix(778, 416, put)} y={mix(268, 166, put)} size={1.05} turn={-40 * put} />}
          {empty && <StockBox x={x} y={312} size={0.62} />}
          {look > 0 && <circle cx={x} cy={226} r={52} fill="none" stroke={color.cheese} strokeWidth={6} strokeDasharray="22 12" strokeDashoffset={time * 30} opacity={look} />}
          <Mark x={x + 58} y={176} r={21} ok opacity={look * ramp(time, (between('faceid') ? at('faceid') : at('face')) + (between('faceid') ? 4.8 : 3))} />
        </g>
      )}
      {baker && (
        <g>
          <Person x={x} y={362} look={BAKER} time={time} facing={-1} walking={arrive < 1} mood={refused > 0.5 ? -0.7 : 0.5} arms="hold" />
          <Bread x={x} y={304} size={0.85} />
          <Mark x={x} y={138} r={23} ok={false} opacity={refused} />
        </g>
      )}
      <Bubble x={176} y={158} size={24} shift={-20} text={w.no} opacity={between('neighbor', 'face') ? refused : 0} />
      <Bubble x={176} y={158} size={24} shift={-20} text={w.please} opacity={between('face', 'name') ? ramp(time, at('face') + 1) : 0} />
      <Bubble x={x} y={158} size={24} text={w.bye} opacity={empty ? ramp(time, at('stays') + 0.6) * (1 - ramp(leave, 0.05, 0.2)) : 0} />
      <Plate x={462} y={30} size={30} text="Keychain" opacity={during(script, time, 'name', 'stays') + during(script, time, 'recap')} />
      <Plate x={812} y={140} size={27} text="UserDefaults" fill="#8a5a00" opacity={during(script, time, 'defaults', 'faceid')} />
      <Plate x={778} y={120} size={27} text="Face ID" fill={color.cheese} ink={color.ink} opacity={between('faceid', 'stays') ? ramp(time, at('faceid') + 3.8) : 0} />
    </g>
  )
}

/** What the board says from the second chapter on. */
function Shelf({ time, w }: { time: number; w: Words }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const row = (y: number, who: string, ok: boolean, seen: number, result: string, key: boolean) => (
    <g opacity={seen}>
      <Node x={210} y={y} width={290} height={54} size={27} text={who} fill={ok ? color.cheese : color.track} />
      <Arrow from={[366, y]} to={[468, y]} width={5} />
      <Mark x={508} y={y} r={24} ok={ok} />
      {key ? <KeyShape x={574} y={y} size={1} turn={-90} /> : null}
      <text x={key ? 646 : 556} y={y + 10} fontSize={fitSize(result, 28, 300)} fontWeight={650} fill={color.ink}>{result}</text>
    </g>
  )
  return (
    <g>
      <g opacity={show('locker', 'neighbor')}>
        <Node x={200} y={454} width={260} height={64} size={30} text={w.ours} fill={color.cheese} />
        <Arrow from={[342, 454]} to={[430, 454]} width={5} grow={ramp(time, at('locker') + 2)} />
        <g opacity={ramp(time, at('locker') + 2.4)}>
          <rect x={448} y={404} width={122} height={100} rx={6} fill={color.sauce} stroke="#2c3f5c" strokeWidth={6} />
          <text x={509} y={468} fontSize={42} fontWeight={750} textAnchor="middle" fill="#fff">6</text>
        </g>
        <Arrow from={[588, 454]} to={[676, 454]} width={5} grow={ramp(time, at('locker') + 4)} />
        <KeyShape x={722} y={454} size={1.5} turn={-90} opacity={ramp(time, at('locker') + 4.4)} />
      </g>
      <g opacity={show('neighbor', 'face')}>
        {row(420, w.ours, true, 1, '', true)}
        {row(488, w.baker, false, ramp(time, at('neighbor') + 1.6), w.nothing, false)}
      </g>
      <g opacity={show('face', 'name')}>
        {w.steps.map((text, i) => (
          <g key={text} transform={`translate(${170 + i * 310} 0)`} opacity={ramp(time, at('face') + [0.2, 2.6, 3.6][i]!)}>
            {i > 0 && <Arrow from={[-190, 454]} to={[-138, 454]} width={5} />}
            <Node x={0} y={454} width={246} height={64} size={27} text={text} fill={i === 2 ? color.cheese : '#fff'} stroke={color.ink} />
            <Mark x={112} y={424} r={20} ok />
          </g>
        ))}
      </g>
      <g opacity={show('name', 'locked')}>
        {w.secrets.map((text, i) => (
          <g key={text} opacity={ramp(time, at('name') + 2.4 + i * 1)}>
            <text x={250} y={430 + i * 68} fontSize={29} fontWeight={650} fill={color.ink}>{text}</text>
            <rect x={420} y={394 + i * 68} width={300} height={52} rx={8} fill="#fff" stroke={color.ink} strokeWidth={4} />
            {Array.from({ length: 8 }, (_, k) => <circle key={k} cx={450 + k * 34} cy={420 + i * 68} r={8} fill={color.ink} />)}
          </g>
        ))}
        <KeyShape x={160} y={432} size={1.5} />
      </g>
      <g opacity={show('locked', 'defaults')}>
        <Node x={170} y={438} width={210} height={62} size={30} text={w.pass} fill={color.cheese} />
        <text x={170} y={506} fontSize={fitSize(w.logged, 25, 280)} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.logged}</text>
        <Arrow from={[290, 438]} to={[392, 438]} width={5} grow={ramp(time, at('locked') + 3)} />
        <Padlock x={440} y={446} size={1.35} opacity={ramp(time, at('locked') + 3.4)} />
        <Arrow from={[490, 438]} to={[592, 438]} width={5} grow={ramp(time, at('locked') + 4)} />
        <g opacity={ramp(time, at('locked') + 4.4)}>
          <rect x={610} y={405} width={300} height={66} rx={8} fill={color.ink} />
          <path d="M640 424L656 452M656 424L640 452M684 438H708M696 426V450M736 452L748 424L760 452ZM790 426H812V450H790ZM842 438L856 424L870 438L856 452Z" stroke={color.cheese} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" fill="none" />
          <text x={760} y={506} fontSize={26} fontWeight={650} textAnchor="middle" fill={color.ink}>{w.scrambled}</text>
        </g>
      </g>
      <g opacity={show('defaults', 'faceid')}>
        <text x={470} y={400} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>UserDefaults</text>
        <text x={760} y={400} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>Keychain</text>
        {[w.settings, w.secret].map((text, i) => {
          const y = 436 + i * 60
          const seen = ramp(time, at('defaults') + (i ? 4 : 2))
          return (
            <g key={text}>
              <rect x={40} y={y - 25} width={880} height={50} rx={8} fill={color.track} />
              <text x={64} y={y + 10} fontSize={28} fontWeight={650} fill={color.ink}>{text}</text>
              <Mark x={470} y={y} r={21} ok={i === 0} opacity={seen} />
              {i === 0 ? <path d={`M744 ${y}H776`} stroke={color.muted} strokeWidth={6} strokeLinecap="round" opacity={seen} /> : <Mark x={760} y={y} r={21} ok opacity={seen} />}
            </g>
          )
        })}
      </g>
      <g opacity={show('faceid', 'stays')}>
        {row(420, w.other, false, ramp(time, at('faceid')), w.nothing, false)}
        {row(488, w.app, true, ramp(time, at('faceid') + 3.4), '+ Face ID', true)}
      </g>
      <g opacity={show('stays', 'recap')}>
        <Node x={220} y={454} width={300} height={70} size={28} text={w.app} fill={color.track} opacity={1 - ramp(time, at('stays') + 2.5, 0.4)} />
        <Node x={220} y={454} width={300} height={70} size={28} text={w.gone} fill="#fff" stroke={color.sauce} dashed opacity={ramp(time, at('stays') + 3)} />
        <Arrow from={[384, 454]} to={[480, 454]} width={5} opacity={ramp(time, at('stays') + 4.4)} />
        <g>
          <rect x={500} y={408} width={420} height={92} rx={9} fill={color.cheese} />
          <KeyShape x={544} y={440} size={1} />
          <text x={584} y={446} fontSize={29} fontWeight={750} fill={color.ink}>Keychain</text>
          <text x={584} y={480} fontSize={fitSize(w.left, 26, 320)} fontWeight={650} fill={color.ink} opacity={ramp(time, at('stays') + 4.6)}>{w.left}</text>
        </g>
      </g>
      <g opacity={show('recap')}>
        {[w.locker, w.drawer].map((text, i) => (
          <g key={text} transform={`translate(${250 + i * 460} 0)`} opacity={ramp(time, at('recap') + (i ? 3 : 0))}>
            <KeyShape x={-150} y={454} size={1.3} turn={-90} />
            <Arrow from={[-74, 454]} to={[-26, 454]} width={5} />
            <Node x={78} y={454} width={180} height={64} size={30} text={text} fill={i ? '#fff' : color.cheese} stroke={i ? color.sauce : color.ink} dashed={i === 1} />
            <Mark x={170} y={426} r={22} ok={i === 0} />
          </g>
        ))}
      </g>
    </g>
  )
}
