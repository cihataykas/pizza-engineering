import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const dynamicProgramming: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Each amount once, from small to large', tr: 'Her tutar bir kez, küçükten büyüğe' }, source: code }],
}
