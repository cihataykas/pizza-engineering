import { clamp, during, ease, mix, ramp, type Lang } from '../../../engine/timeline'
import { Board, RowLabel } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { color } from '../../../shop/palette'
import { Cook, OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { Bench, PlainWall } from '../../../shop/Station'
import type { SceneProps } from '../../types'
import { base, leo, leoSalt, lines, merge, mia, miaSalt, type Card } from './merge'
import { script } from './script'

const { at } = script
const words = {
  en: { salt: 'Salt', basil: 'Basil', cheese: 'Cheese', main: 'Main card', wall: 'On the wall', lost: 'lost!', choose: 'a person chooses', salty: 'Too salty!', mon: 'Mon', tue: 'Tue', yesterday: 'Yesterday', today: 'Today', joined: 'Joined', taste: 'Taste', server: 'Server', folder: 'pizza-app' },
  tr: { salt: 'Tuz', basil: 'Fesleğen', cheese: 'Peynir', main: 'Ana kart', wall: 'Duvarda', lost: 'kayboldu!', choose: 'bir insan seçer', salty: 'Çok tuzlu!', mon: 'Pzt', tue: 'Sal', yesterday: 'Dün', today: 'Bugün', joined: 'Birleşti', taste: 'Tadı', server: 'Sunucu', folder: 'pizza-app' },
} satisfies Record<Lang, Record<string, string>>
type Words = (typeof words)[Lang]

const RED = color.sauce
const BLUE = '#2f6f94'
const GREEN = color.counter
const MIA = { x: 178, y: 112 }
const LEO = { x: 622, y: 112 }
const MAIN = { x: 400, y: 14 }

const joined = merge(base, mia, leo).card
const clash = merge(joined, miaSalt, leoSalt)
/** The person picks Mia’s amount. */
const chosen: Card = { ...clash.card, salt: miaSalt.salt }
const awful: Card = { ...chosen, salt: 40 }
const moreSalt: Card = { ...chosen, salt: 14 }
const moreCheese: Card = { ...chosen, cheese: 160 }
const both = merge(chosen, moreSalt, moreCheese).card

const unit = { salt: ' g', basil: '', cheese: ' g' } as const
const amount = (card: Card, line: keyof Card) => `${card[line]}${unit[line]}`

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const view = stateAt(time)
  const owner = Math.max(show('clash', 'name'), show('taste', 'recap'))
  const tasting = time >= at('taste')

  return (
    <>
      <PlainWall />
      <ellipse cx={480} cy={90} rx={250} ry={150} fill="url(#lamp)" opacity={0.7} />
      <Cook x={104} time={time} pose={view.writing ? 'making' : 'standing'} mood={view.miaMood} look={0.8} />
      <Cook x={856} time={time} pose={view.writing ? 'making' : 'standing'} mood={view.leoMood} look={-0.8} seed={2} scarf={BLUE} skin="#a8714b" />
      <Bench x={24} width={324} />
      <Bench x={612} width={324} />
      <Plate x={104} y={322} size={24} text="Mia" fill={RED} />
      <Plate x={856} y={322} size={24} text="Leo" fill={BLUE} />
      {view.cards.map((card, i) => <RecipeCard key={i} {...card} w={w} />)}
      {owner > 0 && (
        <g opacity={owner}>
          <Person x={480} y={364} look={OWNER} scale={0.94} time={time} mood={tasting ? (time > at('taste') + 4 ? -1 : 0.5) : 0.4} arms={tasting ? 'hold' : 'down'} facing={0} />
          {tasting && <Pizza x={480} y={302} size={38} order={1} baked={1} />}
          <Mark x={548} y={298} ok={false} r={20} opacity={ramp(time, at('taste') + 4.2) * (tasting ? 1 : 0)} />
        </g>
      )}
      <Bubble x={104} y={90} shift={24} text={w.salty} opacity={ramp(time, at('taste') + 4.4) * show('taste', 'recap')} />
      <Plate x={480} y={206} size={27} text="Version control" opacity={show('name', 'history') + show('recap')} />
      <Plate x={480} y={264} size={27} text="Git" fill={color.cheese} ink={color.ink} opacity={ramp(time, at('name') + 4) * show('name', 'history') + show('recap')} />

      <Board>
        {time < at('copy') ? <Overwritten time={time} w={w} />
          : time >= at('clash') && time < at('name') ? <Choice time={time} w={w} />
          : time >= at('history') && time < at('files') ? <Days time={time} w={w} />
          : time >= at('files') && time < at('taste') ? <Computers time={time} w={w} />
          : time >= at('taste') && time < at('recap') ? <Taste time={time} w={w} />
          : <Graph time={time} w={w} />}
      </Board>
      <Cut time={time} at={[at('copy'), at('clash'), at('name'), at('history'), at('taste'), at('recap')]} />
    </>
  )
}

interface CardProps { x: number; y: number; card: Card; from?: Card; tone: string; name?: string; opacity?: number; unsure?: keyof Card; good?: number }

/** Which cards are on screen, where, and how everybody feels about it. */
function stateAt(time: number): { cards: CardProps[]; miaMood: number; leoMood: number; writing: boolean } {
  const main = (card: Card, more: Partial<CardProps> = {}): CardProps => ({ ...MAIN, card, tone: GREEN, ...more })
  const fly = (from: { x: number; y: number }, to: { x: number; y: number }, start: number, seconds = 1.2) => {
    const go = ease(clamp((time - start) / seconds))
    return { x: mix(from.x, to.x, go), y: mix(from.y, to.y, go) }
  }
  const cook = (tone: string, card: Card, from: Card, spot: { x: number; y: number }, opacity = 1): CardProps => ({ ...spot, tone, card, from, opacity })
  const calm = { miaMood: 0.8, leoMood: 0.8, writing: false }

  if (time < at('copy')) {
    const wrote = time > at('open') + 3.4
    const pinned = at('lost') + 0.6
    const over = at('lost') + 3
    return {
      cards: [
        main(base),
        cook(RED, wrote ? mia : base, base, fly(MIA, MAIN, pinned), ramp(time, 0.8)),
        cook(BLUE, wrote ? leo : base, base, fly(LEO, { x: MAIN.x + 7, y: MAIN.y + 5 }, over), ramp(time, 0.8)),
      ],
      miaMood: time > over + 1.2 ? -1 : 0.8, leoMood: 0.8, writing: time > 1.2 && time < 4.6,
    }
  }
  if (time < at('clash')) {
    const start = at('copy') + 1.2
    const meet = at('join') + 0.7
    const half: Card = { ...base, basil: 3 }
    const mine = time > at('save') + 3.8 ? mia : time > at('save') + 1.2 ? half : base
    const theirs = time > at('save') + 2.5 ? leo : base
    const gone = (when: number) => 1 - ramp(time, when, 0.4)
    const card = time > meet + 3.2 ? joined : time > meet + 1.4 ? mia : base
    return {
      cards: [
        cook(RED, mine, base, time < at('join') ? fly(MAIN, MIA, start) : fly(MIA, MAIN, meet), ramp(time, start, 0.2) * gone(meet + 1.2)),
        cook(BLUE, theirs, base, time < at('join') ? fly(MAIN, LEO, start) : fly(LEO, MAIN, meet + 1.8), ramp(time, start, 0.2) * gone(meet + 3)),
        main(card, { from: base }),
      ].sort((a, b) => Number(time >= at('join') && a.tone !== GREEN) - Number(time >= at('join') && b.tone !== GREEN)),
      ...calm, writing: time > at('save') && time < at('save') + 5,
    }
  }
  if (time < at('name')) {
    const unsure = time > at('clash') + 2.6 && time < at('clash') + 6
    const decided = time >= at('clash') + 6
    return {
      cards: [
        main(decided ? chosen : joined, { from: joined, unsure: unsure ? clash.conflicts[0] : undefined, good: ramp(time, at('clash') + 6.2, 0.3) }),
        cook(RED, miaSalt, joined, MIA), cook(BLUE, leoSalt, joined, LEO),
      ],
      ...calm, miaMood: unsure ? -0.4 : 0.8, leoMood: unsure ? -0.4 : 0.8,
    }
  }
  if (time < at('history')) return { cards: [main(joined, { from: base }), cook(RED, mia, base, MIA), cook(BLUE, leo, base, LEO)], ...calm }
  if (time < at('taste')) {
    const bad = time > at('history') + 1.6 && time < at('history') + 5.4
    return { cards: [main(bad ? awful : chosen, { from: chosen })], ...calm, miaMood: bad ? -1 : 0.8, leoMood: bad ? -0.8 : 0.8 }
  }
  if (time < at('recap')) {
    const merged = time > at('taste') + 2.2
    const sad = time > at('taste') + 4.2
    return {
      cards: [main(merged ? both : chosen, { from: chosen, good: ramp(time, at('taste') + 2.6, 0.3) }), cook(RED, moreSalt, chosen, MIA), cook(BLUE, moreCheese, chosen, LEO)],
      ...calm, miaMood: sad ? -0.8 : 0.8, leoMood: sad ? -0.8 : 0.8,
    }
  }
  return { cards: [main(joined, { from: base }), cook(RED, mia, base, MIA), cook(BLUE, leo, base, LEO)], ...calm }
}

/** A recipe card. Lines that differ from `from` are marked. */
function RecipeCard({ x, y, card, from = card, tone, opacity = 1, unsure, good = 0, w }: CardProps & { w: Words }) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={4} y={5} width={160} height={138} rx={6} fill="#0d231e" opacity={0.2} />
      <rect width={160} height={138} rx={6} fill="#fffdf6" stroke={tone} strokeWidth={3} />
      <path d="M0 6Q0 0 6 0H154Q160 0 160 6V20H0Z" fill={tone} />
      <circle cx={80} cy={10} r={6} fill={color.cheese} />
      {lines.map((line, i) => {
        const changed = card[line] !== from[line]
        const open = unsure === line
        const lineY = 50 + i * 36
        return (
          <g key={line}>
            {(changed || open) && <rect x={7} y={lineY - 23} width={146} height={32} rx={5} fill={open ? RED : color.cheese} />}
            <text x={14} y={lineY} fontSize={21} fontWeight={changed || open ? 750 : 550} fill={open ? '#fff' : color.ink}>{w[line]}</text>
            <text x={147} y={lineY} fontSize={21} fontWeight={750} textAnchor="end" fill={open ? '#fff' : color.ink}>{open ? '?' : amount(card, line)}</text>
          </g>
        )
      })}
      <Mark x={160} y={132} ok r={18} opacity={good} />
    </g>
  )
}

/** Two changes, and what is left of them on the wall. */
function Overwritten({ time, w }: { time: number; w: Words }) {
  const wrote = ramp(time, at('open') + 3.4)
  const onWall = time > at('lost') + 4.2 ? leo : time > at('lost') + 1.8 ? mia : base
  const over = ramp(time, at('lost') + 4.4)
  const row = (y: number, name: string, tone: string, card: Card, opacity: number) => (
    <g>
      <RowLabel y={y + 9}>{name}</RowLabel>
      {(['basil', 'cheese'] as const).map((line, i) => {
        const changed = card[line] !== base[line]
        return <Node key={line} x={320 + i * 250} y={y} width={226} height={42} size={24} text={`${w[line]} ${amount(card, line)}`} fill={changed ? tone : color.track} ink={changed ? '#fff' : color.ink} opacity={changed ? opacity : 1} />
      })}
    </g>
  )
  return (
    <g>
      {row(402, 'Mia', RED, wrote > 0.5 ? mia : base, 1)}
      {row(452, 'Leo', BLUE, wrote > 0.5 ? leo : base, 1)}
      {row(506, w.wall, GREEN, onWall, 1)}
      <rect x={203} y={481} width={234} height={50} rx={9} fill="none" stroke={RED} strokeWidth={4} opacity={over} />
      <Mark x={438} y={484} ok={false} r={15} opacity={over} />
      <text x={712} y={515} fontSize={27} fontWeight={750} fill={RED} opacity={over}>Mia: {w.lost}</text>
    </g>
  )
}

const ROW = { mia: 402, main: 452, leo: 502 }

/** The copies as lines that leave the main line and come back to it. */
function Graph({ time, w }: { time: number; w: Words }) {
  const done = time >= at('name')
  const naming = time >= at('words') && time < at('history')
  const go = (id: string, wait: number, seconds = 0.6) => (done ? 1 : ramp(time, at(id) + wait, seconds))
  const out = go('copy', 1.2, 1.2)
  const backMia = go('join', 0.7, 1.2)
  const backLeo = go('join', 2.5, 1.2)
  const line = { fill: 'none', strokeWidth: 7, strokeLinecap: 'round' } as const
  const word = (wait: number) => (naming ? ramp(time, at('words') + wait, 0.4) : 0)
  const save = [go('save', 1.2), go('save', 2.5), go('save', 3.8)] as const
  return (
    <g>
      <RowLabel y={ROW.mia + 9}>Mia</RowLabel>
      <RowLabel y={ROW.main + 9}>{w.main}</RowLabel>
      <RowLabel y={ROW.leo + 9}>Leo</RowLabel>
      <path d={`M196 ${ROW.main}H930`} stroke={GREEN} {...line} />
      {([[ROW.mia, RED, backMia, 690], [ROW.leo, BLUE, backLeo, 790]] as const).map(([y, tone, back, end]) => (
        <g key={y} stroke={tone} {...line}>
          <path d={`M210 ${ROW.main}C240 ${ROW.main} 240 ${y} 280 ${y}H${end - 80}`} pathLength={1} strokeDasharray={`${out} 2`} opacity={out > 0 ? 1 : 0} />
          <path d={`M${end - 80} ${y}C${end - 40} ${y} ${end - 40} ${ROW.main} ${end} ${ROW.main}`} pathLength={1} strokeDasharray={`${back} 2`} opacity={back > 0 ? 1 : 0} />
        </g>
      ))}
      <circle cx={210} cy={ROW.main} r={13} fill={GREEN} stroke="#fff" strokeWidth={3} />
      <Node x={356} y={ROW.mia} width={132} height={38} size={22} text={`${w.basil} 3`} fill={RED} ink="#fff" opacity={save[0]} />
      <Node x={524} y={ROW.mia} width={132} height={38} size={22} text={`${w.basil} ${mia.basil}`} fill={RED} ink="#fff" opacity={save[2]} />
      <Node x={470} y={ROW.leo} width={168} height={38} size={22} text={`${w.cheese} ${amount(leo, 'cheese')}`} fill={BLUE} ink="#fff" opacity={save[1]} />
      <circle cx={690} cy={ROW.main} r={13} fill={GREEN} stroke="#fff" strokeWidth={3} opacity={backMia >= 1 ? 1 : 0} />
      <circle cx={790} cy={ROW.main} r={13} fill={GREEN} stroke="#fff" strokeWidth={3} opacity={backLeo >= 1 ? 1 : 0} />
      <Mark x={880} y={ROW.main} ok r={20} opacity={go('join', 4.2) * (naming ? 0 : 1)} />
      <Plate x={270} y={ROW.leo} size={22} text="branch" fill={color.cheese} ink={color.ink} opacity={word(0.5)} />
      <Plate x={410} y={ROW.main} size={22} text="commit" fill={color.cheese} ink={color.ink} opacity={word(2)} />
      <Plate x={740} y={ROW.mia} size={22} text="merge" fill={color.cheese} ink={color.ink} opacity={word(3.7)} />
      <Plate x={880} y={ROW.leo} size={22} text="conflict" fill={RED} opacity={word(5.6)} />
      <Mark x={880} y={ROW.main} ok={false} r={18} opacity={word(5.6)} />
    </g>
  )
}

/** The same line, changed twice. */
function Choice({ time, w }: { time: number; w: Words }) {
  const start = at('clash')
  const asked = ramp(time, start + 2.6)
  const decided = ramp(time, start + 6)
  return (
    <g>
      <RowLabel y={427}>Mia</RowLabel>
      <RowLabel y={501}>Leo</RowLabel>
      <Node x={210} y={418} width={190} height={52} size={27} text={`${w.salt} ${amount(miaSalt, 'salt')}`} fill={RED} ink="#fff" />
      <Node x={210} y={492} width={190} height={52} size={27} text={`${w.salt} ${amount(leoSalt, 'salt')}`} fill={BLUE} ink="#fff" />
      <Arrow from={[324, 420]} to={[420, 446]} stroke={RED} grow={asked} />
      <Arrow from={[324, 490]} to={[420, 466]} stroke={BLUE} grow={asked} />
      <Node x={526} y={456} width={180} height={66} size={32} text={decided > 0.5 ? `${w.salt} ${amount(chosen, 'salt')}` : '?'} fill={decided > 0.5 ? RED : '#fff'} ink={decided > 0.5 ? '#fff' : RED} stroke={RED} dashed={decided <= 0.5} opacity={asked} />
      <text x={646} y={466} fontSize={27} fontWeight={700} fill={color.ink} opacity={ramp(time, start + 4.4)}>{w.choose}</text>
    </g>
  )
}

/** One line of saved days, and the way back. */
function Days({ time, w }: { time: number; w: Words }) {
  const start = at('history')
  const bad = ramp(time, start + 1.6)
  const back = ramp(time, start + 4.2, 1)
  return (
    <g>
      <path d="M90 462H790" stroke={GREEN} strokeWidth={7} strokeLinecap="round" />
      {[w.mon, w.tue, w.yesterday, w.today].map((day, i) => {
        const x = 110 + i * 220
        const today = i === 3
        const current = back >= 1 ? i === 2 : today
        return (
          <g key={day}>
            <circle cx={x} cy={462} r={current ? 21 : 15} fill={today && bad > 0.5 ? RED : GREEN} stroke={current ? color.cheese : '#fff'} strokeWidth={current ? 6 : 3} />
            <text x={x} y={518} fontSize={26} fontWeight={current ? 750 : 600} textAnchor="middle" fill={color.ink}>{day}</text>
          </g>
        )
      })}
      <Mark x={824} y={462} ok={false} r={20} opacity={bad} />
      <path d="M764 436C740 392 600 392 566 430" stroke={color.ink} strokeWidth={5} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${back} 2`} opacity={back > 0 ? 1 : 0} />
      <path d="M-11-8L0 0L-11 8" transform="translate(564 433) rotate(128)" stroke={color.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={back >= 1 ? 1 : 0} />
      <Mark x={500} y={428} ok r={18} opacity={ramp(time, start + 5.4)} />
    </g>
  )
}

/** Three computers with the same folder and the same history. */
function Computers({ time, w }: { time: number; w: Words }) {
  return (
    <g>
      {['Mia', w.server, 'Leo'].map((name, i) => {
        const x = 170 + i * 310
        const here = ramp(time, at('files') + (i === 1 ? 0.3 : 1.8 + i * 0.4))
        return (
          <g key={name} transform={`translate(${x} 0)`} opacity={0.25 + here * 0.75}>
            <rect x={-124} y={384} width={248} height={104} rx={9} fill={color.ink} />
            <rect x={-115} y={393} width={230} height={86} rx={4} fill="#fff" />
            <path d="M-140 490H140L128 500H-128Z" fill="#8fa3a8" />
            <text y={529} fontSize={24} fontWeight={650} textAnchor="middle" fill={color.ink}>{name}</text>
            <path d="M-102 406H-84L-78 412H-62V432H-102Z" fill="#d9930d" />
            <text x={-50} y={428} fontSize={22} fontWeight={650} fill={color.ink}>{w.folder}</text>
            <path d="M-96 456H90" stroke={GREEN} strokeWidth={5} opacity={here} />
            {[0, 1, 2, 3, 4].map((n) => <circle key={n} cx={-96 + n * 46.5} cy={456} r={10} fill={GREEN} opacity={ramp(time, at('files') + (i === 1 ? 0.6 : 2.6) + n * 0.25, 0.3)} />)}
          </g>
        )
      })}
      <Arrow from={[340, 436]} to={[306, 436]} grow={ramp(time, at('files') + 1.6)} />
      <Arrow from={[616, 436]} to={[650, 436]} grow={ramp(time, at('files') + 1.6)} />
    </g>
  )
}

/** Different lines, so the join is clean. The taste is another question. */
function Taste({ time, w }: { time: number; w: Words }) {
  const start = at('taste')
  const line = (y: number, text: string, ok: boolean, wait: number) => (
    <g opacity={ramp(time, start + wait)}>
      <Node x={620} y={y} width={190} height={52} size={27} text={text} />
      <Mark x={760} y={y} ok={ok} r={23} />
    </g>
  )
  return (
    <g>
      <RowLabel y={427}>Mia</RowLabel>
      <RowLabel y={501}>Leo</RowLabel>
      <Node x={226} y={418} width={220} height={52} size={27} text={`${w.salt} ${amount(moreSalt, 'salt')}`} fill={RED} ink="#fff" />
      <Node x={226} y={492} width={220} height={52} size={27} text={`${w.cheese} ${amount(moreCheese, 'cheese')}`} fill={BLUE} ink="#fff" />
      <Arrow from={[356, 455]} to={[490, 455]} grow={ramp(time, start + 1.6)} />
      {line(418, w.joined, true, 2.4)}
      {line(492, w.taste, false, 4.2)}
    </g>
  )
}
