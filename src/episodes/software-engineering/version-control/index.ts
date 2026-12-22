import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const versionControl: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'A branch, a commit and a merge in Git', tr: 'Git ile bir branch, bir commit ve bir merge' }, source: code }],
}
