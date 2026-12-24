import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const between = (a, b, part) => ({
  x: a.x + (b.x - a.x) * part,
  y: a.y + (b.y - a.y) * part,
})

// De Casteljau: draw lines between lines until one point is left
function pointOnCurve(points, part) {
  if (points.length === 1) return points[0]
  const next = points.slice(1).map((p, i) => between(points[i], p, part))
  return pointOnCurve(next, part)
}`

export const script = buildScript([
  chapter('A sharp corner', 'Keskin köşe', [
    cue('open', 7.5,
      'The courier rides straight, then turns sharply. In the box, the pizza slides to one side.',
      'Kurye düz gidiyor, sonra birden dönüyor. Kutudaki pizza bir kenara kayıyor.'),
    cue('soft', 7.5,
      'A soft bend would be better. But how do we describe a bend, so that a robot can ride it too?',
      'Yumuşak bir viraj daha iyi olur. Ama bir virajı nasıl anlatırız ki robot da aynısını sürsün?'),
  ]),
  chapter('The middle of the middles', 'Ortaların ortası', [
    cue('points', 7,
      'We put down four points: a start, an end, and two that pull the way to their side.',
      'Dört nokta koyalım: bir başlangıç, bir son ve yolu kendine çeken iki nokta.'),
    cue('middles', 7.5,
      'We take the middle of each line, then the middles of those, until only one point is left.',
      'Her çizginin ortasını alalım. Sonra onların ortasını, tek bir nokta kalana kadar.'),
    cue('slide', 7.5,
      'Now not only at the middle, but at every part of the way. The last point draws the bend.',
      'Şimdi yalnızca ortada değil, yolun her yerinde. Son nokta virajı çiziyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is a Bézier curve. Pierre Bézier used such curves to design cars at Renault.',
      'Bu bir Bézier curve, yani Bézier eğrisi. Pierre Bézier, Renault’da arabaları böyle eğrilerle tasarladı.'),
    cue('pull', 7,
      'Four points are all that must be saved. Pull one of them, and the whole bend follows.',
      'Saklaman gereken yalnızca dört nokta. Birini çekersen bütün viraj onu izler.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7,
      'The letters on your screen are made of such curves. So they stay sharp at any size.',
      'Ekranındaki harfler böyle eğrilerden yapılır. Bu yüzden her boyda keskin kalırlar.'),
    cue('use2', 7.5,
      'Many icons too: a few points instead of a field of pixels. A larger one is not blurry.',
      'Birçok ikon da öyle: bir tarla dolusu piksel yerine birkaç nokta. Büyüyünce bozulmaz.'),
    cue('use3', 7.5,
      'And movement: with a curve for time, a window starts slowly, gets fast and stops softly.',
      'Hareket de: zaman için bir eğriyle pencere yavaş başlar, hızlanır ve yumuşakça durur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('circle', 8,
      'The bend misses the points that pull. And it never makes a perfect circle, only a very close one.',
      'Viraj, çeken noktalardan geçmez. Kusursuz bir çember de olamaz, yalnızca çok yakın bir tane.'),
    cue('recap', 7,
      'Bézier curves in one line: two ends, two points that pull, and a smooth way between.',
      'Tek cümleyle Bézier curves: iki uç, çeken iki nokta ve aralarında yumuşak bir yol.'),
  ]),
])
