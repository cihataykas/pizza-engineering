import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const bigO: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Four jobs, four kinds of growth', tr: 'Dört iş, dört büyüme türü' }, source: code }],
}
