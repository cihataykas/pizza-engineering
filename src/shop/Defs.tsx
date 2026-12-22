import { memo } from 'react'

/** Shared gradients and patterns. The player draws this once per picture. */
export const Defs = memo(function Defs() {
  const fade = (id: string, stops: [string, number, number][], vertical = true) => (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}>
      {stops.map(([c, at, o]) => (
        <stop key={at} offset={at} stopColor={c} stopOpacity={o} />
      ))}
    </linearGradient>
  )
  const glow = (id: string, c: string, strength: number) => (
    <radialGradient id={id}>
      <stop offset="0" stopColor={c} stopOpacity={strength} />
      <stop offset="1" stopColor={c} stopOpacity={0} />
    </radialGradient>
  )
  return (
    <defs>
      <pattern id="tiles" width={48} height={24} patternUnits="userSpaceOnUse">
        <path d="M0 .75H48M0 12.75H48M.75 0V12M24.75 12V24" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.5} />
      </pattern>
      <pattern id="bricks" width={44} height={28} patternUnits="userSpaceOnUse">
        <path d="M0 1H44M0 15H44M1 0V15M23 15V28" stroke="#8d3324" strokeOpacity={0.55} strokeWidth={2} />
      </pattern>
      <pattern id="planks" width={60} height={18} patternUnits="userSpaceOnUse">
        <path d="M0 .75H60M20 0V18" stroke="#5e3817" strokeOpacity={0.3} strokeWidth={1.5} />
      </pattern>
      {fade('wall', [['#bcd9d0', 0, 1], ['#dcece7', 0.65, 1], ['#cfe2dc', 1, 1]])}
      {fade('front', [['#24705c', 0, 1], ['#174a3c', 1, 1]])}
      {fade('marble', [['#ffffff', 0, 1], ['#cfdcd8', 1, 1]])}
      {fade('brick', [['#d2614b', 0, 1], ['#b24733', 1, 1]])}
      {fade('night', [['#1b2c52', 0, 1], ['#4a5b8c', 0.7, 1], ['#d98a6a', 1, 1]])}
      {fade('day', [['#9fd3ea', 0, 1], ['#e6f4f3', 1, 1]])}
      {fade('shade', [['#0d231e', 0, 0], ['#0d231e', 1, 0.2]], false)}
      {fade('glass', [['#ffffff', 0, 0.35], ['#ffffff', 0.5, 0], ['#ffffff', 1, 0.12]])}
      {fade('wood', [['#b97f4b', 0, 1], ['#96622f', 1, 1]])}
      {glow('lamp', '#ffe2a0', 0.75)}
      {glow('heat', '#ff8a2b', 0.6)}
      {glow('ember', '#ffc25a', 0.95)}
      {glow('ground', '#0d231e', 0.32)}
    </defs>
  )
})
