import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const useEffect: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'On after opening, off at closing', tr: 'Açılınca aç, kapanınca kapat' }, source: code }],
}
