import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const webhook: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'The address that gets called', tr: 'Aranacak adres' }, source: code }],
}
