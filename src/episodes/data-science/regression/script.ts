import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const evenings = [[5, 28], [10, 18], [15, 42], [20, 54], [25, 54], [30, 74]]

// Least squares: the line with the smallest total of squared misses
function bestLine(points) {
  const mx = points.reduce((sum, [x]) => sum + x, 0) / points.length
  const my = points.reduce((sum, [, y]) => sum + y, 0) / points.length
  let up = 0, across = 0
  for (const [x, y] of points) {
    up += (x - mx) * (y - my)
    across += (x - mx) ** 2
  }
  const slope = up / across
  return { slope, start: my - slope * mx }
}

const { slope, start } = bestLine(evenings) // slope 2, start 10
const tomorrow = start + slope * 22 // roughly 54 pizzas`

export const script = buildScript([
  chapter('How much dough?', 'Ne kadar hamur?', [
    cue('open', 6,
      'We have 22 bookings for tomorrow. How many pizzas will we sell?',
      'Yarın için 22 rezervasyon var. Acaba kaç pizza satarız?'),
    cue('dough', 7,
      'Too little dough, and guests stay hungry. Too much, and we throw it away.',
      'Hamur az olursa müşteriler aç kalır. Çok olursa da çöpe gider.'),
    cue('dots', 7.5,
      'So we look back. Each dot is one evening: its bookings, and the pizzas we sold.',
      'Geçmişe bakalım. Her nokta bir akşam: rezervasyon sayısı ve satılan pizzalar.'),
  ]),
  chapter('Draw a line', 'Bir çizgi çekelim', [
    cue('line', 7.5,
      'More bookings, more pizzas. We draw one straight line, as close to all the dots as we can.',
      'Rezervasyon arttıkça pizza da artıyor. Bütün noktalara olabildiğince yakın bir çizgi çekiyoruz.'),
    cue('misses', 7,
      'No line hits every dot. The short red lines show how far it misses each one.',
      'Hiçbir çizgi her noktadan geçmez. Kısa kırmızı çizgiler ne kadar şaştığını gösterir.'),
    cue('best', 9,
      'We multiply each miss by itself, so big misses count more. Then we add them up. The smallest total wins.',
      'Her farkı kendisiyle çarpıyoruz. Böylece büyük farklar daha çok sayılır. Toplamı en küçük olan kazanır.'),
    cue('read', 7,
      'Now we find 22 at the bottom, go up to the line, and read: roughly 54 pizzas.',
      'Şimdi altta 22’yi bulup çizgiye çıkıyoruz. Okuyoruz: aşağı yukarı 54 pizza.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called regression: old days give us a line, and the line gives us a guess.',
      'Bunun adı regression: eski günler bize bir çizgi, çizgi de bir tahmin verir.'),
    cue('computer', 8,
      'A computer does this with millions of dots, and with many clues: bookings, weather, weekday.',
      'Bilgisayar bunu milyonlarca noktayla yapar. Birçok ipucu kullanır: rezervasyon, hava, haftanın günü.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('far', 8,
      'But the line knows nothing far away from the dots. 100 bookings? We only have 40 seats!',
      'Ama çizgi, noktalardan uzakta ne olduğunu bilmez. 100 rezervasyon mu? Bizde 40 sandalye var!'),
    cue('curve', 7.5,
      'And not everything is a straight line. Once the shop is full, sales hardly grow any more.',
      'Her şey düz bir çizgi de değildir. Dükkân dolunca satışlar artık pek artmaz.'),
    cue('recap', 7.5,
      'Regression in one line: draw the line closest to all the dots, and read your guess from it.',
      'Tek cümleyle regression: noktalara en yakın çizgiyi çek, tahminini ondan oku.'),
  ]),
])
