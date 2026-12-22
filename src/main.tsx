import '@fontsource-variable/atkinson-hyperlegible-mono'
import '@fontsource-variable/atkinson-hyperlegible-next'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { initialLang } from './i18n'
import { loadLanguage } from './locales/load'
import './styles.css'

// If a language cannot be fetched, the episodes are still there in English.
const lang = initialLang()
const ready = await loadLanguage(lang).then(() => true, () => false)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App startLang={ready ? lang : 'en'} />
  </StrictMode>,
)
