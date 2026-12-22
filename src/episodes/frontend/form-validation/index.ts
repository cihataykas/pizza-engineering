import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const formValidation: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Rules the browser can check', tr: 'Tarayıcının bakabildiği kurallar' }, source: code }],
}
