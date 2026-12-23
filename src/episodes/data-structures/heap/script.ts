import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function add(heap, minutes) {
  heap.push(minutes) // at the bottom
  let i = heap.length - 1

  while (i > 0) {
    const above = Math.floor((i - 1) / 2)
    if (heap[above] <= heap[i]) break

    const slip = heap[i]
    heap[i] = heap[above]
    heap[above] = slip
    i = above
  }
}`

export const script = buildScript([
  chapter('Which order is next?', 'Sırada hangisi var?', [
    cue('open', 8,
      'Each slip says in how many minutes the pizza must be ready. The smallest number is most urgent.',
      'Her fişte pizzanın kaç dakikaya hazır olacağı yazıyor. En küçük sayı en acil olan.'),
    cue('look', 6,
      'The oven is free. Which one is next? The cook looks at every slip.',
      'Fırın boş. Sırada hangisi var? Aşçı bütün fişlere bakıyor.'),
    cue('again', 5.5,
      'A new slip comes in, and the cook looks at all of them again.',
      'Yeni bir fiş geliyor ve aşçı hepsine yeniden bakıyor.'),
  ]),
  chapter('The most urgent on top', 'En acil olan en üstte', [
    cue('rule', 7,
      'So we hang them like a pyramid. No slip hangs above a more urgent one.',
      'O zaman fişleri piramit gibi asalım. Hiçbir fiş, kendinden daha acil birinin üstünde durmasın.'),
    cue('add', 7.5,
      'Slip 10 comes in at the bottom. It is more urgent than 25, so they swap. Under 5 it stops.',
      'Fiş 10 en alttan giriyor. 25’ten daha acil, yer değiştiriyorlar. 5’in altında duruyor.'),
    cue('take', 6.5,
      'The oven takes the top one: 5. The last slip, 25, jumps into the empty place.',
      'Fırın en üsttekini alıyor: 5. Boşalan yere en sondaki fiş, 25 geçiyor.'),
    cue('sink', 7.5,
      'But 25 can wait. It swaps with the more urgent one below it, again and again, until it fits.',
      'Ama 25 bekleyebilir. Altındakilerin daha acil olanıyla yer değiştire değiştire yerini buluyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      '“The most urgent one comes out first.” This promise is called a priority queue.',
      '“Önce en acil olan çıkar.” Bu söze priority queue denir.'),
    cue('heap', 7,
      'The pyramid is a heap. It is one way to keep that promise, and a very common one.',
      'Piramidin adı ise heap. Bu sözü tutmanın bir yoludur, hem de çok yaygın bir yolu.'),
    cue('steps', 7.5,
      'A slip moves along one single path. Even with a million slips, that is fewer than 20 swaps.',
      'Fiş tek bir yol boyunca ilerler. Bir milyon fişte bile 20’den az yer değiştirme eder.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('rest', 8,
      'Only the top is sure. The rest is not sorted. If two are equally urgent, either may be first.',
      'Yalnızca en üstteki kesin. Gerisi sıralı değil. İkisi aynı derecede acilse önce hangisi çıkar, belli olmaz.'),
    cue('recap', 8,
      'Heap in one line: the most urgent one is always on top, and the rest is only roughly in order.',
      'Tek cümleyle heap: en acil olan hep en üstte, gerisi yalnızca kabaca sıralı.'),
  ]),
])
