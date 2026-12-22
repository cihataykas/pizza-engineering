import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// The waiter: hang the ticket and move on
await queue.add({ pizza: 'Napoli' })

// The cook: take the next ticket when free
queue.process(async (order) => {
  await bake(order.pizza)
})`

export const script = buildScript([
  chapter('Fifty at once', 'Bir anda elli kişi', [
    cue('open', 6,
      'The match is over, and fifty hungry people run in.',
      'Maç bitti ve elli aç insan bir anda içeri giriyor.'),
    cue('shout', 6,
      'They all shout their orders at the cook at the same time.',
      'Hepsi siparişini aynı anda aşçıya bağırıyor.'),
    cue('lost', 7,
      'The cook catches a few of them. The rest are simply lost.',
      'Aşçı birkaçını aklında tutabiliyor. Geri kalanı kaybolup gidiyor.'),
  ]),
  chapter('Hang up a ticket', 'Fişi as', [
    cue('ticket', 7,
      'Now every order becomes a ticket on the rail. Writing one takes a second.',
      'Şimdi her sipariş askıya bir fiş oluyor. Yazması bir saniye sürüyor.'),
    cue('pace', 7,
      'The cook takes them one by one, at a steady pace. Nothing gets lost.',
      'Aşçı fişleri sırayla, kendi hızında alıyor. Hiçbiri kaybolmuyor.'),
    cue('workers', 7,
      'In a hurry? Add more cooks. They all take tickets from the same rail.',
      'Acele mi var? Aşçı ekle. Hepsi aynı askıdan fiş alır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is a queue. Work waits in line until someone is free to do it.',
      'Bunun adı queue, yani kuyruk. İş, biri boşalana kadar sırada bekler.'),
    cue('worker', 7,
      'The program that takes the tickets is called a worker.',
      'Fişleri alıp işi yapan programa da worker denir.'),
    cue('code', 9,
      'One part adds the work and moves on. Another part does it when it can.',
      'Bir taraf işi ekleyip yoluna devam eder. Diğer taraf sırası gelince yapar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('twice', 8,
      'A ticket can be handed out twice by mistake. Doing it twice must not cause harm.',
      'Bir fiş yanlışlıkla iki kez verilebilir. İki kez yapmak zarar vermemeli.'),
    cue('endless', 8,
      'And a queue is not magic. If orders always come faster than you bake, it never ends.',
      'Kuyruk sihir değildir. Siparişler hep daha hızlı gelirse sıra hiç bitmez.'),
    cue('recap', 6,
      'Queue in one line: accept the work now, do it in turn.',
      'Tek cümleyle queue: işi şimdi kabul et, sırası gelince yap.'),
  ]),
])
