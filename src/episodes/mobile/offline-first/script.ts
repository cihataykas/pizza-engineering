import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `async function takeOrder(order) {
  await notebook.save({ ...order, sent: false })
  sync()
}

async function sync() {
  for (const order of await notebook.unsent()) {
    await kitchen.send(order)
    await notebook.markSent(order.id)
  }
}`

export const script = buildScript([
  chapter('No radio', 'Telsiz kesik', [
    cue('open', 6,
      'The truck sends every order to the main kitchen by radio.',
      'Kamyon her siparişi telsizle ana mutfağa bildiriyor.'),
    cue('cut', 6,
      'Then a storm cuts the radio. The cook waits, and so does the guest.',
      'Derken fırtına telsizi kesiyor. Aşçı bekliyor, müşteri de bekliyor.'),
    cue('leaves', 5,
      'No radio, no order. The hungry guest walks away.',
      'Telsiz yoksa sipariş de yok. Aç müşteri çekip gidiyor.'),
  ]),
  chapter('Write it here first', 'Önce buraya yaz', [
    cue('book', 7,
      'Let us keep a book in the truck. Every order goes into the book first.',
      'Kamyonda bir defter tutalım. Her sipariş önce deftere yazılsın.'),
    cue('work', 7,
      'The radio is still cut, but the truck keeps working. Three orders wait in the book.',
      'Telsiz hâlâ kesik ama kamyon çalışıyor. Üç sipariş defterde bekliyor.'),
    cue('sync', 6,
      'When the radio comes back, the book sends them one by one.',
      'Telsiz geri gelince defterdeki siparişler tek tek gidiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is called offline first. The app works with its own copy, even without internet.',
      'Buna offline first denir. Uygulama internet olmasa da kendi kopyasıyla çalışır.'),
    cue('word', 7,
      'Sending the changes later is called sync. The screen never has to wait for it.',
      'Değişiklikleri sonradan göndermeye sync denir. Ekran bunu beklemek zorunda kalmaz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('conflict', 7,
      'One book is easy. But two trucks can change the same order while both are offline.',
      'Tek defter kolay. Ama iki kamyon da çevrimdışıyken aynı siparişi değiştirebilir.'),
    cue('rule', 7,
      'Then you need a rule. For example, the latest change wins, or a person decides.',
      'O zaman bir kural gerekir. Örneğin son değişiklik kazanır ya da bir insan karar verir.'),
    cue('recap', 7,
      'Offline first in one line: write it down here, and send it when you can.',
      'Tek cümleyle offline first: önce buraya yaz, bağlantı olunca gönder.'),
  ]),
])
