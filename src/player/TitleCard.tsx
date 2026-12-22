import { ramp } from '../engine/timeline'
import type { Effect } from '../sound/kit'
import { color } from '../shop/palette'
import { STAGE } from '../shop/Kitchen'

/** How long the card is on screen before the episode begins, in seconds. */
export const CARD = 2.6
const FADE = { in: 0.2, out: 0.4 }

/** Whether the card hides the whole scene at this moment of the clock. */
export const isFull = (clock: number) => clock >= FADE.in - CARD && clock <= -FADE.out

/** The clock of an episode starts at -CARD. */
export const cardSounds: Effect[] = [{ at: 0.35 - CARD, name: 'hello' }]

/** The logo and the name of the topic, before every episode. `time` runs from 0 to CARD. */
export function TitleCard({ time, category, title }: { time: number; category: string; title: string }) {
  const [logo, name] = [ramp(time, 0.15, 0.6), ramp(time, 0.55, 0.5)]
  const x = STAGE.width / 2
  return (
    <g opacity={Math.min(ramp(time, 0, FADE.in), 1 - ramp(time, CARD - FADE.out, FADE.out))}>
      <rect width={STAGE.width} height={STAGE.height} fill="#10241f" />
      <g transform={`translate(${x} 190) rotate(${(1 - logo) * -70 + time * 5}) scale(${0.6 + logo * 0.4})`} opacity={logo}>
        <image href={`${import.meta.env.BASE_URL}logo.svg`} x={-105} y={-105} width={210} height={210} />
      </g>
      <g opacity={name} transform={`translate(0 ${(1 - name) * 18})`} textAnchor="middle">
        <text x={x} y={368} fontSize={26} fontWeight={650} fill={color.cheese}>{category}</text>
        <text x={x} y={430} fontSize={title.length > 26 ? 48 : 60} fontWeight={800} letterSpacing={-1} fill="#fff">{title}</text>
      </g>
      <text x={x} y={504} fontSize={24} fontWeight={600} textAnchor="middle" fill="#a9c4bb" opacity={name}>Pizza Engineering</text>
    </g>
  )
}
