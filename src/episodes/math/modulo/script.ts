import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const couriers = 4
14 % couriers // 2
15 % couriers // 3
16 % couriers // 0, round again

const hour = (22 + 5) % 24 // 3
const striped = (row) => row % 2 === 1

// Careful with numbers below 0:
-1 % 4 // -1 in JavaScript, but 3 in Python
const safe = (n, m) => ((n % m) + m) % m
safe(-1, 4) // 3`

export const script = buildScript([
  chapter('Who takes order 14?', '14. siparişi kim götürür?', [
    cue('open', 6,
      'Four couriers wait at the door: 0, 1, 2 and 3. Who takes order 14?',
      'Kapıda dört kurye bekliyor: 0, 1, 2 ve 3. 14 numaralı siparişi kim götürsün?'),
    cue('unfair', 7,
      'If they just grab, the fastest one takes seven orders, and the last one gets none.',
      'Herkes kapışırsa en hızlısı yedi sipariş alır, sonuncuya hiç kalmaz.'),
  ]),
  chapter('What is left over', 'Geriye ne kaldı?', [
    cue('rows', 8,
      'So we put the 14 slips in rows of four. Three rows are full, and 2 slips are left over: courier 2!',
      '14 fişi dörtlü sıralara koyalım. Üç sıra doluyor, 2 fiş artıyor: kurye 2!'),
    cue('round', 8,
      'Order 15 goes to courier 3, and 16 to courier 0 again. Round and round, and all get the same.',
      '15 kurye 3’e, 16 yine kurye 0’a gider. Sıra dönüp durur ve herkes eşit iş alır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called modulo: divide, and keep only what is left over. 14 modulo 4 is 2.',
      'Bunun adı modulo: böl ve yalnızca kalanı tut. 14 modulo 4, 2 eder.'),
    cue('clock', 7,
      'Every clock does it. It is 22 o’clock, and 5 hours later it is not 27, but 3.',
      'Her saat bunu yapar. Şimdi saat 22, 5 saat sonra 27 değil, 3 olur.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7,
      'Big websites share their work like this: request 14 goes to server 14 modulo 4.',
      'Büyük siteler işi böyle paylaştırır: 14 numaralı istek, 14 modulo 4 numaralı server’a gider.'),
    cue('use2', 7,
      'A hash map makes a big number from a name. Modulo turns it into a place on the shelf.',
      'Hash map isimden büyük bir sayı üretir. Modulo onu raftaki bir yere çevirir.'),
    cue('use3', 8,
      'A calendar uses modulo 7: 100 days from now is 2 weekdays on. Striped lists use modulo 2.',
      'Takvim modulo 7 kullanır: 100 gün sonrası, haftada 2 gün ilerisidir. Çizgili listeler modulo 2 kullanır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('fifth', 7,
      'Now a fifth courier comes, and we count in fives. 16 of 20 orders change hands!',
      'Şimdi beşinci kurye geliyor ve beşer beşer sayıyoruz. 20 siparişin 16’sı el değiştiriyor!'),
    cue('recap', 6.5,
      'Modulo in one line: go round and round, and keep only what is left over.',
      'Tek cümleyle modulo: dönüp dur ve yalnızca kalanı tut.'),
  ]),
])
