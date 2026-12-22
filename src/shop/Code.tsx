import { color } from './palette'
import { STAGE } from './Kitchen'

type Kind = 'plain' | 'comment' | 'string' | 'keyword'

const pattern =
  /((?<!:)\/\/.*|#.*|--.*)|('[^']*'|"[^"]*"|`[^`]*`)|\b(const|let|await|async|function|return|if|else|for|of|new|import|from|SELECT|WHERE|UPDATE|SET|AND|CREATE|INDEX|ON|COPY|RUN|CMD|WORKDIR|FROM|upstream|proxy_pass)\b|(?<![-\w])(?:alert|expr|for|run|name|steps|jobs|on|uses|needs)(?=:)/g

/** Just enough highlighting for short examples. Not a real parser. */
export function highlight(line: string): { kind: Kind; text: string }[] {
  const parts: { kind: Kind; text: string }[] = []
  let last = 0
  for (const match of line.matchAll(pattern)) {
    if (match.index > last) parts.push({ kind: 'plain', text: line.slice(last, match.index) })
    parts.push({ kind: match[1] ? 'comment' : match[2] ? 'string' : 'keyword', text: match[0] })
    last = match.index + match[0].length
  }
  if (last < line.length) parts.push({ kind: 'plain', text: line.slice(last) })
  return parts
}

const tint: Record<Kind, string> = { plain: '#f1f7f5', comment: '#8fada5', string: '#ffd66b', keyword: '#ff9b85' }

export function CodeText({ source, x = 0, y, size = 23 }: { source: string; x?: number; y: number; size?: number }) {
  return (
    <text className="code" fontSize={size} xmlSpace="preserve">
      {source.split('\n').map((line, i) => (
        <tspan key={i} x={x} y={y + i * size * 1.55}>
          {highlight(line).map((part, j) => (
            <tspan key={j} fill={tint[part.kind]}>
              {part.text}
            </tspan>
          ))}
        </tspan>
      ))}
    </text>
  )
}

/** The whole picture becomes a code editor for a moment. */
export function CodeCard({ source, title, opacity = 1, size = 24 }: { source: string; title: string; opacity?: number; size?: number }) {
  if (opacity <= 0) return null
  const lines = source.split('\n')
  const width = Math.max(...lines.map((l) => l.length)) * size * 0.62
  const height = lines.length * size * 1.55
  const top = (STAGE.height - height) / 2 + 24
  return (
    <g opacity={opacity}>
      <rect width={STAGE.width} height={STAGE.height} fill={color.ink} />
      <text x={(STAGE.width - width) / 2} y={top - 44} fontSize={28} fontWeight={700} fill={color.cheese}>
        {title}
      </text>
      <CodeText source={source} x={(STAGE.width - width) / 2} y={top + size * 0.5} size={size} />
    </g>
  )
}
