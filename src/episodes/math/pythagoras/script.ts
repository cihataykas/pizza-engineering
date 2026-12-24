import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function distance(a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  return Math.sqrt(dx * dx + dy * dy) // or Math.hypot(dx, dy)
}

const touching = (a, b) => distance(a, b) <= a.radius + b.radius

distance({ x: 0, y: 0 }, { x: 3, y: 4 }) // 5`

export const script = buildScript([
  chapter('Is it near enough?', 'Yeterince yakın mı?', [
    cue('open', 7,
      'We deliver to every house up to 5 blocks away, measured straight, like a bird flies.',
      'Kuş uçuşu en çok 5 sokak uzaktaki evlere pizza götürüyoruz.'),
    cue('house', 7,
      'This house is 3 blocks to the right and 4 blocks up. By street that is 7 blocks.',
      'Bu ev 3 sokak sağda, 4 sokak yukarıda. Yoldan gidince 7 sokak ediyor.'),
    cue('straight', 6.5,
      'But how far is it straight across? We cannot measure through all the houses.',
      'Peki düz çizgiyle ne kadar uzak? Evlerin içinden geçip ölçemeyiz.'),
  ]),
  chapter('Tiles on every side', 'Her kenara karo', [
    cue('tiles', 7.5,
      'So we lay square tiles. The side of 3 gets 3 times 3, that is 9. The side of 4 gets 16.',
      'O zaman kare karolar dizelim. 3’lük kenara 3 kere 3, yani 9 karo. 4’lük kenara 16 karo.'),
    cue('sum', 7,
      'Now we move all 25 to the long side. They make a square of 5 by 5. So the way is 5!',
      'Şimdi 25 karonun hepsini uzun kenara taşıyalım. 5’e 5 bir kare oluyor. Demek ki yol 5!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is the Pythagorean theorem: a squared plus b squared is c squared.',
      'Bunun adı Pythagorean theorem, Türkçede Pisagor teoremi: a kare artı b kare, c kareye eşittir.'),
    cue('root', 7,
      'Which number times itself is 25? It is 5. That question is called the square root.',
      'Hangi sayı kendisiyle çarpılınca 25 eder? 5. Bu sorunun adı karekök.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'A map app compares shops like this: from the two steps, it gets the straight way to each.',
      'Harita uygulaması dükkânları böyle karşılaştırır: iki adımdan, her birine giden düz yolu bulur.'),
    cue('use2', 7,
      'In a game, two round things touch when they are closer than both radii together.',
      'Oyunda iki yuvarlak şey, aralarındaki yol iki yarıçapın toplamından kısaysa birbirine değer.'),
    cue('use3', 7.5,
      'It works with three numbers or more. So a music app finds the song that is most alike.',
      'Üç ya da daha çok sayıyla da olur. Müzik uygulaması en çok benzeyen şarkıyı böyle bulabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('limits', 8,
      'It needs a right angle and flat ground. Far across the round Earth, maps use another formula.',
      'Dik açı ve düz bir zemin ister. Yuvarlak Dünya’da uzak yollar için başka bir formül gerekir.'),
    cue('recap', 7.5,
      'Pythagorean theorem in one line: two steps at a right angle tell you the straight way.',
      'Tek cümleyle Pythagorean theorem: dik açılı iki adım sana düz yolu söyler.'),
  ]),
])
