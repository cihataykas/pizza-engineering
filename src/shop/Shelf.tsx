import { memo, type ReactNode } from 'react'
import { fitSize } from './measure'
import { color } from './palette'

/** Things that are kept in order: plates, jars, coats, pages. `y` is the surface they stand on. */

/** A thick plate seen from the side, with a number on its edge. `y` is its bottom. */
export function Dish({ x, y, text, width = 136, tone = '#ffffff', opacity = 1 }: {
  x: number; y: number; text?: string; width?: number; tone?: string; opacity?: number
}) {
  if (opacity <= 0) return null
  const r = width / 2
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <path d={`M${-r}-20Q${-r * 0.86} 0 ${-r * 0.5} 0H${r * 0.5}Q${r * 0.86} 0 ${r}-20Z`} fill={tone} stroke="#a9c4bc" strokeWidth={2} />
      <ellipse cy={-20} rx={r} ry={6} fill="#eef5f2" stroke="#a9c4bc" strokeWidth={2} />
      <ellipse cy={-20} rx={r * 0.66} ry={3} fill="#d5e2de" />
      {text && <text y={-0.5} fontSize={fitSize(text, 20, width * 0.8)} fontWeight={750} textAnchor="middle" fill={color.ink}>{text}</text>}
    </g>
  )
}

/** A glass jar with a name on it. */
export function NamedJar({ x, y, text, tone, width = 70, opacity = 1, glow = 0 }: {
  x: number; y: number; text: string; tone: string; width?: number; opacity?: number; glow?: number
}) {
  if (opacity <= 0) return null
  const r = width / 2
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      {glow > 0 && <rect x={-r - 6} y={-92} width={width + 12} height={96} rx={12} fill="none" stroke={color.sauce} strokeWidth={5} opacity={glow} />}
      <rect x={-r} y={-74} width={width} height={74} rx={10} fill="#eaf5f1" stroke="#a9c4bc" strokeWidth={2} />
      <path d={`M${-r + 5}-58H${r - 5}V-10Q${r - 5}-5 ${r - 10}-5H${-r + 10}Q${-r + 5}-5 ${-r + 5}-10Z`} fill={tone} />
      <rect x={-r} y={-46} width={width} height={28} fill="#fffdf6" />
      <text y={-25} fontSize={fitSize(text, 20, width - 8)} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
      <rect x={-r + 5} y={-84} width={width - 10} height={13} rx={4} fill={color.counterDark} />
    </g>
  )
}

/** A wooden shelf with a number under every place. */
export function PlaceShelf({ x, y, places, step, active }: { x: number; y: number; places: number; step: number; active?: number }) {
  const left = x - step / 2
  return (
    <g>
      <rect x={left - 12} y={y - 112} width={places * step + 24} height={158} rx={6} fill={color.woodDark} />
      <rect x={left} y={y - 102} width={places * step} height={102} fill="#4d2f18" />
      {Array.from({ length: places }, (_, i) => (
        <g key={i}>
          {i > 0 && <rect x={left + i * step - 1.5} y={y - 102} width={3} height={102} fill={color.woodDark} />}
          <circle cx={x + i * step} cy={y + 24} r={17} fill={i === active ? color.sauce : '#fffdf6'} />
          <text x={x + i * step} y={y + 32} fontSize={23} fontWeight={750} textAnchor="middle" fill={i === active ? '#fff' : color.ink}>{i}</text>
        </g>
      ))}
      <rect x={left - 12} y={y} width={places * step + 24} height={7} fill={color.wood} />
    </g>
  )
}

/** A cardboard box with a name, its own place number and a note about the next box. */
export function ChainBox({ x, y, text, tone, spot, next, glow = 0, opacity = 1, fresh = 0 }: {
  x: number; y: number; text: string; tone: string; spot: string; next: string; glow?: number; opacity?: number; fresh?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse rx={62} ry={6} fill="url(#ground)" />
      {glow > 0 && <rect x={-61} y={-93} width={122} height={98} rx={9} fill="none" stroke={color.sauce} strokeWidth={5} opacity={glow} />}
      <rect x={-54} y={-86} width={108} height={86} rx={4} fill="#d6a566" />
      <rect x={-54} y={-86} width={108} height={9} rx={3} fill="#e9c48d" />
      <rect x={-54} y={-77} width={10} height={77} fill={tone} />
      <text x={5} y={-51} fontSize={fitSize(text, 22, 92)} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
      <rect x={-36} y={-40} width={82} height={31} rx={3} fill={fresh > 0 ? color.cheese : '#fffdf6'} />
      <text x={5} y={-17} fontSize={21} fontWeight={750} textAnchor="middle" fill={color.sauce}>→ {next}</text>
      <g transform="translate(-40 -88)">
        <circle r={17} fill={color.ink} />
        <text y={7.5} fontSize={21} fontWeight={750} textAnchor="middle" fill="#fff">{spot}</text>
      </g>
    </g>
  )
}

/** A coat that hangs from `x`, `y`, with a name tag. */
export function Coat({ x, y, tone, text, turn = 0, opacity = 1, tag = 88 }: {
  x: number; y: number; tone: string; text?: string; turn?: number; opacity?: number; tag?: number
}) {
  if (opacity <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={opacity}>
      <path d="M-9 4Q-26 8-29 22L-33 78Q-28 83-22 79L-20 44V116Q0 122 20 116V44L22 79Q28 83 33 78L29 22Q26 8 9 4Q0 12-9 4Z" fill={tone} />
      <path d="M0 9V118" stroke="#0d231e" strokeOpacity={0.35} strokeWidth={2.5} />
      <path d="M-9 4L0 26L9 4Q0 12-9 4Z" fill="#fff" opacity={0.35} />
      <path d="M20 44V116Q12 119 6 119V30Z" fill="#0d231e" opacity={0.12} />
      {text && (
        <g transform={`translate(0 ${tag})`}>
          <rect x={-25} y={-15} width={50} height={29} rx={4} fill="#fffdf6" stroke="#0d231e" strokeOpacity={0.25} />
          <text y={7.5} fontSize={21} fontWeight={700} textAnchor="middle" fill={color.ink}>{text}</text>
        </g>
      )}
    </g>
  )
}

/** A rail with numbered hooks. Coats hang at `y` + 46. */
export function HookRail({ x, y, count, step, active }: { x: number; y: number; count: number; step: number; active?: number }) {
  return (
    <g>
      <rect x={x - step / 2 - 6} y={y - 24} width={count * step + 12} height={56} rx={6} fill={color.woodDark} />
      <rect x={x - step / 2 - 6} y={y - 24} width={count * step + 12} height={7} rx={3} fill={color.wood} />
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${x + i * step} ${y})`}>
          <circle r={18} fill={i === active ? color.sauce : '#fffdf6'} />
          <text y={8} fontSize={24} fontWeight={750} textAnchor="middle" fill={i === active ? '#fff' : color.ink}>{i}</text>
          <path d="M0 30V42Q0 50 8 48" stroke="#c3d2d4" strokeWidth={5} strokeLinecap="round" fill="none" />
        </g>
      ))}
    </g>
  )
}

/** A computer screen on a foot. Children are drawn from the top left corner of the glass. */
export function Monitor({ x, y, width = 280, height = 170, children }: { x: number; y: number; width?: number; height?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={width * 0.32} ry={7} fill="url(#ground)" />
      <path d="M-20-30H20L26-4H-26Z" fill="#8aa0a4" />
      <rect x={-50} y={-7} width={100} height={7} rx={3} fill="#5d7378" />
      <rect x={-width / 2 - 10} y={-height - 46} width={width + 20} height={height + 20} rx={10} fill={color.ink} />
      <rect x={-width / 2} y={-height - 36} width={width} height={height} rx={4} fill="#fbfdfc" />
      <g transform={`translate(${-width / 2} ${-height - 36})`}>{children}</g>
    </g>
  )
}

/** An office printer. Paper comes out at the front. */
export function Printer({ x, y, time, busy = false }: { x: number; y: number; time: number; busy?: boolean }) {
  return (
    <g transform={`translate(${x} ${y + (busy ? Math.sin(time * 40) * 0.8 : 0)})`}>
      <ellipse rx={96} ry={8} fill="url(#ground)" />
      <rect x={-86} y={-92} width={172} height={90} rx={10} fill="#d3dedd" />
      <rect x={-86} y={-92} width={172} height={24} rx={8} fill="#8aa0a4" />
      <rect x={-60} y={-52} width={120} height={14} rx={4} fill={color.ink} />
      <circle cx={66} cy={-80} r={6} fill={busy && Math.sin(time * 9) > 0 ? '#7be0a0' : color.leaf} />
    </g>
  )
}

/** A counter bell. `ring` goes from 0 to 1 and draws the sound. */
export function Bell({ x, y, time, ring = 0, scale = 1 }: { x: number; y: number; time: number; ring?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g transform={`rotate(${Math.sin(time * 38) * 4 * ring} 0 -8)`}>
        <path d="M-40-10Q-40-50 0-50T40-10Z" fill="#f2b632" />
        <path d="M-28-14Q-28-40-6-43" stroke="#fff0c0" strokeWidth={5} strokeLinecap="round" fill="none" />
        <circle cy={-54} r={7} fill="#c98a1a" />
      </g>
      <rect x={-48} y={-11} width={96} height={11} rx={4} fill={color.ink} />
      {ring > 0 && (
        <g stroke={color.sauce} strokeWidth={5} strokeLinecap="round" fill="none" opacity={ring}>
          <path d="M-56-58Q-70-40-60-22M-76-70Q-94-42-80-10M56-58Q70-40 60-22M76-70Q94-42 80-10" />
        </g>
      )}
    </g>
  )
}

/** A big crowd seen from far away: exactly `count` heads in rows. Cheap to draw, whatever the count. */
export const Crowd = memo(function Crowd({ x, y, count, columns, step = 8, tone }: {
  x: number; y: number; count: number; columns: number; step?: number; tone?: string
}) {
  const tones = tone ? [tone] : ['#d8412f', '#2b8a57', '#d9930d', '#4b6cb0', '#8a5aa8']
  const paths = tones.map(() => '')
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / columns)
    paths[(i * 7 + row * 3) % tones.length] += `M${x + (i % columns) * step + (row % 2) * step * 0.35} ${y + row * step}h0`
  }
  return (
    <g strokeLinecap="round" fill="none">
      {paths.map((d, i) => d && <path key={i} d={d} stroke={tones[i]} strokeWidth={step * 0.8} />)}
    </g>
  )
})
