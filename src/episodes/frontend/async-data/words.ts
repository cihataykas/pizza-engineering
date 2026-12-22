import { labels } from '../../../engine/language'

/** The words drawn in the scene. */
export const words = labels({
  en: {
    ask: 'What do\nyou have?', closed: 'Closed?', window: 'Window', nothing: 'nothing', loading: 'loading', ready: 'ready', error: 'error',
    lost: 'The menu got lost', retry: 'Try again', road: 'On its way', q1: 'Question 1', q2: 'Question 2', late: 'old answer',
  },
  tr: {
    ask: 'Neler\nvar?', closed: 'Kapalı mı?', window: 'Vitrin', nothing: 'boş', loading: 'bekleme', ready: 'hazır', error: 'hata',
    lost: 'Menü yolda kayboldu', retry: 'Yeniden dene', road: 'Yolda', q1: '1. soru', q2: '2. soru', late: 'eski cevap',
  },
})
