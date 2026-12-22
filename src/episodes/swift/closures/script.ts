import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `var table = 4
let card = { print("Take it to table \\(table)") }  // nothing happens yet

func bake(whenReady job: () -> Void) {
  print("Ten minutes in the oven")
  job()
}

table = 7
bake(whenReady: card)  // Take it to table 7`

export const script = buildScript([
  chapter('Not now, but later', 'Şimdi değil, sonra', [
    cue('open', 7,
      'In the pizza garden, table 4 has ordered. The pizza needs ten minutes in the oven.',
      'Pizza bahçesinde 4 numaralı masa sipariş verdi. Pizza fırında on dakika kalacak.'),
    cue('stand', 5.5,
      'If the waiter stands at the oven, the other table has to wait.',
      'Garson fırının başında beklerse öteki masa ortada kalır.'),
    cue('forget', 7,
      'If the waiter walks away, the helper at the oven does not know whose pizza it is.',
      'Garson giderse fırının başındaki çırak pizzanın kimin olduğunu bilemez.'),
  ]),
  chapter('A card with a job', 'Üstünde iş yazan kart', [
    cue('card', 6.5,
      'So the waiter writes a card, “Take it to table 4”, and gives it to the helper.',
      'Garson bir kart yazıp çırağa veriyor: “4 numaralı masaya götür.”'),
    cue('pocket', 6.5,
      'The helper puts it in a pocket. Nothing happens yet, and the waiter is free.',
      'Çırak kartı cebine koyuyor. Henüz bir şey olmuyor, garson da serbest.'),
    cue('run', 6.5,
      'The pizza is ready. Now the helper takes out the card and does what it says.',
      'Pizza hazır. Çırak şimdi kartı çıkarıyor ve yazanı yapıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'In Swift this card is called a closure: a piece of work that you can hand over, like any value.',
      'Swift’te bu kartın adı closure: herhangi bir değer gibi elden ele verebildiğin bir iş.'),
    cue('capture', 8,
      'It holds on to things from the place where it was written, like the table. That is a capture.',
      'Yazıldığı yerdeki şeyleri yanında tutar, mesela masayı. Buna capture denir.'),
    cue('use', 6.5,
      'You meet closures everywhere: what a button does, or how a list is sorted.',
      'Closure her yerde karşına çıkar: düğmeye basınca ne olacağı, listenin nasıl sıralanacağı.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('live', 7.5,
      'Ink does not change. But if the table number changes later, the closure sees the new one.',
      'Mürekkep değişmez. Ama masa numarası sonradan değişirse closure yenisini görür.'),
    cue('recap', 6,
      'Closures in one line: a job for later that carries what it needs.',
      'Tek cümleyle closure: sonraya bırakılan ve gerekeni yanında taşıyan bir iş.'),
  ]),
])
