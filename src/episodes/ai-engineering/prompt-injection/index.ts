import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const promptInjection: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The model suggests, code decides', tr: 'Model önerir, kod karar verir' }, source: code }],
}
