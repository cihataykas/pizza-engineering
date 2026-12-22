import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const mcp: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A small MCP server with one tool', tr: 'Tek araçlı küçük bir MCP server' }, source: code }],
}
