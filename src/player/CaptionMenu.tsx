import { useEffect, useRef, useState } from 'react'
import type { Lang } from '../engine/language'
import { ui } from '../i18n'
import { Icon } from './Icon'

interface Props {
  lang: Lang
  big: boolean
  black: boolean
  onBig: () => void
  onBlack: () => void
}

export function CaptionMenu({ lang, big, black, onBig, onBlack }: Props) {
  const t = ui[lang]
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="caption-menu" ref={box}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t.captions} title={t.captions}>
        <Icon name="captions" />
      </button>
      {open && (
        <div role="group" aria-label={t.captions} dir="auto">
          <label><input type="checkbox" checked={big} onChange={onBig} />{t.bigCaptions}</label>
          <label><input type="checkbox" checked={black} onChange={onBlack} />{t.blackBackground}</label>
        </div>
      )}
    </div>
  )
}
