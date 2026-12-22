import { labels } from '../../../engine/language'

/** The words drawn in the scene. */
export const words = labels({
  en: {
    kinds: 'What kinds\nof guests?', visits: 'Visits in a month', pizzas: 'Pizzas', kind: 'Kind', round: 'Round {n}', changed: 'changed', nearest: 'Guests: to the nearest flag', middle: 'Flags: to the middle', again: 'again',
    with: 'With answers', without: 'Without answers', regular: 'Regulars', family: 'Families on Sunday?', small: 'Now and then', flags: '{n} flags', now: 'This month', next: 'Next month', group: 'Group {n}', guests: '{n} guests', done: 'Done!',
  },
  tr: {
    kinds: 'Kaç çeşit\nmüşterimiz var?', visits: 'Ayda kaç kez geliyor', pizzas: 'Pizza', kind: 'Çeşit', round: '{n}. tur', changed: 'değişen', nearest: 'Müşteri: en yakın bayrağa', middle: 'Bayrak: grubun ortasına', again: 'yeniden',
    with: 'Cevap var', without: 'Cevap yok', regular: 'Sık gelenler', family: 'Pazar günü aileler?', small: 'Arada bir gelenler', flags: '{n} bayrak', now: 'Bu ay', next: 'Gelecek ay', group: '{n}. grup', guests: '{n} müşteri', done: 'Bitti!',
  },
})
