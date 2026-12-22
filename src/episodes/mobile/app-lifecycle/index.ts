import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const appLifecycle: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'React when the app goes away', tr: 'Uygulama arkaya geçince ne yapmalı?' }, source: code }],
}
