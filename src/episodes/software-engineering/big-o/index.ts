import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const bigO: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Four jobs, four kinds of growth', tr: 'Dört iş, dört büyüme türü' }, source: code }],
}
