import { labels } from '../../../engine/language'

/** The words drawn in the scene. */
export const words = labels({
  en: { rooms: ['Order', 'Eat', 'Pay'], lamp: 'Lamp', guest: 'Guest', table: 'Table', on: 'on', off: 'off', set: 'set', empty: 'empty', here: 'here', coming: 'A guest\nis coming!', leaving: 'The guest\nhas left!', space: 'I need\nthe space!', states: ['Created', 'Visible', 'Paused', 'Stopped', 'Destroyed'], memory: 'Memory', shop: 'Our app', other: ['Camera', 'Map', 'Game'], saved: 'Saved', screens: 'One activity, three screens' },
  tr: { rooms: ['Sipariş', 'Yemek', 'Ödeme'], lamp: 'Lamba', guest: 'Müşteri', table: 'Masa', on: 'açık', off: 'kapalı', set: 'kurulu', empty: 'boş', here: 'burada', coming: 'Müşteri\ngeliyor!', leaving: 'Müşteri\ngitti!', space: 'Bana yer\nlazım!', states: ['Oluştu', 'Görünüyor', 'Duraklatıldı', 'Durdu', 'Yok edildi'], memory: 'Bellek', shop: 'Bizimki', other: ['Kamera', 'Harita', 'Oyun'], saved: 'Kayıtlı', screens: 'Tek activity, üç ekran' },
})
