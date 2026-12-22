import type { ComponentType } from 'react'
import type { Lang, Text, Words } from '../engine/language'
import type { Script } from '../engine/timeline'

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
}
