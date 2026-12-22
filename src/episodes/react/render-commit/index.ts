import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const renderCommit: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Two changes, one render', tr: 'İki değişiklik, tek render' }, source: code }],
}
