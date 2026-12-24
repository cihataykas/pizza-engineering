import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// y = a * x + b
const linear = (a, b) => (x) => a * x + b

const price = linear(10, 5)
price(0) // 5: the start
price(7) // 75

const fahrenheit = linear(1.8, 32)
fahrenheit(20) // 68

// Time left, if the rest goes as fast as before.
const minutesLeft = (done, all, minutes) => (minutes / done) * (all - done)
minutesLeft(30, 120, 1) // 3`

export const script = buildScript([
  chapter('What will 7 cost?', '7 pizza ne tutar?', [
    cue('open', 6.5,
      'The phone rings. “What do 2 pizzas cost, brought to my door? And 3? And 7?”',
      'Telefon çalıyor. “2 pizza kapıma kadar ne tutar? Ya 3? Ya 7?”'),
    cue('list', 7.5,
      'The waiter looks at the price list, but 7 is not on it. Must we write down every number?',
      'Garson fiyat listesine bakıyor ama 7 listede yok. Her sayıyı tek tek mi yazacağız?'),
  ]),
  chapter('A start and a step', 'Bir başlangıç, bir adım', [
    cue('start', 8,
      'No, two numbers are enough. The ride costs 5, even before the first pizza. That is the start.',
      'Hayır, iki sayı yeter. Yol 5 tutar, daha ilk pizza bile yokken. Başlangıç bu.'),
    cue('step', 6,
      'Then each pizza adds 10. Always the same step: 15, 25, 35.',
      'Sonra her pizza 10 ekler. Adım hep aynı: 15, 25, 35.'),
    cue('line', 7,
      'So all the prices stand on one straight line. We follow it to 7 pizzas, and read 75.',
      'Bütün fiyatlar tek bir düz çizgide duruyor. Çizgiyi 7 pizzaya kadar izleyip 75’i okuyoruz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called a linear function. Each step is the same, so the line is straight.',
      'Buna linear function denir. Her adım aynıdır, bu yüzden çizgi düzdür.'),
    cue('write', 7.5,
      'It is written like this: y = ax + b. b is the start, a is the step, x is how many pizzas.',
      'Şöyle yazılır: y = ax + b. b başlangıç, a adım, x ise pizza sayısıdır.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 8.5,
      'A server bill is often like this: 20 a month, plus 1 for every 100 users. 3,000 users cost 50.',
      'Server faturası çoğu zaman böyledir: ayda 20, her 100 kullanıcıya 1 daha. 3.000 kullanıcı 50 tutar.'),
    cue('use2', 7.5,
      'A progress bar guesses with it: 30 of 120 photos took 1 minute, so 3 minutes are left.',
      'İlerleme çubuğu bununla tahmin eder: 120 fotoğrafın 30’u 1 dakika sürdü, demek ki 3 dakika kaldı.'),
    cue('use3', 7.5,
      'And a weather app turns Celsius into Fahrenheit: start at 32, and add 1.8 for each degree.',
      'Hava durumu uygulaması Celsius’u Fahrenheit’a çevirir: 32’den başla, her derece için 1,8 ekle.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('bend', 8,
      'But from the sixth pizza on, each costs only 6. The line bends, and our old guess is too high.',
      'Ama altıncı pizzadan itibaren her biri yalnızca 6. Çizgi kırılıyor ve eski tahminimiz fazla kalıyor.'),
    cue('recap', 6.5,
      'Linear function in one line: a start, and then the same step again and again.',
      'Tek cümleyle linear function: bir başlangıç, sonra hep aynı adım.'),
  ]),
])
