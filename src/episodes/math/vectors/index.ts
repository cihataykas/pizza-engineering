import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const vectors: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Adding arrows, and comparing them', tr: 'Okları toplamak ve karşılaştırmak' }, source: code }],
}
