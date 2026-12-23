import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// The names must already be in order.
function find(names: string[], target: string) {
  let low = 0
  let high = names.length - 1

  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (names[middle] === target) return middle
    if (names[middle] < target) low = middle + 1 // drop the front half
    else high = middle - 1                       // drop the back half
  }
  return -1 // not in the book
}`

export const script = buildScript([
  chapter('A thousand names', 'Bin isim', [
    cue('open', 7,
      'Party night! The guest book holds 1,000 names, from A to Z. Is Mia B. in it?',
      'Parti gecesi! Defterde A’dan Z’ye 1.000 isim var. Mia B. listede mi?'),
    cue('slow', 6,
      'Reading from the first name could take a thousand looks.',
      'Baştan tek tek okursak bin kez bakmamız gerekebilir.'),
  ]),
  chapter('Open the middle', 'Ortasını aç', [
    cue('middle', 7,
      'So we open the book in the middle. It says Leo. Mia comes after Leo.',
      'Biz de defterin tam ortasını açıyoruz. Leo yazıyor. Mia, Leo’dan sonra gelir.'),
    cue('half', 7,
      'So Mia cannot be in the front half. One look, and 500 names are gone.',
      'Demek ki ilk yarıda olamaz. Tek bakışta 500 isim elendi.'),
    cue('again', 8,
      'Now we open the middle of what is left. And again. Each look drops half.',
      'Şimdi kalan kısmın ortasını açıyoruz. Sonra yine. Her bakışta yarısı gidiyor.'),
    cue('found', 7,
      'Ten looks at most, and only one name is left. Here it is: Mia B.',
      'En fazla on bakışta tek isim kalıyor. İşte burada: Mia B.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called binary search: look in the middle, drop half, repeat.',
      'Bunun adı binary search: ortaya bak, yarısını at, tekrarla.'),
    cue('million', 8,
      'Long lists are no problem. A million names need only 20 looks.',
      'Liste uzasa da sorun değil. Bir milyon isim için 20 bakış yeter.'),
    cue('index', 8,
      'A database does something similar. It keeps a sorted index, so it can skip almost everything.',
      'Database de benzerini yapar. Sıralı bir index tutar, böylece çoğu satırı atlar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('sorted', 8,
      'It only works when the names are sorted. In a mixed-up book, the middle tells you nothing.',
      'Ama isimler sıralı olmalı. Karışık bir defterde ortadaki isim hiçbir şey söylemez.'),
    cue('guess', 8,
      'You would open the book near M right away. The computer does not guess. It takes the exact middle.',
      'Sen defteri hemen M civarından açardın. Bilgisayar tahmin etmez, tam ortayı alır.'),
    cue('recap', 6,
      'Binary search in one line: ask the middle, throw away half.',
      'Tek cümleyle binary search: ortaya sor, yarısını at.'),
  ]),
])
