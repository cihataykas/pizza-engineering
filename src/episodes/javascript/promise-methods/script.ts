import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const pizzas = [bake('Napoli'), bake('Funghi'), bake('Diavola')]

await Promise.all(pizzas)        // all three, or the first error
await Promise.allSettled(pizzas) // [{ status: 'fulfilled', value }, …]

// Whoever is first, good or bad: a time limit
const tooLate = new Promise((_, reject) =>
  setTimeout(() => reject(new Error('Too late')), 10_000))
await Promise.race([bake('Napoli'), tooLate])

// The first good one. Only if all fail, there is an AggregateError.
await Promise.any([askAda(), askLeo(), askMia()])`

export const script = buildScript([
  chapter('Three buzzers', 'Işığı yanan üç cihaz', [
    cue('open', 9,
      'Three pizzas are in the oven, and we have a buzzer for each. What are we waiting for: all of them, or only one?',
      'Fırında üç pizza var, her biri için bir cihaz. Neyi bekliyoruz: hepsini mi, yoksa birini mi?'),
    cue('all', 8,
      'Three friends want to eat together, so we wait for all. The slowest pizza decides: 8 minutes.',
      'Üç arkadaş birlikte yemek istiyor, o yüzden hepsini bekliyoruz. En yavaş pizza belirliyor: 8 dakika.'),
    cue('burnt', 7,
      'But if one pizza burns, the plan is off at that moment. We do not wait for the others.',
      'Ama bir pizza yanarsa plan o anda bozulur. Ötekileri beklemeyiz.'),
  ]),
  chapter('Three more ways to wait', 'Beklemenin üç yolu daha', [
    cue('settled', 8.5,
      'For the book in the evening, we want to know everything. We wait until each one is done, good or burnt.',
      'Akşam defteri için her şeyi bilmek isteriz. İyi ya da yanık, hepsi bitene kadar bekleriz.'),
    cue('race', 9.5,
      'Or only the first buzzer counts, good or bad. That is handy with an alarm clock: after 10 minutes, we stop waiting.',
      'Ya da yalnızca ilk cihaz sayılır, iyi ya da kötü. Çalar saatle çok işe yarar: 10 dakika sonra beklemeyi bırakırız.'),
    cue('any', 8,
      'And when the basil is gone? We ask three neighbors. The first yes is enough, a no does not matter.',
      'Peki fesleğen bittiyse? Üç komşuya sorarız. İlk evet yeter, hayır diyen önemli değil.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8.5,
      'A buzzer is a Promise. It is pending, and then fulfilled or rejected. After that, it never changes again.',
      'Bu cihaz bir Promise’tir. Önce pending olur, sonra fulfilled ya da rejected. Ondan sonra hiç değişmez.'),
    cue('four', 6,
      'And the four ways to wait are Promise.all, allSettled, race and any.',
      'Beklemenin bu dört yolunun adları da Promise.all, allSettled, race ve any.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('start', 7.5,
      'None of the four lights the oven. The pizzas are already baking. We only choose how we wait.',
      'Dördü de fırını yakmaz. Pizzalar zaten pişiyor. Biz yalnızca nasıl bekleyeceğimizi seçeriz.'),
    cue('cancel', 7,
      'And nobody stops the others. When the race is over, the slow pizza goes on baking.',
      'Ötekileri de kimse durdurmaz. Yarış bitse bile yavaş pizza pişmeye devam eder.'),
    cue('recap', 9.5,
      'In one line: all needs every one, allSettled hears every one out, race takes the first, any takes the first good one.',
      'Tek cümleyle: all hepsini ister, allSettled hepsini dinler, race ilk geleni, any ilk iyi geleni alır.'),
  ]),
])
