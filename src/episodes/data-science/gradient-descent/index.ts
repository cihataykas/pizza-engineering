import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const gradientDescent: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Ten small steps down', tr: 'Aşağı doğru on küçük adım' }, source: code }],
}
