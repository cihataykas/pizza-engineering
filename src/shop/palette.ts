import type { Text } from '../engine/timeline'

export const color = {
  ink: '#17302b',
  inkSoft: '#54706a',
  paper: '#ffffff',
  wall: '#cfe4de',
  grout: '#bcd6cf',
  counter: '#1d5a4a',
  counterDark: '#164639',
  steel: '#eef4f2',
  brick: '#c4523f',
  brickDark: '#a43f2f',
  fire: '#ff9d3c',
  soot: '#2b1613',
  dough: '#f6dfb0',
  crust: '#cf8f42',
  sauce: '#d8412f',
  cheese: '#ffd66b',
}

/**
 * Each order keeps one color everywhere: ticket, shirt, pizza and chart bar.
 * Always show its number too, so color is never the only clue.
 */
export const orderColor = ['#d8412f', '#2b8a57', '#d9930d'] as const

export const minutes: Text = { en: 'min', tr: 'dk' }
