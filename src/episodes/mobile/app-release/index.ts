import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const appRelease: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'The kitchen serves old and new apps', tr: 'Mutfak eski ve yeni uygulamaya bakar' }, source: code }],
}
