import type { Text } from '../engine/timeline'
import { api } from './backend/api'
import { cache } from './backend/cache'
import { concurrency } from './backend/concurrency'
import { database } from './backend/database'
import { queue } from './backend/queue'
import { raceCondition } from './backend/race-condition'
import { ciCd } from './devops/ci-cd'
import { container } from './devops/container'
import { loadBalancer } from './devops/load-balancer'
import { monitoring } from './devops/monitoring'
import { asyncData } from './frontend/async-data'
import { component } from './frontend/component'
import { rendering } from './frontend/rendering'
import { state } from './frontend/state'
import type { Episode } from './types'

export interface Concept {
  slug: string
  /** Engineering terms stay in English in every language. */
  title: string
  /** The question a curious person would ask in the pizza shop. */
  question: Text
  /** Missing until someone builds it. */
  episode?: Episode
}

export interface Category {
  slug: string
  title: string
  concepts: Concept[]
}

/** The order is the order people should watch them in. */
export const catalog: Category[] = [
  {
    slug: 'frontend',
    title: 'Frontend',
    concepts: [
      { slug: 'component', title: 'Component', question: { en: 'Why draw the menu card only once?', tr: 'Menü kartını neden bir kez çizeriz?' }, episode: component },
      { slug: 'state', title: 'State', question: { en: 'How does the sign know we are out of olives?', tr: 'Tabela zeytinin bittiğini nereden bilir?' }, episode: state },
      { slug: 'rendering', title: 'Rendering', question: { en: 'Must we repaint the whole window?', tr: 'Bütün vitrini baştan mı boyamalıyız?' }, episode: rendering },
      { slug: 'async-data', title: 'Async data', question: { en: 'What do guests see while they wait?', tr: 'Müşteri beklerken ne görür?' }, episode: asyncData },
    ],
  },
  {
    slug: 'backend',
    title: 'Backend',
    concepts: [
      { slug: 'api', title: 'API', question: { en: 'Why not walk into the kitchen yourself?', tr: 'Neden mutfağa kendimiz girmiyoruz?' }, episode: api },
      { slug: 'database', title: 'Database', question: { en: 'Where do we keep every order?', tr: 'Bütün siparişleri nerede saklarız?' }, episode: database },
      { slug: 'cache', title: 'Cache', question: { en: 'Why keep a few slices ready?', tr: 'Neden birkaç dilim hazır bekler?' }, episode: cache },
      { slug: 'concurrency', title: 'Concurrency', question: { en: 'How can one cook handle three orders?', tr: 'Tek aşçı üç siparişe nasıl yetişir?' }, episode: concurrency },
      { slug: 'race-condition', title: 'Race condition', question: { en: 'Who gets the last mozzarella?', tr: 'Son mozzarella kimin olacak?' }, episode: raceCondition },
      { slug: 'queue', title: 'Queue', question: { en: 'What if fifty orders arrive at once?', tr: 'Aynı anda elli sipariş gelirse ne olur?' }, episode: queue },
    ],
  },
  {
    slug: 'devops',
    title: 'DevOps',
    concepts: [
      { slug: 'container', title: 'Container', question: { en: 'Can we pack the kitchen in a box?', tr: 'Mutfağı bir kutuya sığdırabilir miyiz?' }, episode: container },
      { slug: 'ci-cd', title: 'CI/CD', question: { en: 'Who tastes a new recipe first?', tr: 'Yeni tarifi önce kim tadar?' }, episode: ciCd },
      { slug: 'load-balancer', title: 'Load balancer', question: { en: 'Which counter should you go to?', tr: 'Hangi kasaya gitmelisin?' }, episode: loadBalancer },
      { slug: 'monitoring', title: 'Monitoring', question: { en: 'How do we know the oven is too hot?', tr: 'Fırının fazla ısındığını nasıl anlarız?' }, episode: monitoring },
    ],
  },
]

export interface Entry {
  category: Category
  concept: Concept
  episode: Episode
  path: string
}

/** Everything that can be watched today, in order. */
export const playlist: Entry[] = catalog.flatMap((category) =>
  category.concepts.flatMap((concept) =>
    concept.episode ? [{ category, concept, episode: concept.episode, path: `${category.slug}/${concept.slug}` }] : [],
  ),
)
