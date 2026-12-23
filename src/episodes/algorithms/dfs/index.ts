import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const dfs: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Deep first, back at a dead end', tr: 'Önce derine, çıkmazda geri' }, source: code }],
}
