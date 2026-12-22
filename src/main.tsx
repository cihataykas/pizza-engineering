import '@fontsource-variable/atkinson-hyperlegible-mono'
import '@fontsource-variable/atkinson-hyperlegible-next'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { readAddress } from './address'
import { App, startPath } from './App'
import { initialLang } from './i18n'
import { loadLanguage } from './locales/load'
import './styles.css'

// If a language cannot be fetched, the episodes are still there in English.
const asked = readAddress(location)
const lang = asked.lang ?? initialLang()
const start = startPath(asked.path)
const [ready] = await Promise.all([
  loadLanguage(lang).then(() => true, () => false),
  // A new visitor sees the whole pizza once. After that it stays only as long as loading takes.
  start ? undefined : new Promise((resolve) => setTimeout(resolve, 1400)),
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App startLang={ready ? lang : 'en'} start={start} />
  </StrictMode>,
)
