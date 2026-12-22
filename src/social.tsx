/**
 * A page for authors, not part of the build: the picture that X and others show next to a shared link.
 * After a change, open /social.html in a window of 1200 x 630 and save what you see as public/social.png.
 */
import '@fontsource-variable/atkinson-hyperlegible-next'
import { createRoot } from 'react-dom/client'
import { Defs } from './shop/Defs'
import { COUNTER_Y } from './shop/Kitchen'
import { color } from './shop/palette'
import { OWNER, Person } from './shop/People'
import { Pizza } from './shop/Pizza'
import { Room } from './shop/Room'

const time = 1.4

createRoot(document.getElementById('root')!).render(
  <svg viewBox="0 0 1200 630" style={{ position: 'fixed', inset: 0, fontFamily: 'Atkinson Hyperlegible Next Variable' }}>
    <Defs />
    <rect width={1200} height={630} fill="#0f1b18" />
    <svg x={0} y={0} width={1200} height={414} viewBox="246 48 700 241.5" preserveAspectRatio="xMidYMid slice">
      <Room time={time} />
      <Pizza x={622} y={COUNTER_Y - 16} order={0} size={62} baked={0.45} steam={time} />
      <Person x={452} y={364} look={OWNER} time={time} mood={1} arms="wave" scale={1.35} />
    </svg>
    <image href="/logo.svg" x={56} y={446} width={148} height={148} />
    <text x={236} y={520} fontSize={82} fontWeight={800} letterSpacing={-1.5} fill={color.paper}>Pizza Engineering</text>
    <text x={238} y={576} fontSize={36} fontWeight={500} fill="#a9c4bb">Software engineering, explained in a pizza shop.</text>
  </svg>,
)
