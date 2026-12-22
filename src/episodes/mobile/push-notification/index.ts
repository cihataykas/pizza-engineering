import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const pushNotification: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Give your address, then wait', tr: 'Adresini ver, sonra bekle' }, source: code }],
}
