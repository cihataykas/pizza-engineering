import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const appRelease: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The kitchen serves old and new apps', tr: 'Mutfak eski ve yeni uygulamaya bakar' }, source: code }],
}
