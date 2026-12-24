import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// The square root of 2, step by step.
function squareRoot(number, closeEnough = 0.000001) {
  let guess = number / 2

  while (Math.abs(guess * guess - number) > closeEnough) {
    guess = (guess + number / guess) / 2
  }
  return guess
}

squareRoot(2) // about 1.414214`

export const script = buildScript([
  chapter('Always half', 'Hep yarısı', [
    cue('open', 7,
      'One pizza is left. The house rule: take half of what is there, never all of it.',
      'Son bir pizza kaldı. Dükkânın kuralı: Kalanın yarısını al, hiçbir zaman hepsini alma.'),
    cue('again', 6,
      'The first guest eats a half, the second a quarter, the third an eighth.',
      'İlk müşteri yarısını yiyor, ikincisi çeyreğini, üçüncüsü sekizde birini.'),
    cue('ask', 5,
      'Something is always left. So where does this end?',
      'Geriye hep bir şey kalıyor. Peki bu iş nereye varır?'),
  ]),
  chapter('Add up what is gone', 'Yenenleri toplayalım', [
    cue('sum', 7,
      'Let us add up what has been eaten: a half, then three quarters, then seven eighths.',
      'Yenenleri toplayalım: önce yarım, sonra dörtte üç, sonra sekizde yedi.'),
    cue('close', 8,
      'After 10 guests, only 1 part in 1,024 is missing. We get as close to a whole pizza as we like.',
      '10 müşteriden sonra yalnızca 1.024’te 1’i eksik. Bütün pizzaya istediğimiz kadar yaklaşırız.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'The number it is heading for is called the limit. Here, the limit is one whole pizza.',
      'Gittikçe yaklaştığı sayıya limit denir. Burada limit, bir bütün pizzadır.'),
    cue('write', 7.5,
      'It is written like this: when the number of guests, n, grows without end, the sum goes to 1.',
      'Şöyle yazılır: Müşteri sayısı, yani n, durmadan büyürse toplam 1’e gider.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'Big O asks what happens to the work when n gets huge. Then the small extra stops mattering.',
      'Big O, n çok büyüyünce işin ne olduğunu sorar. O zaman küçük ek işin önemi kalmaz.'),
    cue('use2', 7,
      'A program finds the square root of 2 step by step, and stops when it is close enough.',
      'Bir program 2’nin karekökünü adım adım bulur, yeterince yaklaşınca durur.'),
    cue('use3', 7.5,
      'A map app wants your speed at this moment: the way you ride, in a shorter and shorter time.',
      'Harita uygulaması şu andaki hızını arar: gittikçe kısalan bir sürede aldığın yolu.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('past', 8.5,
      'Not every sum that slows down has a limit. One plus a half plus a third, and so on, passes any number.',
      'Yavaşlayan bazı toplamların limiti yoktur. Bir, artı yarım, artı üçte bir diye gidersen her sayıyı geçersin.'),
    cue('recap', 7,
      'Limit in one line: the number you get closer and closer to, even if you never arrive.',
      'Tek cümleyle limit: hiç varmasan da gittikçe yaklaştığın sayı.'),
  ]),
])
