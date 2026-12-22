import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const keychain: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Put a token in the Keychain', tr: 'Token’ı Keychain’e koy' }, source: code }],
}
