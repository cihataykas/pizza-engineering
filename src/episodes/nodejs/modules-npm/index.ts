import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const modulesNpm: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Ours, built in, and from npm', tr: 'Bizim, hazır gelen ve npm’den alınan' }, source: code }],
}
