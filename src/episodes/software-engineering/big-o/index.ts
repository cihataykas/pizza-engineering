import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { sounds } from './sounds'
import { words } from './words'

export const bigO: Episode = {
  script,
  Scene,
  words,
  sounds,
  code: [{ title: { en: 'Four jobs, four kinds of growth', tr: 'Dört iş, dört büyüme türü' }, source: code }],
}
