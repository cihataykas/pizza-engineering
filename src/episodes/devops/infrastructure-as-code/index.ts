import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const infrastructureAsCode: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Terraform: say what you want', tr: 'Terraform: ne istediğini yaz' }, source: code }],
}
