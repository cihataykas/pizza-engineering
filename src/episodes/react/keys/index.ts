import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const keys: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A key that belongs to the guest', tr: 'Müşterinin kendi key’i' }, source: code }],
}
