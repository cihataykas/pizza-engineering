import { labels } from '../../../engine/language'

/** The words drawn in the scene. `order` and `parts` belong together, line by line. */
export const words = labels({
  en: {
    nice: 'Make a nice\npizza!', niceLine: 'Make a nice pizza', title: 'Order', order: ['For Efe, who is six', 'One small pizza', 'Nothing spicy, no fish', 'Like last week’s pizza', 'Cut in 6 slices'],
    parts: ['For whom', 'What', 'Limits', 'Example', 'Form'], vague: ['huge', 'with fish', 'spicy', '4 slices', 'no cheese'], wrong: '8 slices', word: 'nice', means: ['big?', 'spicy?', 'cheap?', 'pretty?', 'for a child?'],
    model: 'Model', answer: 'Answer', letter: ['For busy parents', 'Shorten this letter', 'At most 3 sentences', 'Example: “Trip on Friday, 9:00…”', 'As a list'],
    one: '1 order', five: '5 orders', luck: 'luck?', please: 'A pizza,\nplease!', big: 'How big?', done: 'Done!', cook: 'Cook', robot: 'Robot', asks: 'asks you back', guesses: 'guesses', magic: 'A magic word', words: 'Clear words', say: 'Say it clearly', test: 'Test it', fix: 'Make it better', yum: 'Yum!',
  },
  tr: {
    nice: 'Güzel bir\npizza yap!', niceLine: 'Güzel bir pizza yap', title: 'Sipariş', order: ['Efe için, altı yaşında', 'Bir küçük pizza', 'Acı yok, balık yok', 'Geçen haftaki pizza gibi', '6 dilime bölünmüş'],
    parts: ['Kim için', 'Ne', 'Sınırlar', 'Örnek', 'Biçim'], vague: ['kocaman', 'balıklı', 'acılı', '4 dilim', 'peynirsiz'], wrong: '8 dilim', word: 'güzel', means: ['büyük mü?', 'acılı mı?', 'ucuz mu?', 'şık mı?', 'çocuğa mı?'],
    model: 'Model', answer: 'Cevap', letter: ['Yoğun anne babalar için', 'Bu mektubu kısalt', 'En fazla 3 cümle', 'Örnek: “Gezi cuma, 9.00…”', 'Liste halinde'],
    one: '1 sipariş', five: '5 sipariş', luck: 'şans mı?', please: 'Bir pizza,\nlütfen!', big: 'Ne kadar\nbüyük?', done: 'Hazır!', cook: 'Aşçı', robot: 'Robot', asks: 'sana geri sorar', guesses: 'tahmin eder', magic: 'Sihirli söz', words: 'Net sözler', say: 'Açıkça söyle', test: 'Dene', fix: 'Düzelt', yum: 'Nefis!',
  },
})
