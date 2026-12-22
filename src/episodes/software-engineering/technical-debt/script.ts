import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Shortcut for the holiday menu: the price is written here by hand.
// TODO: read it from the menu table. Planned for January, ticket 214.
const holidayPrice = 120

// Paid back:
const holidayPrice = await menu.priceOf('holiday')`

export const script = buildScript([
  chapter('Skip the dishes', 'Bulaşığı boş ver', [
    cue('open', 6.5,
      'The shop is full tonight. Leave the dishes, and everybody cooks!',
      'Dükkân bu akşam dolu. Bulaşığı bırakın, herkes pizza yapsın!'),
    cue('win', 7,
      'It works! We serve 24 orders an hour instead of 20.',
      'İşe yaradı! Saatte 20 yerine 24 sipariş çıkarıyoruz.'),
  ]),
  chapter('The pile grows', 'Yığın büyüyor', [
    cue('morning', 7.5,
      'Next morning the sink is full. Now every order starts with washing a plate.',
      'Ertesi sabah lavabo dolu. Artık her sipariş tabak yıkamakla başlıyor.'),
    cue('grow', 7.5,
      'There is no time to clean up, so we skip it again. The pile gets taller.',
      'Temizlemeye vakit yok, yine erteliyoruz. Yığın iyice yükseliyor.'),
    cue('slow', 8,
      'On Tuesday we serve 15 orders an hour. On Thursday only 10, with the same cooks.',
      'Salı günü saatte 15 sipariş çıkıyor. Perşembe yalnızca 10, üstelik aynı aşçılarla.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In software this is technical debt: a shortcut today that costs you later.',
      'Yazılımda bunun adı technical debt: bugünkü kestirme, yarının borcu.'),
    cue('interest', 7.5,
      'Debt has interest. Here it is the extra time that every single order pays.',
      'Borcun faizi olur. Buradaki faiz, her siparişin ödediği fazladan süre.'),
    cue('program', 8,
      'In a program it is copied code, missing tests, or a quick fix that stayed.',
      'Programda bu; kopyalanmış kod, eksik test ya da kalıcı olmuş geçici çözümdür.'),
    cue('fair', 7.5,
      'Sometimes it is a fair choice. A full shop is worth one sink of dishes.',
      'Bazen doğru bir seçimdir. Dolu bir dükkân, bir lavabo bulaşığa değer.'),
    cue('pay', 7.5,
      'But plan the day you pay it back. Wash up, and the speed returns.',
      'Ama ne zaman ödeyeceğini planla. Bulaşığı yıka, hızın geri gelsin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('hidden', 8,
      'Everyone sees dirty dishes. Debt in a program is hidden, so write it down.',
      'Kirli bulaşığı herkes görür. Programdaki borç gizlidir, o yüzden bir yere yaz.'),
    cue('recap', 7.5,
      'Technical debt in one line: a shortcut is fine if you pay it back soon.',
      'Tek cümleyle technical debt: yakında ödeyeceksen kestirme yol sorun değil.'),
  ]),
])
