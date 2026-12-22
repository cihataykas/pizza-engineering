import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const featuresLabels: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Clues in, answers in, model out', tr: 'İpuçları ve cevaplar girer, model çıkar' }, source: code }],
}
