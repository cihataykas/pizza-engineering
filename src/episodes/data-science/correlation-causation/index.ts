import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const correlationCausation: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'How closely do two things move together?', tr: 'İki şey ne kadar birlikte değişiyor?' }, source: code }],
}
