import type { ComponentType } from 'react'
import type { Lang, Text, Words } from '../engine/language'
import type { Script } from '../engine/timeline'
import type { Effect } from '../sound/kit'

export interface SceneProps {
  /** Seconds since the start of the episode. */
  time: number
  lang: Lang
}

export interface Episode {
  script: Script
  Scene: ComponentType<SceneProps>
  words: Record<Lang, Words>
  code: { title: Text; source: string }[]
  /** Sound effects. Few, and only where they help to understand. */
  sounds?: Effect[]
}
