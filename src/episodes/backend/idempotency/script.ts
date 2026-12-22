import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const key = request.header('Idempotency-Key')

const before = await answers.find(key)
if (before) return before

const order = await makePizza(request.body)
await answers.save(key, order)
return order`

export const script = buildScript([
  chapter('No answer', 'Cevap gelmiyor', [
    cue('open', 7,
      'Ada sends an order to the kitchen on a rope. The cook makes a pizza.',
      'Ada siparişini iple mutfağa yolluyor. Aşçı pizzayı yapıyor.'),
    cue('lost', 6,
      'But the answer falls off on the way. Ada hears nothing.',
      'Ama cevap yolda düşüyor. Ada’ya hiçbir haber ulaşmıyor.'),
    cue('again', 7,
      'So Ada sends the same order again. The cook makes a second pizza.',
      'Ada aynı siparişi yeniden yolluyor. Aşçı ikinci bir pizza yapıyor.'),
    cue('two', 6,
      'Ada wanted one pizza. Now there are two, and two bills.',
      'Ada tek pizza istemişti. Şimdi iki pizza, iki de hesap var.'),
  ]),
  chapter('A number on the slip', 'Fişin üstünde bir numara', [
    cue('number', 7,
      'Let us put a number on the slip. The same order keeps the same number.',
      'Fişe bir numara yazalım. Aynı sipariş hep aynı numarayı taşısın.'),
    cue('same', 7,
      'Number 7 comes a second time. The cook looks in the book: already done.',
      '7 numara ikinci kez geliyor. Aşçı deftere bakıyor: Bu zaten yapılmış.'),
    cue('reply', 6,
      'So the cook just sends the same answer again. One pizza, one bill.',
      'Aşçı yalnızca aynı cevabı tekrar yolluyor. Tek pizza, tek hesap.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is called idempotency: doing it twice has the same result as doing it once.',
      'Bunun adı idempotency: iki kez yapmak, bir kez yapmakla aynı sonucu verir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('natural', 8,
      'Some requests are safe without a number. Set the price to 90 twice, and it is still 90.',
      'Bazı istekler numarasız da güvenlidir. Fiyatı iki kez 90 yap, yine 90 olur.'),
    cue('hard', 8,
      'And two copies can arrive at the same moment. The database must accept only one.',
      'İki kopya aynı anda da gelebilir. Database yalnızca birini kabul etmelidir.'),
    cue('recap', 6,
      'Idempotency in one line: no answer? Ask again, it is safe.',
      'Tek cümleyle idempotency: cevap gelmediyse rahatça yeniden iste.'),
  ]),
])
