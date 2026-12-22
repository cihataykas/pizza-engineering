import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const canaryRollback: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'New version, step by step', tr: 'Yeni sürüm, adım adım' }, source: code }],
}
