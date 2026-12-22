import { labels } from '../../../engine/language'

/** The words drawn in the scene. */
export const words = labels({
  en: {
    today: 'Today', next: 'Next morning', orders: '{n} orders', yesterday: 'Like yesterday’s,\nplease!', which: 'Which one?', unknown: 'Yesterday’s pizza',
    card: 'Order', boxes: ['Number', 'Pizza', 'Open?', 'Table'], open: 'Open orders', pizzas: ['Cheese', 'Mushroom', 'Olive', 'Tomato', 'Pepper'],
    cabinet: 'In the cabinet', board: 'On the board', guest: 'Ada', order: 'Order {n}', saved: 'Saved on the device', data: 'Data', screen: 'Screen',
    old: 'Old card', fresh: 'New card', ours: 'One for all', phone: 'On this phone', optional: 'only if you want', describe: 'Describe', keep: 'Keep', show: 'Show',
  },
  tr: {
    today: 'Bugün', next: 'Ertesi sabah', orders: '{n} sipariş', yesterday: 'Dünkünden\nlütfen!', which: 'Hangisiydi?', unknown: 'Dünkü pizza',
    card: 'Sipariş', boxes: ['Numara', 'Pizza', 'Açık mı?', 'Masa'], open: 'Açık siparişler', pizzas: ['Peynirli', 'Mantarlı', 'Zeytinli', 'Domatesli', 'Biberli'],
    cabinet: 'Dolapta', board: 'Panoda', guest: 'Ada', order: 'Sipariş {n}', saved: 'Cihazda saklanır', data: 'Veri', screen: 'Ekran',
    old: 'Eski kart', fresh: 'Yeni kart', ours: 'Herkese bir dolap', phone: 'Bu telefonda', optional: 'yalnızca istersen', describe: 'Tarif et', keep: 'Sakla', show: 'Göster',
  },
})
