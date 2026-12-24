import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const areaScaling: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'One large pizza against two small ones', tr: 'Bir büyük pizzaya karşı iki küçük' }, source: code }],
}
