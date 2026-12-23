import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function busiest(guests, hours) {
  let sum = 0
  for (let i = 0; i < hours; i++) sum += guests[i]

  let best = sum
  for (let i = hours; i < guests.length; i++) {
    sum += guests[i] - guests[i - hours] // one in, one out
    best = Math.max(best, sum)
  }
  return best
}`

export const script = buildScript([
  chapter('The busiest three hours', 'En yoğun üç saat', [
    cue('open', 7,
      'We can pay a helper for three hours in a row. Which three hours are the busiest?',
      'Art arda üç saat için bir yardımcı tutabiliriz. En yoğun üç saat hangisi?'),
    cue('list', 6.5,
      'The waiter has counted the guests for every hour, from noon until the evening.',
      'Garson öğleden akşama kadar her saat gelen müşterileri saymış.'),
    cue('again', 7,
      'We add three hours, then the next three, and so on. But most of them we added before!',
      'Üç saati topluyoruz, sonra sıradaki üçünü, sonra yine. Ama çoğunu zaten toplamıştık!'),
  ]),
  chapter('A frame that slides', 'Kayan bir çerçeve', [
    cue('frame', 7,
      'So we take a frame that is three hours wide. Inside are 2, 5 and 3. That makes 10.',
      'O zaman üç saatlik bir çerçeve alalım. İçinde 2, 5 ve 3 var. Toplam 10.'),
    cue('slide', 6,
      'One step to the right: 4 comes in, 2 goes out. 10 plus 4 minus 2 is 12.',
      'Bir adım sağa: 4 giriyor, 2 çıkıyor. 10 artı 4 eksi 2, 12 eder.'),
    cue('best', 7,
      'We slide to the end and remember the best: 20 guests, from four to seven o’clock.',
      'Sona kadar kaydırıp en iyisini aklımızda tutuyoruz: 20 müşteri, 16 ile 19 arasında.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'This is called a sliding window. It moves over a list, one step at a time.',
      'Bunun adı sliding window. Bir listenin üstünde adım adım kayar.'),
    cue('big', 7.5,
      'With three hours, we save little. With 100 days, each step needs 2 numbers instead of 100.',
      'Üç saatte kazancımız az. 100 günlük çerçevede ise her adım 100 yerine 2 sayı ister.'),
    cue('real', 7,
      'Programs use it for the average of the last 7 days, which makes a jumpy line smooth.',
      'Programlar bununla son 7 günün ortalamasını alır. Zikzaklı çizgi böylece yumuşar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('undo', 7.5,
      'A sum is easy: we take the old hour off. If you want the largest number, it is harder.',
      'Toplam kolay: eski saati çıkarırız. En büyük sayıyı arıyorsan iş daha zordur.'),
    cue('recap', 6,
      'Sliding window in one line: add what comes in, take off what goes out.',
      'Tek cümleyle sliding window: gireni ekle, çıkanı düş.'),
  ]),
])
