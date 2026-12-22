import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const trainTestSplit: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Put 20 of 100 aside', tr: '100 fotoğraftan 20’sini ayır' }, source: code }],
}
