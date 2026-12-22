import type { Lang, Text, Words } from '../engine/language'
import { playlist, type Entry } from '../episodes/catalog'

/** One episode in one language: src/locales/<language>/<category>/<topic>.json */
export interface Translation {
  question: string
  /** Titles of the code examples. */
  code: string[]
  chapters: string[]
  /** What is said, by cue id. */
  lines: Record<string, string>
  /** What is written in the picture. The keys are the ones in words.ts. */
  words: Words
}

const folders = import.meta.glob<{ default: Record<string, Translation> }>('./*/index.ts')
const loaded = new Set<Lang>(['en', 'tr'])

export function translate({ concept, episode }: Entry, lang: Lang, translation: Translation) {
  const set = (text: Text, value?: string) => { if (value) text[lang] = value }
  set(concept.question, translation.question)
  episode.code.forEach((block, i) => set(block.title, translation.code[i]))
  episode.script.chapters.forEach((chapter, i) => set(chapter.title, translation.chapters[i]))
  for (const cue of episode.script.cues) set(cue.text, translation.lines[cue.id])
  episode.words[lang] = { ...episode.words.en, ...translation.words }
}

/** Fetches a language once and adds it to every episode. */
export async function loadLanguage(lang: Lang) {
  const folder = folders[`./${lang}/index.ts`]
  if (loaded.has(lang) || !folder) return
  const { default: files } = await folder()
  for (const entry of playlist) {
    const translation = files[`./${entry.path}.json`]
    if (translation) translate(entry, lang, translation)
  }
  loaded.add(lang)
}
