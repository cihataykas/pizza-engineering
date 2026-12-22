/**
 * A page for authors, not part of the build. It shows one frame per line of an
 * episode: /sheet.html?ep=backend/concurrency&lang=tr&at=0.8&from=0&cols=3
 * It reads the episode folder directly, so the episode does not have to be in the
 * catalog yet.
 */
import '@fontsource-variable/atkinson-hyperlegible-mono'
import '@fontsource-variable/atkinson-hyperlegible-next'
import { createRoot } from 'react-dom/client'
import type { Lang } from './engine/timeline'
import type { Episode } from './episodes/types'
import { Defs } from './shop/Defs'
import './styles.css'

const query = new URLSearchParams(location.search)
const folders = import.meta.glob<Record<string, Episode>>('./episodes/*/*/index.ts')
const folder = folders[`./episodes/${query.get('ep') ?? 'frontend/component'}/index.ts`]
if (!folder) throw new Error(`There is no episode called "${query.get('ep')}"`)
const lang = (query.get('lang') ?? 'en') as Lang
const at = Number(query.get('at') ?? 0.75)
const { script, Scene } = Object.values(await folder())[0]!

createRoot(document.getElementById('root')!).render(
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${query.get('cols') ?? 3}, 1fr)`, gap: 6, padding: 6 }}>
    {script.cues.slice(Number(query.get('from') ?? 0)).map((cue) => (
      <figure key={cue.id} style={{ margin: 0, fontSize: 12, lineHeight: 1.25 }}>
        <svg viewBox="0 0 960 540" style={{ display: 'block', width: '100%' }}>
          <Defs />
          <Scene time={cue.start + (cue.end - cue.start) * at} lang={lang} />
        </svg>
        <b>{cue.id}</b> {cue.text[lang]}
      </figure>
    ))}
  </div>,
)
