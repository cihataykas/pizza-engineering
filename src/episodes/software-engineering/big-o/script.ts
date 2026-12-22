import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// O(1): the same work for any crowd
ringBell()

// O(log n): every look throws half of the names away
while (names.length > 1) names = halfWith(guest, names)

// O(n): one slice for each guest
for (const guest of guests) giveSlice(guest)

// O(n²): each guest meets every other guest
for (const a of guests)
  for (const b of guests) shakeHands(a, b)`

export const script = buildScript([
  chapter('From 10 guests to 1,000', '10 müşteriden 1.000’e', [
    cue('open', 8,
      '10 guests are easy. But what if 1,000 come? Which jobs stay small, and which ones explode?',
      '10 müşteri kolay. Peki 1.000 kişi gelirse? Hangi iş küçük kalır, hangisi patlar?'),
  ]),
  chapter('Four jobs in the shop', 'Dükkânda dört iş', [
    cue('bell', 6.5,
      'Job one: ring the bell. One ring is enough for 10 guests, and for 1,000.',
      'Birinci iş: zili çalmak. 10 kişiye de 1.000 kişiye de tek zil yeter.'),
    cue('book', 8.5,
      'Job two: find a name in a sorted book. Open the middle, drop one half, repeat. 1,000 names, only 10 looks.',
      'İkinci iş: sıralı defterde isim bulmak. Ortayı aç, yarısını at, tekrarla. 1.000 isim, 10 bakış.'),
    cue('slice', 6,
      'Job three: give each guest a slice. 1,000 guests, 1,000 slices.',
      'Üçüncü iş: herkese bir dilim vermek. 1.000 müşteri, 1.000 dilim.'),
    cue('shake', 9,
      'Job four: everyone shakes hands with everyone. 10 guests make 45 handshakes. 1,000 make almost half a million!',
      'Dördüncü iş: herkes herkesle tokalaşıyor. 10 kişide 45 tokalaşma. 1.000 kişide yarım milyona yakın!'),
  ]),
  chapter('One chart', 'Tek bir grafik', [
    cue('chart', 8.5,
      'Now let the crowd grow. One line shoots up, one climbs with the crowd, and two stay near the floor.',
      'Şimdi kalabalık büyüsün. Bir çizgi fırlıyor, biri kalabalıkla tırmanıyor, ikisi yerde kalıyor.'),
    cue('name', 7,
      'This is called Big O. It tells how the work grows when the crowd grows.',
      'Bunun adı Big O. Kalabalık büyüdükçe işin nasıl büyüdüğünü söyler.'),
    cue('words', 8.5,
      'The n is the number of guests. The work can stay the same, hardly grow, grow along, or explode.',
      'Buradaki n, müşteri sayısı. İş aynı kalabilir, çok az artabilir, birlikte büyüyebilir ya da patlar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('sort', 8,
      'A simple way to sort a list compares each name with all the others. It is the handshake again.',
      'Listeyi sıralamanın basit bir yolu her ismi diğerleriyle karşılaştırır. Yine tokalaşma işi.'),
    cue('seconds', 7.5,
      'Big O is about growth, not seconds. Even a computer that is 10 times faster hits the wall.',
      'Big O saniyeyi değil, büyümeyi anlatır. 10 kat hızlı bilgisayar bile duvara çarpar.'),
    cue('few', 7,
      'But with few guests, all four are small. A simple, slow way is just fine.',
      'Ama müşteri azsa dördü de küçüktür. Basit ve yavaş yol gayet yeterlidir.'),
    cue('recap', 5.5,
      'Big O in one line: when there is more, how much more work is it?',
      'Tek cümleyle Big O: sayı artınca iş ne kadar artıyor?'),
  ]),
])
