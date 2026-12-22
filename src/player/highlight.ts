type Kind = 'plain' | 'comment' | 'string' | 'keyword'

const pattern =
  /((?<!:)\/\/.*|#.*|--\s.*)|('[^']*'|"[^"]*"|`[^`]*`)|\b(const|let|await|async|function|return|if|else|for|of|new|import|from|SELECT|WHERE|UPDATE|SET|AND|CREATE|INDEX|ON|COPY|RUN|CMD|WORKDIR|FROM|upstream|proxy_pass)\b|(?<![-\w])(?:alert|expr|for|run|name|steps|jobs|on|uses|needs)(?=:)/g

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
