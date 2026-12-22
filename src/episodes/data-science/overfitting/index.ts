import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const overfitting: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Compare practice and test', tr: 'Çalışma ile sınavı karşılaştır' }, source: code }],
}
