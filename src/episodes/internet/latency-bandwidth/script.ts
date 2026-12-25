import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// latency in milliseconds, bandwidth in megabits per second
const wait = (megabytes, latency, bandwidth) =>
  latency + (megabytes * 8 * 1000) / bandwidth

wait(0.001, 200, 1000) //   200 ms: a tiny message, only latency counts
wait(0.001, 20, 100)   //    20 ms
wait(1000, 200, 1000)  //  8200 ms: a film, only bandwidth counts
wait(1000, 20, 100)    // 80020 ms`

export const script = buildScript([
  chapter('One pizza or 500', 'Bir pizza mı, 500 mü', [
    cue('open', 6.5,
      'Ada wants one pizza. And across town, a festival wants 500. Who should drive?',
      'Ada bir pizza istiyor. Şehrin öbür ucundaki festival ise 500 tane. Kim gitsin?'),
    cue('scooter', 5,
      'The scooter needs 10 minutes, but only 5 pizzas fit on it.',
      'Scooter 10 dakikada varıyor ama yalnızca 5 pizza alıyor.'),
    cue('truck', 5.5,
      'The truck needs 30 minutes, but it takes all 500 at once.',
      'Kamyon 30 dakikada varıyor ama 500 pizzanın hepsini birden alıyor.'),
  ]),
  chapter('Who wins?', 'Kim kazanır?', [
    cue('one', 7,
      'For one pizza, the scooter wins. With the truck, Ada would wait three times as long.',
      'Tek pizzada scooter kazanır. Kamyonla gelse Ada üç kat uzun beklerdi.'),
    cue('many', 7.5,
      'For 500 pizzas, the scooter must go 100 times. That takes 33 hours. Now the truck wins.',
      '500 pizza için scooter 100 kez gitmeli. Bu 33 saat sürer. Şimdi kamyon kazanır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'How long the way takes is called latency. How much gets through per second is bandwidth.',
      'Yolun ne kadar sürdüğüne latency denir. Saniyede ne kadar geçtiğine ise bandwidth.'),
    cue('use', 6,
      'A game needs low latency. A big download needs high bandwidth.',
      'Oyun için düşük latency gerekir. Büyük bir indirme için yüksek bandwidth.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('buy', 7.5,
      'You can buy more bandwidth, like more lanes on a road. But nobody sells faster light.',
      'Daha çok bandwidth satın alabilirsin, yola şerit eklemek gibi. Ama kimse daha hızlı ışık satmaz.'),
    cue('near', 6.5,
      'For low latency, the way must get shorter. So the data moves closer to you.',
      'Düşük latency için yol kısalmalı. Bu yüzden veri sana yaklaştırılır.'),
    cue('trips', 7,
      'And 20 small questions, one after the other, wait 20 times. Even on the fastest line.',
      'Art arda 20 küçük soru, 20 kez beklemek demektir. En hızlı hatta bile.'),
    cue('recap', 6,
      'In one line: latency is how long it takes, bandwidth is how much fits.',
      'Tek cümleyle: latency ne kadar sürdüğü, bandwidth ne kadar sığdığıdır.'),
  ]),
])
