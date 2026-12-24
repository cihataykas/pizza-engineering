import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// How likely is it that at least two are the same?
function chanceOfDouble(guests, days = 365) {
  let allDifferent = 1
  for (let i = 0; i < guests; i++) {
    allDifferent *= (days - i) / days
  }
  return 1 - allDifferent
}

chanceOfDouble(23)          // about 0.507
chanceOfDouble(50)          // about 0.970
chanceOfDouble(119, 10_000) // about 0.505`

export const script = buildScript([
  chapter('One cake, two candles', 'Bir pasta, iki mum', [
    cue('open', 6,
      'There are 23 guests in the shop. Do two of them have the same birthday?',
      'Dükkânda 23 müşteri var. İkisinin doğum günü aynı gün olabilir mi?'),
    cue('guess', 7.5,
      'A year has 365 days, and there are only 23 guests. The waiter says: surely not.',
      'Bir yılda 365 gün var, müşteri ise yalnızca 23. Garson “Olmaz öyle şey” diyor.'),
    cue('truth', 5.5,
      'But it is a little more likely than not. The chance is 50.7%.',
      'Oysa olma ihtimali, olmama ihtimalinden biraz fazla: %50,7.'),
  ]),
  chapter('Count the pairs', 'Çiftleri say', [
    cue('pairs', 7,
      'We must not count guests, but pairs. 3 guests make 3 pairs, 5 guests already 10.',
      'Müşterileri değil, çiftleri saymalıyız. 3 müşteri 3 çift eder, 5 müşteri 10 çift.'),
    cue('all', 6,
      '23 guests make 253 pairs. And every pair can have the same day.',
      '23 müşteri 253 çift eder. Her çiftin günü aynı olabilir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6.5,
      'This is the birthday paradox. Nothing about it is wrong, it only surprises us.',
      'Bunun adı birthday paradox. Yanlış bir şey yok, yalnızca bizi şaşırtıyor.'),
    cue('write', 7.5,
      'You work out how likely it is that all days are different. The rest of 1 is the answer.',
      'Bütün günlerin farklı olma olasılığını hesaplarsın. 1’den geriye kalan cevaptır.'),
    cue('fifty', 5.5,
      'And it goes up quickly. With 50 guests it is already 97%.',
      'Üstelik hızla büyür. 50 müşteriyle %97 olur.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 8,
      'Random order codes with 4 digits: that is 10,000 codes. At 119 orders, a double is likely.',
      'Rastgele 4 rakamlı sipariş kodu: 10.000 kod var. 119. siparişte aynı kodun çıkması artık daha olası.'),
    cue('use2', 8,
      'So apps make random ids very long. Even among a billion of these, a double is almost impossible.',
      'Bu yüzden uygulamalar rastgele id’leri çok uzun yapar. Bir milyarı içinde bile aynısı neredeyse hiç çıkmaz.'),
    cue('use3', 7,
      'In a hash map, two names soon land in the same place. So it must be ready for that.',
      'Bir hash map’te iki ad çok geçmeden aynı yere düşer. Buna hazır olması gerekir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('yours', 7.5,
      'This is about any two guests. That one of the 22 others has your birthday: only about 6%.',
      'Bu, herhangi iki müşteri için geçerli. Öteki 22 kişiden birinin seninle aynı günde doğması yaklaşık %6.'),
    cue('recap', 5.5,
      'Birthday paradox in one line: few guests, but many pairs.',
      'Tek cümleyle birthday paradox: müşteri az, çift çok.'),
  ]),
])
