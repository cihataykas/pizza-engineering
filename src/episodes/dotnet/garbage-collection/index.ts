import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const garbageCollection: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Memory is cleared for you, files you close', tr: 'Belleği .NET toplar, dosyayı sen kapatırsın' }, source: code }],
}
