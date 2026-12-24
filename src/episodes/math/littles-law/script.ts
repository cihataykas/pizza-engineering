import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// How many are inside = how many come in * how long each one stays
const inside = (comeIn, stay) => comeIn * stay

inside(2, 10)   // 20 pizzas: 2 a minute, 10 minutes each
inside(50, 0.2) // 10 requests: 50 a second, 0.2 seconds each

// Turned round: how long does each guest stay?
const stay = (inside, comeIn) => inside / comeIn

stay(30, 1)     // 30 minutes`

export const script = buildScript([
  chapter('How big must the oven be?', 'Fırın ne kadar büyük olmalı?', [
    cue('open', 7,
      'Every minute, 2 pizzas ride into the oven. Each one stays inside for 10 minutes.',
      'Her dakika 2 pizza fırına giriyor. Her biri içeride 10 dakika kalıyor.'),
    cue('ask', 6,
      'We want to buy our own. How many pizzas must fit in at the same time?',
      'Kendimize bir tane alacağız. Aynı anda içine kaç pizza sığmalı?'),
  ]),
  chapter('Watch and count', 'İzle ve say', [
    cue('fill', 6,
      'After 1 minute there are 2 inside. After 5 minutes there are 10.',
      '1 dakika sonra içeride 2 pizza var. 5 dakika sonra 10.'),
    cue('steady', 7,
      'After 10 minutes the first ones come out. From now on, there are always 20 inside.',
      '10 dakika sonra ilkleri çıkıyor. Bundan sonra içeride hep 20 pizza var.'),
    cue('times', 5,
      'And 20 is simply 2 a minute, times 10 minutes.',
      '20 dediğin de dakikada 2, çarpı 10 dakika.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is Little’s law. John Little proved it in 1961. It works for ovens, shops and servers.',
      'Bunun adı Little’s law. John Little 1961’de kanıtladı. Fırında, dükkânda, sunucuda hep geçerli.'),
    cue('write', 8,
      'It is written like this. L is how many are inside, lambda how many come, W how long they stay.',
      'Şöyle yazılır: L içeride kaç tane olduğu, lambda kaç tane geldiği, W ne kadar kaldığı.'),
    cue('turn', 8,
      'You can turn it round. 30 guests inside, 1 comes each minute: so each stays about 30 minutes.',
      'Tersine de çevirebilirsin. İçeride 30 müşteri var, dakikada 1 geliyor: Her biri yaklaşık 30 dakika kalıyor.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'A server gets 50 requests a second, and each takes 0.2 seconds. That is 10 at the same time.',
      'Bir sunucuya saniyede 50 istek geliyor, her biri 0,2 saniye sürüyor. Aynı anda 10 istek demek.'),
    cue('use2', 7.5,
      'So it needs about 10 lines to the database, and better a few more. With 5, requests pile up.',
      'Yani veritabanına yaklaşık 10 bağlantı lazım, biraz fazlası daha iyi. 5 bağlantıyla istekler birikir.'),
    cue('use3', 6.5,
      'And a queue that only gets longer tells you: more comes in than goes out.',
      'Hiç durmadan uzayan bir kuyruk da şunu söyler: Giren, çıkandan fazla.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('rush', 8,
      'The law is about the average over a long time. It does not show the rush at 7 in the evening.',
      'Bu yasa uzun bir sürenin ortalamasını anlatır. Akşam 7’deki kalabalığı göstermez.'),
    cue('recap', 6,
      'Little’s law in one line: how many come, times how long each one stays.',
      'Tek cümleyle Little’s law: kaç tane geliyor, çarpı her biri ne kadar kalıyor.'),
  ]),
])
