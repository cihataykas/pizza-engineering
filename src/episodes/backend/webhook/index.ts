import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const webhook: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The address that gets called', tr: 'Aranacak adres' }, source: code }],
}
