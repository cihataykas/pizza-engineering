import { isLang, languages, type Lang } from './engine/language'

interface Ui {
  tagline: string
  play: string
  pause: string
  replay: string
  previous: string
  next: string
  seek: string
  speed: string
  fullscreen: string
  exitFullscreen: string
  mute: string
  unmute: string
  effectsOff: string
  effectsOn: string
  upNext: string
  soon: string
  transcript: string
  code: string
  language: string
  episodes: string
  watching: string
  topics: (n: number) => string
}

export const ui: Record<Lang, Ui> = {
  en: {
    tagline: 'Software engineering, explained in a pizza shop.',
    play: 'Play', pause: 'Pause', replay: 'Watch again', previous: 'Previous episode', next: 'Next episode',
    seek: 'Position in the episode', speed: 'Speed', fullscreen: 'Full screen', exitFullscreen: 'Exit full screen',
    mute: 'Turn the voice off', unmute: 'Turn the voice on',
    effectsOff: 'Turn the sound effects off', effectsOn: 'Turn the sound effects on', upNext: 'Next topic',
    soon: 'soon', transcript: 'What the episode says', code: 'In real code', language: 'Language', episodes: 'Episodes',
    watching: 'Now watching',
    topics: (n) => `${n} topics`,
  },
  tr: {
    tagline: 'Yazılım mühendisliği, bir pizzacıda anlatılıyor.',
    play: 'Oynat', pause: 'Duraklat', replay: 'Baştan izle', previous: 'Önceki bölüm', next: 'Sonraki bölüm',
    seek: 'Bölümdeki konum', speed: 'Hız', fullscreen: 'Tam ekran', exitFullscreen: 'Tam ekrandan çık',
    mute: 'İngilizce sesi kapat', unmute: 'İngilizce sesi aç',
    effectsOff: 'Ses efektlerini kapat', effectsOn: 'Ses efektlerini aç', upNext: 'Sıradaki konu',
    soon: 'yakında', transcript: 'Bölümde anlatılanlar', code: 'Gerçek kodda', language: 'Dil', episodes: 'Bölümler',
    watching: 'Şu an izlenen',
    topics: (n) => `${n} konu`,
  },
  zh: {
    tagline: '在披萨店里讲软件工程。',
    play: '播放', pause: '暂停', replay: '重新观看', previous: '上一集', next: '下一集',
    seek: '播放位置', speed: '速度', fullscreen: '全屏', exitFullscreen: '退出全屏',
    mute: '关闭英语配音', unmute: '打开英语配音',
    effectsOff: '关闭音效', effectsOn: '打开音效', upNext: '下一个主题',
    soon: '即将推出', transcript: '本集内容', code: '真实代码', language: '语言', episodes: '剧集',
    watching: '正在观看',
    topics: (n) => `${n} 个主题`,
  },
  hi: {
    tagline: 'सॉफ़्टवेयर इंजीनियरिंग, एक पिज़्ज़ा की दुकान में।',
    play: 'चलाएँ', pause: 'रोकें', replay: 'फिर से देखें', previous: 'पिछला एपिसोड', next: 'अगला एपिसोड',
    seek: 'एपिसोड में जगह', speed: 'गति', fullscreen: 'पूरी स्क्रीन', exitFullscreen: 'पूरी स्क्रीन से बाहर',
    mute: 'अंग्रेज़ी आवाज़ बंद करें', unmute: 'अंग्रेज़ी आवाज़ चालू करें',
    effectsOff: 'साउंड इफ़ेक्ट बंद करें', effectsOn: 'साउंड इफ़ेक्ट चालू करें', upNext: 'अगला विषय',
    soon: 'जल्द', transcript: 'एपिसोड में क्या कहा गया', code: 'असली कोड में', language: 'भाषा', episodes: 'एपिसोड',
    watching: 'अभी देख रहे हैं',
    topics: (n) => `${n} विषय`,
  },
  es: {
    tagline: 'Ingeniería de software, explicada en una pizzería.',
    play: 'Reproducir', pause: 'Pausar', replay: 'Ver otra vez', previous: 'Episodio anterior', next: 'Episodio siguiente',
    seek: 'Posición en el episodio', speed: 'Velocidad', fullscreen: 'Pantalla completa', exitFullscreen: 'Salir de pantalla completa',
    mute: 'Desactivar la voz en inglés', unmute: 'Activar la voz en inglés',
    effectsOff: 'Desactivar los efectos de sonido', effectsOn: 'Activar los efectos de sonido', upNext: 'Siguiente tema',
    soon: 'pronto', transcript: 'Lo que dice el episodio', code: 'En código real', language: 'Idioma', episodes: 'Episodios',
    watching: 'Viendo ahora',
    topics: (n) => `${n} temas`,
  },
  ar: {
    tagline: 'هندسة البرمجيات، نشرحها في مطعم بيتزا.',
    play: 'تشغيل', pause: 'إيقاف مؤقت', replay: 'شاهد من جديد', previous: 'الحلقة السابقة', next: 'الحلقة التالية',
    seek: 'الموضع في الحلقة', speed: 'السرعة', fullscreen: 'ملء الشاشة', exitFullscreen: 'الخروج من ملء الشاشة',
    mute: 'إيقاف الصوت الإنجليزي', unmute: 'تشغيل الصوت الإنجليزي',
    effectsOff: 'إيقاف المؤثرات الصوتية', effectsOn: 'تشغيل المؤثرات الصوتية', upNext: 'الموضوع التالي',
    soon: 'قريبًا', transcript: 'ما يقال في الحلقة', code: 'في الكود الحقيقي', language: 'اللغة', episodes: 'الحلقات',
    watching: 'تشاهد الآن',
    topics: (n) => (n > 2 && n < 11 ? `${n} مواضيع` : `${n} موضوعًا`),
  },
  fr: {
    tagline: 'Le génie logiciel, expliqué dans une pizzeria.',
    play: 'Lecture', pause: 'Pause', replay: 'Revoir', previous: 'Épisode précédent', next: 'Épisode suivant',
    seek: 'Position dans l’épisode', speed: 'Vitesse', fullscreen: 'Plein écran', exitFullscreen: 'Quitter le plein écran',
    mute: 'Couper la voix anglaise', unmute: 'Activer la voix anglaise',
    effectsOff: 'Couper les effets sonores', effectsOn: 'Activer les effets sonores', upNext: 'Sujet suivant',
    soon: 'bientôt', transcript: 'Ce que dit l’épisode', code: 'Dans du vrai code', language: 'Langue', episodes: 'Épisodes',
    watching: 'En cours',
    topics: (n) => `${n} sujets`,
  },
  pt: {
    tagline: 'Engenharia de software, explicada em uma pizzaria.',
    play: 'Reproduzir', pause: 'Pausar', replay: 'Ver de novo', previous: 'Episódio anterior', next: 'Próximo episódio',
    seek: 'Posição no episódio', speed: 'Velocidade', fullscreen: 'Tela cheia', exitFullscreen: 'Sair da tela cheia',
    mute: 'Desligar a voz em inglês', unmute: 'Ligar a voz em inglês',
    effectsOff: 'Desligar os efeitos sonoros', effectsOn: 'Ligar os efeitos sonoros', upNext: 'Próximo tema',
    soon: 'em breve', transcript: 'O que o episódio diz', code: 'Em código real', language: 'Idioma', episodes: 'Episódios',
    watching: 'Assistindo agora',
    topics: (n) => `${n} temas`,
  },
  de: {
    tagline: 'Softwareentwicklung, erklärt in einer Pizzeria.',
    play: 'Abspielen', pause: 'Pause', replay: 'Noch einmal ansehen', previous: 'Vorherige Folge', next: 'Nächste Folge',
    seek: 'Stelle in der Folge', speed: 'Tempo', fullscreen: 'Vollbild', exitFullscreen: 'Vollbild beenden',
    mute: 'Englische Stimme ausschalten', unmute: 'Englische Stimme einschalten',
    effectsOff: 'Soundeffekte ausschalten', effectsOn: 'Soundeffekte einschalten', upNext: 'Nächstes Thema',
    soon: 'bald', transcript: 'Was in der Folge gesagt wird', code: 'In echtem Code', language: 'Sprache', episodes: 'Folgen',
    watching: 'Läuft gerade',
    topics: (n) => `${n} Themen`,
  },
  ja: {
    tagline: 'ピザ屋さんで学ぶソフトウェア工学。',
    play: '再生', pause: '一時停止', replay: 'もう一度見る', previous: '前のエピソード', next: '次のエピソード',
    seek: '再生位置', speed: '速度', fullscreen: '全画面', exitFullscreen: '全画面を終了',
    mute: '英語の音声をオフ', unmute: '英語の音声をオン',
    effectsOff: '効果音をオフ', effectsOn: '効果音をオン', upNext: '次のテーマ',
    soon: '近日公開', transcript: 'エピソードの内容', code: '実際のコード', language: '言語', episodes: 'エピソード',
    watching: '視聴中',
    topics: (n) => `${n} テーマ`,
  },
}

/** The saved language, or the first one the browser asks for that we have. */
export function initialLang(): Lang {
  const saved = localStorage.getItem('lang')
  if (isLang(saved)) return saved
  const wanted = navigator.languages.map((tag) => tag.slice(0, 2))
  return wanted.map((code) => languages.find((language) => language.code === code)?.code).find(isLang) ?? 'en'
}
