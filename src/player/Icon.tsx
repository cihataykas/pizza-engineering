const paths = {
  play: 'M7 4.5V19.5L19.5 12Z',
  pause: 'M6 5H10V19H6ZM14 5H18V19H14Z',
  previous: 'M5 5H8V19H5ZM20 5V19L9.5 12Z',
  next: 'M16 5H19V19H16ZM4 5V19L14.5 12Z',
  replay: 'M12 5V1.5L6 6.5L12 11.5V8A5.5 5.5 0 1 1 6.5 13.5H3.5A8.5 8.5 0 1 0 12 5Z',
  sound: 'M3 9H7L12 4.5V19.5L7 15H3ZM14.5 8A5 5 0 0 1 14.5 16V13.7A2.8 2.8 0 0 0 14.5 10.3ZM14.5 4A8.6 8.6 0 0 1 14.5 20V17.8A6.4 6.4 0 0 0 14.5 6.2Z',
  muted: 'M3 9H7L12 4.5V19.5L7 15H3ZM14.2 9.6L15.6 8.2L18 10.6L20.4 8.2L21.8 9.6L19.4 12L21.8 14.4L20.4 15.8L18 13.4L15.6 15.8L14.2 14.4L16.6 12Z',
  effects: 'M9 3.5L20 1.5V15.6A3.3 3.3 0 1 1 17.6 12.6V6.2L11.4 7.3V18.6A3.3 3.3 0 1 1 9 15.6Z',
  noEffects: 'M9 3.5L20 1.5V12L17.6 9.6V6.2L13.6 6.9L9 5.2ZM3.4 2L22 20.6L20.6 22L11.4 12.8V18.6A3.3 3.3 0 1 1 9 15.6V10.4L2 3.4Z',
  full: 'M4 4H10V7H7V10H4ZM14 4H20V10H17V7H14ZM4 14H7V17H10V20H4ZM17 14H20V20H14V17H17Z',
} as const

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
