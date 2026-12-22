import type { ComponentType } from 'react'
import type { Lang, Script, Text } from '../engine/timeline'

export interface SceneProps {
  /** Seconds since the start of the episode. */
  time: number
  lang: Lang
}

export interface Episode {
  script: Script
  Scene: ComponentType<SceneProps>
  code: { title: Text; source: string }[]
}
