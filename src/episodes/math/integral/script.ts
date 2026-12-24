import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const flow = (t) => t * (6 - t) // liters a minute

// Cuts the time into slices and adds them all up.
function integral(f, from, to, slices) {
  const width = (to - from) / slices
  let sum = 0
  for (let i = 0; i < slices; i++) {
    sum += f(from + i * width) * width
  }
  return sum
}

integral(flow, 0, 6, 1000) // about 36 liters`

export const script = buildScript([
  chapter('How much is in the pot?', 'Tencerede ne kadar var?', [
    cue('open', 7,
      'The cook slowly opens the tap, and slowly closes it again. That takes 6 minutes.',
      'Aşçı musluğu yavaşça açıyor, sonra yavaşça kapatıyor. Bu 6 dakika sürüyor.'),
    cue('ask', 7,
      'We only know how fast the water ran at each moment. How much is in the pot now?',
      'Yalnızca suyun her an ne kadar hızlı aktığını biliyoruz. Tencerede şimdi ne kadar su var?'),
    cue('even', 7,
      'With 9 liters all the time, it would be 9 times 6. But it ran that fast only once.',
      'Hep 9 litre aksaydı 9 kere 6 derdik. Ama o kadar hızlı yalnızca bir an aktı.'),
  ]),
  chapter('Cut the time into slices', 'Zamanı dilimleyelim', [
    cue('slices', 7,
      'So we cut the time into 3 slices, and let each one run evenly. That makes 32 liters.',
      'Zamanı 3 dilime bölelim, her dilimde su hep aynı hızda aksın. 32 litre eder.'),
    cue('thin', 9.5,
      'With 6 slices it is 35, with 12 it is 35.75. The thinner the slices, the closer to 36.',
      '6 dilimle 35, 12 dilimle 35,75. Dilimler inceldikçe 36’ya yaklaşıyoruz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is the integral. With thinner and thinner slices, it finds the area under the curve.',
      'Bunun adı integral. Gittikçe incelen dilimlerle eğrinin altındaki alanı bulur.'),
    cue('write', 6.5,
      'It is written with a long S, for sum: each flow, times a tiny piece of time.',
      'Uzun bir S ile yazılır, S toplam demektir: her andaki akış, çarpı minicik bir zaman.'),
    cue('back', 6.5,
      'The derivative goes from how much to how fast. The integral goes the way back.',
      'Derivative “ne kadar var”dan “ne kadar hızlı”ya gider. Integral aynı yolu geri döner.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'The speed of your internet goes up and down. Added up over time, it is the data you used.',
      'İnternetinin hızı iner çıkar. Zaman boyunca toplarsan ne kadar veri harcadığını bulursun.'),
    cue('use2', 7.5,
      'A phone adds up the current that leaves the battery, and so it knows how much is left.',
      'Telefon, pilden çıkan akımı toplar. Böylece geriye ne kadar kaldığını bilir.'),
    cue('use3', 6.5,
      'A game adds a little piece of way, 60 times a second. That is how things move.',
      'Bir oyun saniyede 60 kez küçük bir yol parçası ekler. Nesneler böyle hareket eder.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('drift', 8,
      'Small errors are added up too. A phone that only feels its own movement soon shows the wrong place.',
      'Küçük hatalar da toplanır. Yalnızca kendi hareketini ölçen telefon, yerini çok geçmeden yanlış gösterir.'),
    cue('recap', 6,
      'Integral in one line: cut it into thin slices, and add them all up.',
      'Tek cümleyle integral: ince dilimlere böl, hepsini topla.'),
  ]),
])
