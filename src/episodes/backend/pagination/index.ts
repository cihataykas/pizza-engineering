import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const pagination: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Two pages with a cursor', tr: 'Cursor ile iki sayfa' }, source: code }],
}
