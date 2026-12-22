import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const pushNotification: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Give your address, then wait', tr: 'Adresini ver, sonra bekle' }, source: code }],
}
