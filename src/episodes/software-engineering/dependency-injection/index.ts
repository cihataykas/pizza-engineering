import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const dependencyInjection: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Hand the cook an oven', tr: 'Aşçıya fırını ver' }, source: code }],
}
