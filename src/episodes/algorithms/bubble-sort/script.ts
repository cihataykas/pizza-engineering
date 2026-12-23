import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function bubbleSort(row) {
  for (let end = row.length - 1; end > 0; end--) {
    let swapped = false
    for (let i = 0; i < end; i++) {
      if (row[i] > row[i + 1]) {
        [row[i], row[i + 1]] = [row[i + 1], row[i]]
        swapped = true
      }
    }
    if (!swapped) break // nothing moved: done
  }
  return row
}`

export const script = buildScript([
  chapter('A mixed-up row', 'Karışık bir sıra', [
    cue('open', 7,
      'The pizzas should stand in the window from small to large. But the row is mixed up.',
      'Pizzalar vitrinde küçükten büyüğe dizilecek. Ama sıra karmakarışık.'),
    cue('hands', 6,
      'The waiter has two hands, so only two pizzas can be compared at a time.',
      'Garsonun iki eli var. Aynı anda yalnızca iki pizzayı karşılaştırabilir.'),
    cue('ask', 5.5,
      'Can the whole row get sorted when we only ever look at two?',
      'Hep iki pizzaya bakarak bütün sıra düzelir mi?'),
  ]),
  chapter('Two neighbors at a time', 'Hep iki komşu', [
    cue('compare', 7,
      'We start at the left and compare two neighbors. If the left one is larger, they swap.',
      'Soldan başlıyoruz, iki komşuyu karşılaştırıyoruz. Soldaki büyükse yer değiştiriyorlar.'),
    cue('walk', 7,
      'One step to the right, and the same again. So the largest pizza walks to the end.',
      'Bir adım sağa, yine aynısı. Böylece en büyük pizza sona kadar yürüyor.'),
    cue('rounds', 7.5,
      'In the next round, the end is already done. A round without a swap? Then all is sorted.',
      'Sonraki turda son yer zaten hazır. Bir turda hiç değişim olmadıysa sıra tamamdır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called bubble sort. The large ones rise to the end, like bubbles in water.',
      'Bunun adı bubble sort. Büyükler sona doğru yükselir, sudaki kabarcıklar gibi.'),
    cue('list', 7,
      'A program does the same with names, dates or prices. Compare, swap, one step on.',
      'Program aynısını isimlerle, tarihlerle, fiyatlarla yapar. Karşılaştır, değiştir, ilerle.'),
    cue('cost', 8,
      '10 pizzas need up to 45 looks, 20 need up to 190. Twice as many, about four times the work.',
      '10 pizza en fazla 45 bakış ister, 20 pizza 190. İki kat pizza, yaklaşık dört kat iş.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('limits', 7.5,
      'You see at a glance how five pizzas should stand. For long lists, programs use faster ways.',
      'Beş pizzanın sırasını sen bir bakışta görürsün. Uzun listede program daha hızlı yollar kullanır.'),
    cue('recap', 6.5,
      'Bubble sort in one line: swap neighbors until there is nothing left to swap.',
      'Tek cümleyle bubble sort: değişecek bir şey kalmayana kadar komşuları değiştir.'),
  ]),
])
