import { labels } from '../../../engine/language'

/** The words drawn in the scene. `notes` are the papers of the evening, in order. */
export const words = labels({
  en: {
    notes: ['Ada:\nno nuts', 'Leo:\nolives', 'Mia:\n2 pizzas', 'Efe:\ncola', 'Ben:\nbasil', 'Zoe:\n1 large', 'Can:\ncheese', 'Ali:\nto go'],
    ask: 'No nuts,\nplease!', said: 'I said\nno nuts!', again: 'A pizza,\nplease!', who: 'Who are\nyou?', counter: 'On the counter', floor: 'On the floor', summary: 'Summary:\nno nuts', short: 'Summary', drawer: 'In the drawer',
    rules: 'Rules', notesWord: 'Notes', question: 'Question', answer: 'Answer', visit: 'Visit', app: 'App', nothing: 'nothing', window: 'Window', drop: 'App drops the old ones', error: 'Error: too long', cost: 'Cost', seen: 'Seen', knows: 'the model knows it', unknown: 'the model does not know it', on: 'On the counter', off: 'Not on it',
  },
  tr: {
    notes: ['Ada:\nfıstıksız', 'Leo:\nzeytinli', 'Mia:\n2 pizza', 'Efe:\nkola', 'Ben:\nfesleğen', 'Zoe:\n1 büyük', 'Can:\npeynirli', 'Ali:\npaket'],
    ask: 'Fıstıksız\nolsun!', said: 'Fıstıksız\ndemiştim!', again: 'Bir pizza,\nlütfen!', who: 'Siz\nkimsiniz?', counter: 'Tezgâhta', floor: 'Yerde', summary: 'Özet:\nfıstıksız', short: 'Özet', drawer: 'Çekmecede',
    rules: 'Kurallar', notesWord: 'Notlar', question: 'Soru', answer: 'Cevap', visit: 'Ziyaret', app: 'Uygulama', nothing: 'hiçbir şey', window: 'Pencere', drop: 'Uygulama eskileri çıkarır', error: 'Hata: çok uzun', cost: 'Maliyet', seen: 'Görülen', knows: 'model bilir', unknown: 'model bilmez', on: 'Tezgâhta', off: 'Tezgâhta değil',
  },
})
