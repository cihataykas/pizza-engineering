import { inLang, type Lang } from './engine/language'
import type { Entry } from './episodes/catalog'
import { ui } from './i18n'

/** What search engines and the browser tab show. */
export const pageTitle = (lang: Lang, entry?: Entry) =>
  entry
    ? `${entry.concept.title}: ${inLang(entry.concept.question, lang)} · Pizza Engineering`
    : `Pizza Engineering: ${ui[lang].tagline.replace(/[.。।]$/, '')}`

/** The lines of the episode from where it names the topic, up to the length that search engines show. */
export function pageDescription(lang: Lang, { concept, episode }: Entry) {
  const { cues } = episode.script
  const named = cues.findIndex((cue) => cue.text.en.toLowerCase().includes(concept.title.toLowerCase()))
  let text = ''
  for (const cue of cues.slice(Math.max(0, named))) {
    const longer = `${text} ${inLang(cue.text, lang)}`.trim()
    if (text && longer.length > 160) break
    text = longer
  }
  return text
}
