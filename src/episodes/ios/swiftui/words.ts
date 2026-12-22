import { labels } from '../../../engine/language'

/** The words drawn in the scene. */
export const words = labels({
  en: {
    sign: '{n} pizzas', steps: ['Hang the sign', 'Pizza left', 'Pizza right', 'Move left', 'Move right', 'Add a pizza', 'Change the sign'],
    note: 'Note', window: 'Window', newNote: 'New note', changes: 'Changes', screen: 'Screen', view: 'View',
    column: 'Column', text: 'Text', row: 'Row', picture: 'Picture', notes: 'Descriptions', painted: 'Changed on screen', read: 'Read', slow: 'Slow work',
  },
  tr: {
    sign: '{n} pizza', steps: ['Tabelayı as', 'Pizza sola', 'Pizza sağa', 'Sola kaydır', 'Sağa kaydır', 'Pizza ekle', 'Tabelayı değiştir'],
    note: 'Not', window: 'Vitrin', newNote: 'Yeni not', changes: 'Değişen', screen: 'Ekran', view: 'View',
    column: 'Sütun', text: 'Yazı', row: 'Sıra', picture: 'Resim', notes: 'Tarifler', painted: 'Ekranda değişen', read: 'Okundu', slow: 'Yavaş iş',
  },
})
