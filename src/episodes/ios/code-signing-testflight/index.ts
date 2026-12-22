import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const codeSigning: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Look at the seal, then pack the app', tr: 'Mühre bak, sonra uygulamayı paketle' }, source: code }],
}
