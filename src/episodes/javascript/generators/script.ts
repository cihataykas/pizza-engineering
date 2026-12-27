import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function* orderNumbers() {
  let number = 1
  while (true) yield number++ // pauses here until the next call
}

const numbers = orderNumbers()
numbers.next() // { value: 1, done: false }
numbers.next() // { value: 2, done: false }

// Useful for long lists: a slip is checked only when somebody asks for one.
function* bigOrders(slips) {
  for (const slip of slips) {
    if (slip.pizzas > 10) yield slip
  }
}
for (const slip of bigOrders(slips)) {
  print(slip)
  break // we need only the first one, so the rest is never checked
}`

export const script = buildScript([
  chapter('Everything at once', 'Hepsi birden', [
    cue('open', 8,
      'Every guest gets a number. So in the morning, the cook writes them all: 1, 2, 3, up to 10,000.',
      'Her müşteri bir numara alıyor. Aşçı da sabahtan hepsini yazıyor: 1, 2, 3, ta 10.000’e kadar.'),
    cue('waste', 7,
      'Today, only three guests come. The other 9,997 numbers were for nothing.',
      'Bugün yalnızca üç müşteri geliyor. Geri kalan 9.997 numara boşa gitti.'),
  ]),
  chapter('One when you ask', 'İstedikçe bir tane', [
    cue('ask', 7,
      'Now the other way: the cook writes a number only when somebody asks. Next, please? 1.',
      'Bir de böyle yapalım: aşçı ancak biri isteyince numara yazıyor. Sıradaki lütfen? 1.'),
    cue('pause', 7,
      'Then the cook stops, with the pen in the hand, and remembers: 1 was the last one.',
      'Sonra kalem elinde duruyor ve aklında tutuyor: en son 1 yazdım.'),
    cue('more', 7.5,
      'Next, please? 2. Next? 3. This could go on forever, and there is never a pile of paper.',
      'Sıradaki? 2. Sıradaki? 3. Böyle sonsuza kadar gider ama hiç kâğıt yığılmaz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8.5,
      'Such a cook is a generator function. In the code, you see it by the little star behind the word function.',
      'Böyle bir aşçı, generator function’dır. Kodda function sözcüğünün arkasındaki küçük yıldızdan tanırsın.'),
    cue('yield', 8,
      'At the word yield, it hands you something and pauses. When you call next, it goes on from there.',
      'yield sözcüğünde sana bir şey uzatır ve durur. next dediğinde kaldığı yerden devam eder.'),
    cue('use', 8.5,
      'That helps with a huge file, with a long list that you may not finish, or with numbers that never end.',
      'Bu, koca bir dosyada, belki sonuna gelmeyeceğin uzun bir listede ya da hiç bitmeyen sayılarda işe yarar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('turns', 9.5,
      'A cook could write while you eat. A generator cannot: while it works, you wait, and while you work, it stands still.',
      'Aşçı sen yerken de yazabilirdi. Generator yazamaz: o çalışırken sen beklersin, sen çalışırken o durur.'),
    cue('back', 6.5,
      'And it only goes forward. For a second time from the start, you need a new one.',
      'Üstelik yalnızca ileri gider. Baştan başlamak için yeni bir tane gerekir.'),
    cue('recap', 7,
      'A generator in one line: a function that can pause and gives you one thing at a time.',
      'Tek cümleyle generator: durup bekleyebilen ve her seferinde tek şey veren bir fonksiyon.'),
  ]),
])
