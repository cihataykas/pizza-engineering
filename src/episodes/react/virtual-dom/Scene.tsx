import { clamp, during, ramp } from '../../../engine/timeline'
import { Board, RowLabel, Track } from '../../../shop/Board'
import { Arrow, Bubble, Cut, Mark, Node, Plate } from '../../../shop/Labels'
import { fitSize } from '../../../shop/measure'
import { Branch } from '../../../shop/Notes'
import { color } from '../../../shop/palette'
import { OWNER, Person } from '../../../shop/People'
import { Pizza } from '../../../shop/Pizza'
import { PAVEMENT, Storefront } from '../../../shop/Storefront'
import type { SceneProps } from '../../types'
import { script } from './script'
import { words } from './words'

const { at } = script

export function Scene({ time, lang }: SceneProps) {
  const w = words[lang]
  const show = (from: string, to?: string) => during(script, time, from, to)
  const heavy = show('heavy', 'copy')
  const signed = time >= at('same-kind') + 3.2
  const flash = clamp(1 - Math.abs(time - at('same-kind') - 3.4) / 0.9)
  const gone = ramp(time, at('other-kind') + 2.8, 1)
  const placed = ramp(time, at('other-kind') + 4, 0.8)

  return (
    <>
      <Storefront>
        <HangingSign text={signed ? w.now : w.before} glow={flash} />
        <g transform={`translate(${heavy * Math.sin(time * 14) * 2.5} ${gone * -40})`} opacity={1 - gone}>
          <Shelf />
        </g>
        <g transform={`translate(0 ${(1 - placed) * -24})`} opacity={placed}>
          <PartyTable />
        </g>
      </Storefront>
      <Person x={92} y={PAVEMENT} look={5} time={time} mood={time >= at('other-kind') ? 1 : 0} />
      <Person x={256} y={PAVEMENT} look={OWNER} time={time} mood={heavy > 0.5 ? -0.8 : 1} arms={heavy > 0.5 || flash > 0 || (gone > 0 && placed < 1) ? 'point' : 'hold'} />
      <Bubble x={250} y={148} shift={-46} text={w.heavy} opacity={heavy} />
      <Plate x={630} y={56} size={36} text="Virtual DOM" opacity={show('name', 'compare') + show('recap')} />
      <Plate x={630} y={56} size={34} text="Reconciliation" opacity={show('compare', 'forget')} />

      <Board>
        <g opacity={(1 - ramp(time, at('copy') - 0.4))}>
          {[[w.real, 10, color.sauce], [w.paper, 1.2, color.leaf]].map(([text, size, fill], i) => (
            <g key={i}>
              <RowLabel y={430 + i * 62}>{text}</RowLabel>
              <Track x={210} y={404 + i * 62} width={700} height={40} />
              <rect x={210} y={404 + i * 62} width={Math.min(Number(size), Math.max(0, time - at('heavy') - 0.6) * 2.6) * 68} height={40} rx={6} fill={String(fill)} />
            </g>
          ))}
        </g>
        <Trees time={time} w={w} opacity={show('copy', 'forget') + show('recap')} />
        <Boxes time={time} w={w} opacity={show('forget', 'cost')} />
        <g opacity={show('cost', 'recap')}>
          {[[w.draw, 150, color.counter], [w.compare, 190, '#d9930d'], [w.change, 70, color.sauce]].map(([text, size, fill], i) => (
            <g key={i}>
              <RowLabel y={414 + i * 48}>{text}</RowLabel>
              <Track x={250} y={391 + i * 48} width={660} height={34} />
              <rect x={250} y={391 + i * 48} width={Number(size) * ramp(time, at('cost') + 0.8 + i * 1.1, 1)} height={34} rx={6} fill={String(fill)} />
            </g>
          ))}
        </g>
      </Board>
      <Cut time={time} at={[at('copy')]} />
    </>
  )
}

type Words = (typeof words)['en']

function HangingSign({ text, glow }: { text: string; glow: number }) {
  return (
    <g transform="translate(456 0)">
      <path d="M-56 96V132M56 96V132" stroke={color.inkSoft} strokeWidth={4} />
      <rect x={-86} y={130} width={172} height={92} rx={9} fill={color.ink} stroke={color.cheese} strokeWidth={glow * 9} />
      <rect x={-79} y={137} width={158} height={78} rx={6} fill="none" stroke={color.wood} strokeWidth={3} />
      <text y={190} fontSize={fitSize(text, 40, 145)} fontWeight={750} textAnchor="middle" fill={color.cheese}>{text}</text>
    </g>
  )
}

function Shelf() {
  return (
    <g>
      <path d="M622 214V248H640ZM880 214V248H862Z" fill={color.woodDark} />
      <rect x={596} y={204} width={310} height={14} rx={4} fill={color.wood} />
      {[0, 1, 2].map((i) => <Pizza key={i} x={652 + i * 99} y={192} size={43} order={i} baked={0.85} />)}
    </g>
  )
}

function PartyTable() {
  return (
    <g>
      <path d="M640 236V300M862 236V300" stroke={color.woodDark} strokeWidth={13} />
      <path d="M602 218H900V236Q880 256 860 236Q840 256 820 236Q800 256 780 236Q760 256 740 236Q720 256 700 236Q680 256 660 236Q640 256 602 236Z" fill="#fff" stroke="#d9c79f" strokeWidth={2} />
      <path d="M744 216L750 184H772L778 216Z" fill="#4b6cb0" />
      <g fill={color.sauce}><circle cx={746} cy={168} r={13} /><circle cx={776} cy={166} r={13} /></g>
      <circle cx={761} cy={152} r={14} fill={color.cheese} />
      <path d="M752 184L748 172M761 184V164M770 184L774 172" stroke={color.leaf} strokeWidth={4} />
    </g>
  )
}

/** The two copies on paper, as trees. */
function Trees({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const oldOne = ramp(time, at('copy') + 0.6)
  const next = ramp(time, at('second') + 1)
  const top = clamp(1 - Math.abs(time - at('second') - 4) / 1.2)
  const kept = ramp(time, at('same-kind') + 1)
  const lost = ramp(time, at('other-kind') + 1.2)
  const good = { fill: '#e2f3e8', stroke: color.leaf }
  return (
    <g opacity={opacity}>
      <g opacity={oldOne}>
        <text x={28} y={402} fontSize={23} fontWeight={650} fill={color.inkSoft}>{w.old}</text>
        <Branch from={[240, 412]} to={[130, 434]} />
        <Branch from={[240, 412]} to={[330, 434]} />
        {[0, 1, 2].map((i) => <Branch key={i} from={[330, 470]} to={[240 + i * 90, 492]} />)}
        <Node x={240} y={396} width={140} height={34} size={21} text={w.window} fill={top > 0 ? color.cheese : color.counter} ink={top > 0 ? color.ink : '#fff'} />
        <Node x={130} y={451} width={130} height={36} size={21} text={w.sign} {...(kept > 0.5 ? good : {})} />
        <g opacity={1 - lost * 0.55}>
          <Node x={330} y={451} width={130} height={36} size={21} text={w.shelf} {...(lost > 0.5 ? { fill: '#fbe3df', stroke: color.sauce } : {})} />
          {[0, 1, 2].map((i) => <Node key={i} x={240 + i * 90} y={509} width={78} height={34} size={20} text="Pizza" {...(lost > 0.5 ? { fill: '#fbe3df', stroke: color.sauce } : {})} />)}
        </g>
      </g>
      <g opacity={next}>
        <path d="M486 388V526" stroke="#d5e2de" strokeWidth={3} />
        <text x={520} y={402} fontSize={23} fontWeight={650} fill={color.inkSoft}>{w.next}</text>
        <Branch from={[740, 412]} to={[630, 434]} />
        <Branch from={[740, 412]} to={[840, 434]} />
        <Node x={740} y={396} width={140} height={34} size={21} text={w.window} fill={top > 0 ? color.cheese : color.counter} ink={top > 0 ? color.ink : '#fff'} />
        <Node x={630} y={451} width={130} height={36} size={21} text={w.sign} {...(kept > 0.5 ? good : {})} />
        <Node x={840} y={451} width={130} height={36} size={21} text={w.table} {...(lost > 0.5 ? { fill: '#fff6d6', stroke: '#d9930d' } : {})} />
        <Mark x={576} y={502} ok opacity={kept} />
        <text x={602} y={510} fontSize={23} fontWeight={700} fill={color.leaf} opacity={kept}>{w.sign}: {w.stays}</text>
        <Mark x={786} y={502} ok={false} opacity={lost} />
        <text x={812} y={510} fontSize={fitSize(`${w.shelf}: ${w.goes}`, 23, 140)} fontWeight={700} fill={color.sauce} opacity={lost}>{w.shelf}: {w.goes}</text>
      </g>
    </g>
  )
}

/** A text box is replaced: what was typed is gone. */
function Boxes({ time, w, opacity }: { time: number; w: Words; opacity: number }) {
  const letters = Math.floor(clamp((time - at('forget') - 0.8) / 2.2) * w.typed.length)
  const fresh = ramp(time, at('forget') + 3.8)
  const cursor = Math.sin(time * 7) > 0
  return (
    <g opacity={opacity}>
      {[0, 1].map((i) => (
        <g key={i} opacity={i ? fresh : 1 - fresh * 0.6}>
          <rect x={110 + i * 420} y={420} width={320} height={70} rx={9} fill="#fff" stroke={i ? '#d9930d' : color.counter} strokeWidth={4} />
          <text x={134 + i * 420} y={466} fontSize={30} fontWeight={600} fill={color.ink}>{i ? '' : w.typed.slice(0, letters)}{cursor ? '|' : ''}</text>
        </g>
      ))}
      <Arrow from={[446, 455]} to={[514, 455]} opacity={fresh} />
      <Mark x={430} y={420} ok={false} opacity={fresh} />
    </g>
  )
}
