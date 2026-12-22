import type { Translation } from '../load'

export default import.meta.glob<Translation>('./*/*.json', { eager: true, import: 'default' })
