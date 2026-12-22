import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const swiftui: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A window from a description', tr: 'Tariften bir vitrin' }, source: code }],
}
