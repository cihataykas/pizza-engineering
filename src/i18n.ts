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
  captions: string
  bigCaptions: string
  blackBackground: string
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
    mute: 'Turn the sound off', unmute: 'Turn the sound on',
    captions: 'Caption settings', bigCaptions: 'Large captions', blackBackground: 'Black background', upNext: 'Next topic',
    soon: 'soon', transcript: 'What the episode says', code: 'In real code', language: 'Language', episodes: 'Episodes',
    watching: 'Now watching',
    topics: (n) => `${n} topics`,
  },
  tr: {
    tagline: 'Yazılım mühendisliği, bir pizzacıda anlatılıyor.',
    play: 'Oynat', pause: 'Duraklat', replay: 'Baştan izle', previous: 'Önceki bölüm', next: 'Sonraki bölüm',
    seek: 'Bölümdeki konum', speed: 'Hız', fullscreen: 'Tam ekran', exitFullscreen: 'Tam ekrandan çık',
    mute: 'Sesi kapat', unmute: 'Sesi aç',
    captions: 'Altyazı ayarları', bigCaptions: 'Büyük altyazı', blackBackground: 'Siyah arka plan', upNext: 'Sıradaki konu',
    soon: 'yakında', transcript: 'Bölümde anlatılanlar', code: 'Gerçek kodda', language: 'Dil', episodes: 'Bölümler',
    watching: 'Şu an izlenen',
    topics: (n) => `${n} konu`,
  },
  zh: {
    tagline: '在披萨店里讲软件工程。',
    play: '播放', pause: '暂停', replay: '重新观看', previous: '上一集', next: '下一集',
    seek: '播放位置', speed: '速度', fullscreen: '全屏', exitFullscreen: '退出全屏',
    mute: '关闭声音', unmute: '打开声音',
    captions: '字幕设置', bigCaptions: '大号字幕', blackBackground: '黑色背景', upNext: '下一个主题',
    soon: '即将推出', transcript: '本集内容', code: '真实代码', language: '语言', episodes: '剧集',
    watching: '正在观看',
    topics: (n) => `${n} 个主题`,
  },
  hi: {
    tagline: 'सॉफ़्टवेयर इंजीनियरिंग, एक पिज़्ज़ा की दुकान में।',
    play: 'चलाएँ', pause: 'रोकें', replay: 'फिर से देखें', previous: 'पिछला एपिसोड', next: 'अगला एपिसोड',
    seek: 'एपिसोड में जगह', speed: 'गति', fullscreen: 'पूरी स्क्रीन', exitFullscreen: 'पूरी स्क्रीन से बाहर',
    mute: 'आवाज़ बंद करें', unmute: 'आवाज़ चालू करें',
    captions: 'सबटाइटल सेटिंग', bigCaptions: 'बड़े सबटाइटल', blackBackground: 'काला बैकग्राउंड', upNext: 'अगला विषय',
    soon: 'जल्द', transcript: 'एपिसोड में क्या कहा गया', code: 'असली कोड में', language: 'भाषा', episodes: 'एपिसोड',
    watching: 'अभी देख रहे हैं',
    topics: (n) => `${n} विषय`,
  },
  es: {
    tagline: 'Ingeniería de software, explicada en una pizzería.',
    play: 'Reproducir', pause: 'Pausar', replay: 'Ver otra vez', previous: 'Episodio anterior', next: 'Episodio siguiente',
    seek: 'Posición en el episodio', speed: 'Velocidad', fullscreen: 'Pantalla completa', exitFullscreen: 'Salir de pantalla completa',
    mute: 'Desactivar el sonido', unmute: 'Activar el sonido',
    captions: 'Ajustes de subtítulos', bigCaptions: 'Subtítulos grandes', blackBackground: 'Fondo negro', upNext: 'Siguiente tema',
    soon: 'pronto', transcript: 'Lo que dice el episodio', code: 'En código real', language: 'Idioma', episodes: 'Episodios',
    watching: 'Viendo ahora',
    topics: (n) => `${n} temas`,
  },
  ar: {
    tagline: 'هندسة البرمجيات، نشرحها في مطعم بيتزا.',
    play: 'تشغيل', pause: 'إيقاف مؤقت', replay: 'شاهد من جديد', previous: 'الحلقة السابقة', next: 'الحلقة التالية',
    seek: 'الموضع في الحلقة', speed: 'السرعة', fullscreen: 'ملء الشاشة', exitFullscreen: 'الخروج من ملء الشاشة',
    mute: 'إيقاف الصوت', unmute: 'تشغيل الصوت',
    captions: 'إعدادات الترجمة', bigCaptions: 'ترجمة بخط كبير', blackBackground: 'خلفية سوداء', upNext: 'الموضوع التالي',
    soon: 'قريبًا', transcript: 'ما يقال في الحلقة', code: 'في الكود الحقيقي', language: 'اللغة', episodes: 'الحلقات',
    watching: 'تشاهد الآن',
    topics: (n) => (n > 2 && n < 11 ? `${n} مواضيع` : `${n} موضوعًا`),
  },
  fr: {
    tagline: 'Le génie logiciel, expliqué dans une pizzeria.',
    play: 'Lecture', pause: 'Pause', replay: 'Revoir', previous: 'Épisode précédent', next: 'Épisode suivant',
    seek: 'Position dans l’épisode', speed: 'Vitesse', fullscreen: 'Plein écran', exitFullscreen: 'Quitter le plein écran',
    mute: 'Couper le son', unmute: 'Activer le son',
    captions: 'Réglages des sous-titres', bigCaptions: 'Grands sous-titres', blackBackground: 'Fond noir', upNext: 'Sujet suivant',
    soon: 'bientôt', transcript: 'Ce que dit l’épisode', code: 'Dans du vrai code', language: 'Langue', episodes: 'Épisodes',
    watching: 'En cours',
    topics: (n) => `${n} sujets`,
  },
  pt: {
    tagline: 'Engenharia de software, explicada em uma pizzaria.',
    play: 'Reproduzir', pause: 'Pausar', replay: 'Ver de novo', previous: 'Episódio anterior', next: 'Próximo episódio',
    seek: 'Posição no episódio', speed: 'Velocidade', fullscreen: 'Tela cheia', exitFullscreen: 'Sair da tela cheia',
    mute: 'Desligar o som', unmute: 'Ligar o som',
    captions: 'Configurações das legendas', bigCaptions: 'Legendas grandes', blackBackground: 'Fundo preto', upNext: 'Próximo tema',
    soon: 'em breve', transcript: 'O que o episódio diz', code: 'Em código real', language: 'Idioma', episodes: 'Episódios',
    watching: 'Assistindo agora',
    topics: (n) => `${n} temas`,
  },
  de: {
    tagline: 'Softwareentwicklung, erklärt in einer Pizzeria.',
    play: 'Abspielen', pause: 'Pause', replay: 'Noch einmal ansehen', previous: 'Vorherige Folge', next: 'Nächste Folge',
    seek: 'Stelle in der Folge', speed: 'Tempo', fullscreen: 'Vollbild', exitFullscreen: 'Vollbild beenden',
    mute: 'Ton ausschalten', unmute: 'Ton einschalten',
    captions: 'Untertitel-Einstellungen', bigCaptions: 'Große Untertitel', blackBackground: 'Schwarzer Hintergrund', upNext: 'Nächstes Thema',
    soon: 'bald', transcript: 'Was in der Folge gesagt wird', code: 'In echtem Code', language: 'Sprache', episodes: 'Folgen',
    watching: 'Läuft gerade',
    topics: (n) => `${n} Themen`,
  },
  ja: {
    tagline: 'ピザ屋さんで学ぶソフトウェア工学。',
    play: '再生', pause: '一時停止', replay: 'もう一度見る', previous: '前のエピソード', next: '次のエピソード',
    seek: '再生位置', speed: '速度', fullscreen: '全画面', exitFullscreen: '全画面を終了',
    mute: '音声をオフ', unmute: '音声をオン',
    captions: '字幕の設定', bigCaptions: '大きい字幕', blackBackground: '黒い背景', upNext: '次のテーマ',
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
