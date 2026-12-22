import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const dns: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'The record behind the name', tr: 'Adın arkasındaki kayıt' }, source: code }],
}
