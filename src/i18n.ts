import type { Lang } from './engine/timeline'

export const ui = {
  en: {
    tagline: 'Software engineering, explained in a pizza shop.',
    play: 'Play', pause: 'Pause', replay: 'Watch again', previous: 'Previous episode', next: 'Next episode',
    seek: 'Position in the episode', speed: 'Speed', fullscreen: 'Full screen', exitFullscreen: 'Exit full screen',
    mute: 'Turn the voice off', unmute: 'Turn the voice on',
    soon: 'soon', transcript: 'What the episode says', code: 'In real code', language: 'Language', episodes: 'Episodes',
    topics: (n: number) => `${n} topics`,
  },
  tr: {
    tagline: 'Yazılım mühendisliği, bir pizzacıda anlatılıyor.',
    play: 'Oynat', pause: 'Duraklat', replay: 'Baştan izle', previous: 'Önceki bölüm', next: 'Sonraki bölüm',
    seek: 'Bölümdeki konum', speed: 'Hız', fullscreen: 'Tam ekran', exitFullscreen: 'Tam ekrandan çık',
    mute: 'Sesi kapat', unmute: 'Sesi aç',
    soon: 'yakında', transcript: 'Bölümde anlatılanlar', code: 'Gerçek kodda', language: 'Dil', episodes: 'Bölümler',
    topics: (n: number) => `${n} konu`,
  },
} satisfies Record<Lang, Record<string, string | ((n: number) => string)>>

export function initialLang(): Lang {
  const saved = localStorage.getItem('lang')
  if (saved === 'en' || saved === 'tr') return saved
  return navigator.language.startsWith('tr') ? 'tr' : 'en'
}
