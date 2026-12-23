import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function mergeSort(pile) {
  if (pile.length < 2) return pile
  const half = Math.floor(pile.length / 2)
  const left = mergeSort(pile.slice(0, half))
  const right = mergeSort(pile.slice(half))

  const sorted = []
  while (left.length && right.length) {
    sorted.push(left[0] <= right[0] ? left.shift() : right.shift())
  }
  return [...sorted, ...left, ...right]
}`

export const script = buildScript([
  chapter('Eight mixed slips', 'Sekiz karışık fiş', [
    cue('open', 7.5,
      'Closing time. Eight order slips hang on the board, all mixed up. We want them in order.',
      'Kapanış vakti. Panoda sekiz fiş asılı, hepsi karışık. Onları sıraya dizmek istiyoruz.'),
    cue('hard', 7.5,
      'To find the smallest one, we look through all the slips. For the next one, we start again.',
      'En küçüğü bulmak için bütün fişlere bakıyoruz. Sonraki için yine baştan.'),
    cue('easy', 5.5,
      'But one kind of pile is easy. A single slip is always in order!',
      'Ama bir yığın türü kolay. Tek bir fiş her zaman sıralıdır!'),
  ]),
  chapter('Split, then join', 'Önce böl, sonra birleştir', [
    cue('split', 6.5,
      'So we split the pile in half, and again, and again, until every slip is alone.',
      'O zaman yığını ikiye bölelim. Sonra yine, yine. Her fiş tek kalana kadar.'),
    cue('merge', 7,
      'Now we join two piles. We only compare their first slips and take the smaller one.',
      'Şimdi iki yığını birleştiriyoruz. Yalnızca ilk fişlere bakıp küçüğünü alıyoruz.'),
    cue('last', 7,
      'Piles of two become piles of four, and those become one pile of eight, in order.',
      'İkişerli yığınlar dörderli oluyor, onlar da sekizli tek bir sıra.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'This is called merge sort. To merge means to join two sorted lists into one.',
      'Bunun adı merge sort. Merge, sıralı iki listeyi tek listede birleştirmek demektir.'),
    cue('levels', 7,
      'You can halve 1,000 slips about ten times. On each level, every slip moves once.',
      '1.000 fişi yaklaşık on kez ikiye bölebilirsin. Her katta her fiş bir kez taşınır.'),
    cue('grow', 7,
      'So twice the slips is only a little more than twice the work, even on a bad day.',
      'Yani iki kat fiş, iki kattan biraz fazla iş demektir. En kötü günde bile.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('space', 7,
      'Our board has room for everything. In a computer, joining usually needs extra memory.',
      'Bizim panoda yer bol. Bilgisayarda birleştirmek için genellikle ek bellek gerekir.'),
    cue('recap', 6.5,
      'Merge sort in one line: split until it is easy, then join the sorted piles.',
      'Tek cümleyle merge sort: kolaylaşana kadar böl, sonra sıralı yığınları birleştir.'),
  ]),
])
