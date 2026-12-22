import type { Text } from '../engine/timeline'

export const color = {
  ink: '#17302b',
  inkSoft: '#54706a',
  paper: '#ffffff',
  cream: '#fff6e0',
  wall: '#cfe4de',
  counter: '#1d5a4a',
  counterDark: '#164639',
  steel: '#eef4f2',
  muted: '#9db2ac',
  track: '#edf3f1',
  brick: '#c4523f',
  brickDark: '#a03c2c',
  fire: '#ff9d3c',
  soot: '#2b1613',
  wood: '#a8703f',
  woodDark: '#7d4e29',
  dough: '#f6dfb0',
  crust: '#cf8f42',
  sauce: '#d8412f',
  cheese: '#ffd66b',
  leaf: '#2b8a57',
}

/**
 * Each order keeps one color everywhere: ticket, shirt, pizza and chart bar.
 * Always show its number too, so color is never the only clue.
 */
export const orderColor = ['#d8412f', '#2b8a57', '#d9930d'] as const

export const minutes: Text = { en: 'min', tr: 'dk', zh: '分', hi: 'मिनट', es: 'min', ar: 'د', fr: 'min', pt: 'min', de: 'Min.', ja: '分' }
