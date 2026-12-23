import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function pairWithSum(prices, target) {
  let left = 0
  let right = prices.length - 1

  while (left < right) {
    const sum = prices[left] + prices[right]
    if (sum === target) return [prices[left], prices[right]]
    if (sum < target) left++
    else right--
  }
  return null // no such pair
}`

export const script = buildScript([
  chapter('Exactly 20', 'Tam 20', [
    cue('open', 7,
      'A guest has a gift card for 20, and wants to spend it all on exactly two things.',
      'Müşterinin 20’lik bir hediye kartı var. Hepsini tam iki şeye harcamak istiyor.'),
    cue('many', 7,
      'Eight things stand in the glass case. That makes 28 pairs. Must we try them all?',
      'Camın arkasında sekiz şey var. Bundan 28 çift çıkar. Hepsini denememiz mi gerek?'),
    cue('sorted', 7.5,
      'Luckily they stand in order: the cheapest on the left, the most expensive on the right.',
      'Neyse ki sıralı duruyorlar: en ucuz solda, en pahalı sağda.'),
  ]),
  chapter('A finger at each end', 'İki uçta iki parmak', [
    cue('ends', 7.5,
      'One finger points at the left end, one at the right end. 1 and 18 make 19. Too little!',
      'Bir parmak sol ucu, biri sağ ucu gösteriyor. 1 ile 18, 19 eder. Az geldi!'),
    cue('drop', 7.5,
      '18 is the largest, and even with it 1 is too small. So 1 is out, and the left finger moves.',
      '18 en büyüğü, onunla bile 1 az kalıyor. Öyleyse 1 çıkar, sol parmak ilerler.'),
    cue('found', 7,
      'Too much? Then the right finger moves in. A few steps later: 7 and 13, exactly 20!',
      'Fazla mı geldi? O zaman sağ parmak içeri gelir. Birkaç adım sonra: 7 ve 13, tam 20!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called two pointers. A pointer is a number that says which place we look at.',
      'Bunun adı two pointers. Pointer, hangi yere baktığımızı söyleyen bir sayıdır.'),
    cue('work', 8,
      'Every step rules one thing out. So 8 things need 7 looks at most, and 1,000 need 999.',
      'Her adım bir şeyi eler. 8 şey için en fazla 7 bakış yeter, 1.000 şey için 999.'),
    cue('word', 6.5,
      'It can also check whether a word reads the same from both ends, like “level”.',
      'Bir kelimenin iki uçtan aynı okunup okunmadığına da bakabilir. Mesela “kayak”.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('order', 7.5,
      'It only works because the prices are in order. In a mixed row, a step can lose the answer.',
      'Bu yalnızca fiyatlar sıralıysa işe yarar. Karışık bir sırada bir adım cevabı kaçırabilir.'),
    cue('recap', 6.5,
      'Two pointers in one line: start at both ends, and rule one out with each step.',
      'Tek cümleyle two pointers: iki uçtan başla, her adımda birini ele.'),
  ]),
])
