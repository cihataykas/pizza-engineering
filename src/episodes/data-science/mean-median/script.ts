import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const orders = [2, 1, 50, 3, 2, 2, 3]

const sum = orders.reduce((a, b) => a + b, 0)
const mean = sum / orders.length // 63 / 7 = 9

const row = [...orders].sort((a, b) => a - b)
const half = Math.floor(row.length / 2)
const median = row.length % 2
  ? row[half] // the one in the middle: 2
  : (row[half - 1] + row[half]) / 2 // two in the middle`

export const script = buildScript([
  chapter('One big party', 'Kocaman bir parti', [
    cue('open', 7,
      'Seven orders today. Six are small, and one party wants 50 pizzas.',
      'Bugün yedi sipariş var. Altısı küçük. Biri ise parti için tam 50 pizza.'),
    cue('question', 5.5,
      'The owner asks: how many pizzas are in a normal order?',
      'Dükkân sahibi soruyor: Normal bir siparişte kaç pizza olur?'),
    cue('mean', 8.5,
      'First idea: share all pizzas out equally. 63 pizzas, 7 orders. That makes 9 each.',
      'İlk fikir: Pizzaları eşit paylaştıralım. 63 pizza, 7 sipariş. Her birine 9 düşer.'),
    cue('nobody', 6.5,
      'But look: nobody ordered 9! One big party pulled the number up.',
      'Ama bir bak: Kimse 9 pizza istemedi! Tek bir parti sayıyı yukarı çekti.'),
  ]),
  chapter('The one in the middle', 'Ortadaki sipariş', [
    cue('line', 6,
      'Second idea: line the orders up, from the smallest to the biggest.',
      'İkinci fikir: Siparişleri küçükten büyüğe sıraya dizelim.'),
    cue('middle', 7,
      'Now take the one in the middle. Three on the left, three on the right. It is 2.',
      'Şimdi ortadakini alalım. Solunda üç, sağında üç sipariş var. Ortadaki 2.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'The first number, 9, is called the mean. The one in the middle, 2, is the median.',
      'İlk sayının, yani 9’un adı mean. Ortadakinin, yani 2’nin adı ise median.'),
    cue('both', 9.8,
      'Neither is wrong. The mean tells us how much dough we need: 9 times 7 is 63. The median tells us what a typical guest wants.',
      'İkisi de yanlış değil. Mean ne kadar hamur gerektiğini söyler: 9 kere 7, 63. Median ise sıradan bir müşterinin siparişini.'),
    cue('computer', 8,
      'A website can measure this too. One very slow page pulls the mean up, but not the median.',
      'Web siteleri de bunu ölçer. Çok yavaş açılan tek sayfa mean’i yükseltir, median’ı değiştirmez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('shape', 7.5,
      'Here are two different days. They have the same mean and the same median!',
      'İşte iki farklı gün. İkisinin de mean’i aynı, median’ı da aynı!'),
    cue('picture', 6.5,
      'One number always hides something. So look at the picture of all orders too.',
      'Tek bir sayı hep bir şeyleri gizler. Bu yüzden bütün siparişlerin resmine de bak.'),
    cue('recap', 7.5,
      'Mean and median in one line: the mean shares everything out, the median stands in the middle.',
      'Tek cümleyle mean ve median: mean her şeyi eşit paylaştırır, median ortada durur.'),
  ]),
])
