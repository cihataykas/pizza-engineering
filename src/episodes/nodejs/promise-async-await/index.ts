import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const promiseAsyncAwait: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'The same dinner, three times', tr: 'Aynı yemek, üç yolla' }, source: code }],
}
