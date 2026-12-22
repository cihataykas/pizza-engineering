import { labels } from '../../../engine/language'

/** The words drawn in the scene. */
export const words = labels({
  en: {
    ask: 'Badge?', none: 'Err…', again: 'Badge again,\nplease', stranger: 'Stranger', waiter: 'Waiter', chef: 'Chef', kitchen: 'Kitchen', recipe: 'Recipe',
    who: 'Who are you?', may: 'May you?', answer: 'Answer', r0: 'Stranger: enter', r1: 'Waiter: open safe', r2: 'Chef: open safe',
    request: 'Request', hidden: 'hidden button', still: 'server checks', secret: 'Secret\nsauce',
  },
  tr: {
    ask: 'Kartın?', none: 'Şey…', again: 'Kartını yine\ngöreyim', stranger: 'Yabancı', waiter: 'Garson', chef: 'Şef', kitchen: 'Mutfak', recipe: 'Tarif',
    who: 'Kimsin?', may: 'İznin var mı?', answer: 'Cevap', r0: 'Yabancı: giriş', r1: 'Garson: kasa', r2: 'Şef: kasa',
    request: 'İstek', hidden: 'gizli düğme', still: 'server bakar', secret: 'Gizli\nsos',
  },
})
