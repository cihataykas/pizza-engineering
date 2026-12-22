import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const workmanager: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A job that waits for Wi-Fi and a charger', tr: 'Wi-Fi ve şarj bekleyen bir iş' }, source: code }],
}
