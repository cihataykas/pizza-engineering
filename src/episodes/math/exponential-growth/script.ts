import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const known = (day) => 2 ** day
known(10) // 1024
known(20) // 1048576

// Try again, and wait twice as long each time.
async function retry(job, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try { return await job() } catch { /* still busy */ }
    await new Promise((done) => setTimeout(done, 1000 * 2 ** i))
  }
  throw new Error('Gave up')
}`

export const script = buildScript([
  chapter('Who knows our shop?', 'Dükkânımızı kim biliyor?', [
    cue('open', 7,
      'Our shop is new, and only one guest knows it. How many will know it in ten days?',
      'Dükkânımız yeni ve onu yalnızca bir müşteri biliyor. On gün sonra kaç kişi bilir?'),
    cue('guess', 6.5,
      'The owner thinks: 2 more each day. After ten days that would be 21 people.',
      'Dükkân sahibi “her gün 2 kişi daha” diye düşünüyor. On gün sonra 21 kişi eder.'),
  ]),
  chapter('Everyone tells one friend', 'Herkes bir arkadaşına söylerse', [
    cue('double', 7.5,
      'But everyone who knows it tells one new person each day. 1, 2, 4, 8: the number doubles!',
      'Ama bilen herkes her gün yeni birine anlatıyor. 1, 2, 4, 8: sayı ikiye katlanıyor!'),
    cue('ten', 6,
      'On day ten, 1,024 people know the shop. The owner had thought of 21.',
      'Onuncu gün dükkânı 1.024 kişi biliyor. Dükkân sahibi 21 sanmıştı.'),
    cue('twenty', 7.5,
      'And on day twenty it would be more than a million. It starts small, and then it shoots up.',
      'Yirminci gün bir milyonu geçerdi. Küçük başlar, sonra birden fırlar.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is called exponential growth. Each step does not add the same, it multiplies by the same.',
      'Buna exponential growth denir. Her adım aynı sayıyı eklemez, aynı sayıyla çarpar.'),
    cue('write', 7.5,
      'Ten doublings are written like this: 2¹⁰. The small 10 counts how many times we double.',
      'On kez ikiye katlamak şöyle yazılır: 2¹⁰. Küçük 10, kaç kez katladığımızı söyler.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 8,
      'A video that everyone shares grows like this. Engineers must add servers before it shoots up.',
      'Herkesin paylaştığı bir video böyle büyür. Mühendis, sayı fırlamadan server eklemelidir.'),
    cue('use2', 7.5,
      'A program uses it to be patient. If the server is busy, it waits 1, 2, 4, then 8 seconds.',
      'Program bununla sabırlı olur. Server meşgulse 1, 2, 4, sonra 8 saniye bekler.'),
    cue('use3', 7.5,
      'And it is a warning: 10 switches in an app make 1,024 cases to test, 30 make over a billion.',
      'Bir de uyarıdır: uygulamada 10 düğme 1.024 farklı durum demektir, 30 düğme bir milyardan fazla.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('full', 7.5,
      'But only 5,000 people live in our town. On day 13 all of them know, and the curve goes flat.',
      'Ama kasabamızda yalnızca 5.000 kişi yaşıyor. 13. gün herkes biliyor ve eğri düzleşiyor.'),
    cue('recap', 6,
      'Exponential growth in one line: times the same number, again and again.',
      'Tek cümleyle exponential growth: tekrar tekrar aynı sayıyla çarpmak.'),
  ]),
])
