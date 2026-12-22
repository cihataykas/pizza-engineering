import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'

export const authentication: Episode = {
  script,
  Scene,
  code: [{ title: { en: 'Who is it, and may they do this?', tr: 'Kim bu ve buna izni var mı?' }, source: code }],
}
