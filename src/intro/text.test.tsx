import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { languages } from '../engine/language'
import { Intro } from './Intro'
import { letter } from './text'

it.each(languages.map(({ code }) => code))('the letter in %s is complete and is drawn', (lang) => {
  const page = renderToStaticMarkup(<Intro lang={lang} onLang={() => {}} onStart={() => {}} />)
  const { body, ...rest } = letter[lang]
  for (const text of [...body, ...Object.values(rest)]) {
    expect(text.trim()).not.toBe('')
    expect(page).toContain(text)
  }
})
