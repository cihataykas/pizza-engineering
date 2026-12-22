import { useEffect, useRef } from 'react'
import { createBits, moveBits, type Bit, type Box } from './bits'

/** The server that makes the ready-made pages has no Path2D, so a path is only made when it is drawn. */
class Path2DLater {
  #path?: Path2D
  constructor(readonly text: string) {}
  get path() {
    return (this.#path ??= new Path2D(this.text))
  }
}

const symbols = ['{ }', '</>', '=>', '( )', '&&', '[ ]', '01', ';', '#', '++', '!=', '/* */']
const hues = {
  dark: ['#c9a6ff', '#ff8f7a', '#f5c451', '#6fd39c', '#6cb6ff', '#ff9fcf'],
  light: ['#7a4bc4', '#c8432f', '#a86a00', '#1f7d4d', '#2467b3', '#b83280'],
}
const rim = new Path2DLater('M-15-20Q0-28 15-20L13-15Q0-22-13-15Z')
const cheese = new Path2DLater('M-13-16Q0-22 13-16L0 24Z')
const leaf = new Path2DLater('M-2-3Q4-8 6 0Q0 3-2-3Z')

function drawSlice(ink: CanvasRenderingContext2D, look: number) {
  const dot = (x: number, y: number, r: number, fill: string) => {
    ink.fillStyle = fill
    ink.beginPath()
    ink.arc(x, y, r, 0, Math.PI * 2)
    ink.fill()
  }
  ink.fillStyle = '#ffd66b'
  ink.fill(cheese.path)
  ink.fillStyle = '#cf8f42'
  ink.fill(rim.path)
  if (look % 3 === 2) {
    ink.fillStyle = '#2b8a57'
    ink.fill(leaf.path)
    dot(-4, -11, 3, '#d8412f')
    dot(0, 9, 2.4, '#d8412f')
  } else {
    dot(-5, -9, 3.8, '#d8412f')
    dot(5, -5, 3.8, '#d8412f')
    dot(0, 7, 3, '#d8412f')
  }
}

function draw(ink: CanvasRenderingContext2D, bits: Bit[], quiet: Box[], colors: string[]) {
  for (const bit of bits) {
    // Behind the letter they are only a shadow, so the words stay easy to read.
    const behind = quiet.some((b) => bit.x > b.left && bit.x < b.right && bit.y > b.top && bit.y < b.bottom)
    bit.shown += ((behind ? 0.1 : 1) - bit.shown) * 0.08
    ink.save()
    ink.translate(bit.x, bit.y)
    ink.rotate(bit.turn)
    ink.scale(bit.size, bit.size)
    if (bit.kind === 'slice') {
      ink.globalAlpha = bit.shown * 0.9
      drawSlice(ink, bit.look)
    } else {
      ink.globalAlpha = bit.shown * 0.6
      ink.fillStyle = colors[bit.look % colors.length]!
      ink.font = '700 22px "Atkinson Hyperlegible Mono Variable", monospace'
      ink.textAlign = 'center'
      ink.textBaseline = 'middle'
      ink.fillText(symbols[bit.look % symbols.length]!, 0, 0)
    }
    ink.restore()
  }
}

/**
 * Pizza slices and bits of code that float behind the letter. They move away from the mouse, and a click on
 * the background throws them apart. For people who asked for less movement they stand still.
 */
export function Floating() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    const ink = element?.getContext('2d')
    if (!element || !ink) return
    const dark = matchMedia('(prefers-color-scheme: dark)')
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let bits: Bit[] = []
    let quiet: Box[] = []
    let pointer: { x: number; y: number } | undefined
    let frame = 0
    let last = 0

    const measure = () => {
      const quality = Math.min(devicePixelRatio, 2)
      element.width = innerWidth * quality
      element.height = innerHeight * quality
      ink.setTransform(quality, 0, 0, quality, 0, 0)
      bits = createBits(innerWidth, innerHeight)
      find()
      if (still) paint()
    }
    const find = () => {
      const letter = document.querySelector('.intro article')
      quiet = letter ? [letter.getBoundingClientRect()] : []
    }
    const paint = () => {
      ink.clearRect(0, 0, innerWidth, innerHeight)
      draw(ink, bits, quiet, dark.matches ? hues.dark : hues.light)
    }
    const tick = (now: number) => {
      // The letter changes its size with the language.
      find()
      moveBits(bits, Math.min((now - last) / 1000, 0.05), { width: innerWidth, height: innerHeight }, pointer)
      last = now
      paint()
      frame = requestAnimationFrame(tick)
    }
    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY }
    }
    const onLeave = () => {
      pointer = undefined
    }
    const onDown = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest('a, button, select, article')) return
      for (const bit of bits) {
        const [dx, dy] = [bit.x - event.clientX, bit.y - event.clientY]
        const far = Math.hypot(dx, dy) || 1
        const push = Math.max(0, 1 - far / 420) * 620
        bit.pushX += (dx / far) * push
        bit.pushY += (dy / far) * push
      }
    }

    measure()
    addEventListener('resize', measure)
    if (!still) {
      frame = requestAnimationFrame((now) => {
        last = now
        tick(now)
      })
      addEventListener('pointermove', onMove)
      addEventListener('pointerdown', onDown)
      document.documentElement.addEventListener('pointerleave', onLeave)
    }
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', measure)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas className="floating" ref={canvas} aria-hidden="true" />
}
