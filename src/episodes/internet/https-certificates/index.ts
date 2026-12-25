import type { Episode } from '../../types'
import { Scene } from './Scene'
import { code, script } from './script'
import { words } from './words'

export const httpsCertificates: Episode = {
  script,
  Scene,
  words,
  code: [{ title: { en: 'Read the ID card of a page', tr: 'Bir sayfanın kimliğini oku' }, source: code }],
}
