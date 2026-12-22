import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const dependencyInjection: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Hand the cook an oven', tr: 'Aşçıya fırını ver' }, source: code }],
}
