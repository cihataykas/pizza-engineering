import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const viewModel: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The notes stay outside the screen', tr: 'Notlar ekranın dışında durur' }, source: code }],
}
