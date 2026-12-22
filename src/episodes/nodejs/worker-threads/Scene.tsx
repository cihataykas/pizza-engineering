import { activeAt, clamp, during, mix, ramp, type Keyframe } from '../../../engine/timeline'
import { formatNumber, type Lang } from '../../../engine/language'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { COUNTER_Y } from '../../../shop/Kitchen'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { Table } from '../../../shop/Library'
import { fitSize } from '../../../shop/measure'
import { Calculator, DiningWall, GuestTable, JobNote, Receipts, walk } from '../../../shop/NodeParts'
import { Note, Tag } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person, WAITER } from '../../../shop/People'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script
const TOP = COUNTER_Y - 6
const YEAR = 87220
const WALL = 464
const BLUE = '#4b6cb0'

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  if (time < at('desk')) return <><OneRoom time={time} w={w} lang={lang} /><Cut time={time} at={[at('desk')]} /></>
  return <><TwoRooms time={time} w={w} lang={lang} /><Cut time={time} at={[at('desk'), at('name'), at('message'), at('waiting'), at('cost'), at('recap')]} /></>
}

type Words = (typeof words)['en']

/** A mountain of paper in the dining room. */
function OneRoom({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const stuck = time >= at('alone') + 0.6 && time < at('between')
  const between = time >= at('between')
  const since = time - at('between')
  const grow = ramp(time, 0.4, 2.6)
  const lap = since % 2.1
  const side: Keyframe[] = [[0, 380], [0.45, 380], [0.85, 452], [1.5, 452], [2.1, 380]]
  const walker = walk(side, lap)
  const done = Math.floor(Math.max(0, since) / 2.1) + (since > 0.4 ? 1 : 0)
  const heaps: [number, number][] = [[92, 20], [168, 27], [244, 18]]
  return (
    <>
      <DiningWall pictures={[720]} />
      {[590, 734, 878].map((x, i) => (
        <GuestTable key={x} x={x} n={i + 1} look={[0, 5, 3][i]!} time={time} mood={stuck ? -0.8 : between ? 0.3 : 0.6} arms={stuck && i !== 1 ? 'wave' : 'down'} />
      ))}
      {time < at('alone') + 0.4 && <Person x={452} y={364} look={OWNER} time={time} facing={-1} mood={0.5} arms="point" opacity={1 - ramp(time, at('alone'), 0.4)} />}
      {stuck && <Person x={418} y={364} look={WAITER} time={time} mood={-0.2} facing={-1} arms="point" />}
      <Table x={26} width={350} />
      {heaps.map(([x, count]) => <Receipts key={x} x={x} y={TOP} count={count * grow} wide={1.2} />)}
      {stuck && <Calculator x={328} y={TOP} value={formatNumber(Math.floor((time - at('alone')) * 47), lang)} />}
      {between && <Person x={walker.x + 40} y={364} look={WAITER} time={time} walking={walker.walking} facing={walker.facing} mood={0} arms={walker.x > 446 ? 'hold' : 'point'} />}
      {between && walker.x > 446 && <JobNote x={walker.x + 40} y={328} kind="order" size={0.8} />}
      {between && <Calculator x={328} y={TOP} value={formatNumber(done * 20, lang)} />}
      <Board>
        <g opacity={show('open', 'alone')}>
          <text x={190} y={430} fontSize={fitSize(w.receipts, 27, 280)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.receipts}</text>
          <Node x={190} y={482} width={280} height={68} size={42} text={formatNumber(Math.round(4380 * grow), lang)} fill={color.track} />
          <Arrow from={[370, 482]} to={[520, 482]} opacity={ramp(time, 2.6)} />
          <g opacity={ramp(time, 3)}>
            <text x={690} y={430} fontSize={fitSize(w.total, 27, 280)} fontWeight={700} textAnchor="middle" fill={color.ink}>{w.total}</text>
            <Node x={690} y={482} width={280} height={68} size={46} text="?" fill="#fff2c4" stroke="#d9930d" dashed />
          </g>
        </g>
        <g opacity={show('alone', 'between')}>
          <RowLabel y={432}>{w.waiter}</RowLabel>
          <Track x={186} y={398} width={744} height={52} />
          <rect x={186} y={398} width={744 * clamp((time - at('alone')) / 5)} height={52} rx={6} fill={BLUE} />
          <text x={204} y={432} fontSize={26} fontWeight={700} fill="#fff" opacity={ramp(time, at('alone') + 1.4)}>{w.adding}</text>
          <RowLabel y={500}>{w.waiting}</RowLabel>
          {[0, 1, 2].map((i) => {
            const on = time > at('alone') + 0.8 + i * 0.6
            return <rect key={i} x={186 + i * 52} y={470} width={42} height={42} rx={6} fill={on ? color.sauce : color.track} />
          })}
          <Mark x={372} y={491} r={20} ok={false} opacity={ramp(time, at('alone') + 2.2)} />
        </g>
        <g opacity={show('between')}>
          <RowLabel y={432}>{w.waiter}</RowLabel>
          <Track x={186} y={398} width={744} height={52} />
          {Array.from({ length: 12 }, (_, i) => {
            const go = clamp((since - i * 0.53) / 0.5)
            const width = i % 2 ? 84 : 26
            const x = 190 + Math.floor(i / 2) * 122 + (i % 2 ? 32 : 0)
            return go > 0 && <g key={i}><rect x={x} y={402} width={width * go} height={44} rx={5} fill={i % 2 ? color.leaf : BLUE} />{i % 2 === 1 && go === 1 && <path d={`M${x + 32} 424l7 8l14-16`} stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />}</g>
          })}
          <RowLabel y={500}>{w.done}</RowLabel>
          <Track x={186} y={470} width={420} height={44} />
          <rect x={186} y={470} width={4 + done * 2} height={44} rx={2} fill={BLUE} />
          <text x={626} y={501} fontSize={25} fontWeight={700} fill={color.ink}>{done} / {formatNumber(4380, lang)}</text>
          <text x={930} y={501} fontSize={fitSize(w.week, 25, 130)} fontWeight={700} textAnchor="end" fill={color.sauce} opacity={ramp(time, at('between') + 3.4)}>{w.week}</text>
        </g>
      </Board>
    </>
  )
}

/** The dining room on the left, a desk behind the wall on the right. */
function TwoRooms({ time, w, lang }: { time: number; w: Words; lang: Lang }) {
  const show = (from: string, to?: string) => during(script, time, from, to)
  const cue = activeAt(script.cues, time)
  const since = time - cue.start
  const id = cue.id
  const light = id === 'desk' ? ramp(since, 0.3, 0.8) : id === 'cost' ? ramp(since, 2.4, 1.6) : 1
  const helper = id === 'desk' ? ramp(since, 1.4, 0.6) : id === 'cost' ? ramp(since, 3, 0.8) : 1
  const tool = id === 'desk' ? ramp(since, 2.6, 0.5) : id === 'cost' ? helper : 1

  // The copy goes through the hatch, the note with the total comes back.
  const go = id === 'copy' ? ramp(since, 1.4, 1.6) : id === 'message' ? ramp(since, 0.6, 1.4) : id === 'desk' || id === 'cost' ? 0 : 1
  const back = id === 'both' ? ramp(since, 3.4, 1.3) : id === 'message' ? ramp(since, 3.8, 1.3) : id === 'recap' ? ramp(since, 3.8, 1.2) : 0
  const work = id === 'both' ? clamp(since / 3.2) : id === 'message' ? clamp((since - 2) / 1.7) : id === 'recap' ? clamp(since / 3.6) : id === 'name' ? clamp(since / 7) * 0.8 : 0
  const none = id === 'waiting' || id === 'cost' || id === 'desk'
  const heap = none || go < 1 ? 0 : 14 * (1 - work)
  const value = none ? 0 : Math.floor(YEAR * work)
  const calculating = work > 0 && work < 1

  const lap = since % 4
  const round: Keyframe[] = [[0, 153], [0.9, 153], [1.5, 326], [2.6, 326], [3.3, 153], [4, 153]]
  const early: Keyframe[] = [[0, 326], [3.2, 326], [4, 153], [5, 153], [5.6, 326], [6.8, 326], [7.4, 153]]
  const still = id === 'desk' || id === 'cost'
  const walker = still ? { x: 326, walking: false, facing: 1 } : walk(id === 'copy' || id === 'message' ? early : round, id === 'copy' || id === 'message' ? since : lap)
  const passing = (id === 'copy' || id === 'message') && since < 3.2
  const serving = !still && !passing && !walker.walking
  const originals = id === 'desk' || !none

  return (
    <>
      <DiningWall x={0} width={WALL} pictures={[153]} />
      <PlainWall x={WALL} width={960 - WALL} />
      {[66, 240].map((x, i) => <GuestTable key={x} x={x} n={i + 1} look={[0, 5][i]!} time={time} mood={0.8} scale={0.9} />)}
      <Table x={372} width={82} />
      {originals && <Receipts x={409} y={TOP} count={14} wide={0.6} />}
      <Person x={walker.x} y={364} look={WAITER} time={time} walking={walker.walking} facing={walker.facing} mood={0.7} arms={passing ? 'point' : serving || id === 'cost' ? 'hold' : 'down'} />
      {serving && <JobNote x={walker.x} y={328} kind={walker.x < 200 ? 'pizza' : id === 'waiting' ? 'call' : 'bill'} size={0.85} />}
      {id === 'cost' && (
        <g>
          <Note x={326} y={276} width={76} height={52} tone={color.counter}><text className="code" y={36} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>3+4</text></Note>
          <Bubble x={326} y={200} shift={20} text="= 7" opacity={ramp(since, 1, 0.3)} />
        </g>
      )}

      {/* The back room. */}
      <Person x={640} y={300} look={2} time={time} mood={0.7} arms={calculating ? 'point' : 'down'} opacity={helper} />
      <Bench x={534} width={406} />
      {tool > 0 && <g opacity={tool}><Calculator x={750} y={TOP} value={formatNumber(value, lang)} /></g>}
      <Receipts x={872} y={TOP} count={heap} />
      <rect x={WALL + 10} width={960 - WALL - 10} height={368} fill="#0d231e" opacity={(1 - light) * 0.72} />

      {/* The wall with the hatch. */}
      <rect x={WALL - 8} width={18} height={150} fill={color.woodDark} />
      <rect x={WALL - 8} y={TOP + 4} width={18} height={366 - TOP - 4} fill={color.woodDark} />
      <rect x={WALL - 30} y={TOP - 2} width={62} height={12} rx={4} fill={color.wood} />
      <rect x={WALL - 14} y={144} width={30} height={12} rx={4} fill={color.wood} />

      {go > 0 && go < 1 && (
        <g>
          <Receipts x={go < 0.5 ? mix(409, WALL, go * 2) : mix(WALL, 872, go * 2 - 1)} y={go < 0.5 ? mix(TOP - 72, TOP - 4, Math.min(1, go * 2.4)) : TOP - 4 - Math.sin((go * 2 - 1) * Math.PI) * 60} count={14} wide={0.6} />
        </g>
      )}
      {(id === 'copy' && go === 1) || id === 'both' || id === 'message' ? <Tag x={872} y={TOP - heap * 5 - 34} text={w.copy} width={104} opacity={heap > 3 ? 1 : 0} /> : null}
      {back > 0 && (
        <g transform={`translate(${mix(748, 405, back)} ${mix(TOP - 70, TOP - 74, back) - Math.sin(back * Math.PI) * 14})`}>
          <rect x={-56} y={-46} width={112} height={48} rx={6} fill="#e2f3e8" stroke={color.leaf} strokeWidth={4} />
          <text x={0} y={-13} fontSize={25} fontWeight={750} textAnchor="middle" fill={color.ink}>{formatNumber(YEAR, lang)}</text>
        </g>
      )}

      <Plate x={712} y={48} size={32} text="Worker thread" opacity={show('name', 'message') + show('recap') + show('waiting', 'cost')} />
      <Plate x={712} y={48} size={32} text="Message" opacity={show('message', 'waiting')} />

      <Board>
        <g opacity={show('desk', 'copy')}>
          <Node x={250} y={456} width={260} height={76} size={30} text={w.waiter} fill={color.leaf} ink="#fff" />
          <g opacity={helper}>
            <Node x={710} y={456} width={260} height={76} size={30} text={w.helper} fill={BLUE} ink="#fff" />
            <text x={480} y={472} fontSize={48} fontWeight={750} textAnchor="middle" fill={color.ink}>+</text>
          </g>
        </g>
        <g opacity={show('copy', 'both')}><Copies w={w} since={since - 1.4} /></g>
        <g opacity={show('both', 'name')}><Lanes since={since} names={[w.waiter, w.helper]} label={w.adding} until={3.4} speed={118} /></g>
        <g opacity={show('name', 'message')}>
          <rect x={14} y={378} width={932} height={152} rx={14} fill="none" stroke={color.ink} strokeWidth={4} />
          <Lanes since={since} names={[w.main, w.worker]} label={w.sums} until={9} speed={104} />
        </g>
        <g opacity={show('message', 'waiting')}><Copies w={w} since={since - 0.6} change={ramp(since, 3, 0.5)} answer={ramp(since, 3.8, 1.2)} total={formatNumber(YEAR, lang)} /></g>
        <g opacity={show('waiting', 'cost')}>
          {([[w.network, w.outside, false], [w.files, w.outside, false], [w.sums, w.worker, true]] as const).map(([name, place, needs], i) => (
            <g key={name} transform={`translate(${166 + i * 314} 0)`} opacity={ramp(time, at('waiting') + 0.3 + i * 1.5)}>
              <rect x={-142} y={386} width={284} height={138} rx={12} fill={needs ? '#e4eaf7' : color.track} stroke={needs ? BLUE : color.muted} strokeWidth={needs ? 5 : 2} />
              <text y={426} fontSize={fitSize(name, 28, 262)} fontWeight={750} textAnchor="middle" fill={color.ink}>{name}</text>
              <Node x={18} y={480} width={184} height={58} size={26} text={place} fill={needs ? BLUE : '#fff'} ink={needs ? '#fff' : color.inkSoft} stroke={needs ? 'none' : color.muted} dashed={!needs} />
              {needs
                ? <g transform="translate(-106 480) scale(0.62)"><path d="M-26 32L-22-32H22L26 32Z" fill={BLUE} /><rect x={-18} y={-26} width={36} height={16} fill={color.ink} /><path d="M-14 2H14M-14 16H14" stroke="#fff" strokeWidth={8} strokeDasharray="8 5" /></g>
                : <g transform="translate(-106 480)"><circle r={20} fill="#fff" stroke={color.ink} strokeWidth={4} /><path d="M0 0V-12" stroke={color.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${time * 90})`} /><path d="M0 0H8" stroke={color.ink} strokeWidth={4} strokeLinecap="round" /></g>}
            </g>
          ))}
        </g>
        <g opacity={show('cost', 'recap')}>
          <RowLabel y={432}>{w.self}</RowLabel>
          <Track x={200} y={398} width={730} height={52} />
          <rect x={204} y={402} width={34 * ramp(since, 0.6, 0.4)} height={44} rx={5} fill={color.leaf} />
          <Mark x={270} y={424} r={19} ok opacity={ramp(since, 1.1, 0.3)} />
          <RowLabel y={502}>{w.worker}</RowLabel>
          <Track x={200} y={468} width={730} height={52} />
          <g opacity={since > 0.7 ? 1 : 0}>
            <rect x={204} y={472} width={mix(20, 500, clamp((since - 0.7) / 3.2))} height={44} rx={5} fill="#f3d9a4" stroke="#d9930d" strokeWidth={3} />
            <text x={222} y={502} fontSize={26} fontWeight={700} fill={color.ink} opacity={ramp(since, 1.6)}>{w.start}</text>
          </g>
          <rect x={710} y={472} width={34 * ramp(since, 4, 0.4)} height={44} rx={5} fill={BLUE} />
          <Mark x={776} y={494} r={19} ok opacity={ramp(since, 4.5, 0.3)} />
        </g>
        <g opacity={show('recap')}><Lanes since={since} names={[w.main, w.worker]} label={w.sums} until={3.8} speed={118} /></g>
      </Board>
    </>
  )
}

/** Two rows that are busy at the same moment. */
function Lanes({ since, names, label, until, speed }: { since: number; names: [string, string]; label: string; until: number; speed: number }) {
  const width = Math.min(738, Math.max(0, since) * speed)
  const sum = Math.min(width, until * speed)
  return (
    <g>
      {names.map((name, row) => (
        <g key={row}>
          <text x={28} y={431 + row * 68} fontSize={fitSize(name, 25, 152)} fontWeight={650} fill={color.ink}>{name}</text>
          <Track x={190} y={396 + row * 68} width={742} height={52} />
        </g>
      ))}
      {Array.from({ length: Math.ceil(width / 62) }, (_, i) => {
        const part = Math.min(54, width - i * 62)
        return part > 0 && (
          <g key={i}>
            <rect x={194 + i * 62} y={400} width={part} height={44} rx={5} fill={color.leaf} />
            {part > 45 && <path d={`M${194 + i * 62 + 18} 422l7 8l13-15`} stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
          </g>
        )
      })}
      <rect x={194} y={468} width={sum} height={44} rx={5} fill={BLUE} />
      <text x={212} y={498} fontSize={25} fontWeight={700} fill="#fff" opacity={ramp(sum, 170, 40)}>{label}</text>
      <Mark x={194 + until * speed + 30} y={490} r={19} ok opacity={ramp(since, until + 0.2, 0.3)} />
    </g>
  )
}

/** The data on both sides of the wall. A change on one side leaves the other alone. */
function Copies({ w, since, change = 0, answer = 0, total }: { w: Words; since: number; change?: number; answer?: number; total?: string }) {
  const go = ramp(since, 0, 1.4)
  const paper = (fresh: number) => (
    <g>
      {[20, 18, 21].map((price, i) => (
        <g key={i} transform={`translate(${(i - 1) * 70} 0)`}>
          <rect x={-31} y={-28} width={62} height={56} rx={5} fill="#fffdf6" stroke={color.muted} strokeWidth={2.5} />
          <text className="code" y={9} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink} opacity={i === 1 ? 1 - fresh : 1}>{price}</text>
          {i === 1 && fresh > 0 && <g opacity={fresh}><rect x={-29} y={-26} width={58} height={52} rx={4} fill={color.cheese} /><text className="code" y={9} fontSize={26} fontWeight={700} textAnchor="middle" fill={color.ink}>0</text></g>}
        </g>
      ))}
    </g>
  )
  return (
    <g>
      <text x={170} y={410} fontSize={fitSize(w.waiter, 25, 250)} fontWeight={700} textAnchor="middle" fill={color.leaf}>{w.waiter}</text>
      <text x={790} y={410} fontSize={fitSize(w.helper, 25, 250)} fontWeight={700} textAnchor="middle" fill={BLUE}>{w.helper}</text>
      <rect x={44} y={424} width={252} height={92} rx={12} fill={color.track} stroke={color.leaf} strokeWidth={4} />
      <rect x={664} y={424} width={252} height={92} rx={12} fill={color.track} stroke={BLUE} strokeWidth={4} />
      <g transform="translate(170 470)">{paper(0)}</g>
      {go > 0 && <g transform={`translate(${mix(170, 790, go)} 470)`}>{paper(change)}</g>}
      {go === 1 && (
        <g>
          <Arrow from={[316, answer > 0 ? 446 : 470]} to={[644, answer > 0 ? 446 : 470]} width={6} />
          <rect x={422} y={answer > 0 ? 422 : 446} width={116} height={46} rx={8} fill="#fff" />
          <text x={480} y={answer > 0 ? 454 : 478} fontSize={fitSize(w.copy, 26, 104)} fontWeight={750} textAnchor="middle" fill={color.ink}>{w.copy}</text>
        </g>
      )}
      {answer > 0 && total && (
        <g>
          <Arrow from={[644, 500]} to={[316, 500]} grow={answer} stroke={color.leaf} width={6} />
          <g opacity={ramp(answer, 0.5, 0.4)}><rect x={416} y={477} width={128} height={44} rx={8} fill="#e2f3e8" stroke={color.leaf} strokeWidth={3} /><text x={480} y={508} fontSize={25} fontWeight={750} textAnchor="middle" fill={color.ink}>{total}</text></g>
        </g>
      )}
    </g>
  )
}
