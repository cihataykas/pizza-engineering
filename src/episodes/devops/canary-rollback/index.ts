import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const canaryRollback: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'New version, step by step', tr: 'Yeni sürüm, adım adım' }, source: code }],
}
