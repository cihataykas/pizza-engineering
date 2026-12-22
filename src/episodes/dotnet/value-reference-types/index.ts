import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const valueReferenceTypes: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The struct is copied, the class is shared', tr: 'Struct kopyalanır, class paylaşılır' }, source: code }],
}
