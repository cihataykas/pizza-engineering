import { labels } from '../../../engine/language'

/** The words drawn in the scene. In `next`, every three words are the choices for one step, the likely one first. */
export const words = labels({
  en: {
    start: 'Put the pizza in the', next: ['oven', 'box', 'fridge', 'for', 'and', 'now', 'ten', 'five', 'twenty', 'minutes.', 'seconds.', 'hours.'],
    others: 'all others', tries: '10 tries', nobody: 'Nobody told it', full: 'Large language model', round: 'Try', right: 'right word',
    book: 'Recipe book', numbers: 'Numbers', mine: 'My favorite\npizza is…', guess: 'Margherita!', no: 'No, Funghi!', likely: 'likely', truth: 'true', cook: 'Cook', robot: 'Robot', tasted: 'smells, tastes, burns a finger', read: 'reads words', chances: 'Chances', pick: 'Pick one', longer: 'Longer text',
  },
  tr: {
    start: 'Pizzayı hemen', next: ['fırına', 'kutuya', 'dolaba', 'koy', 'ver', 'at', 've', 'ama', 'sonra', 'bekle.', 'otur.', 'çık.'],
    others: 'diğerleri', tries: '10 deneme', nobody: 'Kimse söylemedi', full: 'Large language model', round: 'Deneme', right: 'doğru kelime',
    book: 'Tarif kitabı', numbers: 'Sayılar', mine: 'En sevdiğim\npizza…', guess: 'Margherita!', no: 'Hayır, Funghi!', likely: 'olası', truth: 'doğru', cook: 'Aşçı', robot: 'Robot', tasted: 'koklar, tadar, elini yakar', read: 'kelime okur', chances: 'Şanslar', pick: 'Birini seç', longer: 'Daha uzun metin',
  },
})
