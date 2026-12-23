import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function quicksort(bottles) {
  if (bottles.length < 2) return bottles
  const [pivot, ...rest] = bottles

  const smaller = rest.filter((bottle) => bottle < pivot)
  const larger = rest.filter((bottle) => bottle >= pivot)

  return [...quicksort(smaller), pivot, ...quicksort(larger)]
}`

export const script = buildScript([
  chapter('Seven bottles', 'Yedi şişe', [
    cue('open', 7.5,
      'Seven bottles of oil have arrived. At the bottom they should stand from small to large.',
      'Yedi şişe yağ geldi. En alt rafta küçükten büyüğe durmaları gerekiyor.'),
    cue('slow', 7,
      'The waiter could compare every bottle with every other one. That makes 21 looks.',
      'Garson her şişeyi diğerlerinin hepsiyle karşılaştırabilir. Bu tam 21 bakış eder.'),
    cue('ask', 5.5,
      'Is there one question that brings some order to all of them?',
      'Hepsine birden biraz düzen getiren tek bir soru var mı?'),
  ]),
  chapter('Smaller or larger?', 'Küçük mü, büyük mü?', [
    cue('pick', 7.5,
      'Pick one bottle: number 4. The smaller ones go to its left, the larger ones to its right.',
      'Bir şişe seç: 4 numara. Küçükler onun soluna, büyükler sağına geçsin.'),
    cue('place', 7.5,
      'Now 4 is in its final place. Three are smaller, three are larger. It never moves again.',
      '4 artık kendi yerinde. Üçü daha küçük, üçü daha büyük. Bir daha hiç kımıldamayacak.'),
    cue('again', 7,
      'Then the same on the left side, with 2. And the same on the right side, with 6. Done!',
      'Sonra sol tarafta aynısı, bu kez 2 ile. Sağ tarafta da 6 ile. Bitti!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6,
      'This is called quicksort. The bottle that we pick is called the pivot.',
      'Bunun adı quicksort. Seçtiğimiz şişeye de pivot denir.'),
    cue('fast', 8,
      'A good pivot cuts the row about in half. We needed 10 looks, not 21. Usually it is this fast.',
      'İyi bir pivot sırayı aşağı yukarı ikiye böler. 21 değil, 10 bakış yetti. Çoğu zaman böyle hızlıdır.'),
    cue('bad', 7.5,
      'But if the pivot is always the smallest, each round places only one bottle. That is slow.',
      'Ama pivot hep en küçükse her turda tek şişe yerine geçer. Bu da yavaştır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('random', 7.5,
      'You can see which bottle is medium. A program cannot, so it often picks one at random.',
      'Sen orta boy şişeyi hemen görürsün. Program göremez, bu yüzden çoğu zaman rastgele seçer.'),
    cue('recap', 6.5,
      'Quicksort in one line: smaller left, larger right, and again on each side.',
      'Tek cümleyle quicksort: küçükler sola, büyükler sağa, sonra iki tarafta yine.'),
  ]),
])
