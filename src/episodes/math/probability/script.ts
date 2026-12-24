import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const broken = 0.01 // one day in a hundred

const bothBroken = broken * broken  // 0.0001: one day in 10,000
const oneWorks = 1 - bothBroken     // 0.9999

// A page that needs ten services, each up 99% of the time.
const pageUp = 0.99 ** 10           // about 0.904

// Only true if one has nothing to do with the other!`

export const script = buildScript([
  chapter('The oven is broken', 'Fırın bozuldu', [
    cue('open', 6,
      'Our oven breaks on about 1 day in 100. On that day there is no pizza.',
      'Fırınımız aşağı yukarı 100 günde 1 gün bozuluyor. O gün pizza yok.'),
    cue('second', 6,
      'Is a second oven worth the money? It can break on the same day too.',
      'İkinci bir fırın parasına değer mi? O da aynı gün bozulabilir.'),
  ]),
  chapter('Draw every case', 'Bütün durumları çiz', [
    cue('field', 7.5,
      'Across are 100 days of oven one, down 100 days of oven two. That makes 10,000 squares.',
      'Yana doğru birinci fırının 100 günü, aşağı doğru ikincinin 100 günü. 10.000 kare eder.'),
    cue('cross', 6.5,
      'One column and one row are red. Both ovens are broken only where they cross.',
      'Bir sütun ve bir satır kırmızı. İki fırın da yalnızca kesiştikleri yerde bozuk.'),
    cue('years', 6.5,
      'That is 1 square in 10,000. A day without pizza comes about once in 27 years.',
      'Bu 10.000 karede 1 demek. Pizzasız gün aşağı yukarı 27 yılda bir gelir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is probability: a number from 0 to 1. Zero means never, one means always.',
      'Bunun adı probability, yani olasılık: 0 ile 1 arasında bir sayı. Sıfır hiç, bir her zaman demek.'),
    cue('write', 7.5,
      'It is written with a P. For both at the same time, you multiply: 0.01 times 0.01.',
      'P harfiyle yazılır. İkisi birden olsun diye çarparsın: 0,01 kere 0,01.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'A cloud keeps your photo on several disks. That all of them break at once is very unlikely.',
      'Bulut, fotoğrafını birkaç diskte birden tutar. Hepsinin aynı anda bozulması çok zordur.'),
    cue('use2', 8.5,
      'A page needs 10 services, and each one is up 99% of the time. The page is up only about 90%.',
      'Bir sayfaya 10 servis lazım, her biri zamanın %99’unda ayakta. Sayfa yalnızca yaklaşık %90 ayakta.'),
    cue('use3', 7.5,
      'Do people like the new button? 6 out of 10 can easily be luck. 600 out of 1,000 hardly ever.',
      'Yeni düğme daha mı çok beğenildi? 10’da 6 kolayca şans olabilir. 1.000’de 600 neredeyse hiç.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('power', 8,
      'You may only multiply if one has nothing to do with the other. One power cut stops both ovens.',
      'Ancak birinin ötekiyle ilgisi yoksa çarpabilirsin. Tek bir elektrik kesintisi iki fırını da durdurur.'),
    cue('recap', 6.5,
      'Probability in one line: out of all cases, how many are the ones you mean?',
      'Tek cümleyle probability: Bütün durumların kaçı senin sorduğun durum?'),
  ]),
])
