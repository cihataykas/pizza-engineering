import { labels } from '../../../engine/language'

/** The words drawn in the scene. */
export const words = labels({
  en: {
    room: 'Room {n}', screen: 'Screen {n}', guests: 'Guests', candle: 'Candle', waiter: 'Waiter {n}', coming: 'They are coming!', gone: 'They have left!',
    appears: 'appears', disappears: 'disappears', start: 'start', stop: 'stop', app: 'One app', older: 'older', newer: 'newer', much: 'Too much!',
    jobs: ['Candles', 'Music', 'Bills', 'Orders', 'Photos', 'Phone', 'Letters', 'Cleaning'],
  },
  tr: {
    room: 'Salon {n}', screen: 'Ekran {n}', guests: 'Müşteri', candle: 'Mum', waiter: 'Garson {n}', coming: 'Geliyorlar!', gone: 'Gittiler!',
    appears: 'göründü', disappears: 'kayboldu', start: 'başla', stop: 'dur', app: 'Tek uygulama', older: 'eski', newer: 'yeni', much: 'Çok fazla!',
    jobs: ['Mumlar', 'Müzik', 'Hesaplar', 'Siparişler', 'Fotoğraflar', 'Telefon', 'Mektuplar', 'Temizlik'],
  },
})
