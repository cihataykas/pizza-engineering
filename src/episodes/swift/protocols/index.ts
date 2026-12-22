import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const protocols: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'What a baker must be able to do', tr: 'Bir fırıncının yapabilmesi gerekenler' }, source: code }],
}
