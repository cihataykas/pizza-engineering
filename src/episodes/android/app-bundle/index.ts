import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const appBundle: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The oldest version, and one file for the store', tr: 'En eski sürüm ve mağazaya tek dosya' }, source: code }],
}
