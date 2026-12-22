import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `func fillTray() async throws -> Tray {
  async let lemonade = squeezeLemons()
  async let salad = makeSalad()
  async let pizza = bakePizza()

  // Waits for all three, without blocking the thread.
  return try await Tray(lemonade, salad, pizza)
}`

export const script = buildScript([
  chapter('One after another', 'Birer birer', [
    cue('open', 6.5,
      'Table 5 wants a lemonade, a salad and a pizza, all together on one tray.',
      '5 numaralı masa limonata, salata ve pizza istiyor. Hepsi tek tepside, birlikte.'),
    cue('line', 7,
      'The waiter starts the lemonade and waits. Then the salad, and waits. Then the pizza.',
      'Garson limonatayı başlatıp bekliyor. Sonra salatayı başlatıp bekliyor. En son pizzayı.'),
    cue('sum', 5,
      '2 minutes, and 3, and 6. The table waits for 11 minutes.',
      '2 dakika, 3 dakika, 6 dakika. Masa 11 dakika bekliyor.'),
  ]),
  chapter('All three at once', 'Üçü birden', [
    cue('start', 6,
      'None of them needs the others. So the waiter starts all three at once.',
      'Hiçbirinin ötekine ihtiyacı yok. O zaman garson üçünü birden başlatıyor.'),
    cue('free', 6,
      'And the waiter does not stand still. There is time for another guest.',
      'Garson da boş durmuyor. Başka bir müşteriye bakacak zamanı var.'),
    cue('all', 6.5,
      'The tray goes out when all three are on it. That takes 6 minutes, not 11.',
      'Tepsi, üçü de üstündeyken gidiyor. Bu 11 değil, 6 dakika sürüyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In Swift, await marks a place to wait. Meanwhile the thread, our waiter, can do other work.',
      'Swift’te await bir bekleme yeridir. O sırada thread, yani bizim garson, başka iş yapabilir.'),
    cue('child', 7,
      'async let starts one child task. For a whole list of jobs, there is the task group.',
      'async let tek bir child task başlatır. Uzun bir iş listesi içinse task group vardır.'),
    cue('parent', 6.5,
      'The parent ends only after all its children. No job is left behind alone.',
      'Parent, bütün child task’lar bitmeden bitmez. Geride tek başına kalan iş olmaz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('cancel', 8.5,
      'A cook stops when you shout. In Swift a cancel goes down to every child, but each must check for it.',
      'Aşçı seslenince durur. Swift’te iptal her child task’a iner, ama her biri buna kendisi bakmalıdır.'),
    cue('recap', 7.5,
      'async/await in one line: start together, wait without standing still, finish together.',
      'Tek cümleyle async/await: birlikte başla, beklerken boş durma, birlikte bitir.'),
  ]),
])
